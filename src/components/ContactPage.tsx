import React, { useState } from 'react';
import { COMPANY_INFO } from '../data/productsData';
import { useLanguage } from '../context/LanguageContext';
import { FadeInSection, StaggerContainer, StaggerItem } from './FadeInSection';
import { motion } from 'motion/react';
import bgHeader from '../assets/images/CONTACT.jpg';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageSquare, AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ContactPage: React.FC = () => {
  const { language, t } = useLanguage();
  const isEn = language === 'en';

  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<{ subject: string; message: string; name: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage('');

    const snapshot = { ...formData };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot)
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success) {
        if (res.status === 429) {
          setErrorMessage(
            isEn
              ? 'Too many messages sent. Please try again in a few minutes.'
              : 'Trop de messages envoyés. Veuillez réessayer dans quelques minutes.'
          );
        } else {
          setErrorMessage(
            data?.message ||
              (isEn
                ? 'Unable to send your message right now. Please check your details and try again.'
                : 'Impossible d\'envoyer votre message pour le moment. Veuillez vérifier vos informations et réessayer.')
          );
        }
        return;
      }

      // Client-side zero-password email forwarding (Web3Forms or FormSubmit)
      if (!data.emailSent && data.deliveryConfig && data.reference) {
        const cfg = data.deliveryConfig;
        try {
          let deliveredProvider: 'web3forms' | 'formsubmit' | null = null;

          if (cfg.mode === 'web3forms' && cfg.web3formsAccessKey) {
            const wRes = await fetch('https://api.web3forms.com/submit', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify({
                access_key: cfg.web3formsAccessKey,
                from_name: 'PANYEN LOKAL',
                name: snapshot.name,
                email: snapshot.email,
                replyto: snapshot.email,
                subject: `[PANYEN LOKAL] ${snapshot.subject} (${data.reference})`,
                message: `Référence: ${data.reference}\nNom: ${snapshot.name}\nEmail: ${snapshot.email}\n\n${snapshot.message}`
              })
            });
            const wData = await wRes.json().catch(() => null);
            if (wRes.ok && wData?.success) {
              deliveredProvider = 'web3forms';
            }
          } else {
            const targetEmail = cfg.recipientEmail || COMPANY_INFO.email;
            const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify({
                name: snapshot.name,
                email: snapshot.email,
                _replyto: snapshot.email,
                _subject: `[PANYEN LOKAL] ${snapshot.subject} (${data.reference})`,
                message: snapshot.message,
                _captcha: 'false',
                _template: 'table'
              })
            });
            const fsData = await fsRes.json().catch(() => null);
            if (fsRes.ok && (fsData?.success === 'true' || fsData?.success === true)) {
              deliveredProvider = 'formsubmit';
            }
          }

          if (deliveredProvider && data.deliveryToken) {
            await fetch(`/api/contact/${encodeURIComponent(data.reference)}/delivered`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                deliveryToken: data.deliveryToken,
                provider: deliveredProvider
              })
            }).catch(() => {});
          }
        } catch {
          // Message is already safely persisted in Admin Inbox
        }
      }

      setReferenceNumber(data.reference || '');
      setLastSubmitted({
        name: snapshot.name,
        subject: snapshot.subject,
        message: snapshot.message
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
      confetti({ particleCount: 60, spread: 60 });
      setSubmitted(true);
    } catch {
      setErrorMessage(
        isEn
          ? 'Network error while sending your message. Please try again.'
          : 'Erreur réseau lors de l\'envoi de votre message. Veuillez réessayer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrorMessage('');
    setReferenceNumber('');
    setLastSubmitted(null);
  };

  return (
    <div id="contact-page" className="min-h-screen bg-[#FDFBF7] text-[#1F2937] pb-20">
      <div className="relative bg-[#2A4833] text-white border-b border-[#5B9B6E] overflow-hidden">
        {/* Background Image Container - Adjusted Height */}
        <div className="relative w-full h-[450px] sm:h-[550px] bg-[#2A4833]">
          <img
            src={bgHeader}
            alt="Panyen Lokal Facility"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover opacity-85"
          />
          {/* Dark Overlay for Text Visibility */}
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="absolute inset-0 z-10 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 w-full">
            <FadeInSection direction="down">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-sm bg-[#76BD43] text-[#1C3022] text-xs font-bold uppercase tracking-wider shadow-lg">
                {t('contact.tag')}
              </div>
            </FadeInSection>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-display text-3xl sm:text-5xl font-bold uppercase text-white drop-shadow-2xl text-left"
            >
              {t('contact.title')}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-sm sm:text-base text-white max-w-2xl font-medium drop-shadow-lg text-left"
            >
              {t('contact.subtitle')}
            </motion.p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <FadeInSection direction="left">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
                <h3 className="text-xl font-serif font-bold text-[#1F2937]">{t('contact.info_title')}</h3>
                <div className="space-y-4 text-xs sm:text-sm text-stone-700">
                  {/* Haiti Office */}
                  <div className="p-3.5 rounded-sm bg-[#F6F7F5] border border-stone-200 space-y-1.5 text-left">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3D684A] block">
                      {isEn ? 'Haiti — Corporate Office' : 'Haïti — Bureau Administratif'}
                    </span>
                    <strong className="block text-[#1C3022] text-sm">{isEn ? 'Caracol Office — PANYEN LOKAL' : 'Biwo Caracol — PANYEN LOKAL'}</strong>
                    <div className="flex items-start gap-2 pt-1">
                      <MapPin className="w-4 h-4 text-[#3D684A] shrink-0 mt-0.5" />
                      <span>{isEn ? 'B6-39, EKAM Village, Caracol, Haiti' : COMPANY_INFO.addressHaiti}</span>
                    </div>
                    <div className="flex items-start gap-2 pt-0.5">
                      <MapPin className="w-4 h-4 text-[#76BD43] shrink-0 mt-0.5" />
                      <span className="text-xs text-stone-600">
                        {isEn
                          ? 'Plantation (100 ha) & Industrial Plant: Morne-à-Casse, Fort-Liberté (North-East)'
                          : 'Plantation (100 ha) & Usine Industrielle : Morne-à-Casse, Fort-Liberté (Nord-Est)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <Phone className="w-4 h-4 text-[#3D684A] shrink-0" />
                      <span>{COMPANY_INFO.phoneHaiti}</span>
                    </div>
                  </div>

                  {/* USA Office */}
                  <div className="p-3.5 rounded-sm bg-[#F6F7F5] border border-stone-200 space-y-1.5 text-left">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3D684A] block">
                      {isEn ? 'United States Corporation' : 'États-Unis — Siège & Distribution'}
                    </span>
                    <strong className="block text-[#1C3022] text-sm">PANYEN LOKAL INC</strong>
                    <div className="flex items-start gap-2 pt-1">
                      <MapPin className="w-4 h-4 text-[#3D684A] shrink-0 mt-0.5" />
                      <span>{COMPANY_INFO.addressUSA}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <Phone className="w-4 h-4 text-[#3D684A] shrink-0" />
                      <span>{isEn ? 'Tel:' : 'Tél :'} <a href="tel:7814698708" className="hover:underline font-bold text-[#1C3022]">781-469-8708</a></span>
                    </div>
                  </div>

                  {/* Shared Email & Hours */}
                  <div className="flex items-start gap-3 pt-1">
                    <Mail className="w-5 h-5 text-[#1C3022] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-[#1F2937]">{t('contact.email_title')}</strong>
                      <span><a href={`mailto:${COMPANY_INFO.email}`} className="text-[#1C3022] hover:underline font-semibold">{COMPANY_INFO.email}</a></span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#1C3022] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-[#1F2937]">{t('contact.hours_label')}</strong>
                      <span>{t('contact.hours_val')}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100">
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={`https://wa.me/${COMPANY_INFO.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{t('contact.whatsapp_btn')}</span>
                  </motion.a>
                </div>
              </div>
            </FadeInSection>
          </div>

          <div className="lg:col-span-7">
            <FadeInSection direction="right">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm">
                <h3 className="text-xl font-serif font-bold text-[#1F2937] mb-2">{t('contact.form_title')}</h3>
                <p className="text-xs text-stone-600 mb-6">{t('contact.form_desc')}</p>

                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 bg-stone-50 rounded-2xl border border-[#5B9B6E] text-center space-y-4"
                  >
                    <CheckCircle2 className="w-10 h-10 text-[#1C3022] mx-auto" />
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-[#1F2937]">{t('contact.success_title')}</h4>
                      {referenceNumber && (
                        <div className="inline-block px-3 py-1 rounded-full bg-[#2A4833] text-white text-[11px] font-bold tracking-wider">
                          {isEn ? 'Ref:' : 'Réf :'} {referenceNumber}
                        </div>
                      )}
                      <p className="text-xs text-stone-600 max-w-md mx-auto">{t('contact.success_desc')}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 py-2.5 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Send another message' : 'Envoyer un autre message'}</span>
                      </button>
                      <a
                        href={`mailto:${COMPANY_INFO.email}${
                          lastSubmitted
                            ? `?subject=${encodeURIComponent(lastSubmitted.subject)}&body=${encodeURIComponent(
                                `${lastSubmitted.message}\n\n— ${lastSubmitted.name}`
                              )}`
                            : ''
                        }`}
                        className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 font-bold text-xs flex items-center gap-2"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Open Email App' : 'Ouvrir l\'application e-mail'}</span>
                      </a>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMessage && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-700 block mb-1">{t('contact.field_name')}</label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          disabled={isSubmitting}
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#76BD43] focus:outline-none disabled:opacity-60"
                          placeholder={t('partners.field_name_placeholder')}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-stone-700 block mb-1">{t('auth.email')} *</label>
                        <input
                          type="email"
                          required
                          maxLength={160}
                          disabled={isSubmitting}
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#76BD43] focus:outline-none disabled:opacity-60"
                          placeholder={isEn ? "your@email.com" : "votre@email.com"}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1">{t('contact.field_subject')}</label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        disabled={isSubmitting}
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#76BD43] focus:outline-none disabled:opacity-60"
                        placeholder={t('contact.field_subject')}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1">{t('contact.field_message')}</label>
                      <textarea
                        rows={5}
                        required
                        maxLength={5000}
                        disabled={isSubmitting}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-[#76BD43] focus:outline-none disabled:opacity-60"
                        placeholder={t('contact.field_message')}
                      ></textarea>
                    </div>
                    <motion.button
                      whileHover={isSubmitting ? undefined : { scale: 1.02 }}
                      whileTap={isSubmitting ? undefined : { scale: 0.98 }}
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-3 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs shadow border border-[#5B9B6E] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 text-white" />
                      )}
                      <span>
                        {isSubmitting
                          ? (isEn ? 'Sending...' : 'Envoi en cours...')
                          : t('contact.send_btn')}
                      </span>
                    </motion.button>
                  </form>
                )}
              </div>
            </FadeInSection>
          </div>
        </div>
      </div>
    </div>
  );
};
