import React, { useEffect, useState } from 'react';
import {
  Mail,
  Calendar,
  Reply,
  Inbox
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
  status: 'nouveau' | 'lu' | 'repondu';
  created_at: string;
}

export const AdminMessages: React.FC<AdminMessagesProps> = ({ currentUser }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch('/api/admin/messages', {
          headers: { 'x-user-id': currentUser?.id || '' }
        });
        const data = await res.json();
        if (data.success) {
          setMessages(data.messages || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [currentUser]);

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
    <div className="space-y-4 animate-fadeIn">
      {messages.map((msg) => {
        const safeMail = (msg.email || '').replace(/[\r\n]/g, '');
        const replySubject = `Re: ${msg.subject}`;
        const replyBody = `Bonjour ${msg.name},\n\n\n\n---\n${msg.name} (${msg.reference_number}):\n${msg.message}`;
        const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(safeMail)}&su=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`;
        const mailtoHref = `mailto:${safeMail}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(`\n\n${replyBody}`)}`;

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
                </div>

                <div>
                  <h4 className="text-lg font-serif font-bold text-[#1F2937]">{msg.subject}</h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 mt-1">
                    <span>
                      <strong>{msg.name}</strong>
                    </span>
                    <a
                      href={gmailHref}
                      target="_blank"
                      rel="noopener noreferrer"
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

                <div className="space-y-2">
                  <a
                    href={gmailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (msg.status === 'nouveau') {
                        handleStatusChange(msg.id, 'repondu');
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Reply via Gmail' : 'Répondre par Gmail'}</span>
                  </a>
                  <a
                    href={mailtoHref}
                    onClick={() => {
                      if (msg.status === 'nouveau') {
                        handleStatusChange(msg.id, 'repondu');
                      }
                    }}
                    className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-stone-600 hover:text-[#1C3022] flex items-center justify-center gap-1 hover:underline"
                  >
                    <span>{isEn ? 'Or open Mail app' : 'Ou ouvrir app e-mail'}</span>
                  </a>
                </div>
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
  );
};
