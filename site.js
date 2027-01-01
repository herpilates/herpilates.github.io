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

// The invitation text, shared by the invitation maker and the launch plan.
const OPEN = { friends: 'היי, אני פותחת קבוצת פילאטיס מזרן קטנה למתחילות, וחשבתי עלייך.', office: 'היי, רוצה לפתוח קבוצת פילאטיס מזרן לעובדות הבניין.', parents: 'היי, פותחת קבוצת פילאטיס מזרן להורים מהאזור.', hood: 'היי שכנות, פותחת קבוצת פילאטיס מזרן קטנה ליד הבית.' };
const inviteText = (d, n) => `${OPEN[d.who]}\n\nיום ${d.day}${d.time ? ' ב־' + d.time : ''}${d.place.trim() ? ', ' + d.place.trim() : ''}\n${d.price ? d.price + ' ₪ לשיעור' : 'מחיר: יתעדכן'}${d.max ? ', עד ' + d.max + ' משתתפות' : ''}\n\nהקבוצה עוד לא סגורה. היא נפתחת כש${n === 1 ? 'תהיה נרשמת אחת' : 'יהיו ' + n + ' נרשמות'}.\nהשעה והמחיר מתאימים לך? כתבי לי ״כן״, ואעדכן ברגע שנפתחת.`;
const inv = document.getElementById('inv');
if (inv) {
  const make = () => {
    const d = Object.fromEntries(new FormData(inv)), t = inviteText(d, +d.min || 6);
    document.querySelector('#invout p').textContent = t;
    document.getElementById('wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
  };
  inv.oninput = make; inv.onsubmit = e => e.preventDefault(); make();
}

// Launch plan: counts back from the first class. Demand first, then payment, then the room.
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function launchPlan(d, today) {
  const num = k => Math.max(0, +d[k] || 0), x = { price: num('price'), places: Math.max(1, Math.floor(num('places'))), room: num('room'), pay: num('pay'), vat: num('vat'), fee: 1.5 };
  const r = need(x), first = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7 * (+d.weeks || 3));
  while (first.getDay() !== DAYS.indexOf(d.day)) first.setDate(first.getDate() + 1);
  // A deadline never lands on Shabbat: it moves to the Friday before.
  const at = n => { const t = new Date(first); t.setDate(t.getDate() + n); if (t.getDay() === 6) t.setDate(t.getDate() - 1); return `יום ${DAYS[t.getDay()]}, ${t.getDate()} ב${MONTHS[t.getMonth()]}`; };
  if (!r.min || !r.fits) {
    const keep = 1 / (1 + x.vat / 100) - x.fee / 100;
    return { ok: false, price: Math.ceil(r.cost / x.places / keep), room: Math.floor(x.places * Math.max(0, r.net) - x.pay), x, r };
  }
  const some = Math.min(3, r.min), women = n => n === 1 ? 'מתאמנת אחת' : n + ' מתאמנות';
  return { ok: true, x, r, women, head: `יום ${d.day}${d.time ? ' ב־' + d.time : ''}`, first: at(0), invite: inviteText({ ...d, place: d.place || '', max: x.places, price: x.price }, r.min), steps: [
    [at(-11), 'רשימה של עשרים נשים מהקהל, ושני מקומות אפשריים. בלי להתחייב לחדר.', ''],
    [at(-7), 'ההזמנה נשלחה, ואת יודעת מי אישרה גם שעה וגם מחיר.', some === 1 ? 'יש לפחות אישור אחד' : `לפחות ${some} אישרו`],
    [at(-3), 'קישור לתשלום, מדיניות ביטול וביטוח. סוגרים חדר רק אחרי התשלומים.', r.min === 1 ? 'מתאמנת אחת שילמה' : r.min + ' שילמו'],
    [at(-1), 'תזכורת עם שעה, כתובת ומה להביא.', ''],
    [at(0), 'השיעור הראשון. בסוף אומרים מתי השני, ושולחים קישור באותו ערב.', ''],
    [at(7), 'השיעור השני. בודקים מי חזרה, וכותבים למי שלא.', 'לפחות חצי נרשמו שוב']] };
}
const pl = document.getElementById('pl');
if (pl) {
  const out = document.getElementById('plout'); let p, note;
  const talkAbout = () => { lead.hidden = false; sent.hidden = true; lead.note.value = note; talk.showModal(); };
  const draw = () => {
    const d = Object.fromEntries(new FormData(pl)); p = launchPlan(d, new Date());
    const who = pl.elements.who.selectedOptions[0].textContent, where = d.place.trim();
    const base = `${who}, יום ${d.day}${d.time ? ' ב־' + d.time : ''}${where ? ', ' + where : ''}. ${p.x.price} ₪ לשיעור, ${p.x.places} מקומות, חדר ב־${p.x.room} ₪.`;
    if (!p.ok) {
      note = `בניתי תוכנית: ${base} המספרים עוד לא מכסים את השיעור.`;
      out.innerHTML = `<div class="note"><h2>במספרים האלה כדאי לחכות עם הפתיחה</h2><p>גם קבוצה מלאה לא מכסה את החדר ואת השכר שלך. מה אפשר לשנות:</p><ul><li>מחיר של ${p.price} ₪ לשיעור, באותו חדר.</li>${p.room > 0 ? `<li>חדר שעולה עד ${p.room} ₪ לשיעור, באותו מחיר.</li>` : ''}<li>מקום עם יותר מזרנים, או שכר נמוך יותר בחודש הראשון.</li></ul></div><button type="button" class="btn" id="plask">רוצה שנמצא יחד פתרון?</button>`;
    } else {
      note = `בניתי תוכנית: ${base} צריך לפחות ${p.women(p.r.min)}. שיעור ראשון: ${p.first}.`;
      out.innerHTML = `<div class="launch"><h2>${p.head}</h2><p><b>שיעור ראשון: ${p.first}.</b></p><p>צריך לפחות ${p.women(p.r.min)} כדי לכסות את החדר ואת השכר שלך. בקבוצה מלאה יישארו לך כ־${Math.round(p.r.full)} ₪ אחרי החדר.</p><ol>${p.steps.map(s => `<li><b>${s[0]}</b><span>${s[1]}</span>${s[2] ? `<span class="go">ממשיכים אם: ${s[2]}</span>` : ''}</li>`).join('')}</ol></div><h3>ההזמנה לשליחה</h3><div class="msg"><p style="white-space:pre-line">${esc(p.invite)}</p><a href="https://wa.me/?text=${encodeURIComponent(p.invite)}" target="_blank" rel="noopener">פתיחה בוואטסאפ</a></div><div class="acts"><button type="button" class="btn" id="plask">רוצה שנבצע אותה איתך?</button><button type="button" class="plain" id="plcopy">העתקת התוכנית</button><button type="button" class="plain" id="plprint">הדפסה</button></div><p class="soft">על ההקמה משלמים 490 ₪, רק אחרי ששש מתאמנות שילמו לך.</p>`;
      document.getElementById('plprint').onclick = () => print();
      document.getElementById('plcopy').onclick = async e => {
        const b = e.currentTarget, text = `${base}\nשיעור ראשון: ${p.first}. מינימום: ${p.women(p.r.min)}.\n\n${p.steps.map(s => `${s[0]}: ${s[1]}${s[2] ? ' ממשיכים אם: ' + s[2] + '.' : ''}`).join('\n')}\n\nההזמנה:\n${p.invite}`;
        try { await navigator.clipboard.writeText(text); b.textContent = 'הועתק'; } catch { b.textContent = 'ההעתקה לא הצליחה'; } setTimeout(() => b.textContent = 'העתקת התוכנית', 2000);
      };
    }
    document.getElementById('plask').onclick = talkAbout;
  };
  pl.oninput = draw; pl.onsubmit = e => e.preventDefault(); draw();
}
