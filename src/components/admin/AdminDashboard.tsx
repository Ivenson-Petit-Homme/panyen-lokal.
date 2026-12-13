import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Clock,
  CheckCircle2,
  Package,
  AlertTriangle,
  Mail,
  Reply,
  ArrowRight
} from 'lucide-react';
import { UserAccount } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface AdminDashboardProps {
  currentUser: UserAccount | null;
  onNavigateTab?: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onNavigateTab }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { 'x-user-id': currentUser?.id || '' };
        const [statsRes, analyticsRes, messagesRes] = await Promise.all([
          fetch('/api/admin/stats', { headers }),
          fetch('/api/admin/analytics', { headers }),
          fetch('/api/admin/messages', { headers })
        ]);

        const statsData = await statsRes.json();
        const analyticsData = await analyticsRes.json();
        const messagesData = await messagesRes.json();

        if (statsData.success) setStats(statsData.stats);
        if (analyticsData.success) setAnalytics(analyticsData);
        if (messagesData.success && Array.isArray(messagesData.messages)) {
          setRecentMessages(messagesData.messages);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  const handleMarkMessageStatus = async (id: number | string, status: 'nouveau' | 'lu' | 'repondu') => {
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
        setRecentMessages((prev) =>
          prev.map((m) => (String(m.id) === String(id) ? { ...m, status } : m))
        );
        setStats((prev: any) =>
          prev
            ? {
                ...prev,
                unreadMessages: recentMessages.filter((m) =>
                  String(m.id) === String(id) ? status === 'nouveau' : m.status === 'nouveau'
                ).length
              }
            : prev
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 space-y-4">
      <div className="w-12 h-12 border-4 border-[#5B9B6E] border-t-transparent rounded-full animate-spin" />
      <p className="text-stone-500 font-bold animate-pulse">{isEn ? 'Loading real-time data...' : 'Chargement des données en temps réel...'}</p>
    </div>
  );

  const COLORS = ['#1C3022', '#2A4833', '#E59500', '#F4A261', '#E76F51'];
  const salesData: Array<{ name: string; sales: number }> = Array.isArray(analytics?.salesData)
    ? analytics.salesData
    : [];
  const rawMaxSales = salesData.reduce((max, item) => Math.max(max, Number(item.sales) || 0), 0);
  const chartMax = rawMaxSales > 0 ? Math.ceil(rawMaxSales / 4) * 4 : 4;
  const yTicks = [chartMax, Math.round(chartMax * 0.75), Math.round(chartMax * 0.5), Math.round(chartMax * 0.25), 0];
  const unreadCount = recentMessages.filter((m) => m.status === 'nouveau').length;

  return (
    <div className="space-y-8 animate-fadeIn pb-10">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={isEn ? "Messages Received" : "Messages Reçus"}
          value={recentMessages.length}
          subtitle={
            unreadCount > 0
              ? (isEn ? `${unreadCount} unread — click to open` : `${unreadCount} nouveau(x) — voir`)
              : (isEn ? "All client messages" : "Tous les messages clients")
          }
          icon={Mail}
          color="bg-[#1C3022]"
          onClick={() => onNavigateTab?.('messages')}
        />
        <StatCard
          title={isEn ? "Revenue" : "Chiffre d'Affaires"}
          value={`$${stats?.revenue?.toLocaleString() || '0.00'}`}
          subtitle={isEn ? "Paid sales cumulative" : "Cumul ventes payées"}
          icon={TrendingUp}
          color="bg-emerald-500"
        />
        <StatCard
          title={isEn ? "Total Orders" : "Kòmand Total"}
          value={stats?.totalOrders}
          subtitle={isEn ? "Global volume" : "Volume global"}
          icon={ShoppingBag}
          color="bg-[#2A4833]"
          onClick={() => onNavigateTab?.('orders')}
        />
        <StatCard
          title={isEn ? "Registered Members" : "Manb Inskri"}
          value={stats?.users}
          subtitle={isEn ? "Customer database" : "Baz done kliyan"}
          icon={Users}
          color="bg-[#E59500]"
          onClick={() => onNavigateTab?.('users')}
        />
      </div>

      {/* Incoming Messages Panel directly on Dashboard */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#2A4833] text-white flex items-center justify-center shadow-sm">
              <Mail className="w-5 h-5 text-[#E59500]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-800">
                {isEn ? 'Recent Client Messages' : 'Messages Clients Récents'}
              </h3>
              <p className="text-xs text-stone-500 font-semibold">
                {isEn
                  ? 'Contact, Partnership & B2B messages — reply directly via Gmail'
                  : 'Messages Contact, Partenariat & B2B — répondez directement par Gmail'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab?.('messages')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-[#2A4833] text-stone-800 hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <span>{isEn ? `All Messages (${recentMessages.length})` : `Tous les Messages (${recentMessages.length})`}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentMessages.length === 0 ? (
          <div className="p-8 rounded-2xl border-2 border-dashed border-stone-200 text-center text-xs text-stone-400">
            {isEn ? 'No messages received yet.' : 'Aucun message reçu pour le moment.'}
          </div>
        ) : (
          <div className="space-y-3">
            {recentMessages.slice(0, 5).map((msg) => {
              const safeMail = (msg.email || '').replace(/[\r\n]/g, '');
              const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(safeMail)}&su=${encodeURIComponent(`Re: ${msg.subject}`)}&body=${encodeURIComponent(
                `Bonjour ${msg.name},\n\n\n\n---\nMessage original (${msg.reference_number}):\n${msg.message}`
              )}`;

              return (
                <div
                  key={msg.id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black bg-[#2A4833] text-white px-2 py-0.5 rounded-full uppercase">
                        {msg.reference_number}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                          msg.status === 'nouveau'
                            ? 'bg-amber-100 text-amber-800'
                            : msg.status === 'repondu'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {msg.status}
                      </span>
                      <span className="text-[11px] font-bold text-stone-800">{msg.name}</span>
                      <span className="text-[11px] text-stone-500 truncate">{msg.email}</span>
                    </div>
                    <p className="text-xs font-bold text-stone-900 truncate mb-0">{msg.subject}</p>
                    <p className="text-xs text-stone-600 line-clamp-2 mb-0">{msg.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (msg.status === 'nouveau') {
                          handleMarkMessageStatus(msg.id, 'repondu');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2A4833] hover:bg-[#1C3022] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reply via Gmail' : 'Répondre via Gmail'}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sales Chart */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-stone-800">{isEn ? 'Sales Performance' : 'Performance des Ventes'}</h3>
              <p className="text-xs text-stone-500 uppercase tracking-widest font-bold">{isEn ? 'Top 5 Products' : 'Top 5 Pwodwi yo'}</p>
            </div>
            <div className="p-2 bg-stone-50 rounded-xl">
              <TrendingUp className="w-5 h-5 text-[#1C3022]" />
            </div>
          </div>

          <div className="h-[300px] w-full flex flex-col justify-between">
            {salesData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-stone-400 font-semibold">
                {isEn ? 'No sales data recorded yet.' : 'Aucune donnée de vente disponible.'}
              </div>
            ) : (
              <>
                <div className="relative flex-1 flex pl-9 pr-2 pt-4">
                  {/* Horizontal Gridlines & Y-Axis Labels */}
                  <div className="absolute inset-0 pl-9 pr-2 pt-4 flex flex-col justify-between pointer-events-none">
                    {yTicks.map((tick, tIdx) => (
                      <div key={tIdx} className="relative w-full border-b border-dashed border-stone-200/80">
                        <span className="absolute -left-9 -top-2 w-7 text-right text-[10px] font-semibold text-stone-400 tabular-nums">
                          {tick}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Bars */}
                  <div className="relative z-10 flex-1 grid gap-3 sm:gap-5 items-end" style={{ gridTemplateColumns: `repeat(${salesData.length}, minmax(0, 1fr))` }}>
                    {salesData.map((entry, index) => {
                      const val = Number(entry.sales) || 0;
                      const heightPct = chartMax > 0 ? Math.max((val / chartMax) * 100, val > 0 ? 4 : 0) : 0;
                      const barColor = COLORS[index % COLORS.length];
                      const isHovered = hoveredBarIdx === index;

                      return (
                        <div
                          key={`${entry.name}-${index}`}
                          className="relative h-full flex flex-col items-center justify-end group"
                          onMouseEnter={() => setHoveredBarIdx(index)}
                          onMouseLeave={() => setHoveredBarIdx(null)}
                        >
                          {isHovered && (
                            <div className="absolute -top-2 z-20 -translate-y-full bg-white text-stone-800 px-3 py-2 rounded-2xl shadow-lg border border-stone-100 text-xs whitespace-nowrap pointer-events-none">
                              <div className="font-bold text-stone-900">{entry.name}</div>
                              <div className="text-[11px] font-semibold text-stone-500">
                                {isEn ? 'Sales' : 'Ventes'}: <span className="text-[#1C3022] font-black">{val}</span>
                              </div>
                            </div>
                          )}

                          <div className="w-full h-full flex items-end justify-center px-1 rounded-t-xl transition-colors group-hover:bg-stone-50/80">
                            <div
                              className="w-full max-w-[46px] rounded-t-lg transition-all duration-300 shadow-xs group-hover:opacity-90"
                              style={{
                                height: `${heightPct}%`,
                                backgroundColor: barColor,
                              }}
                              aria-label={`${entry.name}: ${val}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* X-Axis Labels */}
                <div
                  className="grid gap-3 sm:gap-5 pl-9 pr-2 pt-3"
                  style={{ gridTemplateColumns: `repeat(${salesData.length}, minmax(0, 1fr))` }}
                >
                  {salesData.map((entry, index) => (
                    <div
                      key={`label-${index}`}
                      className="text-center text-[10px] font-bold text-stone-500 truncate px-0.5"
                      title={entry.name}
                    >
                      {entry.name}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Stock Status & Alerts */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#2A4833] p-6 rounded-3xl text-white shadow-xl h-full border border-[#5B9B6E]">
            <div className="flex items-center gap-2 mb-6">
              <Package className="w-5 h-5 text-[#E59500]" />
              <h3 className="font-bold uppercase tracking-wider text-sm text-white">{isEn ? 'Stock Status' : 'État des Stocks'}</h3>
            </div>

            <div className="space-y-4">
              {analytics?.stockData?.map((item: any, idx: number) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-white">
                    <span className="truncate max-w-[150px]">{item.name}</span>
                    <span className={item.in_stock ? 'text-emerald-400' : 'text-red-400'}>
                      {item.in_stock ? (isEn ? 'AVAILABLE' : 'DISPONIBLE') : (isEn ? 'OUT OF STOCK' : 'RUPTURE')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.in_stock ? 'bg-[#E59500]' : 'bg-red-500'}`}
                      style={{ width: item.in_stock ? '100%' : '5%' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
               <button className="text-[10px] font-black uppercase text-[#E59500] hover:underline cursor-pointer">
                 {isEn ? 'Manage full inventory' : "Gérer l'inventaire complet"}
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Alerts Row */}
      <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center shrink-0 shadow-lg animate-pulse">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-black text-red-900 uppercase tracking-tight">{isEn ? 'Logistics Alert: Cap-Haitien Port' : 'Alerte Logistique : Port Cap-Haïtien'}</h4>
          <p className="text-xs text-red-700">
            {isEn
              ? 'Next 20ft container (FCL) departure to Miami scheduled in 48h. Verify seals on PL-DRUM-54 drums.'
              : 'Départ du prochain conteneur 20ft (FCL) vers Miami prévu dans 48h. Vérifiez les scellés des barils PL-DRUM-54.'}
          </p>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, subtitle, icon: Icon, color, onClick }: any) => (
  <div
    onClick={onClick}
    className={`bg-white p-6 rounded-3xl border border-stone-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden ${
      onClick ? 'cursor-pointer' : ''
    }`}
  >
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl ${color} text-white flex items-center justify-center shadow-lg transform group-hover:rotate-6 transition-transform`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <h4 className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{title}</h4>
      <div className="text-2xl font-black text-stone-900 mt-1">{value}</div>
      <p className="text-[10px] text-stone-500 font-bold mt-1 uppercase opacity-80">{subtitle}</p>
    </div>
    {/* Decorative background shape */}
    <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full ${color} opacity-5 group-hover:scale-150 transition-transform duration-700`} />
  </div>
);
