// api/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: process.env.WEB_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// ---- In-memory data for day 1 ----
const providers = [
  { id: 'prov_1', name: 'Sparkhill Barbers', address: 'Sparkhill, Birmingham' },
  { id: 'prov_2', name: 'B11 Mobile Detailers', address: 'B11, Birmingham' }
];
const services = {
  prov_1: [{ id: 'svc_1', name: 'Men Haircut', duration_mins: 30, price: 15 }],
  prov_2: [{ id: 'svc_2', name: 'Exterior Wash', duration_mins: 45, price: 25 }]
};

function genSlots() {
  // Simple 30-min slots 09:00–12:00 for demo
  const times = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00'];
  return times.map(t => ({ slot: t, available: true }));
}

// ---- Routes ----
app.get('/providers', (_req, res) => res.json(providers));

app.get('/providers/:id/services', (req, res) =>
  res.json(services[req.params.id] || [])
);

app.get('/providers/:id/availability', (req, res) => {
  const { date } = req.query; // YYYY-MM-DD
  if (!date) return res.status(400).json({ message: 'date required' });
  res.json(genSlots());
});

app.post('/bookings', (req, res) => {
  const { provider_id, service_id, booking_date, start_time } = req.body || {};
  if (!provider_id || !service_id || !booking_date || !start_time) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  // Day-1: pretend the booking succeeded
  res.status(201).json({ booking_id: 'bk_' + Date.now(), status: 'pending' });
});

// ---- Start ----
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`API running http://localhost:${PORT}`));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on ${PORT}`));