// Only measure the public site. Never load the production tag on mirrors or previews.
(() => {
  if (location.hostname !== 'auma.life' || window.aumaAnalyticsLoaded) return;
  // Site search can read the raw browser URL independently of page_location.
  const params = new URLSearchParams(location.search);
  const searchKeys = ['q', 's', 'search', 'query', 'keyword'];
  if ([...params.keys()].some(key => searchKeys.includes(key.toLowerCase()))) return;
  window.aumaAnalyticsLoaded = true;

  const id = 'G-C7ZYDZ8G5Y';
  const page = new URL(document.querySelector('link[rel="canonical"]').href);
  const pageType = page.pathname === '/' ? 'home' : page.pathname.split('.')[0].slice(1);

  // Only public channel names and opaque campaign codes. No search terms or free text.
  const allowed = {
    utm_source: /^(google|bing|facebook|instagram|telegram|whatsapp|meta|offline|newsletter)$/i,
    utm_medium: /^(cpc|ppc|social|paid_social|organic|referral|email|messaging|qr|display)$/i,
    utm_campaign: /^(profile|business_profile|business_card|cmp_[a-z0-9]{1,8})$/i,
    utm_content: /^(bio|ad_[a-z0-9]{1,8})$/i,
    utm_id: /^id_[a-z0-9]{1,8}$/i
  };
  for (const [key, pattern] of Object.entries(allowed)) {
    const value = params.get(key);
    if (value && pattern.test(value)) page.searchParams.set(key, value);
  }

  let referrer = '';
  if (document.referrer) {
    const source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol)) referrer = source.origin + '/';
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  gtag('js', new Date());
  // Before release disable Enhanced Measurement outbound clicks and site search
  // in this GA4 stream. Otherwise Google can emit a separate click with link_url.
  // One config, one automatic page_view. Do not send an additional manual view.
  gtag('config', id, {
    page_location: page.href,
    page_referrer: referrer,
    page_title: pageType,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  document.addEventListener('click', event => {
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
})();
