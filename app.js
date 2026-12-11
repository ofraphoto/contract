/* עֹפרה צלמת · the app on the phone.
   The pages get her key from the link (#...). An app opened from the home screen has no link, so the key is
   kept on this phone after the first time, and put back into the address before the page starts. */
(function () {
  var S = 'ofra_key';
  try {
    var h = location.hash.slice(1);
    if (h) localStorage.setItem(S, h);
    else {
      var k = localStorage.getItem(S);
      if (k) history.replaceState(null, '', location.pathname + location.search + '#' + k);
    }
  } catch (e) {}
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  // asks for the link she uses to open the system: the first time in the app, or when the kept key is not right
  window.ofraAskKey = function (msg) {
    if (document.getElementById('appk')) return;
    var d = document.createElement('div');
    d.setAttribute('style', 'position:fixed;inset:0;z-index:99;background:#fbf8f3;display:flex;align-items:center;justify-content:center;padding:24px;font-family:-apple-system,Assistant,Arial,sans-serif;direction:rtl');
    d.innerHTML = '<div style="max-width:360px;width:100%;text-align:center">' +
      '<img src="icon-192.png" alt="" style="width:96px;height:96px;border-radius:22px">' +
      '<h2 style="margin:14px 0 6px;font-size:21px">' + (msg || 'כניסה ראשונה לאפליקציה') + '</h2>' +
      '<p style="color:#6f665e;margin:0 0 16px;font-size:15px">הדביקי כאן את הקישור שאיתו את נכנסת למערכת. צריך את זה רק פעם אחת בטלפון הזה.</p>' +
      '<input id="appk" dir="ltr" placeholder="https://ofraphoto.github.io/contract/home.html#..." style="width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:1px solid #e9e1d6;border-radius:12px;background:#fff">' +
      '<button id="appgo" style="margin-top:12px;width:100%;font-size:16px;font-weight:600;padding:12px;border:0;border-radius:12px;background:#2a2522;color:#fff">כניסה</button>' +
      '<p id="apperr" style="color:#b4533f;font-size:14px;min-height:20px"></p></div>';
    document.body.appendChild(d);
    document.getElementById('appgo').onclick = function () {
      var v = document.getElementById('appk').value.trim(), i = v.indexOf('#');
      var k = i >= 0 ? v.slice(i + 1) : v;
      if (i < 0 && /[\/:.]/.test(v)) { document.getElementById('apperr').textContent = 'בקישור הזה חסר החלק שאחרי הסימן #. צריך את הקישור המלא, זה שאיתו את נכנסת מהמחשב.'; return; }
      if (k.length < 6) { document.getElementById('apperr').textContent = 'זה לא נראה כמו הקישור למערכת'; return; }
      try { localStorage.setItem(S, k); } catch (e) {}
      location.replace(location.pathname + '#' + k); location.reload();
    };
  };
  if (location.hash || !/home\.html$|\/$/.test(location.pathname)) return;
  addEventListener('DOMContentLoaded', function () { window.ofraAskKey(); });
})();
