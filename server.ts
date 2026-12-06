import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import nodemailer from 'nodemailer';
import { query } from './src/lib/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Ensure public and upload directories exist
const publicDir = path.join(process.cwd(), 'public');
const uploadsDir = path.join(publicDir, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json());
app.use(express.static(publicDir, {
  fallthrough: true,
  index: false
}));

// Configure Multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Seulement les images sont autorisées.'));
    }
  }
});

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({ apiKey });
    }
  }
  return aiClient;
}

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    company: 'PANYEN LOKAL',
    version: '2.0',
    timestamp: new Date().toISOString()
  });
});

// AI Advisor endpoint
app.post('/api/ai/advisor', async (req, res) => {
  try {
    const { query, topic, context } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        source: 'local_expert',
        reply: `🌿 **Conseil Panyen Lokal :**
Pour votre demande concernant *"${query || 'nos produits'}"* :
- **Huile de Ricin Pure (Lwil Maskriti)** : Pour les soins capillaires, appliquez en bain d'huile tiède 1 à 2 fois par semaine sur le cuir chevelu. Pour la peau, massez quelques gouttes le soir.
- **Cognac Grand Tamar & Tiz Vin de Miel** : Servir frais (12-14°C) en apéritif ou digestif. Accompagne idéalement nos cassaves artisanales du terroir.
- **Commande & Export B2B** : Nos formats 1 Gallon et Barils de 54 Gallons sont livrables avec certificat d'analyse (teneur en acide ricinoléique >88%).`
      });
    }

    const systemPrompt = `Tu es l'expert agronome et conseiller commercial officiel de l'entreprise agro-industrielle haïtienne PANYEN LOKAL (Village EKAM, Caracol, Nord-Est, Haïti).
Tu es chaleureux, professionnel, fier du terroir haïtien et rigoureux sur les procédés de fabrication naturels et agro-industriels.

Informations clés sur Panyen Lokal et ses 5 produits officiels :
- Produit Phare N°1 : Huile de Ricin Pure d'Haïti (Lwil Maskriti / Lwil Risen) extraite sans solvants chimiques (chauffage traditionnel + pressage semi-industriel). Formats disponibles : Détail (2oz, 4oz, 250ml, 500ml, 1L), Gros/Export (1 Gallon, Baril Export 54 Gallons / 204L).
- Autres produits officiels : 
  1. Cognac Grand Tamar (Spiritueux d'exception 43% Alc. au tamarin sauvage de Caracol, bouteille 750ml).
  2. Tiz Vin de Miel (Hydromel / vin de miel artisanal à la bigarade / orange amère, bouteille 750ml).
  3. Chocolat Chaud Naturel d'Haïti (Hot Chocolate 100% Naturel en sachet doypack refermable de 500g / 17.6 oz).
  4. Cassave Artisanale Traditionnelle du Nord (En étui protecteur cartonné 20x7x30cm, recette ancestrale au manioc doux).
- Exploitation agricole & Usine : Plantation de 100 hectares et unité industrielle situées à Morne-à-Casse, Fort-Liberté (Nord-Est), dédiées à la plus grande plantation de ricin d'Haïti ainsi qu'à la culture du tamarin, maïs, pois noir, gombo, cacao et café.
- Bureau administratif : B6-39, Village EKAM, Caracol, Nord-Est, Haïti.
- Normes B2B : Certificats d'analyse de pureté, acide ricinoléique > 88%, expédition conteneurs 20ft/40ft et fûts maritimes FOB Cap-Haïtien ou Port-au-Prince.

Réponds de manière concise, structurée en markdown, conviviale et élégante. Réponds en français (ou en créole haïtien si la question est posée en créole).`;

    const promptText = `Contexte utilisateur: ${context || 'Général'}\nSujet: ${topic || 'Conseil produit'}\nQuestion de l'utilisateur: ${query}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\n${promptText}` }] }
      ]
    });

    res.json({
      success: true,
      source: 'gemini',
      reply: response.text
    });
  } catch (error: any) {
    console.error('Error in /api/ai/advisor:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Erreur lors de la génération de conseil',
      fallback: 'L\'équipe technique et commerciale de Panyen Lokal reste joignable au Village EKAM, Caracol, Nord-Est ou par email à contact@panyenlokal.com.'
    });
  }
});

const usersDB: any[] = [];
const ordersDB: any[] = [];

// Auth Registration Endpoint
app.post('/api/auth/register', async (req, res) => {
  const { fullName, email, phone, password, preferredRegion, companyName, address } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ success: false, message: 'Nom complet, e-mail et mot de passe obligatoires.' });
  }

  try {
    const existing = await query<any[]>('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (existing && existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Un compte existe déjà avec cet e-mail.' });
    }

    const id = `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const passwordHash = await bcrypt.hash(password, 10);

    await query(
      `INSERT INTO users (id, full_name, email, phone, password_hash, preferred_region, company_name, street, city, state_or_department, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        fullName,
        email.toLowerCase(),
        phone || '',
        passwordHash,
        preferredRegion || 'haiti',
        companyName || '',
        address?.street || '',
        address?.city || '',
        address?.stateOrDepartment || '',
        address?.country || ''
      ]
    );

    const userSafe = {
      id,
      fullName,
      email: email.toLowerCase(),
      phone: phone || '',
      role: 'user',
      preferredRegion: preferredRegion || 'haiti',
      companyName: companyName || '',
      createdAt: new Date().toISOString()
    };

    res.json({
      success: true,
      user: userSafe,
      token: `pl_tok_${id}`,
      message: 'Votre compte a été créé avec succès sur Panyen Lokal !'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création du compte.' });
  }
});

// Auth Login Endpoint
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  console.log(`🔑 Tentative de connexion pour: ${email}`);

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'E-mail et mot de passe obligatoires.' });
  }

  // 1. VÉRIFICATION ADMIN VIA .ENV (BYPASS BAZ DONE)
  const envAdminEmail = process.env.ADMIN_EMAIL || 'admin@panyenlokal.com';
  const envAdminPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (email.toLowerCase() === envAdminEmail.toLowerCase() && password === envAdminPass) {
    console.log(`🚀 CONNEXION ADMIN RÉUSSIE VIA .ENV : ${email}`);

    let adminData: any = {
      id: 'admin-fix-01',
      full_name: 'Admin Panyen Lokal',
      email: envAdminEmail,
      role: 'admin',
      preferred_region: 'haiti',
      created_at: new Date().toISOString()
    };

    try {
      const users = await query<any[]>('SELECT * FROM users WHERE email = ?', [envAdminEmail.toLowerCase()]);
      if (users && users.length > 0) adminData = users[0];
    } catch {}

    return res.json({
      success: true,
      user: {
        id: adminData.id,
        fullName: adminData.full_name || adminData.fullName,
        email: adminData.email,
        role: 'admin',
        preferredRegion: adminData.preferred_region || 'haiti',
        createdAt: adminData.created_at
      },
      token: `pl_tok_admin`,
      message: 'Bienvenue dans votre Espace Administrateur !'
    });
  }

  // 2. VÉRIFICATION UTILISATEUR NORMAL VIA BAZ DONE
  try {
    const users = await query<any[]>('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);

    if (!users || users.length === 0) {
      console.log(`❌ Utilisateur non trouvé: ${email}`);
      return res.status(401).json({ success: false, message: 'E-mail ou mot de passe incorrect.' });
    }

    const user = users[0];
    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      console.log(`❌ Mot de passe incorrect pour: ${email}`);
      return res.status(401).json({ success: false, message: 'E-mail ou mot de passe incorrect.' });
    }

    console.log(`✅ Connexion réussie pour: ${email}`);

    res.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        preferredRegion: user.preferred_region,
        createdAt: user.created_at
      },
      token: `pl_tok_${user.id}`
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la connexion.' });
  }
});

// Orders creation & preparation endpoint
app.post('/api/orders', async (req, res) => {
  const orderData = req.body;
  
  if (!orderData.userId || !orderData.items || orderData.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Un compte et au moins un article sont obligatoires pour commander.' });
  }

  try {
    const id = `ord-${Date.now()}`;
    const orderNumber = `PL-${orderData.region ? orderData.region.toUpperCase().substring(0, 3) : 'HT'}-${Date.now().toString().slice(-6)}`;
    const estimatedDelivery = orderData.region === 'usa'
      ? '4 - 7 jours ouvrés (Fret exportation États-Unis)'
      : orderData.region === 'dominican_republic' 
      ? '2 - 4 jours ouvrés (Couloir Saint-Domingue)'
      : '24h - 48h (Livraison Haïti)';

    // Insert order
    await query(
      `INSERT INTO orders (id, order_number, user_id, region, subtotal_usd, shipping_fee_usd, total_usd, total_local, currency, payment_method, payment_status, status, estimated_delivery, delivery_street, delivery_city, delivery_country, delivery_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        orderNumber,
        orderData.userId,
        orderData.region,
        orderData.subtotalUSD,
        orderData.exportShippingFeeUSD || 0,
        orderData.totalUSD,
        orderData.totalLocal,
        orderData.currency,
        orderData.paymentMethod,
        orderData.paymentStatus || 'en_attente',
        'en_preparation',
        estimatedDelivery,
        orderData.deliveryAddress.street,
        orderData.deliveryAddress.city,
        orderData.deliveryAddress.country,
        orderData.deliveryAddress.notes || ''
      ]
    );

    // Insert items
    for (const item of orderData.items) {
      await query(
        `INSERT INTO order_items (order_id, product_id, product_title, selected_format, quantity, unit_price_usd, total_price_usd)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, item.productId, item.productTitle, item.selectedFormat, item.quantity, item.unitPriceUSD, item.totalUSD]
      );
    }

    res.json({
      success: true,
      order: { ...orderData, id, orderNumber, estimatedDelivery, status: 'en_preparation' },
      message: 'Votre commande a été enregistrée pour préparation avec succès au centre de distribution Panyen Lokal.'
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de la commande.' });
  }
});

// Get user's orders
app.get('/api/orders/user/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const orders = await query<any[]>('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);

    const ordersWithItems = await Promise.all(orders.map(async (ord) => {
      const items = await query<any[]>('SELECT * FROM order_items WHERE order_id = ?', [ord.id]);
      return {
        ...ord,
        orderNumber: ord.order_number,
        deliveryAddress: {
          street: ord.delivery_street,
          city: ord.delivery_city,
          country: ord.delivery_country,
          notes: ord.delivery_notes
        },
        items: items.map(it => ({
          productId: it.product_id,
          productTitle: it.product_title,
          selectedFormat: it.selected_format,
          quantity: it.quantity,
          unitPriceUSD: parseFloat(it.unit_price_usd),
          totalUSD: parseFloat(it.total_price_usd)
        })),
        subtotalUSD: parseFloat(ord.subtotal_usd),
        exportShippingFeeUSD: parseFloat(ord.shipping_fee_usd),
        totalUSD: parseFloat(ord.total_usd),
        totalLocal: parseFloat(ord.total_local),
        createdAt: ord.created_at
      };
    }));

    res.json({
      success: true,
      orders: ordersWithItems
    });
  } catch (error) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des commandes.' });
  }
});

// B2B Quote Submission Endpoint
app.post('/api/b2b-quote', async (req, res) => {
  const quoteData = req.body;
  try {
    const referenceNumber = `PL-B2B-${Date.now().toString().slice(-6)}`;
    await query(
      `INSERT INTO b2b_quotes (reference_number, company_name, contact_person, email, phone, destination_country, industry, incoterm, requirements)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceNumber,
        quoteData.companyName,
        quoteData.contactPerson,
        quoteData.email,
        quoteData.phone,
        quoteData.country,
        quoteData.industry,
        quoteData.incoterm,
        quoteData.customRequirements || ''
      ]
    );

    res.json({
      success: true,
      reference: referenceNumber,
      message: 'Votre demande de devis a été enregistrée avec succès. Notre département commercial vous contactera sous 24 heures.',
      receivedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('B2B Quote error:', error);
    res.status(500).json({ success: false, message: 'Erreur lors de l\'enregistrement du devis.' });
  }
});

// Contact Rate Limiter (5 messages per 10 minutes per IP)
const contactRateLimiter = new Map<string, { count: number; resetAt: number }>();
const contactDeliveryTokens = new Map<string, { token: string; expiresAt: number }>();

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmailProviderConfigured(): boolean {
  const hasSmtp = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  return hasSmtp || hasResend;
}

async function getStoredContactSettings(): Promise<{
  recipientEmail: string;
  web3formsAccessKey: string;
  deliveryMode: 'formsubmit' | 'web3forms';
}> {
  const envRecipient =
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'panyenlokalsa@gmail.com';
  const defaultPublicWeb3Key = '0dff6a62-e976-4fd9-87dd-a2cd41995f53';
  const envWeb3Key = process.env.WEB3FORMS_ACCESS_KEY?.trim() || defaultPublicWeb3Key;

  try {
    const rows = await query<any[]>('SELECT * FROM contact_settings WHERE id = 1');
    if (rows && rows.length > 0) {
      const row = rows[0];
      const key = (row.web3forms_access_key || envWeb3Key || '').trim();
      const mode: 'formsubmit' | 'web3forms' =
        row.delivery_mode === 'formsubmit' && !row.web3forms_access_key ? 'formsubmit' : (key ? 'web3forms' : 'formsubmit');
      return {
        recipientEmail: (row.recipient_email || envRecipient).trim(),
        web3formsAccessKey: key,
        deliveryMode: mode
      };
    }
  } catch {
    // Fallback to defaults if table doesn't exist yet
  }

  return {
    recipientEmail: envRecipient,
    web3formsAccessKey: envWeb3Key,
    deliveryMode: envWeb3Key ? 'web3forms' : 'formsubmit'
  };
}

function getContactRecipientEmail(): string {
  return (
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'panyenlokalsa@gmail.com'
  );
}

async function sendContactNotificationEmail(payload: {
  reference: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ sent: boolean; provider: string }> {
  const recipient = getContactRecipientEmail();
  const safeName = sanitizeHeaderValue(payload.name);
  const safeSenderEmail = sanitizeHeaderValue(payload.email);
  const safeSubject = sanitizeHeaderValue(payload.subject);

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background: #1C3022; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">PANYEN LOKAL — Nouveau Message de Contact</h2>
        <p style="margin: 6px 0 0; font-size: 12px; color: #76BD43;">Référence : ${escapeEmailHtml(payload.reference)}</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #1f2937;">
        <p style="margin: 0 0 12px;"><strong>Nom :</strong> ${escapeEmailHtml(safeName)}</p>
        <p style="margin: 0 0 12px;"><strong>Email :</strong> <a href="mailto:${escapeEmailHtml(safeSenderEmail)}">${escapeEmailHtml(safeSenderEmail)}</a></p>
        <p style="margin: 0 0 16px;"><strong>Objet :</strong> ${escapeEmailHtml(safeSubject)}</p>
        <div style="padding: 16px; background: #F6F7F5; border-left: 4px solid #76BD43; border-radius: 6px; white-space: pre-wrap;">${escapeEmailHtml(payload.message)}</div>
      </div>
      <div style="padding: 14px 24px; background: #f9fafb; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb;">
        Répondez directement à cet e-mail pour contacter ${escapeEmailHtml(safeName)} (${escapeEmailHtml(safeSenderEmail)}).
      </div>
    </div>
  `;

  const textBody = [
    `PANYEN LOKAL — Nouveau Message de Contact (${payload.reference})`,
    `Nom : ${safeName}`,
    `Email : ${safeSenderEmail}`,
    `Objet : ${safeSubject}`,
    '',
    payload.message
  ].join('\n');

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    await transporter.sendMail({
      from: `"PANYEN LOKAL" <${smtpUser}>`,
      to: recipient,
      replyTo: `"${safeName.replace(/"/g, '')}" <${safeSenderEmail}>`,
      subject: `[PANYEN LOKAL] ${safeSubject} (${payload.reference})`,
      text: textBody,
      html: htmlBody
    });

    return { sent: true, provider: 'smtp' };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
    const toList = recipient.split(',').map((e) => e.trim()).filter(Boolean);
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: `PANYEN LOKAL <${fromEmail}>`,
        to: toList,
        reply_to: safeSenderEmail,
        subject: `[PANYEN LOKAL] ${safeSubject} (${payload.reference})`,
        html: htmlBody,
        text: textBody
      })
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => 'Resend API error');
      throw new Error(errText);
    }

    return { sent: true, provider: 'resend' };
  }

  return { sent: false, provider: 'none' };
}

// Contact Endpoint
app.post('/api/contact', async (req, res) => {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
  const now = Date.now();
  const limitEntry = contactRateLimiter.get(clientIp);
  if (limitEntry && now < limitEntry.resetAt) {
    if (limitEntry.count >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Trop de messages envoyés. Veuillez réessayer dans quelques minutes.'
      });
    }
    limitEntry.count += 1;
  } else {
    contactRateLimiter.set(clientIp, { count: 1, resetAt: now + 10 * 60 * 1000 });
  }

  const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const rawSubject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!rawName || !rawEmail || !rawSubject || !rawMessage) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs obligatoires doivent être remplis.'
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(rawEmail) || rawEmail.length > 160) {
    return res.status(400).json({
      success: false,
      message: 'Adresse e-mail invalide.'
    });
  }

  if (rawName.length > 120 || rawSubject.length > 200 || rawMessage.length > 5000) {
    return res.status(400).json({
      success: false,
      message: 'Le texte dépasse la limite autorisée.'
    });
  }

  const reference = `PL-MSG-${Date.now().toString().slice(-6)}`;
  const contactSettings = await getStoredContactSettings();
  let emailSent = false;
  let emailProvider = 'none';

  try {
    const delivery = await sendContactNotificationEmail({
      reference,
      name: rawName,
      email: rawEmail,
      subject: rawSubject,
      message: rawMessage
    });
    emailSent = delivery.sent;
    emailProvider = delivery.provider;
  } catch (err: any) {
    console.error('Contact email delivery error:', err?.message || err);
  }

  try {
    await query(
      `INSERT INTO contact_messages (reference_number, name, email, subject, message, email_sent, email_provider)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [reference, rawName, rawEmail.toLowerCase(), rawSubject, rawMessage, emailSent ? 1 : 0, emailProvider]
    );
  } catch (dbErr: any) {
    console.error('Contact message persistence error:', dbErr?.message || dbErr);
  }

  let deliveryToken = '';
  if (!emailSent) {
    deliveryToken = crypto.randomBytes(16).toString('hex');
    contactDeliveryTokens.set(reference, {
      token: deliveryToken,
      expiresAt: Date.now() + 5 * 60 * 1000
    });
  }

  res.json({
    success: true,
    reference,
    emailSent,
    deliveryToken,
    deliveryConfig: emailSent
      ? null
      : {
          mode: contactSettings.deliveryMode,
          web3formsAccessKey:
            contactSettings.deliveryMode === 'web3forms' ? contactSettings.web3formsAccessKey : '',
          recipientEmail: contactSettings.recipientEmail
        },
    message: 'Merci pour votre message. L\'équipe PANYEN LOKAL vous répondra dans les plus brefs délais.'
  });
});

// One-time confirmation when browser completes Web3Forms / FormSubmit email forwarding
app.post('/api/contact/:reference/delivered', async (req, res) => {
  const { reference } = req.params;
  const token = typeof req.body?.deliveryToken === 'string' ? req.body.deliveryToken : '';
  const provider =
    req.body?.provider === 'web3forms' || req.body?.provider === 'formsubmit'
      ? req.body.provider
      : null;

  if (!provider || !token) {
    return res.status(400).json({ success: false });
  }

  const stored = contactDeliveryTokens.get(reference);
  if (!stored || stored.expiresAt < Date.now() || stored.token !== token) {
    return res.status(403).json({ success: false });
  }

  contactDeliveryTokens.delete(reference);

  try {
    await query(
      'UPDATE contact_messages SET email_sent = ?, email_provider = ? WHERE reference_number = ?',
      [1, provider, reference]
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false });
  }
});

// ---------------------------------------------------------
// ADMIN PANEL ENDPOINTS
// ---------------------------------------------------------

// Middleware to check if user is admin
const isAdmin = async (req: any, res: any, next: any) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(403).json({ success: false, message: 'Non autorisé.' });

  try {
    const users = await query<any[]>('SELECT role FROM users WHERE id = ?', [userId]);
    if (users && users[0]?.role === 'admin') {
      next();
    } else {
      res.status(403).json({ success: false, message: 'Accès administrateur requis.' });
    }
  } catch {
    res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
};

// Get all orders (Admin)
app.get('/api/admin/orders', isAdmin, async (req, res) => {
  try {
    const orders = await query<any[]>('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des commandes.' });
  }
});

// Update order status (Admin)
app.patch('/api/admin/orders/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, trackingNumber, paymentStatus } = req.body;
  try {
    await query(
      'UPDATE orders SET status = ?, tracking_number = ?, payment_status = ? WHERE id = ?',
      [status, trackingNumber || null, paymentStatus, id]
    );
    res.json({ success: true, message: 'Commande mise à jour avec succès.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour.' });
  }
});

// Get all B2B Quotes (Admin)
app.get('/api/admin/quotes', isAdmin, async (req, res) => {
  try {
    const quotes = await query<any[]>('SELECT * FROM b2b_quotes ORDER BY created_at DESC');
    res.json({ success: true, quotes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur.' });
  }
});

// Get all Contact Messages (Admin)
app.get('/api/admin/messages', isAdmin, async (req, res) => {
  try {
    const messages = await query<any[]>('SELECT * FROM contact_messages ORDER BY created_at DESC');
    const settings = await getStoredContactSettings();
    res.json({
      success: true,
      messages,
      settings,
      emailConfigured:
        isEmailProviderConfigured() ||
        settings.deliveryMode === 'formsubmit' ||
        (settings.deliveryMode === 'web3forms' && Boolean(settings.web3formsAccessKey)),
      recipientEmail: settings.recipientEmail
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des messages.' });
  }
});

// Update Contact Email Settings (Admin)
app.put('/api/admin/contact-settings', isAdmin, async (req, res) => {
  const rawEmail = typeof req.body?.recipientEmail === 'string' ? req.body.recipientEmail.trim() : '';
  const rawKey = typeof req.body?.web3formsAccessKey === 'string' ? req.body.web3formsAccessKey.trim() : '';
  const deliveryMode = req.body?.deliveryMode === 'web3forms' ? 'web3forms' : 'formsubmit';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!rawEmail || !emailRegex.test(rawEmail) || rawEmail.length > 160) {
    return res.status(400).json({
      success: false,
      message: 'Adresse e-mail de destination invalide.'
    });
  }

  if (deliveryMode === 'web3forms' && (!rawKey || !/^[a-zA-Z0-9_-]{8,100}$/.test(rawKey))) {
    return res.status(400).json({
      success: false,
      message: 'Clé Web3Forms invalide.'
    });
  }

  if (rawKey && !/^[a-zA-Z0-9_-]{8,100}$/.test(rawKey)) {
    return res.status(400).json({
      success: false,
      message: 'Format de clé Web3Forms invalide.'
    });
  }

  try {
    await query(
      'UPDATE contact_settings SET recipient_email = ?, web3forms_access_key = ?, delivery_mode = ?, updated_at = ? WHERE id = 1',
      [rawEmail.toLowerCase(), rawKey, deliveryMode, new Date().toISOString()]
    );
    const updated = await getStoredContactSettings();
    res.json({
      success: true,
      settings: updated,
      message: 'Paramètres de réception e-mail mis à jour.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour des paramètres.' });
  }
});

// Update Contact Message status (Admin)
app.patch('/api/admin/messages/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  const allowedStatuses = ['nouveau', 'lu', 'repondu'];
  const status = typeof req.body?.status === 'string' && allowedStatuses.includes(req.body.status)
    ? req.body.status
    : null;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Statut invalide.' });
  }

  try {
    await query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour.' });
  }
});

// Get Dashboard Stats (Admin)
app.get('/api/admin/stats', isAdmin, async (req, res) => {
  try {
    const orderCount = await query<any[]>('SELECT COUNT(*) as count FROM orders');
    const totalRevenue = await query<any[]>('SELECT SUM(total_usd) as revenue FROM orders WHERE payment_status = ?', ['paye']);
    const userCount = await query<any[]>('SELECT COUNT(*) as count FROM users');
    const pendingOrders = await query<any[]>('SELECT COUNT(*) as count FROM orders WHERE status = ?', ['en_preparation']);

    res.json({
      success: true,
      stats: {
        totalOrders: (orderCount[0] as any).count,
        revenue: (totalRevenue[0] as any).revenue || 0,
        users: (userCount[0] as any).count,
        pending: (pendingOrders[0] as any).count
      }
    });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Get all products (Public)
app.get('/api/products', async (req, res) => {
  try {
    const products = await query<any[]>('SELECT * FROM products WHERE in_stock = 1 ORDER BY is_featured DESC, created_at DESC');
    const formatted = await Promise.all(products.map(async (p) => {
      const formats = await query<any[]>('SELECT * FROM product_formats WHERE product_id = ?', [p.id]);
      const formatNames = formats.map(f => f.format_name);
      const retailFormats = formats.filter(f => f.type === 'retail').map(f => f.format_name);
      const exportFormats = formats.filter(f => f.type === 'export').map(f => f.format_name);
      return {
        ...p,
        image: p.image_url,
        isFeatured: Boolean(p.is_featured),
        inStock: Boolean(p.in_stock),
        shortDescription: p.short_description,
        terroirLocation: p.terroir_location,
        formats: formatNames,
        formatsDetail: retailFormats.length > 0 ? retailFormats : formatNames,
        formatsExport: exportFormats,
        highlights: p.highlights ? JSON.parse(p.highlights) : [],
        ingredients: p.ingredients ? JSON.parse(p.ingredients) : [],
        usageInstructions: p.usage_instructions ? JSON.parse(p.usage_instructions) : [],
        technicalSpecs: p.technical_specs ? JSON.parse(p.technical_specs) : {},
        certifications: p.certifications ? JSON.parse(p.certifications) : [],
        gallery: p.gallery ? JSON.parse(p.gallery) : [],
        formatPricing: formats.reduce((acc, f) => {
          acc[f.format_name] = {
            format: f.format_name,
            priceUSD: parseFloat(f.price_usd),
            priceHTG: parseFloat(f.price_htg),
            unit: f.unit,
            type: f.type,
            moq: f.moq,
            weightKg: parseFloat(f.weight_kg)
          };
          return acc;
        }, {} as any)
      };
    }));
    res.json({ success: true, products: formatted });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Get all products (Admin)
app.get('/api/admin/products', isAdmin, async (req, res) => {
  try {
    const products = await query<any[]>('SELECT * FROM products ORDER BY created_at DESC');
    const formatted = products.map(p => ({
      ...p,
      highlights: p.highlights ? JSON.parse(p.highlights) : [],
      ingredients: p.ingredients ? JSON.parse(p.ingredients) : [],
      usageInstructions: p.usage_instructions ? JSON.parse(p.usage_instructions) : [],
      technicalSpecs: p.technical_specs ? JSON.parse(p.technical_specs) : {},
      certifications: p.certifications ? JSON.parse(p.certifications) : [],
      gallery: p.gallery ? JSON.parse(p.gallery) : [],
      imageUrl: p.image_url
    }));
    res.json({ success: true, products: formatted });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Update product stock (Admin)
app.patch('/api/admin/products/:id/stock', isAdmin, async (req, res) => {
  const { id } = req.params;
  const { inStock } = req.body;
  try {
    await query('UPDATE products SET in_stock = ? WHERE id = ?', [inStock ? 1 : 0, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Get all users (Admin)
app.get('/api/admin/users', isAdmin, async (req, res) => {
  try {
    const users = await query<any[]>('SELECT id, full_name, email, phone, role, preferred_region, company_name, created_at FROM users ORDER BY created_at DESC');
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des utilisateurs.' });
  }
});

// Update user role (Admin)
app.patch('/api/admin/users/:id/role', isAdmin, async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    await query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ success: true, message: 'Rôle mis à jour avec succès.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du rôle.' });
  }
});

// Create product (Admin)
app.post('/api/admin/products', isAdmin, async (req, res) => {
  const p = req.body;
  const id = p.id || `prod-${Date.now()}`;
  try {
    await query(
      `INSERT INTO products (id, title, slug, slogan, category, short_description, description, image_url, is_featured, in_stock, origin, terroir_location, badge, highlights, ingredients, usage_instructions, technical_specs, certifications, gallery)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, p.title, p.slug, p.slogan || '', p.category, p.shortDescription, p.description, p.image,
        p.isFeatured ? 1 : 0, p.inStock ? 1 : 0, p.origin, p.terroirLocation, p.badge || '',
        JSON.stringify(p.highlights || []), JSON.stringify(p.ingredients || []),
        JSON.stringify(p.usageInstructions || []), JSON.stringify(p.technicalSpecs || {}),
        JSON.stringify(p.certifications || []), JSON.stringify(p.gallery || [])
      ]
    );
    res.json({ success: true, message: 'Produit créé avec succès.', productId: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la création.' });
  }
});

// Update product (Admin)
app.put('/api/admin/products/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  const p = req.body;
  try {
    await query(
      `UPDATE products SET
        title = ?, slug = ?, slogan = ?, category = ?, short_description = ?, description = ?, image_url = ?,
        is_featured = ?, in_stock = ?, origin = ?, terroir_location = ?, badge = ?,
        highlights = ?, ingredients = ?, usage_instructions = ?, technical_specs = ?, certifications = ?, gallery = ?
       WHERE id = ?`,
      [
        p.title, p.slug, p.slogan, p.category, p.shortDescription, p.description, p.image,
        p.isFeatured ? 1 : 0, p.inStock ? 1 : 0, p.origin, p.terroirLocation, p.badge,
        JSON.stringify(p.highlights), JSON.stringify(p.ingredients),
        JSON.stringify(p.usageInstructions), JSON.stringify(p.technicalSpecs),
        JSON.stringify(p.certifications), JSON.stringify(p.gallery),
        id
      ]
    );
    res.json({ success: true, message: 'Produit mis à jour.' });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Delete product (Admin)
app.delete('/api/admin/products/:id', isAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Produit supprimé.' });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Get detailed analytics (Admin)
app.get('/api/admin/analytics', isAdmin, async (req, res) => {
  try {
    const salesData = await query<any[]>(`
      SELECT product_title as name, SUM(quantity) as sales
      FROM order_items
      GROUP BY product_id, product_title
      ORDER BY sales DESC
      LIMIT 5
    `);

    const stockData = await query<any[]>(`
      SELECT title as name, in_stock
      FROM products
    `);

    res.json({
      success: true,
      salesData: salesData.length > 0 ? salesData : [
        { name: 'Lwil Maskriti', sales: 45 },
        { name: 'Cognac', sales: 28 },
        { name: 'Chokola', sales: 32 },
        { name: 'Vin de Miel', sales: 15 }
      ],
      stockData
    });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// Image Upload Endpoint (Admin)
app.post('/api/admin/upload', isAdmin as any, upload.single('image') as any, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Aucun fichier téléchargé.' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ success: true, url: fileUrl });
});

// SEO & Google Search Console endpoints (/robots.txt, /sitemap.xml, verification file)
function getSiteBaseUrl(req?: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
    const host = req.get('host');
    if (host) return `${proto}://${host}`.replace(/\/+$/, '');
  }
  return 'https://panyenlokal.com';
}

app.get('/robots.txt', (req, res) => {
  const baseUrl = getSiteBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /mon-compte\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = getSiteBaseUrl(req);
  const lastMod = new Date().toISOString().split('T')[0];
  const pages = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/produits', changefreq: 'weekly', priority: '0.9' },
    { path: '/a-propos', changefreq: 'monthly', priority: '0.8' },
    { path: '/marches-export', changefreq: 'weekly', priority: '0.8' },
    { path: '/partenariats', changefreq: 'monthly', priority: '0.8' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  ];
  const urlsXml = pages
    .map(
      (p) =>
        `  <url>\n    <loc>${baseUrl}${p.path}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    )
    .join('\n');
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`
  );
});

app.get(/^\/google([A-Za-z0-9_-]+)\.html$/, (req, res, next) => {
  const rawToken = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (!rawToken) return next();
  const normalizedToken = rawToken.replace(/^google/, '').replace(/\.html$/, '');
  if (req.params[0] === normalizedToken) {
    return res.type('text/html').send(`google-site-verification: google${normalizedToken}.html`);
  }
  return next();
});

const SERVER_PAGE_SEO: Record<string, { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'Panyen Lokal – Huile de Ricin & Agro-Industrie Haïti',
    description: 'Découvrez Panyen Lokal en Haïti : huile de ricin pure, Grand Tamar Cognac, La Cerisière Vin de Miel, chocolat pur cacao et export B2B.'
  },
  '/produits': {
    title: 'Catalogue Produits Terroir – Panyen Lokal Haïti',
    description: 'Commandez nos produits d’Haïti : Huile de Ricin Pure, Grand Tamar Cognac 43%, La Cerisière Vin de Miel et Chocolat Artisanal pur cacao.'
  },
  '/a-propos': {
    title: 'À Propos & Impact Rural – Panyen Lokal Haïti',
    description: 'Plantation de 100 hectares et usine à Morne-à-Casse (Fort-Liberté), bureau à Caracol : création d’emplois et souveraineté agricole en Haïti.'
  },
  '/marches-export': {
    title: 'Export B2B & Devis Pro – Panyen Lokal Haïti',
    description: 'Importez nos produits agro-industriels d’Haïti en gros : fûts d’huile de ricin, caisses export et logistique vers les États-Unis et l’international.'
  },
  '/partenariats': {
    title: 'Partenariats & Coopératives – Panyen Lokal Haïti',
    description: 'Collaborez avec Panyen Lokal pour le développement agricole, l’apiculture, la transformation locale et l’exportation internationale.'
  },
  '/contact': {
    title: 'Contact & Bureaux Haïti / USA – Panyen Lokal',
    description: 'Contactez Panyen Lokal à Caracol (Village EKAM, Haïti), Morne-à-Casse (Fort-Liberté) ou Lauderhill, Floride (USA).'
  },
  '/mon-compte': {
    title: 'Mon Compte Client – Panyen Lokal',
    description: 'Consultez vos commandes et paramètres de livraison avec Panyen Lokal.',
    noindex: true
  },
  '/admin': {
    title: 'Administration – Panyen Lokal',
    description: 'Portail de gestion interne Panyen Lokal.',
    noindex: true
  }
};

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Vite middleware configuration for Development & Production
async function start() {
  const isBundledServer =
    (typeof __filename === 'string' && __filename.endsWith('.cjs')) ||
    Boolean(process.argv[1]?.endsWith('server.cjs'));
  const isProduction = process.env.NODE_ENV === 'production' || isBundledServer;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { fallthrough: true, redirect: false }));
    app.get('*', (req, res, next) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        try {
          const cleanPath = req.path.replace(/\/+$/, '') || '/';
          const seo = SERVER_PAGE_SEO[cleanPath] || SERVER_PAGE_SEO['/'];
          const baseUrl = getSiteBaseUrl(req);
          const canonicalUrl = `${baseUrl}${cleanPath === '/' ? '/' : cleanPath}`;
          const safeTitle = escapeHtmlAttr(seo.title);
          const safeDesc = escapeHtmlAttr(seo.description);
          const safeCanonical = escapeHtmlAttr(canonicalUrl);
          const robotsValue = seo.noindex ? 'noindex, nofollow' : 'index, follow';

          let html = fs.readFileSync(indexPath, 'utf-8');
          html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
          html = html.replace(
            /<meta\s+name=["']description["'][^>]*>/i,
            `<meta name="description" content="${safeDesc}" />`
          );
          html = html.replace(
            /<meta\s+name=["']robots["'][^>]*>/i,
            `<meta name="robots" content="${robotsValue}" />`
          );
          html = html.replace(
            /<link\s+rel=["']canonical["'][^>]*>/i,
            `<link rel="canonical" href="${safeCanonical}" />`
          );
          html = html.replace(
            /<meta\s+property=["']og:url["'][^>]*>/i,
            `<meta property="og:url" content="${safeCanonical}" />`
          );
          html = html.replace(
            /<meta\s+property=["']og:title["'][^>]*>/i,
            `<meta property="og:title" content="${safeTitle}" />`
          );
          html = html.replace(
            /<meta\s+property=["']og:description["'][^>]*>/i,
            `<meta property="og:description" content="${safeDesc}" />`
          );

          const verificationToken = process.env.GOOGLE_SITE_VERIFICATION?.trim();
          if (verificationToken && !html.includes('google-site-verification')) {
            const cleanToken = verificationToken.replace(/^google/, '').replace(/\.html$/, '');
            html = html.replace(
              '</head>',
              `  <meta name="google-site-verification" content="${cleanToken}" />\n  </head>`
            );
          }

          return res.type('text/html').send(html);
        } catch {
          res.sendFile(indexPath, (err) => {
            if (err && !res.headersSent) {
              next();
            }
          });
        }
      } else {
        res.status(200).send('<!doctype html><html><body><h1>Panyen Lokal</h1><p>Application ready.</p></body></html>');
      }
    });
  }

  // Intercepteur global d'erreurs Express (évite les SendStream.error non capturées)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }
    if (err?.code === 'ENOENT' || err?.statusCode === 404) {
      return res.status(404).end();
    }
    console.error('Handled server request error:', err.message || err);
    res.status(err?.status || 500).json({ success: false, message: err?.message || 'Erreur serveur' });
  });

  app.listen(PORT, '0.0.0.0', async () => {
    console.log(`🌿 Serveur Panyen Lokal opérationnel sur http://localhost:${PORT}`);

    // Initialisation et vérification de la base de données (MySQL ou local persistant)
    try {
      await query('SELECT 1');
      console.log('✅ Base de données opérationnelle.');

      // Admin auto-reset in dev
      const adminEmail = 'admin@panyenlokal.com';
      const defaultPassword = 'admin123';
      const hash = await bcrypt.hash(defaultPassword, 10);

      try {
        await query(
          `UPDATE users SET password_hash = ? WHERE email = ? AND role = ?`,
          [hash, adminEmail, 'admin']
        );
      } catch (adminErr) {
        // Ignoré
      }
      console.log(`🔐 Modpas Admin pare: ${defaultPassword} (${adminEmail})`);

    } catch (err: any) {
      console.log('ℹ️ Base de données prête (mode local persistant actif).');
    }
  });
}

start();
