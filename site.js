// Contact pop-up. Sends to the brand's Google Form; the reply from Google can't be read, so email stays on offer.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeZG4cLSzqzYRUFzKEo9UUBHTK6SHUEeTzBdt-mbOUR-RZnaA/formResponse', FIELD = 'entry.1275015651', MAIL = 'herpilates.il@gmail.com';
const talk = document.getElementById('talk'), lead = document.getElementById('lead'), sent = document.getElementById('sent');
if (talk && talk.showModal) {
  document.querySelectorAll('[data-contact]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lead.hidden = false; sent.hidden = true; talk.showModal(); }));
  talk.querySelector('.x').onclick = () => talk.close();
  talk.addEventListener('click', e => { if (e.target === talk) talk.close(); });
  lead.onsubmit = async e => {
    e.preventDefault();
    const d = new FormData(lead), btn = lead.querySelector('.btn');
    if (d.get('website')) return talk.close();
    const text = `שם: ${d.get('name')}\nקשר: ${d.get('reach')}\nמצב: ${d.get('stage')}\nהודעה: ${d.get('note') || '-'}\nעמוד: ${location.pathname}`;
    btn.disabled = true; btn.textContent = 'שולחת...';
    let ok = true;
    try { await fetch(FORM, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [FIELD]: text }) }); } catch { ok = false; }
    btn.disabled = false; btn.textContent = 'שליחה';
    const mail = `<a href="mailto:${MAIL}?body=${encodeURIComponent(text)}" dir="ltr">${MAIL}</a>`;
    sent.innerHTML = ok ? `<h2>תודה, קיבלנו.</h2><p>נחזור אלייך בפרטים שהשארת. רוצה להוסיף משהו? ${mail}</p>` : `<h2>השליחה לא הצליחה.</h2><p>כתבי לנו ישירות: ${mail}</p>`;
    lead.hidden = ok; sent.hidden = false; if (ok) lead.reset();
  };
}

// Copy button on ready-made messages.
document.querySelectorAll('.msg').forEach(m => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'העתקה'; m.append(b);
  b.onclick = async () => { try { await navigator.clipboard.writeText(m.querySelector('p').textContent); b.textContent = 'הועתק'; } catch { b.textContent = 'סמני והעתיקי'; } setTimeout(() => b.textContent = 'העתקה', 2000); };
});

// The room: tap a mat to fill or empty a place. Six filled places = the group opens.
const mats = [...document.querySelectorAll('.mat')], tally = document.getElementById('tally');
if (mats.length) {
  const count = () => mats.filter(m => m.getAttribute('aria-pressed') === 'true').length;
  const show = () => {
    const n = count();
    const head = n === 0 ? 'החדר ריק' : n === 1 ? 'מתאמנת אחת' : n + ' מתאמנות';
    tally.innerHTML = `<b class="big">${head}</b><span>${n >= 6 ? 'הקבוצה נפתחת. רק עכשיו משלמים לנו על ההקמה.' : 'הקבוצה עוד לא נפתחה, אז לא שילמת לנו.'}</span>`;
  };
  let timers = [];
  mats.forEach(m => m.onclick = () => {
    timers.forEach(clearTimeout); timers = [];
    m.setAttribute('aria-pressed', m.getAttribute('aria-pressed') !== 'true'); show();
  });
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const order = mats.filter(m => m.getAttribute('aria-pressed') === 'true').sort((a, b) => a.dataset.o - b.dataset.o);
    order.forEach(m => m.setAttribute('aria-pressed', 'false'));
    timers = order.map((m, i) => setTimeout(() => { m.setAttribute('aria-pressed', 'true'); show(); }, 500 + i * 420));
  }
  show();
}

// Calculator, on the home page and on its own page.
const form = document.getElementById('f');
if (form) {
  const val = (id, d) => { const e = document.getElementById(id); return e ? Math.max(0, +e.value || 0) : d; };
  const draw = () => {
    const r = need({ price: val('price'), places: Math.floor(val('places')), room: val('room'), pay: val('pay'), vat: val('vat', 0), fee: val('fee', 1.5) });
    document.getElementById('out').innerHTML = r.min === null ? '<b>חסר מחיר</b>הזיני מחיר לשיעור.'
      : `<b>${r.min === 1 ? 'מתאמנת אחת' : r.min + ' מתאמנות'}</b>` + (r.fits ? `זה המינימום בכל שיעור. בקבוצה מלאה יישארו לך כ־${Math.round(r.full)} ₪ אחרי החדר.` : 'זה יותר מהמקומות שיש לך. כדאי לבדוק חדר זול יותר, מחיר אחר או קבוצה גדולה יותר.');
  };
  form.oninput = draw; form.onsubmit = e => e.preventDefault(); draw();
}
