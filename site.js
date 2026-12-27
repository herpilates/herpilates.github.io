// Contact pop-up. Sends to the brand's Google Form; the reply from Google can't be read, so email stays on offer.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeZG4cLSzqzYRUFzKEo9UUBHTK6SHUEeTzBdt-mbOUR-RZnaA/formResponse', FIELD = 'entry.1275015651', MAIL = 'herpilates.il@gmail.com';
// ?from=ig on a link tells us which channel brought her. Kept for this tab only.
let from = (new URLSearchParams(location.search).get('from') || '').replace(/[^\w-]/g, '').slice(0, 30);
try { from ? sessionStorage.setItem('from', from) : from = sessionStorage.getItem('from') || ''; } catch {}
const talk = document.getElementById('talk'), lead = document.getElementById('lead'), sent = document.getElementById('sent');
if (talk && talk.showModal) {
  document.querySelectorAll('[data-contact]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lead.hidden = false; sent.hidden = true; if (a.dataset.stage) lead.stage.selectedIndex = +a.dataset.stage; if (a.dataset.note) lead.note.value = a.dataset.note; talk.showModal(); }));
  talk.querySelector('.x').onclick = () => talk.close();
  talk.addEventListener('click', e => { if (e.target === talk) talk.close(); });
  lead.onsubmit = async e => {
    e.preventDefault();
    const d = new FormData(lead), btn = lead.querySelector('.btn');
    if (d.get('website')) return talk.close();
    const text = `שם: ${d.get('name')}\nקשר: ${d.get('reach')}\nמצב: ${d.get('stage')}\nהודעה: ${d.get('note') || '-'}\nעמוד: ${location.pathname}${from ? '\nמקור: ' + from : ''}`;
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

// "Where are you today?" tabs.
const tabs = [...document.querySelectorAll('[role=tab]')];
const pick = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
tabs.forEach((t, i) => {
  t.onclick = () => pick(t);
  t.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); };
});

// Readiness check: each "yes" fills a mat; the first "no" becomes the next step.
const box = document.getElementById('check');
if (box) {
  const Q = [
    ['את יודעת להגיד במשפט אחד למי הקבוצה?', 'לבחור קהל אחד', 'כתבי משפט אחד: ״קבוצה ל… שנמצאות ב… בשעה…״. ״לכולן״ לא נחשב.', 'guide.html', 'איך בוחרים קהל'],
    ['יש יום ושעה שהקהל הזה באמת פנוי בהם?', 'לבדוק את השעה', 'שאלי חמש נשים מהקהל איזו משתי שעות נוחה להן יותר.', 'invite.html', 'הזמנה עם יום ושעה'],
    ['את יודעת איפה תלמדי וכמה זה עולה?', 'למצוא מקום לשעה אחת', 'חפשי חדר לפי שעה, ואל תחתמי על תקופה לפני שיש נרשמות.', 'studio-rental.html', 'מה לשאול לפני ששוכרים'],
    ['קבעת מחיר שמכסה את החדר ואת השכר שלך?', 'לקבוע מחיר', 'הזיני חדר, שכר ומקומות, וראי כמה מתאמנות צריך.', 'calculator.html', 'למחשבון'],
    ['יש לך עשרים נשים שאפשר להזמין אישית?', 'לבנות רשימה ראשונה', 'עברי על מי שכבר שאלה אותך על פילאטיס, ובקשי ממנהלת קבוצה אחת רשות לפרסם.', 'get-clients.html', 'הודעות מוכנות'],
    ['שש מהן כבר אישרו גם שעה וגם מחיר?', 'לקבל שישה ״כן״ ברורים', 'שלחי את ההזמנה. ״נשמע מעניין״ עוד לא נספר.', 'invite.html', 'ליצירת ההזמנה'],
    ['יש לך ביטוח ותעודה בתוקף?', 'לסגור ביטוח', 'בקשי הצעה מחברת ביטוח, ובדקי שהיא מכסה את המקום ואת סוג השיעור.', 'insurance-tax-law.html', 'ביטוח, תעודה ומס'],
    ['ברור איך משלמים ומה קורה כשמבטלים?', 'לשלוח מדיניות ביטול', 'שלחי אותה לפני התשלום הראשון.', 'tools.html#policy', 'נוסח להעתקה']];
  let a = [];
  const row = () => `<div class="slots" aria-hidden="true">${Q.map((_, i) => `<i class="${a[i] === true ? 'on' : a[i] === false ? 'no' : ''}"></i>`).join('')}</div>`;
  const draw = focus => {
    const i = a.length;
    if (i < Q.length) {
      box.innerHTML = `${row()}<p class="soft">שאלה ${i + 1} מתוך ${Q.length}</p><h2 tabindex="-1">${Q[i][0]}</h2><button type="button" class="btn" data-a="1">כן</button><button type="button" class="btn ghost" data-a="0">עוד לא</button>${i ? '<button type="button" class="back">חזרה</button>' : ''}`;
    } else {
      const yes = a.filter(Boolean).length, miss = Q.filter((_, k) => !a[k]), f = miss[0];
      const head = !f ? 'את מוכנה. קבעי תאריך.' : yes >= 5 ? 'את קרובה מאוד.' : yes >= 2 ? 'יש לך התחלה טובה.' : 'מתחילים מצעד אחד קטן.';
      box.innerHTML = `${row()}<p class="soft">${yes} מתוך ${Q.length} מוכנים</p><h2 tabindex="-1">${head}</h2>` + (f
        ? `<div class="next-step"><h3>הצעד הבא: ${f[1]}</h3><p>${f[2]}</p><a href="${f[3]}">${f[4]}</a></div>${miss.length > 1 ? `<p><b>אחר כך:</b> ${miss.slice(1).map(m => m[1]).join(', ')}.</p>` : ''}`
        : '<p>יש קהל, שעה, מקום ומחיר, ושש אישרו. שלחי קישור לתשלום עוד היום.</p><p><a href="get-clients.html">הודעות לשיעור הראשון ולאחריו</a></p>')
        + '<button type="button" class="btn" id="ask">רוצה שנעשה את זה איתך?</button><button type="button" class="back">שינוי התשובה האחרונה</button>';
      document.getElementById('ask').onclick = () => { lead.hidden = false; sent.hidden = true; lead.note.value = f ? `עשיתי את הבדיקה: ${yes} מתוך ${Q.length}. חסר לי: ${miss.map(m => m[1]).join(', ')}.` : 'עשיתי את הבדיקה, והכול מוכן.'; talk.showModal(); };
    }
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { a.push(b.dataset.a === '1'); draw(true); });
    const back = box.querySelector('.back'); if (back) back.onclick = () => { a.pop(); draw(true); };
    if (focus) box.querySelector('h2').focus({ preventScroll: true });
  };
  draw();
}

// Invitation maker.
const inv = document.getElementById('inv');
if (inv) {
  const OPEN = { friends: 'היי, אני פותחת קבוצת פילאטיס מזרן קטנה למתחילות, וחשבתי עלייך.', office: 'היי, רוצה לפתוח קבוצת פילאטיס מזרן לעובדות הבניין.', parents: 'היי, פותחת קבוצת פילאטיס מזרן להורים מהאזור.', hood: 'היי שכנות, פותחת קבוצת פילאטיס מזרן קטנה ליד הבית.' };
  const make = () => {
    const d = Object.fromEntries(new FormData(inv)), n = +d.min || 6;
    const t = `${OPEN[d.who]}\n\nיום ${d.day}${d.time ? ' ב־' + d.time : ''}${d.place.trim() ? ', ' + d.place.trim() : ''}\n${d.price ? d.price + ' ₪ לשיעור' : 'מחיר: יתעדכן'}${d.max ? ', עד ' + d.max + ' משתתפות' : ''}\n\nהקבוצה עוד לא סגורה. היא נפתחת כש${n === 1 ? 'תהיה נרשמת אחת' : 'יהיו ' + n + ' נרשמות'}.\nהשעה והמחיר מתאימים לך? כתבי לי ״כן״, ואעדכן ברגע שנפתחת.`;
    document.querySelector('#invout p').textContent = t;
    document.getElementById('wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
  };
  inv.oninput = make; inv.onsubmit = e => e.preventDefault(); make();
}
