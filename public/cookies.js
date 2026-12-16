/* Pasica za piškotke – skupna za nakimeras.com, duetrs.si, elektrofurman.si
   Nastavitve: <script src="/cookies.js" data-accent="#..." data-bg="#..." data-fg="#..." data-policy="/zasebnost.html"></script>
   Skripte, ki potrebujejo soglasje, dodaj kot:
   <script type="text/plain" data-cc="analytics" src="..."></script>  (ali data-cc="marketing")
   Ponovno odpri nastavitve: element z atributom data-cc-open ali CC.open() */
(function () {
  var me = document.currentScript || {};
  var ds = (me.dataset) || {};
  var accent = ds.accent || '#1f8a8a', bg = ds.bg || '#ffffff', fg = ds.fg || '#1d1d1f';
  var policy = ds.policy || '/zasebnost.html';
  var KEY = 'cc_consent_v1';
  var state = null;
  try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }
  var listeners = [];

  function save(a, m) {
    state = { analytics: !!a, marketing: !!m, ts: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    apply();
    listeners.forEach(function (cb) { try { cb(state); } catch (e) {} });
    close();
  }

  function apply() {
    if (!state) return;
    document.querySelectorAll('script[type="text/plain"][data-cc]').forEach(function (s) {
      if (!state[s.getAttribute('data-cc')] || s.dataset.ccDone) return;
      s.dataset.ccDone = '1';
      var n = document.createElement('script');
      for (var i = 0; i < s.attributes.length; i++) {
        var at = s.attributes[i];
        if (at.name !== 'type' && at.name.indexOf('data-cc') !== 0) n.setAttribute(at.name, at.value);
      }
      if (!s.src) n.text = s.text;
      s.parentNode.insertBefore(n, s.nextSibling);
    });
  }

  var css = '' +
    '#cc-box{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:440px;background:' + bg + ';color:' + fg + ';' +
    'border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.28);padding:20px 20px 16px;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '#cc-box h3{margin:0 0 6px;font-size:16px;font-weight:700}' +
    '#cc-box p{margin:0 0 12px;opacity:.85}' +
    '#cc-box a{color:' + accent + ';text-decoration:underline}' +
    '#cc-box .cc-row{display:flex;gap:8px;flex-wrap:wrap}' +
    '#cc-box button{flex:1 1 auto;border:0;border-radius:999px;padding:10px 14px;font:600 14px system-ui,sans-serif;cursor:pointer}' +
    '#cc-box .cc-yes{background:' + accent + ';color:#fff}' +
    '#cc-box .cc-no{background:transparent;color:' + fg + ';box-shadow:inset 0 0 0 1.5px currentColor}' +
    '#cc-box .cc-set{background:transparent;color:' + fg + ';opacity:.75;text-decoration:underline;flex:0 0 100%;padding:6px}' +
    '#cc-box label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;cursor:pointer}' +
    '#cc-box label input{margin-top:3px;accent-color:' + accent + ';width:18px;height:18px;flex:none}' +
    '#cc-box label small{display:block;opacity:.7}' +
    '#cc-box .cc-opts{display:none;margin:4px 0 12px}' +
    '#cc-box.cc-open .cc-opts{display:block}' +
    '@media(min-width:640px){#cc-box{right:auto}}';

  var box = null;
  function build() {
    if (box) return box;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div');
    box.id = 'cc-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Nastavitve piškotkov');
    box.innerHTML =
      '<h3>Piškotki 🍪</h3>' +
      '<p>Nujne piškotke uporabljamo, da stran deluje. Z vašim soglasjem bi uporabili še piškotke za merjenje obiska in oglaševanje. Več v <a href="' + policy + '">politiki zasebnosti</a>.</p>' +
      '<div class="cc-opts">' +
      '<label><input type="checkbox" checked disabled> <span><b>Nujni</b><small>Košarica, prijava, vaša izbira glede piškotkov. Vedno vklopljeni.</small></span></label>' +
      '<label><input type="checkbox" id="cc-a"> <span><b>Analitični</b><small>Anonimna statistika obiska (npr. Google Analytics).</small></span></label>' +
      '<label><input type="checkbox" id="cc-m"> <span><b>Oglaševalski</b><small>Merjenje oglasov na Facebooku, Instagramu in Googlu.</small></span></label>' +
      '</div>' +
      '<div class="cc-row">' +
      '<button class="cc-no" type="button" data-a="no">Samo nujni</button>' +
      '<button class="cc-yes" type="button" data-a="yes">Sprejmi vse</button>' +
      '<button class="cc-set" type="button" data-a="set">Nastavitve</button>' +
      '</div>';
    box.addEventListener('click', function (e) {
      var a = e.target && e.target.getAttribute('data-a');
      if (a === 'yes') save(true, true);
      else if (a === 'no') save(false, false);
      else if (a === 'set') {
        if (box.classList.contains('cc-open')) save(box.querySelector('#cc-a').checked, box.querySelector('#cc-m').checked);
        else { box.classList.add('cc-open'); e.target.textContent = 'Shrani izbiro'; }
      }
    });
    document.body.appendChild(box);
    return box;
  }

  function open(withOptions) {
    var b = build();
    b.style.display = 'block';
    b.querySelector('#cc-a').checked = !!(state && state.analytics);
    b.querySelector('#cc-m').checked = !!(state && state.marketing);
    var setBtn = b.querySelector('.cc-set');
    if (withOptions) { b.classList.add('cc-open'); setBtn.textContent = 'Shrani izbiro'; }
    else { b.classList.remove('cc-open'); setBtn.textContent = 'Nastavitve'; }
  }
  function close() { if (box) box.style.display = 'none'; }

  window.CC = {
    open: function () { open(true); },
    get: function () { return state; },
    allowed: function (cat) { return !!(state && state[cat]); },
    on: function (cb) { listeners.push(cb); if (state) cb(state); }
  };

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-cc-open]');
    if (t) { e.preventDefault(); open(true); }
  });

  function init() { if (state) apply(); else open(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
