import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CalendarDays, Scissors, CarFront, Clock } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.28, ease: 'easeOut' }
  })
};

export default function App() {
  const [providers, setProviders] = useState([]);
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [slot, setSlot] = useState('');
  const [status, setStatus] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    axios.get(`${API}/providers`).then(r => setProviders(r.data));
  }, []);

  async function pickProvider(p) {
    setProvider(p);
    setDate(''); setSlots([]); setServiceId(''); setSlot(''); setStatus('');
    const r = await axios.get(`${API}/providers/${p.id}/services`);
    setServices(r.data);
  }

  async function loadSlots() {
    if (!provider || !date) return;
    setLoadingSlots(true);
    try {
      const r = await axios.get(`${API}/providers/${provider.id}/availability`, { params: { date } });
      setSlots(r.data);
    } finally {
      setLoadingSlots(false);
    }
  }

  async function book() {
    const r = await axios.post(`${API}/bookings`, {
      provider_id: provider.id,
      service_id: serviceId,
      booking_date: date,
      start_time: slot
    });
    setStatus(`🎉 Booking created: ${r.data.booking_id} (${r.data.status})`);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="text-2xl md:text-3xl font-bold"
          >
            Local bookings <span className="text-indigo-400">(MVP)</span>
          </motion.h1>
          <span className="text-xs md:text-sm text-white/60">Built fast • Iterating faster</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        {/* Providers grid */}
        {!provider && (
          <section className="space-y-6">
            <motion.h2 className="text-xl font-semibold" initial="hidden" animate="show" variants={fadeUp}>
              Providers
            </motion.h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {providers.map((p, i) => (
                <motion.button
                  key={p.id}
                  custom={i}
                  initial="hidden"
                  animate="show"
                  variants={fadeUp}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => pickProvider(p)}
                  className="text-left rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors p-4 shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                      {String(p.name || p.business_name).toLowerCase().includes('barber')
                        ? <Scissors className="h-5 w-5 text-indigo-400" />
                        : <CarFront className="h-5 w-5 text-indigo-400" />
                      }
                    </div>
                    <div>
                      <div className="font-medium">{p.name || p.business_name}</div>
                      <div className="text-sm text-white/60">{p.address}</div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* Provider detail */}
        <AnimatePresence>
          {provider && (
            <motion.section
              key="detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <button
                onClick={() => setProvider(null)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                    <CalendarDays className="h-6 w-6 text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{provider.name || provider.business_name}</h2>
                    <p className="text-white/60">{provider.address}</p>
                  </div>
                </div>

                {/* Controls */}
                <div className="mt-6 grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/70 mb-1">Service</label>
                    <div className="relative">
                      <select
                        value={serviceId}
                        onChange={e => setServiceId(e.target.value)}
                        className="w-full appearance-none rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select…</option>
                        {services.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.name} (£{Number(s.price).toFixed(2)})
                          </option>
                        ))}
                      </select>
                      <Clock className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-white/70 mb-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <motion.button
                    onClick={loadSlots}
                    disabled={!date}
                    whileHover={{ scale: date ? 1.02 : 1 }}
                    whileTap={{ scale: date ? 0.98 : 1 }}
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 text-white shadow"
                  >
                    Load slots
                  </motion.button>
                </div>

                {/* Slots */}
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-white/80 mb-3">Available slots</h3>

                  {loadingSlots && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-white/60 text-sm mb-2"
                    >
                      Loading…
                    </motion.div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {slots.map((s, i) => {
                      const selected = slot === s.slot;
                      return (
                        <motion.button
                          key={s.slot}
                          custom={i}
                          initial="hidden"
                          animate="show"
                          variants={fadeUp}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setSlot(s.slot)}
                          className={`rounded-xl px-3 py-2 border transition-colors ${
                            selected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white/5 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          {s.slot}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Book */}
                <div className="mt-6">
                  <motion.button
                    onClick={book}
                    disabled={!serviceId || !slot || !date}
                    whileHover={{ scale: !serviceId || !slot || !date ? 1 : 1.02 }}
                    whileTap={{ scale: !serviceId || !slot || !date ? 1 : 0.98 }}
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 text-white shadow"
                  >
                    Pay & Book
                  </motion.button>
                </div>

                {/* Status */}
                <AnimatePresence>
                  {status && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="mt-4 text-sm text-emerald-300/90"
                    >
                      {status}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-8 text-center text-white/40 text-xs">
        © {new Date().getFullYear()} Booking MVP • Birmingham
      </footer>
    </div>
  );
}