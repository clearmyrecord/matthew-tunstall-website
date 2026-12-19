/* Sarah Ortiz Beauty: consent-gated, measurement-only Google Analytics. */
(() => {
  'use strict';
  const id = 'G-5KRT94Z8R5';
  const key = 'sarah_analytics_choice_v1';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  let active = false, initialized = false;
  const disabled = 'ga-disable-' + id;
  const advertising = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  function safeURL(raw, includeCampaign) {
    try {
      const u = new URL(raw);
      if (!/^https?:$/.test(u.protocol)) return '';
      const clean = new URL(u.origin + u.pathname);
      if (includeCampaign) {
        for (const k of ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term']) {
          const v = u.searchParams.get(k);
          if (v && /^[a-zA-Z0-9 ._~+-]{1,100}$/.test(v)) clean.searchParams.set(k,v);
        }
      }
      return clean.href;
    } catch (_) { return ''; }
  }
  function start() {
    if (active) return;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    if (!initialized) {
      window.gtag('consent','default',{analytics_storage:'denied',...advertising});
      window.gtag('js',new Date());
    }
    window.gtag('consent','update',{analytics_storage:'granted',...advertising});
    window.gtag('config',id,{
      send_page_view:false,
      allow_google_signals:false,
      allow_ad_personalization_signals:false,
      page_location:safeURL(location.href,true),
      page_referrer:safeURL(document.referrer,false)
    });
    if (!initialized) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(s);
      initialized = true;
    }
    active = true;
    window.gtag('event','page_view',{send_to:id,page_location:safeURL(location.href,true),page_referrer:safeURL(document.referrer,false),page_title:document.title});
  }
  function stop() {
    active = false;
    window[disabled] = true;
    if (initialized) window.gtag('consent','update',{analytics_storage:'denied',...advertising});
    for (const item of document.cookie.split(';')) {
      const name = item.split('=')[0].trim();
      if (name === '_ga' || name.startsWith('_ga_')) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname + '; SameSite=Lax';
      }
    }
  }
  window.sarahTrack = function(name) {
    if (active && ['phone_contact_click','text_contact_click','email_contact_click','booking_cta_click','booking_form_started','booking_request_prepared','booking_email_draft_click','booking_request_copy_click','booking_request_save_click'].includes(name)) {
      window.gtag('event',name,{send_to:id,page_location:safeURL(location.href,true),page_referrer:safeURL(document.referrer,false)});
    }
  };
  // Report only interaction names, never form values, draft contents or contact links.
  // A prepared request is an intent signal, not proof of a sent email or booked appointment.
  let formStarted = false;
  document.addEventListener('input', e => {
    if (!active || formStarted || !(e.target instanceof Element) ||
        !e.target.closest('#booking-form')) return;
    formStarted = true;
    window.sarahTrack('booking_form_started');
  },true);
  document.addEventListener('click', e => {
    const control = e.target instanceof Element && e.target.closest('a[href],button');
    if (!control) return;
    if (control.id === 'copy' && control.closest('#booking-form')) {
      window.sarahTrack('booking_request_copy_click');
      return;
    }
    if (control.id === 'download' && control.closest('#booking-form')) {
      window.sarahTrack('booking_request_save_click');
      return;
    }
    const href = control.getAttribute('href') || '';
    if (/^tel:/i.test(href)) window.sarahTrack('phone_contact_click');
    else if (/^sms:/i.test(href)) window.sarahTrack('text_contact_click');
    else if (/^mailto:/i.test(href)) {
      window.sarahTrack(control.id === 'email-request' ? 'booking_email_draft_click' : 'email_contact_click');
    } else if (/#booking$/i.test(href)) window.sarahTrack('booking_cta_click');
  },true);
  const style = document.createElement('style');
  style.textContent = '#sarah-analytics-panel{position:fixed;bottom:18px;right:18px;width:min(390px,calc(100vw - 32px));box-sizing:border-box;background:#fffaf7;color:#241720;border:1px solid #cdb9b1;border-radius:14px;box-shadow:0 8px 32px #24172035;z-index:1100;padding:15px;font:14px/1.45 system-ui,sans-serif}#sarah-analytics-panel[hidden]{display:none!important}#sarah-analytics-panel p{margin:5px 0 11px}#sarah-analytics-panel a{color:#65445b;text-decoration:underline}#sarah-analytics-panel .sarah-choice-actions{display:flex;gap:8px;flex-wrap:wrap}#sarah-analytics-panel button{border:1px solid #6b465c;border-radius:7px;padding:9px 12px;cursor:pointer;font:inherit;background:#fffaf7;color:#241720}#sarah-analytics-panel button[data-choice="allow"]{background:#36233a;color:white}#sarah-analytics-settings{background:none;color:inherit;border:0;padding:0;text-decoration:underline;font:inherit;text-align:left;cursor:pointer}@media(max-width:700px){#sarah-analytics-panel{right:16px;bottom:calc(78px + env(safe-area-inset-bottom,0px))}}';
  document.head.appendChild(style);
  const panel = document.createElement('aside');
  panel.id = 'sarah-analytics-panel';
  panel.setAttribute('aria-label','Analytics privacy choices');
  panel.hidden = choice === 'allow' || choice === 'decline';
  panel.innerHTML = '<strong>Website analytics</strong><p>With your permission, Google Analytics uses cookies and collects visit sources, approximate location, device and site activity to help improve this website. Booking form details are not sent to Analytics. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a>.</p><div class="sarah-choice-actions"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="decline">Decline</button></div>';
  document.body.appendChild(panel);
  const settings = document.getElementById('sarah-analytics-settings');
  if (settings) settings.addEventListener('click',() => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click',e => {
    const button = e.target.closest('button[data-choice]');
    if (!button) return;
    choice = button.dataset.choice;
    try { localStorage.setItem(key,choice); } catch (_) {}
    if (choice === 'allow') start(); else stop();
    panel.hidden = true;
  });
  if (choice === 'allow') start(); else if (choice === 'decline') stop();
})();