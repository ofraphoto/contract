// עֹפרה צלמת · "דורש טיפול": one list, shared by the home screen and the events screen.
// Uses from the page: daysTo, TODAY, DELIVERY, isDelivered.
const AUTO_START = '2026-12-01';                    // the Mac automation runs for weddings from this date
const COPIED_UNTIL = '2026-12-08';
const PROJECT_DAYS = 30;
// the day the gallery is due: a small shoot a month after it, a wedding DELIVERY days after it
function dueDate(e) { const d = new Date(e.date + 'T12:00:00'); d.setDate(d.getDate() + (e.project ? PROJECT_DAYS : DELIVERY)); return d.toISOString().slice(0, 10); }                            // a small shoot (Tomato in the calendar): the gallery within a month

// what a small shoot needs from her
function projIssues(e) {
  const n = daysTo(e.date), m = e.manual, out = [];
  if (e.tentative && !e.past) return out;
  if (!e.past && !m.deposit && n <= 14) out.push({ lvl: n <= 3 ? 'err' : 'warn', t: 'לבדוק שהמקדמה הועברה' });
  if (m.deposit && !m.receiptDeposit) out.push({ lvl: 'warn', t: 'לשלוח קבלה על המקדמה' });
  if (e.past && !isDelivered(e)) {
    const left = PROJECT_DAYS + n;
    if (left < 0) out.push({ lvl: 'err', t: 'עבר המועד לשליחת הגלריה (' + (-left) + ' ימים)' });
    else if (left <= 10) out.push({ lvl: left <= 5 ? 'err' : 'warn', t: 'נשארו ' + left + ' ימים לשליחת הגלריה' });
  }
  if (e.past && !m.paid && n <= -1) out.push({ lvl: n <= -7 ? 'err' : 'warn', t: 'היתרה עדיין לא שולמה' });   // as in a wedding
  if (m.paid && !m.receiptFinal) out.push({ lvl: 'warn', t: 'לשלוח קבלה על היתרה' });
  return out;
}                  // she confirmed: the cards of every wedding until this day were copied

// the second shooter's name, and the price with VAT or not ("1,500 ₪ + מע"מ")
function secondPay(e) {
  const s = String(e.secondInfo || (e.form && e.form.second) || e.secondName || '');
  const p = String(e.secondInfo || (e.form && e.form.second) || '').match(/(\d[\d,]*)\s*(.*)$/);
  return { name: s.replace(/[\d+,.₪].*$/, '').trim(), price: p ? Number(p[1].replace(/,/g, '')).toLocaleString('en-US') + ' ₪' + (p[2] ? ' ' + p[2].trim() : '') : '' };
}
// her custom (29.12): every wedding whose contract is signed from this day on gets a "לחיים" 🥂 (from 20.12: טוהר וידידיה and ליה ויהודה too)
const CHEERS_FROM = '2026-12-20';
function cheersOn(e) {
  const m = e.manual || {};
  const s = String((e.contract && e.contract.status === 'signed' && e.contract.signedAt) || m.paper || '').slice(0, 10);
  return !e.project && s >= CHEERS_FROM ? s : '';
}
function issues(e) {
  if (e.project) return projIssues(e);
  const n = daysTo(e.date), m = e.manual, out = [];
  if (e.form && e.form.date && e.form.date !== e.date)
    out.push({ lvl: 'err', t: 'בטופס התאריך הוא ' + e.form.date.split('-').reverse().join('.') + ' וביומן ' + e.date.split('-').reverse().join('.') });
  if (e.contract && e.contract.date && e.contract.date !== e.date)
    out.push({ lvl: 'err', t: 'בחוזה התאריך הוא ' + e.contract.date.split('-').reverse().join('.') + ' וביומן ' + e.date.split('-').reverse().join('.') });
  if (e.past && n <= -1 && !isDelivered(e) && !m.taste && !(e.taste && e.taste.views > 0))   // from the day after the wedding until sent
    out.push({ lvl: n <= -7 ? 'err' : 'warn', t: e.taste ? 'הטעימה עלתה, עוד לא נצפתה' : 'לשלוח טעימה' });
  if (!e.past) {
    if (e.tentative) return out;
    if (e.form && !e.contract && !m.paper) out.push({ lvl: 'warn', t: 'מילאו את הטופס, אפשר להשלים מחיר ולשלוח חוזה' });
    // a questionnaire link was sent: an open task until they fill it; a contract: an open task until it is signed
    if (!e.contract && !m.paper) { if (e.offer) out.push({ lvl: n <= 30 ? 'err' : 'warn', t: 'הזוג עוד לא מילא את השאלון' }); else if (n <= 90) out.push({ lvl: n <= 30 ? 'err' : 'warn', t: 'אין עדיין חוזה' }); }
    else if (e.contract && e.contract.status !== 'signed') out.push({ lvl: n <= 30 ? 'err' : 'warn', t: 'הזוג עוד לא חתם על החוזה' });
    if (e.contract && e.contract.comment) out.push({ lvl: 'err', t: 'הזוג כתב על החוזה: ' + e.contract.comment });
    if (((e.contract && e.contract.status === 'signed') || m.paper) && !m.deposit) out.push({ lvl: 'warn', t: 'לבדוק שהמקדמה הועברה' });
    if (!m.call && n <= 30) out.push({ lvl: n <= 7 ? 'err' : 'warn', t: 'שיחת תיאום עוד לא התקיימה' });
    // from the moment the wedding is closed: a task until a second shooter is set
    if (!(e.secondInfo || (e.form && e.form.second) || e.secondName)) out.unshift({ lvl: 'err', sec: true, t: 'לסגור צלם שני' });   // very urgent: first
    if (m.deposit && !m.receiptDeposit) out.push({ lvl: 'warn', t: 'לשלוח קבלה על המקדמה' });
    if (cheersOn(e) && !m.cheers) out.push({ lvl: 'warn', t: 'להרים כוסית לחיים 🥂' });
  } else if (!isDelivered(e)) {
    if (e.mac && e.mac.stuck) out.push({ lvl: 'err', t: 'נתקע במחשב: ' + e.mac.stuck });
    const left = DELIVERY + n;
    if (left < 0) out.push({ lvl: 'err', t: 'עבר המועד לשליחת הגלריה (' + (-left) + ' ימים)' });
    else if (left <= 14) out.push({ lvl: left <= 7 ? 'err' : 'warn', t: 'נשארו ' + left + ' ימים לשליחת הגלריה' });
    // only weddings the Mac automation follows, and only while there is no taste or gallery yet
    if (!e.mac && !e.taste && !m.taste && !e.gallery && e.date >= AUTO_START && e.date > COPIED_UNTIL && n <= -2) out.push({ lvl: 'warn', t: 'הכרטיסים עוד לא הועתקו למחשב' });
    if (!m.paid && n <= -1) out.push({ lvl: n <= -7 ? 'err' : 'warn', t: 'היתרה עדיין לא שולמה' });
    if (m.paid && !m.receiptFinal) out.push({ lvl: 'warn', t: 'לשלוח קבלה על היתרה' });
    if (e.gallery && !e.gallery.views && daysTo(e.gallery.created) <= -2) out.push({ lvl: 'warn', t: 'הגלריה עלתה ל-wfolio ועוד לא נצפתה. נשלחה לזוג?' });
  }
  // the album: once ordered (Liel's e-mail, or by hand), the couple pays for it and gets its receipt
  if (e.past && (e.liel || m.albumOrdered)) {
    if (!m.albumPaid) out.push({ lvl: 'warn', t: 'לקבל תשלום על האלבומים' });
    else if (!m.albumReceipt) out.push({ lvl: 'warn', t: 'לשלוח קבלה על האלבומים' });
  }
  // after the wedding: paying the second shooter and getting their receipt stay open until ticked (after the couple's balance)
  if (e.past && e.date >= AUTO_START) {
    const sp = secondPay(e);
    if (!m.secondPaid) out.push({ lvl: n <= -7 ? 'err' : 'warn', t: (sp.name ? 'לשלם ל' + sp.name : 'לשלם לצלם השני') + (sp.price ? ' · ' + sp.price : '') });
    if (!m.secondReceipt) out.push({ lvl: 'warn', t: 'לקבל קבלה מ' + (sp.name || 'הצלם השני') });
  }
  return out;
}

// the album list: an ordered album waiting for its payment / receipt is a to-do line too
function albumTodo(d) {
  return ((d && d.albumWait) || []).filter(x => x.ordered && !x.albumReceipt).map(x => ({ e: { id: 'aw:' + x.id, name: x.name, title: x.name, notes: [], form: null, manual: {}, date: x.date },
    lvl: 'warn', t: x.albumPaid ? 'לשלוח קבלה על האלבומים' : 'לקבל תשלום על האלבומים' }));
}
// a questionnaire link the couple has not filled yet: a line of its own in the to-do list
function offerName(o) { const nm = [o.bride, o.groom].map(s => String(s || '').trim().split(/\s+/)[0]).filter(Boolean); return nm.length === 2 ? nm[0] + ' ו' + nm[1] : (nm[0] || 'זוג חדש'); }
function offerTodo(d) {
  return ((d && d.offerCards) || []).map(o => ({ e: { id: 'offer:' + o.token, name: offerName(o), title: offerName(o), notes: [], form: null, manual: {}, date: o.date || '' },
    lvl: 'warn', t: 'הזוג עוד לא מילא את השאלון' + (o.date ? '' : ' · עוד אין תאריך') }));
}

/** The to-do list: one line per wedding (upcoming, and after the wedding until the gallery is sent). */
function todoItems(ev) {
  const upcoming = ev.filter(e => !e.past && !e.tentative).sort((a, b) => a.date.localeCompare(b.date) || String(a.time || '').localeCompare(String(b.time || '')));
  const after = ev.filter(e => e.past && !isDelivered(e)).sort((a, b) => dueDate(a).localeCompare(dueDate(b)));
  // gallery sent, album ordered: until the album's payment and receipt
  const albumOpen = ev.filter(e => e.past && isDelivered(e) && !e.project && (e.liel || (e.manual && e.manual.albumOrdered)) && !(e.manual && e.manual.albumReceipt));
  const items = [];
  [...upcoming, ...after, ...albumOpen].forEach(e => { const is = issues(e); if (is.length)
    items.push({ e, sec: is.some(i => i.sec), lvl: is.some(i => i.lvl === 'err') ? 'err' : 'warn', t: is.map(i => i.t).join(' · ') }); });
  // weddings without a second shooter at the top, then the urgent ones
  items.sort((a, b) => ((b.sec ? 1 : 0) - (a.sec ? 1 : 0)) || ((a.lvl === 'err' ? 0 : 1) - (b.lvl === 'err' ? 0 : 1)));
  return items;
}
