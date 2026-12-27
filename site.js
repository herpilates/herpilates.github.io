// Public contact link, e.g. "https://wa.me/9725..." or "mailto:...". Empty = buttons lead to the calculator.
const CONTACT = "mailto:herpilates.il@gmail.com?subject=%D7%A8%D7%95%D7%A6%D7%94%20%D7%9C%D7%A4%D7%AA%D7%95%D7%97%20%D7%A7%D7%91%D7%95%D7%A6%D7%AA%20%D7%A4%D7%99%D7%9C%D7%90%D7%98%D7%99%D7%A1";
if (CONTACT) document.querySelectorAll('[data-contact]').forEach(a => { a.href = CONTACT; a.textContent = 'בואי נדבר על הקבוצה שלך'; });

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
