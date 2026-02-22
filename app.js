/* ===== app.js – SkyVault Flight Booking (Firebase compat, no ES modules) ===== */

// ─── FIREBASE SETUP (compat SDK – works without a bundler/module server) ───────
const firebaseConfig = {
  apiKey: 'AIzaSyDBFbBMaJfgbBxZqH2NxCFNqKMOFv-39yQ',
  authDomain: 'flight-booking-c46f3.firebaseapp.com',
  projectId: 'flight-booking-c46f3',
  storageBucket: 'flight-booking-c46f3.firebasestorage.app',
  messagingSenderId: '675985626057',
  appId: '1:675985626057:web:ed146cb93cd666601f8e18',
  measurementId: 'G-2X9N5KW48F',
};

firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();
const db = firebase.firestore();

// ─── SAVE BOOKING TO FIRESTORE ────────────────────────────────────────────────
async function saveBookingToFirestore(bookingData) {
  try {
    const docRef = await db.collection('bookings').add({
      ...bookingData,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Booking saved to Firestore, ID:', docRef.id);
    analytics.logEvent('booking_complete', {
      booking_ref: bookingData.bookingRef,
      route: bookingData.route,
      flight_class: bookingData.flightClass,
      total_price: bookingData.totalPrice,
    });
    return docRef.id;
  } catch (err) {
    console.error('❌ Error saving booking to Firestore:', err);
    return null;
  }
}

// ─── FIRESTORE STATUS TOAST ───────────────────────────────────────────────────
function showFirebaseToast(success) {
  let toast = document.getElementById('fb-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'fb-toast';
    toast.style.cssText = [
      'position:fixed;bottom:24px;right:24px;z-index:9999',
      'display:flex;align-items:center;gap:0.6rem',
      'padding:0.75rem 1.25rem;border-radius:12px',
      'font-size:0.85rem;font-weight:600;font-family:Inter,sans-serif',
      'box-shadow:0 8px 32px rgba(0,0,0,0.4)',
      'transition:opacity 0.4s ease',
      'opacity:0',
    ].join(';');
    document.body.appendChild(toast);
  }
  if (success) {
    toast.style.background = 'rgba(0,212,200,0.15)';
    toast.style.border = '1px solid rgba(0,212,200,0.4)';
    toast.style.color = '#00d4c8';
    toast.textContent = '☁ Booking synced to Firebase';
  } else {
    toast.style.background = 'rgba(255,77,109,0.15)';
    toast.style.border = '1px solid rgba(255,77,109,0.4)';
    toast.style.color = '#ff4d6d';
    toast.textContent = '⚠ Offline – booking saved locally';
  }
  toast.style.opacity = '1';
  setTimeout(() => { toast.style.opacity = '0'; }, 4000);
}

// ─── DATA ────────────────────────────────────────────────────────────────────
const AIRPORTS = [
  { code: 'DEL', name: 'Indira Gandhi Intl', city: 'Delhi' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Intl', city: 'Mumbai' },
  { code: 'BLR', name: 'Kempegowda Intl', city: 'Bangalore' },
  { code: 'MAA', name: 'Chennai Intl', city: 'Chennai' },
  { code: 'HYD', name: 'Rajiv Gandhi Intl', city: 'Hyderabad' },
  { code: 'CCU', name: 'Netaji Subhas Intl', city: 'Kolkata' },
  { code: 'DXB', name: 'Dubai Intl', city: 'Dubai' },
  { code: 'SIN', name: 'Changi Airport', city: 'Singapore' },
  { code: 'LHR', name: 'Heathrow', city: 'London' },
  { code: 'JFK', name: 'John F Kennedy Intl', city: 'New York' },
  { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris' },
  { code: 'NRT', name: 'Narita Intl', city: 'Tokyo' },
  { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney' },
  { code: 'DFW', name: 'Dallas Fort Worth', city: 'Dallas' },
  { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam' },
];

const AIRLINES = [
  { name: 'Air India', emoji: '🇮🇳', prefix: 'AI' },
  { name: 'IndiGo', emoji: '💙', prefix: '6E' },
  { name: 'Emirates', emoji: '🇦🇪', prefix: 'EK' },
  { name: 'Singapore Airlines', emoji: '🌸', prefix: 'SQ' },
  { name: 'British Airways', emoji: '🇬🇧', prefix: 'BA' },
  { name: 'Vistara', emoji: '⭐', prefix: 'UK' },
  { name: 'Air Asia', emoji: '🔴', prefix: 'AK' },
  { name: 'Lufthansa', emoji: '🇩🇪', prefix: 'LH' },
];

const CLASS_CONFIG = [
  {
    key: 'economy',
    name: 'Economy',
    emoji: '💺',
    mult: 1,
    color: '#6c63ff',
    features: ['Carry-on bag 7 kg', 'Standard seat pitch', 'Complimentary snacks', 'In-flight entertainment'],
  },
  {
    key: 'premium',
    name: 'Premium Economy',
    emoji: '✨',
    mult: 1.7,
    color: '#00d4c8',
    features: ['Carry-on + 15 kg checked bag', 'Extra legroom seat', 'Priority boarding', 'Meal included', 'Wider seat'],
  },
  {
    key: 'business',
    name: 'Business',
    emoji: '🍾',
    mult: 3.5,
    color: '#a78bfa',
    features: ['30 kg checked baggage', 'Lie-flat seat', 'Lounge access', 'Gourmet meals', 'Premium amenity kit', 'Fast-track security'],
  },
  {
    key: 'first',
    name: 'First Class',
    emoji: '👑',
    mult: 6.5,
    color: '#f5c518',
    features: ['50 kg checked baggage', 'Private suite', 'Exclusive lounge', 'À la carte dining', 'Luxury bedding', 'Chauffeur service', 'Dedicated concierge'],
  },
];

// ─── STATE ────────────────────────────────────────────────────────────────────
let state = {
  from: '', to: '', date: '', returnDate: '', passengers: '1 Adult',
  tripType: 'one-way',
  flights: [],
  selectedFlight: null,
  selectedClass: null,
  passenger: {},
  bookingRef: '',
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function fmtPrice(n) { return '₹' + n.toLocaleString('en-IN'); }
function pad2(n) { return String(n).padStart(2, '0'); }
function addMins(time, mins) {
  let [h, m] = time.split(':').map(Number);
  m += mins; h += Math.floor(m / 60); m %= 60; h %= 24;
  return pad2(h) + ':' + pad2(m);
}
function genRef() { return 'SKY' + Math.random().toString(36).toUpperCase().slice(2, 8); }

// ─── FLIGHT GENERATOR ─────────────────────────────────────────────────────────
function generateFlights(from, to) {
  const results = [];
  const count = rnd(6, 10);
  for (let i = 0; i < count; i++) {
    const airline = AIRLINES[rnd(0, AIRLINES.length - 1)];
    const depH = rnd(4, 22);
    const depM = [0, 15, 30, 45][rnd(0, 3)];
    const dep = pad2(depH) + ':' + pad2(depM);
    const dur = rnd(55, 780); // minutes
    const arr = addMins(dep, dur);
    const stops = dur < 180 ? 0 : dur < 420 ? rnd(0, 1) : rnd(1, 2);
    const basePrice = rnd(3200, 48000);
    results.push({
      id: 'FL' + rnd(100, 999),
      airline,
      flightNum: airline.prefix + rnd(100, 999),
      dep, arr,
      duration: dur,
      stops,
      basePrice,
      seatsLeft: rnd(2, 12),
      refundable: Math.random() > 0.5,
      wifi: Math.random() > 0.4,
    });
  }
  return results.sort((a, b) => a.basePrice - b.basePrice);
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return h + 'h ' + (m ? m + 'm' : '');
}

// ─── PAGES ────────────────────────────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) { target.classList.add('active'); window.scrollTo(0, 0); }
}

// ─── AUTOCOMPLETE ─────────────────────────────────────────────────────────────
function setupAutocomplete(inputId, sugId, stateKey) {
  const inp = document.getElementById(inputId);
  const sug = document.getElementById(sugId);
  inp.addEventListener('input', () => {
    const val = inp.value.toLowerCase();
    if (!val) { sug.classList.remove('open'); return; }
    const matches = AIRPORTS.filter(a =>
      a.city.toLowerCase().includes(val) ||
      a.code.toLowerCase().includes(val) ||
      a.name.toLowerCase().includes(val)
    ).slice(0, 6);
    if (!matches.length) { sug.classList.remove('open'); return; }
    sug.innerHTML = matches.map(a =>
      `<div class="suggestion-item" data-city="${a.city}" data-code="${a.code}">
        <span class="code">${a.code}</span>
        <span>${a.city} – ${a.name}</span>
      </div>`
    ).join('');
    sug.classList.add('open');
    sug.querySelectorAll('.suggestion-item').forEach(el => {
      el.addEventListener('click', () => {
        inp.value = el.dataset.city + ' (' + el.dataset.code + ')';
        state[stateKey] = el.dataset.city;
        sug.classList.remove('open');
      });
    });
  });
  document.addEventListener('click', e => {
    if (!inp.contains(e.target) && !sug.contains(e.target)) sug.classList.remove('open');
  });
}

// ─── SEARCH PAGE ──────────────────────────────────────────────────────────────
function initSearch() {
  setupAutocomplete('from-city', 'from-suggestions', 'from');
  setupAutocomplete('to-city', 'to-suggestions', 'to');

  // Set min date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('depart-date').min = today;
  document.getElementById('depart-date').value = today;
  document.getElementById('return-date').min = today;

  // Trip type tabs
  document.querySelectorAll('.trip-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.trip-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.tripType = btn.dataset.type;
      document.getElementById('return-group').style.display =
        state.tripType === 'round-trip' ? 'flex' : 'none';
    });
  });

  // Swap
  document.getElementById('swap-btn').addEventListener('click', () => {
    const fi = document.getElementById('from-city');
    const ti = document.getElementById('to-city');
    [fi.value, ti.value] = [ti.value, fi.value];
    [state.from, state.to] = [state.to, state.from];
  });

  // Passengers
  document.getElementById('passengers').addEventListener('change', e => {
    state.passengers = e.target.value;
  });

  // Popular routes
  document.querySelectorAll('.route-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const f = pill.dataset.from, t = pill.dataset.to;
      document.getElementById('from-city').value = f;
      document.getElementById('to-city').value = t;
      state.from = f; state.to = t;
    });
  });

  // Search button
  document.getElementById('search-btn').addEventListener('click', doSearch);
}

function doSearch() {
  const fromVal = document.getElementById('from-city').value.trim();
  const toVal = document.getElementById('to-city').value.trim();
  if (!fromVal || !toVal) {
    shakeEl(document.querySelector('.search-card'));
    return;
  }
  if (!state.from) state.from = fromVal;
  if (!state.to) state.to = toVal;
  state.date = document.getElementById('depart-date').value;
  state.flights = generateFlights(state.from, state.to);
  renderResults();
  showPage('page-results');
}

function shakeEl(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => el.style.animation = '', 400);
}

// Inject shake animation once
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}`;
document.head.appendChild(shakeStyle);

// ─── RESULTS PAGE ─────────────────────────────────────────────────────────────
let activeClassFilter = 'all';

function renderResults() {
  const dateStr = state.date
    ? new Date(state.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  document.getElementById('results-route-title').textContent = `${state.from} → ${state.to}`;
  document.getElementById('results-meta').textContent =
    `${dateStr} · ${state.passengers} · ${state.flights.length} flights found`;

  renderFlightCards();

  // Sort
  document.getElementById('sort-select').addEventListener('change', e => {
    const s = e.target.value;
    if (s === 'price') state.flights.sort((a, b) => a.basePrice - b.basePrice);
    if (s === 'duration') state.flights.sort((a, b) => a.duration - b.duration);
    if (s === 'departure') state.flights.sort((a, b) => a.dep.localeCompare(b.dep));
    renderFlightCards();
  });

  // Class filter chips
  document.querySelectorAll('.class-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.class-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeClassFilter = chip.dataset.class;
      renderFlightCards();
    });
  });

  document.getElementById('back-to-search').addEventListener('click', () => showPage('page-search'));
}

function renderFlightCards() {
  const container = document.getElementById('flights-container');
  container.innerHTML = '';
  state.flights.forEach((fl, idx) => {
    let basePrice = fl.basePrice;
    if (activeClassFilter !== 'all') {
      const cfg = CLASS_CONFIG.find(c => c.key === activeClassFilter);
      if (cfg) basePrice = Math.round(fl.basePrice * cfg.mult);
    }

    const isBest = idx === 0;
    const card = document.createElement('div');
    card.className = 'flight-card' + (isBest ? ' highlight' : '');
    card.style.animationDelay = (idx * 0.05) + 's';

    const badges = [];
    if (fl.refundable) badges.push('<span class="badge badge-green">Refundable</span>');
    if (fl.wifi) badges.push('<span class="badge badge-purple">Wi-Fi</span>');
    if (isBest) badges.push('<span class="badge badge-gold">Best Price</span>');
    if (fl.seatsLeft <= 4) badges.push(`<span class="badge badge-red" style="background:rgba(255,77,109,0.15);color:#ff4d6d;border:1px solid rgba(255,77,109,0.3);">Only ${fl.seatsLeft} left!</span>`);

    card.innerHTML = `
      <div class="fc-airline">
        <div class="airline-logo">${fl.airline.emoji}</div>
        <div>
          <div class="airline-name">${fl.airline.name}</div>
          <div class="flight-num">${fl.flightNum}</div>
          <div class="flight-badges">${badges.join('')}</div>
        </div>
      </div>
      <div class="fc-route">
        <div class="route-times">
          <span class="dep-time">${fl.dep}</span>
          <div class="route-line">
            <div class="route-line-bar"></div>
            <span class="plane-icon">✈</span>
            <div class="route-line-bar"></div>
          </div>
          <span class="arr-time">${fl.arr}</span>
        </div>
        <div class="duration-stop">${formatDuration(fl.duration)} · ${fl.stops === 0 ? 'Non-stop' : fl.stops + ' stop'}</div>
      </div>
      <div class="fc-price">
        <div class="price-from">from</div>
        <div class="price-amount">${fmtPrice(basePrice)}</div>
        <div class="price-pax">per person</div>
      </div>
      <div class="fc-cta">
        <button class="select-btn">Select →</button>
      </div>
    `;

    card.querySelector('.select-btn').addEventListener('click', () => {
      state.selectedFlight = fl;
      renderDetail(fl);
      showPage('page-detail');
    });
    container.appendChild(card);
  });
}

// ─── DETAIL / CLASS SELECT PAGE ───────────────────────────────────────────────
function renderDetail(fl) {
  const hero = document.getElementById('detail-hero');
  hero.innerHTML = `
    <div style="display:flex;align-items:center;gap:1rem;">
      <div class="airline-logo" style="width:54px;height:54px;font-size:1.5rem;">${fl.airline.emoji}</div>
      <div>
        <div style="font-family:'Outfit',sans-serif;font-size:1.2rem;font-weight:700;">${fl.airline.name} · ${fl.flightNum}</div>
        <div style="color:var(--muted);font-size:0.85rem;">${state.from} → ${state.to}</div>
      </div>
    </div>
    <div style="text-align:center;">
      <div style="font-family:'Outfit',sans-serif;font-size:1.6rem;font-weight:800;">${fl.dep} → ${fl.arr}</div>
      <div style="color:var(--muted);font-size:0.82rem;">${formatDuration(fl.duration)} · ${fl.stops === 0 ? 'Non-stop' : fl.stops + ' stop'}</div>
    </div>
    <div style="text-align:right;">
      <div style="color:var(--muted);font-size:0.78rem;">Base fare</div>
      <div style="font-family:'Outfit',sans-serif;font-size:1.5rem;font-weight:800;color:var(--accent2);">${fmtPrice(fl.basePrice)}</div>
    </div>
  `;

  const grid = document.getElementById('class-cards-grid');
  grid.innerHTML = '';

  CLASS_CONFIG.forEach(cls => {
    const price = Math.round(fl.basePrice * cls.mult);
    const card = document.createElement('div');
    card.className = 'class-card';
    card.style.setProperty('--card-accent', cls.color);
    card.innerHTML = `
      <div class="class-emoji">${cls.emoji}</div>
      <div class="class-name">${cls.name}</div>
      <div class="class-price">${fmtPrice(price)}</div>
      <ul class="class-features">
        ${cls.features.map(f => `<li>${f}</li>`).join('')}
      </ul>
      <button class="class-select-btn">Select ${cls.name}</button>
    `;
    card.querySelector('.class-select-btn').addEventListener('click', () => {
      document.querySelectorAll('.class-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.selectedClass = { ...cls, price };
      setTimeout(() => { renderPassengerSummary(); showPage('page-passenger'); }, 250);
    });
    grid.appendChild(card);
  });

  document.getElementById('back-to-results').onclick = () => showPage('page-results');
}

// ─── PASSENGER PAGE ───────────────────────────────────────────────────────────
function renderPassengerSummary() {
  const fl = state.selectedFlight;
  const cls = state.selectedClass;
  const summary = document.getElementById('booking-summary');

  const addons = [
    { id: 'addon-baggage', price: 1200, label: 'Extra Baggage' },
    { id: 'addon-seat', price: 499, label: 'Seat Selection' },
    { id: 'addon-insurance', price: 299, label: 'Travel Insurance' },
    { id: 'addon-lounge', price: 999, label: 'Lounge Access' },
  ];

  function buildSummaryHTML() {
    let total = cls.price;
    let addonRows = '';
    addons.forEach(a => {
      const el = document.getElementById(a.id);
      if (el && el.checked) {
        total += a.price;
        addonRows += `<div class="summary-row"><span>${a.label}</span><span>${fmtPrice(a.price)}</span></div>`;
      }
    });
    summary.innerHTML = `
      <div class="summary-title">✈ Booking Summary</div>
      <div class="summary-row"><span>Flight</span><span>${fl.airline.name} · ${fl.flightNum}</span></div>
      <div class="summary-row"><span>Route</span><span>${state.from} → ${state.to}</span></div>
      <div class="summary-row"><span>Class</span><span>${cls.name}</span></div>
      <div class="summary-row"><span>Base Fare</span><span>${fmtPrice(cls.price)}</span></div>
      ${addonRows}
      <div class="summary-total"><span>Total</span><strong>${fmtPrice(total)}</strong></div>
    `;
  }

  buildSummaryHTML();
  addons.forEach(a => {
    const el = document.getElementById(a.id);
    if (el) el.addEventListener('change', buildSummaryHTML);
  });

  document.getElementById('back-to-detail').onclick = () => showPage('page-detail');
}

// ─── FORM VALIDATION & SUBMIT ─────────────────────────────────────────────────
function validatePassengerForm() {
  let valid = true;
  const fields = [
    { id: 'p-fname', errId: 'err-fname', msg: 'First name is required' },
    { id: 'p-lname', errId: 'err-lname', msg: 'Last name is required' },
    { id: 'p-email', errId: 'err-email', msg: 'Valid email is required', type: 'email' },
    { id: 'p-mobile', errId: 'err-mobile', msg: 'Mobile number is required' },
  ];
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    const err = document.getElementById(f.errId);
    let ok = el.value.trim().length > 0;
    if (ok && f.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value);
    el.classList.toggle('invalid', !ok);
    err.textContent = ok ? '' : f.msg;
    if (!ok) valid = false;
  });
  return valid;
}

function initPassengerForm() {
  document.getElementById('passenger-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!validatePassengerForm()) return;

    state.passenger = {
      name: document.getElementById('p-fname').value.trim() + ' ' + document.getElementById('p-lname').value.trim(),
      email: document.getElementById('p-email').value.trim(),
      mobile: document.getElementById('p-mobile').value.trim(),
      gender: document.getElementById('p-gender').value,
      nationality: document.getElementById('p-nationality').value.trim(),
      dob: document.getElementById('p-dob').value,
      passport: document.getElementById('p-passport').value.trim(),
      meal: (document.querySelector('input[name="meal"]:checked') || {}).value || 'none',
    };
    state.bookingRef = genRef();

    // Gather add-ons
    const addons = [];
    const addonDefs = [
      { id: 'addon-baggage', label: 'Extra Baggage', price: 1200 },
      { id: 'addon-seat', label: 'Seat Selection', price: 499 },
      { id: 'addon-insurance', label: 'Travel Insurance', price: 299 },
      { id: 'addon-lounge', label: 'Lounge Access', price: 999 },
    ];
    let addonTotal = 0;
    addonDefs.forEach(a => {
      const el = document.getElementById(a.id);
      if (el && el.checked) { addons.push(a.label); addonTotal += a.price; }
    });
    const totalPrice = state.selectedClass.price + addonTotal;

    // Build Firestore document
    const bookingDoc = {
      bookingRef: state.bookingRef,
      status: 'confirmed',
      route: `${state.from} → ${state.to}`,
      from: state.from,
      to: state.to,
      departDate: state.date,
      passengers: state.passengers,
      tripType: state.tripType,
      airline: state.selectedFlight.airline.name,
      flightNumber: state.selectedFlight.flightNum,
      departure: state.selectedFlight.dep,
      arrival: state.selectedFlight.arr,
      duration: state.selectedFlight.duration,
      stops: state.selectedFlight.stops,
      flightClass: state.selectedClass.name,
      baseFare: state.selectedClass.price,
      addons,
      addonTotal,
      totalPrice,
      passenger: { ...state.passenger },
    };

    // Show page & confetti immediately, then save to Firestore
    renderConfirmation(totalPrice);
    showPage('page-confirm');
    spawnConfetti();

    const docId = await saveBookingToFirestore(bookingDoc);
    showFirebaseToast(!!docId);
  });
}

// ─── CONFIRMATION ─────────────────────────────────────────────────────────────
function renderConfirmation(totalPrice) {
  const fl = state.selectedFlight;
  const cls = state.selectedClass;
  const p = state.passenger;

  // If totalPrice not passed in, compute it (fallback)
  if (totalPrice === undefined) {
    totalPrice = cls.price;
    [{ id: 'addon-baggage', price: 1200 }, { id: 'addon-seat', price: 499 },
    { id: 'addon-insurance', price: 299 }, { id: 'addon-lounge', price: 999 },
    ].forEach(a => { const el = document.getElementById(a.id); if (el && el.checked) totalPrice += a.price; });
  }

  document.getElementById('confirm-details').innerHTML = `
    <div class="cd-row"><span>Booking Ref</span><span style="color:var(--gold);font-weight:700;">${state.bookingRef}</span></div>
    <div class="cd-row"><span>Passenger</span><span>${p.name}</span></div>
    <div class="cd-row"><span>Email</span><span>${p.email}</span></div>
    <div class="cd-row"><span>Mobile</span><span>${p.mobile}</span></div>
    <div class="cd-row"><span>Flight</span><span>${fl.airline.name} ${fl.flightNum}</span></div>
    <div class="cd-row"><span>Route</span><span>${state.from} → ${state.to}</span></div>
    <div class="cd-row"><span>Departure</span><span>${fl.dep} → ${fl.arr}</span></div>
    <div class="cd-row"><span>Class</span><span>${cls.name}</span></div>
    <div class="cd-row" style="margin-top:0.5rem;padding-top:0.5rem;border-top:1px solid rgba(255,255,255,0.08)"><span style="font-weight:600;">Total Paid</span><span style="color:var(--accent2);font-weight:700;font-size:1.1rem;">${fmtPrice(totalPrice)}</span></div>
  `;

  document.getElementById('new-search-btn').onclick = () => {
    // reset state
    state = {
      from: '', to: '', date: '', returnDate: '', passengers: '1 Adult',
      tripType: 'one-way', flights: [], selectedFlight: null,
      selectedClass: null, passenger: {}, bookingRef: '',
    };
    document.getElementById('from-city').value = '';
    document.getElementById('to-city').value = '';
    document.getElementById('passenger-form').reset();
    document.querySelectorAll('.class-chip').forEach(c => c.classList.remove('active'));
    document.querySelector('.class-chip[data-class="all"]').classList.add('active');
    showPage('page-search');
  };
}

// ─── CONFETTI ─────────────────────────────────────────────────────────────────
function spawnConfetti() {
  const area = document.getElementById('confetti-area');
  area.innerHTML = '';
  const colors = ['#6c63ff', '#00d4c8', '#f5c518', '#ff4d6d', '#a78bfa', '#ffffff'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left:${Math.random() * 100}%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      width:${rnd(6, 12)}px;
      height:${rnd(6, 14)}px;
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration:${(Math.random() * 2 + 1.5).toFixed(2)}s;
      animation-delay:${(Math.random() * 0.8).toFixed(2)}s;
    `;
    area.appendChild(piece);
  }
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSearch();
  initPassengerForm();
});
