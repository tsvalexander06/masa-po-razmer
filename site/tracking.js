/* Meta Pixel — само след съгласие за маркетингови бисквитки (GDPR).
   Без съгласие пикселът не се зарежда изобщо. Изборът се пази в localStorage ("mpr-consent-marketing": granted / denied).
   Всички събития минават през track(): ако няма съгласие или fbq липсва (блокиран), не прави нищо.
   Конфигураторът (app.js) вика само window.MPRTrack.* в try/catch — ако този файл липсва или гърми, формата работи. */
(function(){
  "use strict";
  var PIXEL_ID = "1805839073955596", KEY = "mpr-consent-marketing", loaded = false;

  function store(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }
  function sess(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); }catch(e){ return null; } }
  function consent(){ return store(KEY) === "granted"; }
  function uuid(){
    try{ if(window.crypto && crypto.randomUUID) return crypto.randomUUID(); }catch(e){}
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c){ var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
  }

  // track(name, params, opts): стандартно събитие; opts = { eventID } за Conversions API по-късно
  function track(name, params, opts){
    try{
      if(!consent() || !loaded || typeof window.fbq !== "function") return false;
      if(opts) window.fbq("track", name, params || {}, opts); else window.fbq("track", name, params || {});
      return true;
    }catch(e){ return false; }
  }

  // стандартният базов код на Meta Pixel (без inline скрипт — заради CSP)
  function loadPixel(){
    if(loaded || !consent()) return;
    try{
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq("init", PIXEL_ID);
      loaded = true;
      window.fbq("track", "PageView");
      track("ViewContent", { content_name:"Инокс конфигуратор" });   // страницата на конфигуратора е заредена
    }catch(e){ loaded = false; }
  }

  /* ---------- банер за бисквитки ---------- */
  function banner(){
    if(document.getElementById("cookieBar")) return;
    var d = document.createElement("div");
    d.id = "cookieBar"; d.setAttribute("role", "dialog"); d.setAttribute("aria-live", "polite"); d.setAttribute("aria-label", "Бисквитки");
    d.innerHTML = '<div class="cbCard"><div class="cbIcon" aria-hidden="true">🍪</div><h2>Бисквитки</h2>' +
      '<p>Използваме бисквитки, за да подобрим сайта и рекламите си.</p>' +
      '<div class="cbBtns"><button type="button" class="cbYes">Приемам</button><button type="button" class="cbNo">Отказвам</button></div></div>';
    document.body.appendChild(d);
    document.body.classList.add("hasCookieBar");
    function close(v){ store(KEY, v); d.remove(); document.body.classList.remove("hasCookieBar"); }
    d.querySelector(".cbYes").addEventListener("click", function(){ close("granted"); loadPixel(); });
    d.querySelector(".cbNo").addEventListener("click", function(){ close("denied"); });
  }
  // връзката „Бисквитки“ във футъра: изборът може да се смени
  function reopen(){
    if(consent() && loaded){ try{ window.fbq("consent", "revoke"); }catch(e){} }
    try{ localStorage.removeItem(KEY); }catch(e){}
    banner();
  }

  /* ---------- събития от конфигуратора ---------- */
  function once(key, fn){ if(sess(key)) return; if(fn() !== false) sess(key, "1"); }

  // CustomizeProduct — първата промяна на размер или опция (веднъж на сесия)
  function onCustomize(e){
    var el = e.target;
    if(!el || !el.closest || !el.closest("#tables")) return;
    if(e.type === "click" && !el.closest(".tplCard, .tplChange")) return;
    once("mpr-ev-customize", function(){ return track("CustomizeProduct", { content_name:"Инокс конфигуратор" }); });
  }
  // InitiateCheckout — отваря формата за поръчка: първи фокус в данните за контакт или натискане на „Изпрати“ / „Свали PDF“
  function onCheckout(e){
    var el = e.target;
    if(!el || !el.closest) return;
    var hit = (e.type === "focusin" && el.closest("#name, #phone, #dlvType, #dlvCity, #dlvAddr")) || (e.type === "click" && el.closest("#wa, #pdf"));
    if(hit) once("mpr-ev-checkout", function(){ return track("InitiateCheckout", { content_name:"Инокс конфигуратор", currency:"EUR" }); });
  }
  // Contact — tel: връзка или бутон „Обадете се“ (data-track="contact")
  function onContact(e){
    var el = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], [data-track="contact"], button, a') : null;
    if(!el) return;
    var isTel = el.matches('a[href^="tel:"]'), isBtn = el.matches('[data-track="contact"]') || /Обадете се/i.test(el.textContent || "");
    if(isTel || isBtn) track("Contact", {});
  }

  // AddToCart — цената е изчислена и показана; 1,5 с след последната промяна, веднъж за всяка различна конфигурация
  var cartTimer = null, cartSent = {};
  function priceShown(value, name, key){
    clearTimeout(cartTimer);
    cartTimer = setTimeout(function(){
      var k = String(key || "") + "|" + value;
      if(cartSent[k] || !(value > 0)) return;
      if(track("AddToCart", { value:Math.round(value * 100) / 100, currency:"EUR", content_name:name || "Маса от инокс", content_type:"product" })) cartSent[k] = 1;
    }, 1500);
  }
  function priceHidden(){ clearTimeout(cartTimer); }

  // Lead — човекът е настроил маса и е натиснал „Калкулирай цена“ (веднъж на сесия); eventID — за Conversions API без двойно броене
  function lead(value, promo){
    if(sess("mpr-ev-lead")) return null;
    var id = uuid(), p = { value:Math.round((+value || 0) * 100) / 100, currency:"EUR" };
    if(promo) p.promo_code = promo;
    if(track("Lead", p, { eventID:id })){ sess("mpr-ev-lead", "1"); return id; }
    return null;
  }

  window.MPRTrack = { track:track, priceShown:priceShown, priceHidden:priceHidden, lead:lead, reopen:reopen, consent:consent };

  function init(){
    var c = store(KEY);
    if(c === "granted") loadPixel(); else if(c !== "denied") banner();
    document.addEventListener("input", onCustomize, true);
    document.addEventListener("change", onCustomize, true);
    document.addEventListener("click", onCustomize, true);
    document.addEventListener("focusin", onCheckout, true);
    document.addEventListener("click", onCheckout, true);
    document.addEventListener("click", onContact, true);
    var r = document.getElementById("cookieLink");
    if(r) r.addEventListener("click", function(ev){ ev.preventDefault(); reopen(); });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
