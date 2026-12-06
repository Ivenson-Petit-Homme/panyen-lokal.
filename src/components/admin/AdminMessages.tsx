import React, { useEffect, useState } from 'react';
import {
  Mail,
  Calendar,
  CheckCircle2,
  Reply,
  Inbox,
  Save,
  ExternalLink,
  Settings2,
  Loader2
} from 'lucide-react';
import { UserAccount } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface AdminMessagesProps {
  currentUser: UserAccount | null;
}

interface ContactMessageRecord {
  id: number | string;
  reference_number: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  email_sent: number | boolean;
  email_provider?: string;
  status: 'nouveau' | 'lu' | 'repondu';
  created_at: string;
}

export const AdminMessages: React.FC<AdminMessagesProps> = ({ currentUser }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);

  // Zero-password Email Delivery Settings
  const [recipientEmail, setRecipientEmail] = useState('panyenlokalsa@gmail.com');
  const [deliveryMode, setDeliveryMode] = useState<'formsubmit' | 'web3forms'>('formsubmit');
  const [web3formsAccessKey, setWeb3formsAccessKey] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch('/api/admin/messages', {
          headers: { 'x-user-id': currentUser?.id || '' }
        });
        const data = await res.json();
        if (data.success) {
          setMessages(data.messages || []);
          if (data.settings) {
            setRecipientEmail(data.settings.recipientEmail || 'panyenlokalsa@gmail.com');
            setDeliveryMode(data.settings.deliveryMode === 'web3forms' ? 'web3forms' : 'formsubmit');
            setWeb3formsAccessKey(data.settings.web3formsAccessKey || '');
          } else if (data.recipientEmail) {
            setRecipientEmail(data.recipientEmail);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [currentUser]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsFeedback(null);

    try {
      const res = await fetch('/api/admin/contact-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || ''
        },
        body: JSON.stringify({
          recipientEmail,
          deliveryMode,
          web3formsAccessKey
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSettingsFeedback({
          type: 'error',
          text: data?.message || (isEn ? 'Unable to save settings.' : 'Impossible d\'enregistrer les paramètres.')
        });
        return;
      }
      setSettingsFeedback({
        type: 'success',
        text: isEn ? 'Email delivery settings saved.' : 'Paramètres de réception e-mail enregistrés.'
      });
    } catch {
      setSettingsFeedback({
        type: 'error',
        text: isEn ? 'Network error while saving settings.' : 'Erreur réseau lors de l\'enregistrement.'
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleStatusChange = async (id: number | string, status: 'nouveau' | 'lu' | 'repondu') => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser?.id || ''
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) =>
          prev.map((m) => (String(m.id) === String(id) ? { ...m, status } : m))
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-stone-500">
        {isEn ? 'Loading contact messages...' : 'Chargement des messages de contact...'}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Zero-Password Email Delivery Settings Card */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2A4833] text-white flex items-center justify-center shrink-0">
              <Settings2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">
                {isEn ? 'Direct Email Forwarding (No Gmail Password Needed)' : 'Réception par E-mail (Sans mot de passe Gmail)'}
              </h3>
              <p className="text-[11px] text-stone-500">
                {isEn
                  ? 'Choose where Contact Page messages should be forwarded automatically.'
                  : 'Choisissez l\'adresse e-mail qui recevra automatiquement les messages de la page Contact.'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {deliveryMode === 'web3forms' ? 'Web3Forms' : 'FormSubmit Direct'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">
              {isEn ? 'Your Destination Email' : 'Votre Adresse E-mail de Réception'}
            </label>
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#76BD43] focus:outline-none"
              placeholder="panyenlokalsa@gmail.com"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 block mb-1">
              {isEn ? 'Email Forwarding Method' : 'Méthode d\'Envoi Automatique'}
            </label>
            <select
              value={deliveryMode}
              onChange={(e) => setDeliveryMode(e.target.value as 'formsubmit' | 'web3forms')}
              className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-800 focus:ring-2 focus:ring-[#76BD43] focus:outline-none cursor-pointer"
            >
              <option value="formsubmit">
                {isEn
                  ? 'FormSubmit Direct (Automatic — Zero Account)'
                  : 'FormSubmit Direct (Automatique — Sans Compte)'}
              </option>
              <option value="web3forms">
                {isEn
                  ? 'Web3Forms (Free Key — 250 emails/month)'
                  : 'Web3Forms (Clé Gratuite — 250 e-mails/mois)'}
              </option>
            </select>
          </div>
        </div>

        {deliveryMode === 'formsubmit' ? (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
            <p className="font-bold">
              {isEn ? 'How FormSubmit works (1-time click):' : 'Fonctionnement en 1 clic :'}
            </p>
            <p className="text-emerald-800">
              {isEn
                ? `Send 1 test message from the Contact page. Check ${recipientEmail} once and click "Activate Form" in the confirmation email. After that, all visitor messages arrive straight in your inbox.`
                : `Envoyez 1 message test depuis la page Contact. Ouvrez ${recipientEmail} une seule fois et cliquez sur « Activate Form » dans l'e-mail reçu. Ensuite, tous les messages arriveront automatiquement dans votre boîte.`}
            </p>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-700">
              <span>
                {isEn
                  ? 'Get a free Access Key in 10 seconds using just your email (no password needed):'
                  : 'Obtenez une clé gratuite en 10 secondes avec votre simple e-mail (sans mot de passe) :'}
              </span>
              <a
                href="https://web3forms.com/#start"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#1C3022] font-bold hover:underline shrink-0"
              >
                <span>web3forms.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Web3Forms Access Key
              </label>
              <input
                type="text"
                required
                value={web3formsAccessKey}
                onChange={(e) => setWeb3formsAccessKey(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-xs font-mono focus:ring-2 focus:ring-[#76BD43] focus:outline-none"
                placeholder="ex: 8f3a1c2d-4b5e-6f7a-8b9c-0d1e2f3a4b5c"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {settingsFeedback ? (
            <span
              className={`text-xs font-bold ${
                settingsFeedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {settingsFeedback.text}
            </span>
          ) : (
            <span className="text-[11px] text-stone-400">
              {isEn
                ? 'All messages are also archived below even before email activation.'
                : 'Tous les messages sont aussi archivés ci-dessous à tout moment.'}
            </span>
          )}

          <button
            type="submit"
            disabled={savingSettings}
            className="px-4 py-2 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {savingSettings ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isEn ? 'Save Settings' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>

      {/* Messages List */}
      <div className="grid grid-cols-1 gap-4">
        {messages.map((msg) => {
          const safeMail = (msg.email || '').replace(/[\r\n]/g, '');
          const mailtoHref = `mailto:${safeMail}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}&body=${encodeURIComponent(
            `\n\n---\n${msg.name} (${msg.reference_number}):\n${msg.message}`
          )}`;

          return (
            <div
              key={msg.id}
              className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex flex-col lg:flex-row justify-between gap-6">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-black bg-[#2A4833] text-white px-2.5 py-0.5 rounded-full uppercase">
                      {msg.reference_number}
                    </span>
                    <span className="text-[10px] text-stone-400 font-bold flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(msg.created_at).toLocaleString()}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        msg.email_sent
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {msg.email_sent
                        ? (isEn ? 'Forwarded to email' : 'Transmis par e-mail')
                        : (isEn ? 'Admin inbox only' : 'Boîte Admin uniquement')}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-serif font-bold text-[#1F2937]">{msg.subject}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 mt-1">
                      <span>
                        <strong>{msg.name}</strong>
                      </span>
                      <a
                        href={`mailto:${safeMail}`}
                        className="inline-flex items-center gap-1.5 text-[#1C3022] hover:underline font-medium"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {msg.email}
                      </a>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100 text-xs text-stone-700 whitespace-pre-wrap leading-relaxed">
                    {msg.message}
                  </div>
                </div>

                <div className="lg:w-64 flex flex-col justify-between gap-4 bg-stone-50 rounded-2xl p-4 border border-stone-100 shrink-0">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-stone-500 uppercase block">
                      {isEn ? 'Status' : 'Statut'}
                    </label>
                    <select
                      value={msg.status}
                      disabled={updatingId === msg.id}
                      onChange={(e) =>
                        handleStatusChange(msg.id, e.target.value as 'nouveau' | 'lu' | 'repondu')
                      }
                      className="w-full p-2.5 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-800 focus:ring-2 focus:ring-[#76BD43] focus:outline-none cursor-pointer"
                    >
                      <option value="nouveau">{isEn ? 'New' : 'Nouveau'}</option>
                      <option value="lu">{isEn ? 'Read' : 'Lu'}</option>
                      <option value="repondu">{isEn ? 'Replied' : 'Répondu'}</option>
                    </select>
                  </div>

                  <a
                    href={mailtoHref}
                    onClick={() => {
                      if (msg.status === 'nouveau') {
                        handleStatusChange(msg.id, 'repondu');
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Reply by Email' : 'Répondre par e-mail'}</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}

        {messages.length === 0 && (
          <div className="bg-white rounded-3xl border-2 border-dashed border-stone-200 p-20 text-center text-stone-400 space-y-2">
            <Inbox className="w-8 h-8 mx-auto text-stone-300" />
            <p className="text-sm">
              {isEn ? 'No contact messages received yet.' : 'Aucun message de contact reçu pour le moment.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
