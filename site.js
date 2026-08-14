/* =========================================================
   Meisterwerk Marketing — Site-Skript (alle Seiten)
   · Footer-Jahr
   · Mobiles Menü (barrierefrei)
   · Cookie-Consent (DSGVO/TTDSG): notwendig immer an,
     externe Medien (Google Maps) nur mit Einwilligung,
     jederzeit widerrufbar über "Cookie-Einstellungen".
   ========================================================= */
(function(){
  "use strict";

  /* ---------- Footer-Jahr ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Mobiles Menü ---------- */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  if (nav && toggle) {
    function closeNav(){ nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded","false"); toggle.setAttribute("aria-label","Menü öffnen"); }
    toggle.addEventListener("click", function(){
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    });
    Array.prototype.forEach.call(nav.querySelectorAll(".nav__links a"), function(a){
      a.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape" && nav.classList.contains("is-open")) { closeNav(); toggle.focus(); }
    });
  }

  /* ---------- Cookie-Consent ---------- */
  var STORE = "mw_consent_v1";
  var listeners = [];
  var state = read();

  function read(){ try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
  function persist(obj){
    obj.ts = new Date().getTime();
    try { localStorage.setItem(STORE, JSON.stringify(obj)); } catch (e) {}
    state = obj;
    for (var i=0;i<listeners.length;i++){ try { listeners[i](obj); } catch (e) {} }
  }

  // Banner-Markup aufbauen
  var cc = document.createElement("div");
  cc.className = "cc";
  cc.setAttribute("role", "dialog");
  cc.setAttribute("aria-labelledby", "cc-title");
  cc.setAttribute("aria-describedby", "cc-desc");
  cc.setAttribute("aria-modal", "false");
  cc.hidden = true;
  cc.innerHTML =
    '<div class="cc__inner">' +
      '<div class="cc__grid">' +
        '<div class="cc__text">' +
          '<h2 id="cc-title">Datenschutz &amp; Cookies</h2>' +
          '<p id="cc-desc">Wir verwenden nur technisch notwendige Speicherung, damit diese Website funktioniert. Externe Inhalte wie die Google-Maps-Karte laden wir ausschließlich mit Ihrer Einwilligung. Mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.</p>' +
        '</div>' +
        '<div class="cc__actions">' +
          '<button class="btn btn--sm" type="button" data-cc="accept">Alle akzeptieren</button>' +
          '<button class="btn btn--ghost btn--sm" type="button" data-cc="reject">Nur notwendige</button>' +
          '<button class="cc__link" type="button" data-cc="toggle" aria-expanded="false" aria-controls="cc-settings">Einstellungen</button>' +
        '</div>' +
      '</div>' +
      '<div class="cc__settings" id="cc-settings" hidden>' +
        '<label class="cc__opt"><input type="checkbox" checked disabled aria-disabled="true"> <span><strong>Notwendig</strong> — für den Betrieb der Website und diese Auswahl erforderlich. Immer aktiv.</span></label>' +
        '<label class="cc__opt"><input type="checkbox" data-cc="opt-external"> <span><strong>Externe Medien &amp; Karten</strong> — lädt die Google-Maps-Karte direkt beim Seitenaufruf. Ohne Zustimmung wird sie erst nach einem Klick geladen.</span></label>' +
        '<div class="cc__save"><button class="btn btn--sm" type="button" data-cc="save">Auswahl speichern</button></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(cc);

  var settings = cc.querySelector("#cc-settings");
  var optExternal = cc.querySelector('[data-cc="opt-external"]');
  var btnToggle = cc.querySelector('[data-cc="toggle"]');

  function showBanner(focusFirst){
    cc.hidden = false;
    if (focusFirst) { var b = cc.querySelector('[data-cc="accept"]'); if (b) b.focus(); }
  }
  function hideBanner(){ cc.hidden = true; }
  function openSettings(){
    settings.hidden = false;
    btnToggle.setAttribute("aria-expanded", "true");
    optExternal.checked = !!(state && state.external);
  }

  cc.querySelector('[data-cc="accept"]').addEventListener("click", function(){ persist({ external:true }); hideBanner(); });
  cc.querySelector('[data-cc="reject"]').addEventListener("click", function(){ persist({ external:false }); hideBanner(); });
  cc.querySelector('[data-cc="save"]').addEventListener("click", function(){ persist({ external: optExternal.checked }); hideBanner(); });
  btnToggle.addEventListener("click", function(){
    if (settings.hidden) { openSettings(); }
    else { settings.hidden = true; btnToggle.setAttribute("aria-expanded","false"); }
  });

  // "Cookie-Einstellungen" im Footer öffnet den Banner erneut (Widerruf)
  Array.prototype.forEach.call(document.querySelectorAll('[data-cc="open"]'), function(el){
    el.addEventListener("click", function(e){ e.preventDefault(); showBanner(true); openSettings(); });
  });

  // Beim ersten Besuch (keine gespeicherte Wahl) Banner zeigen
  if (!state) showBanner(false);

  // Öffentliche API für andere Skripte (z. B. Karte)
  window.MWConsent = {
    get: function(){ return state || { external:false }; },
    open: function(){ showBanner(true); openSettings(); },
    onChange: function(fn){ if (typeof fn === "function") listeners.push(fn); }
  };

  /* ---------- Impressum / Datenschutz als Pop-up (Modal) ---------- */
  var MODAL_FOR = {
    "impressum.html":   "modal-impressum",
    "datenschutz.html": "modal-datenschutz"
  };
  var lastFocus = null;

  function openModal(id){
    var d = document.getElementById(id);
    if (!d || typeof d.showModal !== "function") return false;
    lastFocus = document.activeElement;
    if (nav && nav.classList.contains("is-open") && toggle) {
      nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded","false");
    }
    d.showModal();
    var body = d.querySelector(".modal__body"); if (body) body.scrollTop = 0;
    return true;
  }
  function closeModal(d){ if (d) { d.close(); if (lastFocus && lastFocus.focus) lastFocus.focus(); } }

  // Klicks auf Impressum-/Datenschutz-Links abfangen (Footer, Banner, Formular)
  document.addEventListener("click", function(e){
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (a) {
      var href = (a.getAttribute("href") || "").replace(/^\.\//, "").split(/[?#]/)[0];
      var id = MODAL_FOR[href];
      if (id && openModal(id)) { e.preventDefault(); return; }
    }
    // Schließen: Button oder Klick auf Backdrop
    var cl = e.target.closest ? e.target.closest("[data-modal-close]") : null;
    if (cl) { closeModal(cl.closest("dialog")); return; }
    if (e.target.classList && e.target.classList.contains("modal")) { closeModal(e.target); }
  });

  // Native "cancel" (Escape) sauber abschließen
  Array.prototype.forEach.call(document.querySelectorAll("dialog.modal"), function(d){
    d.addEventListener("cancel", function(){ if (lastFocus && lastFocus.focus) setTimeout(function(){ lastFocus.focus(); }, 0); });
  });
})();
