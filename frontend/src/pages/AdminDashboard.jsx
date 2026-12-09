import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Loader, LogOut, RefreshCw, CheckCircle, XCircle, Send, Eye, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const OWNER_WHATSAPP = '919361932501';

const api = axios.create({ baseURL: API, withCredentials: true });

export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(location.state?.user || null);
  const [checking, setChecking] = useState(user ? false : true);
  const [tab, setTab] = useState('pending');
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState({ date: '', status: '' });
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(null);
  const [preview, setPreview] = useState(null); // {blobUrl, bookingId}

  const showFlash = (type, msg) => {
    setFlash({ type, msg });
    setTimeout(() => setFlash(null), 3500);
  };

  // Auth check
  useEffect(() => {
    if (user) return;
    (async () => {
      try {
        const r = await api.get('/auth/me');
        setUser(r.data);
      } catch {
        navigate('/admin/login', { replace: true });
      } finally {
        setChecking(false);
      }
    })();
  }, [user, navigate]);

  const loadAll = async () => {
    setBusy(true);
    try {
      const [b, c, s] = await Promise.all([
        api.get('/admin/bookings', { params: { date: filter.date || undefined, status: filter.status || undefined } }),
        api.get('/admin/contacts'),
        api.get('/admin/stats'),
      ]);
      setBookings(b.data);
      setContacts(c.data);
      setStats(s.data);
    } catch (err) {
      if (err.response?.status === 401) navigate('/admin/login', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (user) loadAll();
    // eslint-disable-next-line
  }, [user, filter.date, filter.status]);

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    navigate('/admin/login', { replace: true });
  };

  const approve = async (bid) => {
    try {
      await api.patch(`/admin/bookings/${bid}/approve`);
      showFlash('ok', 'Payment approved — now send the WhatsApp confirmation to owner');
      loadAll();
    } catch (err) {
      showFlash('err', err.response?.data?.detail || 'Approve failed');
    }
  };

  const reject = async (bid) => {
    const reason = window.prompt('Reason for rejection? (optional)') || '';
    try {
      await api.patch(`/admin/bookings/${bid}/reject`, null, { params: { reason } });
      showFlash('ok', 'Payment rejected — slots are now free');
      loadAll();
    } catch (err) {
      showFlash('err', err.response?.data?.detail || 'Reject failed');
    }
  };

  const cancelBooking = async (bid) => {
    if (!window.confirm('Cancel this booking? Slots will be freed.')) return;
    try {
      await api.patch(`/admin/bookings/${bid}/cancel`);
      showFlash('ok', 'Booking cancelled — slots free');
      loadAll();
    } catch (err) {
      showFlash('err', err.response?.data?.detail || 'Cancel failed');
    }
  };

  const sendWhatsApp = async (b) => {
    // Format the message
    const slots = b.slots.map((s) => s.time).join(', ');
    const msg =
`NEW BOOKING CONFIRMED - APEX SPORTS ARENA
Booking ID: ${b.booking_id}
Customer Name: ${b.customer_name}
Phone: ${b.customer_phone}
Booking Date: ${b.booking_date}
Time Slot: ${slots}
Total Amount: ₹${b.total_amount}
Advance Paid: ₹${b.advance_paid}
Remaining Balance: ₹${b.remaining_amount}
Payment Status: VERIFIED
UPI Transaction ID: ${b.utr_number || 'N/A'}`;
    const url = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    // Mark as notified (prevents duplicate notification button re-use styling)
    try {
      await api.patch(`/admin/bookings/${b.booking_id}/notified`);
      loadAll();
    } catch (err) {
      if (err.response?.status === 409) {
        // already notified — fine
        loadAll();
      }
    }
  };

  const viewScreenshot = async (b) => {
    if (!b.payment_screenshot_path) return;
    try {
      const response = await api.get(`/files/${b.payment_screenshot_path}`, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(response.data);
      setPreview({ blobUrl, bookingId: b.booking_id });
    } catch (err) {
      showFlash('err', 'Could not load screenshot');
    }
  };

  const closePreview = () => {
    if (preview?.blobUrl) URL.revokeObjectURL(preview.blobUrl);
    setPreview(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader className="animate-spin text-[#9EFF00]" size={28} />
      </div>
    );
  }
  if (!user) return null;

  const pendingBookings = bookings.filter(
    (b) => b.payment_status === 'pending_verification' && b.status === 'confirmed'
  );
  const verifiedBookings = bookings.filter(
    (b) => b.payment_status === 'verified' && b.status === 'confirmed'
  );
  const otherBookings = bookings.filter(
    (b) =>
      b.status === 'cancelled' ||
      b.payment_status === 'rejected' ||
      b.payment_status === 'completed'
  );

  const currentList =
    tab === 'pending' ? pendingBookings :
    tab === 'verified' ? verifiedBookings :
    tab === 'other' ? otherBookings :
    bookings;

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16">
      {/* Toast */}
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`fixed left-1/2 top-24 z-[80] -translate-x-1/2 border px-5 py-3 text-sm ${
              flash.type === 'ok' ? 'border-[#9EFF00]/60 bg-black text-[#9EFF00]' : 'border-red-500/60 bg-black text-red-400'
            }`}
            style={{ fontFamily: 'Orbitron, sans-serif' }}
          >
            {flash.type === 'ok' ? '✓ ' : '✕ '}{flash.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        {/* Top */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>§ Control Room</div>
            <h1 className="mt-2 font-black leading-[0.95] tracking-tight text-white" style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>
              Welcome, <span className="text-[#9EFF00]">{user.name?.split(' ')[0] || 'staff'}</span>.
            </h1>
            <div className="mt-1 text-sm text-white/50">{user.email}</div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadAll} disabled={busy} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.2em] hover:border-[#9EFF00] hover:text-[#9EFF00] transition-colors" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              <RefreshCw size={12} className={busy ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={handleLogout} data-testid="logout-btn" className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.2em] hover:border-red-500/60 hover:text-red-400 transition-colors" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              <LogOut size={12} /> Log out
            </button>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard k={stats.total_bookings} v="Total bookings" />
            <StatCard k={stats.today_bookings} v="Today" />
            <StatCard k={`₹${stats.today_revenue}`} v="Today's revenue" accent />
            <StatCard k={pendingBookings.length} v="Pending verification" alert={pendingBookings.length > 0} />
          </div>
        )}

        {/* Tabs */}
        <div className="mt-10 flex items-center gap-6 border-b border-white/10 overflow-x-auto">
          {[
            { id: 'pending', l: `Pending (${pendingBookings.length})`, highlight: pendingBookings.length > 0 },
            { id: 'verified', l: `Verified (${verifiedBookings.length})` },
            { id: 'other', l: 'Other' },
            { id: 'contacts', l: `Messages (${contacts.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              data-testid={`tab-${t.id}`}
              className={`relative whitespace-nowrap pb-4 text-xs uppercase tracking-[0.3em] transition-colors ${
                tab === t.id ? 'text-white' : t.highlight ? 'text-yellow-400 hover:text-yellow-300' : 'text-white/40 hover:text-white/70'
              }`}
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              {t.l}
              {tab === t.id && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#9EFF00]" />}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {tab !== 'contacts' && (
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-8 space-y-4"
            >
              {currentList.length === 0 && (
                <div className="border border-white/10 py-16 text-center text-white/40 italic">
                  {busy ? 'Loading…' : tab === 'pending' ? 'No bookings pending verification 🎉' : 'Nothing here.'}
                </div>
              )}
              {currentList.map((b) => (
                <BookingCard
                  key={b.booking_id}
                  b={b}
                  onApprove={() => approve(b.booking_id)}
                  onReject={() => reject(b.booking_id)}
                  onCancel={() => cancelBooking(b.booking_id)}
                  onWhatsApp={() => sendWhatsApp(b)}
                  onView={() => viewScreenshot(b)}
                />
              ))}
            </motion.div>
          )}

          {tab === 'contacts' && (
            <motion.div
              key="contacts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-8 space-y-4"
            >
              {contacts.length === 0 && (
                <p className="text-white/40 italic p-10 text-center border border-white/10">No messages yet.</p>
              )}
              {contacts.map((c) => (
                <div key={c.id} className="border border-white/10 bg-white/[0.02] p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{c.name}</div>
                      <div className="text-xs text-white/50">{c.phone} · {c.subject || 'no subject'}</div>
                    </div>
                    <div className="text-xs text-white/40">{c.created_at?.split('T')[0]}</div>
                  </div>
                  <p className="mt-3 text-white/80 text-sm leading-relaxed">{c.message}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-16 border-t border-white/10 pt-6 text-xs text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          <Link to="/" className="hover:text-[#9EFF00] transition-colors">← BACK TO SITE</Link>
        </div>
      </div>

      {/* Screenshot preview */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePreview}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 backdrop-blur-md p-6"
          >
            <button onClick={closePreview} className="absolute right-6 top-6 text-white hover:text-[#9EFF00]"><X size={32} /></button>
            <img src={preview.blobUrl} alt="payment proof" className="max-h-full max-w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BookingCard({ b, onApprove, onReject, onCancel, onWhatsApp, onView }) {
  const status = b.payment_status;
  const slots = b.slots.map((s) => s.time).join(', ');

  const statusBadge = () => {
    if (b.status === 'cancelled') return { c: 'border-red-500/50 bg-red-500/5 text-red-400', l: 'CANCELLED' };
    if (status === 'pending_verification') return { c: 'border-yellow-400/50 bg-yellow-400/5 text-yellow-400', l: 'PENDING VERIFICATION' };
    if (status === 'verified') return { c: 'border-[#9EFF00]/60 bg-[#9EFF00]/10 text-[#9EFF00]', l: 'VERIFIED' };
    if (status === 'rejected') return { c: 'border-red-500/50 bg-red-500/5 text-red-400', l: 'REJECTED' };
    if (status === 'completed') return { c: 'border-blue-400/50 bg-blue-400/5 text-blue-400', l: 'COMPLETED' };
    return { c: 'border-white/15 text-white/60', l: status.toUpperCase() };
  };
  const badge = statusBadge();

  return (
    <div className="border border-white/10 bg-white/[0.02] p-5 md:p-6" data-testid={`booking-card-${b.booking_id}`}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-[#9EFF00]" style={{ fontFamily: 'Orbitron, sans-serif' }}>{b.booking_id}</span>
            <span className={`inline-block px-2.5 py-1 border text-[9px] uppercase tracking-[0.3em] ${badge.c}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
              {badge.l}
            </span>
            {b.whatsapp_sent && (
              <span className="inline-block px-2.5 py-1 border border-blue-400/50 bg-blue-400/5 text-blue-400 text-[9px] uppercase tracking-[0.3em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                NOTIFIED
              </span>
            )}
            {b.is_weekend && <span className="text-[10px] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>WEEKEND</span>}
          </div>

          <div className="mt-3 text-lg font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            {b.customer_name}
          </div>
          <div className="text-sm text-white/60">{b.customer_phone}</div>

          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <Field k="DATE" v={b.booking_date} />
            <Field k="SLOTS" v={slots} />
            <Field k="TOTAL" v={`₹${b.total_amount}`} />
            <Field k="ADVANCE / BALANCE" v={`₹${b.advance_paid} / ₹${b.remaining_amount}`} />
          </div>

          {(b.utr_number || b.payment_screenshot_path) && (
            <div className="mt-4 border-t border-white/10 pt-3 flex flex-wrap items-center gap-4 text-xs">
              {b.utr_number && (
                <span className="text-white/70">
                  <span className="text-white/40 uppercase tracking-[0.2em] mr-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>UTR</span>
                  <span className="font-mono text-white">{b.utr_number}</span>
                </span>
              )}
              {b.payment_screenshot_path && (
                <button
                  onClick={onView}
                  className="inline-flex items-center gap-1.5 text-[#9EFF00] hover:text-white transition-colors"
                  style={{ fontFamily: 'Orbitron, sans-serif' }}
                  data-testid={`view-screenshot-${b.booking_id}`}
                >
                  <Eye size={14} /> VIEW SCREENSHOT
                </button>
              )}
            </div>
          )}

          {b.special_notes && (
            <div className="mt-3 text-xs text-white/50 italic">"{b.special_notes}"</div>
          )}
          {b.rejection_reason && status === 'rejected' && (
            <div className="mt-3 text-xs text-red-400">Rejected: {b.rejection_reason}</div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 md:items-end">
          {status === 'pending_verification' && b.status === 'confirmed' && (
            <>
              <button
                onClick={onApprove}
                data-testid={`approve-${b.booking_id}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#9EFF00] px-5 py-2.5 text-black text-[11px] font-bold uppercase tracking-[0.2em] hover:scale-[1.03] transition-transform"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                <CheckCircle size={14} /> Approve
              </button>
              <button
                onClick={onReject}
                data-testid={`reject-${b.booking_id}`}
                className="inline-flex items-center gap-2 rounded-full border border-red-500/50 bg-red-500/5 px-5 py-2.5 text-red-400 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-red-500/10 transition-colors"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                <XCircle size={14} /> Reject
              </button>
            </>
          )}

          {status === 'verified' && b.status === 'confirmed' && (
            <>
              <button
                onClick={onWhatsApp}
                data-testid={`whatsapp-${b.booking_id}`}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] transition-transform hover:scale-[1.03] ${
                  b.whatsapp_sent
                    ? 'bg-white/5 border border-white/20 text-white/60'
                    : 'bg-[#25D366] text-white'
                }`}
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                <Send size={14} /> {b.whatsapp_sent ? 'Re-send' : 'Send WhatsApp'}
              </button>
              <button
                onClick={onCancel}
                className="text-[10px] uppercase tracking-[0.3em] text-white/50 hover:text-red-400"
                style={{ fontFamily: 'Orbitron, sans-serif' }}
              >
                cancel booking
              </button>
            </>
          )}

          {(status === 'rejected' || b.status === 'cancelled') && (
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/30" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              archived
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ k, v }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-[0.25em] text-white/40 mb-1" style={{ fontFamily: 'Orbitron, sans-serif' }}>{k}</div>
      <div className="text-white/90 break-words">{v}</div>
    </div>
  );
}

function StatCard({ k, v, accent, alert }) {
  const cls = alert
    ? 'border-yellow-400/50 bg-yellow-400/5'
    : accent
    ? 'border-[#9EFF00]/40 bg-[#9EFF00]/5'
    : 'border-white/10 bg-white/[0.02]';
  const kCls = alert ? 'text-yellow-400' : accent ? 'text-[#9EFF00]' : 'text-white';
  return (
    <div className={`border p-6 ${cls}`}>
      <div className={`text-3xl font-black leading-none ${kCls}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>{k}</div>
      <div className="mt-2 text-[10px] uppercase tracking-[0.3em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>{v}</div>
    </div>
  );
}
