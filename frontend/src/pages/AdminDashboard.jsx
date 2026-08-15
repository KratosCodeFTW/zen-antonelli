import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Loader, LogOut, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API, withCredentials: true });

export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(location.state?.user || null);
  const [checking, setChecking] = useState(user ? false : true);
  const [tab, setTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState({ date: '', status: '' });
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(null); // {type: 'ok'|'err', msg: string}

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
    try {
      await api.post('/auth/logout');
    } catch {}
    navigate('/admin/login', { replace: true });
  };

  const updatePayment = async (bid, status) => {
    try {
      await api.patch(`/admin/bookings/${bid}/payment`, null, { params: { payment_status: status } });
      showFlash('ok', `Payment marked as ${status}`);
      loadAll();
    } catch (err) {
      showFlash('err', err.response?.data?.detail || 'Failed to update payment status');
    }
  };

  const cancelBooking = async (bid) => {
    if (!window.confirm('Cancel this booking? Slots will be freed.')) return;
    try {
      await api.patch(`/admin/bookings/${bid}/cancel`);
      showFlash('ok', 'Booking cancelled — slots are now free');
      loadAll();
    } catch (err) {
      showFlash('err', err.response?.data?.detail || 'Failed to cancel booking');
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader className="animate-spin text-[#9EFF00]" size={28} />
      </div>
    );
  }
  if (!user) return null;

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
              flash.type === 'ok'
                ? 'border-[#9EFF00]/60 bg-black text-[#9EFF00]'
                : 'border-red-500/60 bg-black text-red-400'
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
            <div className="text-[10px] uppercase tracking-[0.4em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              § Control Room
            </div>
            <h1
              className="mt-2 font-black leading-[0.95] tracking-tight text-white"
              style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}
            >
              Welcome, <span className="text-[#9EFF00]">{user.name?.split(' ')[0] || 'staff'}</span>.
            </h1>
            <div className="mt-1 text-sm text-white/50">{user.email}</div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadAll}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.2em] hover:border-[#9EFF00] hover:text-[#9EFF00] transition-colors"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              <RefreshCw size={12} className={busy ? 'animate-spin' : ''} /> Refresh
            </button>
            <button
              onClick={handleLogout}
              data-testid="logout-btn"
              className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.2em] hover:border-red-500/60 hover:text-red-400 transition-colors"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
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
            <StatCard k={stats.pending_payments} v="Pending payments" />
          </div>
        )}

        {/* Tabs */}
        <div className="mt-10 flex items-center gap-6 border-b border-white/10">
          {[
            { id: 'bookings', l: 'Bookings' },
            { id: 'contacts', l: 'Messages' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative pb-4 text-sm uppercase tracking-[0.3em] transition-colors ${
                tab === t.id ? 'text-white' : 'text-white/40 hover:text-white/70'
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
          {tab === 'bookings' && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-8"
            >
              {/* Filters */}
              <div className="mb-6 flex flex-wrap items-center gap-3 text-xs" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                <input
                  type="date"
                  value={filter.date}
                  onChange={(e) => setFilter({ ...filter, date: e.target.value })}
                  className="bg-transparent border border-white/20 px-3 py-2 text-white text-xs"
                />
                <select
                  value={filter.status}
                  onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                  className="bg-black border border-white/20 px-3 py-2 text-white text-xs"
                >
                  <option value="">All statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                {(filter.date || filter.status) && (
                  <button
                    onClick={() => setFilter({ date: '', status: '' })}
                    className="text-white/50 hover:text-[#9EFF00]"
                  >
                    clear ✕
                  </button>
                )}
                <span className="ml-auto text-white/50">{bookings.length} results</span>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-white/10">
                <table className="w-full text-sm">
                  <thead className="text-[10px] uppercase tracking-[0.25em] text-white/40 bg-white/[0.02]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                    <tr>
                      <th className="text-left p-4">ID</th>
                      <th className="text-left p-4">Customer</th>
                      <th className="text-left p-4">Date</th>
                      <th className="text-left p-4">Slots</th>
                      <th className="text-right p-4">Amount</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-left p-4">Payment</th>
                      <th className="text-right p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-10 text-center text-white/40 italic">
                          {busy ? 'Loading…' : 'No bookings match these filters.'}
                        </td>
                      </tr>
                    )}
                    {bookings.map((b) => (
                      <tr key={b.booking_id} className="border-t border-white/5 hover:bg-white/[0.02]">
                        <td className="p-4 font-mono text-[11px] text-[#9EFF00]">{b.booking_id.slice(-8)}</td>
                        <td className="p-4">
                          <div className="text-white">{b.customer_name}</div>
                          <div className="text-xs text-white/50">{b.customer_phone}</div>
                        </td>
                        <td className="p-4 text-white/80">{b.booking_date}<div className="text-xs text-white/40">{b.is_weekend ? 'Weekend' : 'Weekday'}</div></td>
                        <td className="p-4 text-xs text-white/70">
                          {b.slots.length} × <span className="text-white/90">{b.slots.map(s => s.time.split(' - ')[0]).join(', ')}</span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="text-white">₹{b.total_amount}</div>
                          <div className="text-xs text-white/50">paid ₹{b.advance_paid}</div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest ${
                            b.status === 'confirmed' ? 'bg-[#9EFF00]/15 text-[#9EFF00]' : 'bg-red-500/15 text-red-400'
                          }`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
                            {b.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            value={b.payment_status}
                            onChange={(e) => updatePayment(b.booking_id, e.target.value)}
                            disabled={b.status === 'cancelled'}
                            className="bg-black border border-white/20 px-2 py-1 text-[11px] text-white disabled:opacity-40"
                          >
                            <option value="pending">pending</option>
                            <option value="paid">paid</option>
                            <option value="completed">completed</option>
                            <option value="refunded">refunded</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          {b.status !== 'cancelled' && (
                            <button
                              onClick={() => cancelBooking(b.booking_id)}
                              className="text-[11px] uppercase tracking-widest text-red-400 hover:text-red-300"
                              style={{ fontFamily: 'Orbitron, sans-serif' }}
                            >
                              cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {tab === 'contacts' && (
            <motion.div
              key="contacts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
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
    </div>
  );
}

function StatCard({ k, v, accent }) {
  return (
    <div className={`border p-6 ${accent ? 'border-[#9EFF00]/40 bg-[#9EFF00]/5' : 'border-white/10 bg-white/[0.02]'}`}>
      <div className={`text-3xl font-black leading-none ${accent ? 'text-[#9EFF00]' : 'text-white'}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {k}
      </div>
      <div className="mt-2 text-[10px] uppercase tracking-[0.3em] text-white/40" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {v}
      </div>
    </div>
  );
}
