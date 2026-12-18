// Basic Consent Mode: no Google library, analytics cookies or queued actions before opt-in.
(() => {
  if (location.origin !== 'https://auma.life' || window.aumaAnalyticsLoaded) return;
  window.aumaAnalyticsLoaded = true;

  const id = 'G-C7ZYDZ8G5Y';
  const key = 'auma.analytics.v1';
  const disable = 'ga-disable-' + id;
  const lifetime = 180 * 86400000;
  let active = false;
  let started = false;
  let expires = 0;
  window[disable] = true;

  function readChoice() {
    try {
      const entry = JSON.parse(localStorage.getItem(key));
      if (entry?.until > Date.now() && typeof entry.allow === 'boolean') return entry;
    } catch { /* Storage blocked: ask again next visit. */ }
    return null;
  }

  function clearCookies() {
    for (const name of ['_ga', '_ga_C7ZYDZ8G5Y']) {
      for (const domain of ['', '; Domain=auma.life']) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + domain;
      }
    }
  }

  const panel = document.createElement('aside');
  panel.lang = 'he';
  panel.dir = 'rtl';
  panel.setAttribute('aria-label', 'הגדרות פרטיות');
  panel.style.cssText = 'position:relative;z-index:3;text-align:center;font:14px/1.5 system-ui;color:#392c20';
  panel.innerHTML = `
    <div style="background:#fffaf2;padding:10px 14px;border-bottom:1px solid #d8b554">
      אנו משתמשים בעוגיות לצורך ניתוח ושיפור האתר.
      <details style="max-width:38rem;margin:4px auto">
        <summary style="cursor:pointer;text-decoration:underline">פרטים על פרטיות</summary>
        רק לאחר אישור יופעל Google Analytics. עוגיות ומזהה דפדפן משמשים למדידת ביקורים,
        מקורות תנועה, סוגי מכשירים, מיקום משוער ולחיצות על כפתורי קשר.
        אפשר לסרב ולהמשיך להשתמש באתר. הבחירה נשמרת בדפדפן ל־180 יום וניתן לשנות אותה
        בהגדרות הפרטיות בתחתית הדף. ביטול ההסכמה מפסיק את המדידה ומסיר את עוגיות המדידה של האתר.
      </details>
      <div><button type="button">אישור</button> <button type="button">סירוב</button></div>
    </div>
    <button type="button" aria-expanded="false">הגדרות פרטיות</button>`;
  const [notice, settings] = panel.children;
  const [accept, reject] = notice.querySelectorAll('button');
  for (const button of [accept, reject, settings]) {
    button.style.cssText = 'font:inherit;color:inherit;background:#fffaf2;cursor:pointer;min-height:44px;min-width:96px;margin:4px;border-radius:22px;border:1px solid #ad8736';
  }

  function render(show, firstVisit = false) {
    notice.hidden = !show;
    if (!show) notice.querySelector('details').open = false;
    settings.hidden = show;
    settings.setAttribute('aria-expanded', String(show));
    panel.style.paddingBottom = firstVisit ? '0' : 'calc(150px + env(safe-area-inset-bottom, 0px))';
    if (firstVisit) document.body.prepend(panel);
    else document.body.append(panel);
  }

  function apply(entry) {
    const allow = entry?.allow === true;
    active = allow;
    expires = entry?.until || 0;
    window[disable] = !allow;
    if (!allow) {
      clearCookies();
      // Unload the already running library, including its automatic listeners.
      if (started) { location.reload(); return; }
    } else if (!started) {
      started = true;
      start();
    }
    render(!entry, !entry);
  }

  function choose(allow) {
    const entry = { allow, until: Date.now() + lifetime };
    try { localStorage.setItem(key, JSON.stringify(entry)); } catch { /* Page only. */ }
    apply(entry);
  }
  accept.onclick = () => choose(true);
  reject.onclick = () => choose(false);
  settings.onclick = () => { render(true); reject.focus(); };
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(readChoice()); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && expires && Date.now() >= expires) apply(null);
  });
  apply(readChoice());

  function start() {
    const page = new URL(document.querySelector('link[rel="canonical"]').href);
    const pageType = page.pathname === '/' ? 'home' : page.pathname.split('.')[0].slice(1);
    // Keep ad identifiers, search terms, messages and arbitrary text out of GA.
    // Extend this vocabulary only with public campaign labels.
    const allowed = {
      utm_source: /^(google|bing|facebook|instagram|telegram|whatsapp|meta|offline|newsletter|fb|ig|partner_name)$/i,
      utm_medium: /^(cpc|ppc|social|paid[_-]social|organic|referral|email|messaging|qr|display)$/i,
      utm_campaign: /^(profile|business_profile|business_card|cmp_[a-z0-9]{1,8}|(?:haifa|winter|spring|summer|autumn|fall)[_-]20[0-9]{2})$/i,
      utm_content: /^(bio|ad_[a-z0-9]{1,8})$/i,
      utm_id: /^id_[a-z0-9]{1,8}$/i
    };
    for (const [rawKey, value] of new URLSearchParams(location.search)) {
      const field = rawKey.toLowerCase();
      if (Object.hasOwn(allowed, field) && !page.searchParams.has(field) &&
          allowed[field].test(value.trim())) page.searchParams.set(field, value.trim());
    }

    let referrer = '';
    if (document.referrer) {
      const source = new URL(document.referrer);
      if (/^https?:$/.test(source.protocol)) referrer = source.origin + '/';
    }
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('set', 'ads_data_redaction', true);
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: page.href,
      page_referrer: referrer,
      page_title: pageType,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    document.addEventListener('click', event => {
      if (!active || Date.now() >= expires) return;
      const link = event.target.closest('a[href]');
      if (!link) return;
      let method;
      if (link.protocol === 'tel:') method = 'phone';
      else if (link.origin === 'https://wa.me') method = 'whatsapp';
      else if (link.origin === 'https://t.me') method = 'telegram';
      else return;

      const placement = link.closest('.contact-stack') ? 'floating'
        : link.closest('footer') ? 'footer'
        : link.closest('.modal') ? 'modal'
        : link.closest('.button-group') ? 'card' : 'main';
      gtag('event', 'contact_click', {
        send_to: id,
        contact_method: method,
        page_type: pageType,
        placement
      });
    }, true);

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
})();
