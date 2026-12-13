/* =========================================================
   Jacking to the Max – Menü, Sprachumschalter und Footer
   für alle Seiten. Neue Menüpunkte nur hier in MENU eintragen.
   ========================================================= */
(function () {
  "use strict";

  // Reihenfolge seit Dez. 2026: Start, dann die Werkzeuge, dann über uns
  const MENU = [
    { href: "/",         key: "nav_home" },
    { href: "/frictionforecast/", key: "nav_friction" },
    { href: "/ograder/", key: "nav_ograder" },
    { href: "/boulder",  key: "nav_boulder" },
    { href: "/about",    key: "nav_about" },
    { href: "/logbook",  key: "nav_logs" }
  ];

  const INSTAGRAM = [
    { handle: "jackingtothemax", label: "@jackingtothemax" },
    { handle: "jack_vermaak",    label: "@jack_vermaak" },
    { handle: "max_bouldern",    label: "@max_bouldern" }
  ];

  const NAV_T = {
    en: {
      nav_home: "Home", nav_about: "About us", nav_logs: "Our logs",
      nav_ograder: "O-Grader", nav_friction: "Friction Forecast", nav_boulder: "Boulder Database",
      foot_imprint: "Legal notice", foot_privacy: "Privacy",
      soon: "Soon", menu: "Menu", follow: "Follow us",
      install: "Install as app", install_main: "Install website as app", install_db: "Install Boulder DB as app",
      install_hint: "No install prompt? Then the app is already installed, or use the browser menu (⋮) → “Install app”.", install_ios: "In Safari: tap Share, then “Add to Home Screen”."
    },
    de: {
      nav_home: "Start", nav_about: "Über uns", nav_logs: "Unsere Logs",
      nav_ograder: "O-Grader", nav_friction: "Friction Forecast", nav_boulder: "Boulder-Datenbank",
      foot_imprint: "Impressum", foot_privacy: "Datenschutz",
      soon: "Bald", menu: "Menü", follow: "Folgt uns",
      install: "Als App installieren", install_main: "Website als App", install_db: "Boulder-DB als App",
      install_hint: "Kein Installieren-Fenster? Dann ist die App schon installiert, oder über das Browsermenü (⋮) → „App installieren“.", install_ios: "In Safari: unten auf Teilen tippen, dann „Zum Home-Bildschirm“."
    }
  };

  // Seiten können eigene Texte in window.PAGE_T = { en: {...}, de: {...} } mitbringen
  const PAGE_T = window.PAGE_T || { en: {}, de: {} };
  const T = {
    en: Object.assign({}, NAV_T.en, PAGE_T.en),
    de: Object.assign({}, NAV_T.de, PAGE_T.de)
  };

  function currentPath() {
    let p = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
    if (p.length > 1) p = p.replace(/\/$/, "");
    return p || "/";
  }

  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  // ---------- Obere Leiste ----------
  const topbar = el(`
    <header class="topbar">
      <div class="topbar-left">
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-drawer" data-i18n-aria="menu">
          <span class="bars"><i></i><i></i><i></i></span>
        </button>
        <a class="brand" href="/"><span>Jack</span>ing to the <span>Max</span></a>
      </div>
      <div class="topbar-right">
        <div class="lang" role="group" aria-label="Language">
          <button type="button" data-lang="en" aria-pressed="true">EN</button>
          <button type="button" data-lang="de" aria-pressed="false">DE</button>
        </div>
        <button class="acct-btn" type="button" data-account aria-label="Account"></button>
      </div>
    </header>`);

  // ---------- Menü ----------
  const here = currentPath();
  const links = MENU.map((m, i) => {
    const target = m.href.length > 1 ? m.href.replace(/\/$/, "") : "/";
    const active = target === here ? ' aria-current="page"' : "";
    const pill = m.soon ? `<span class="pill" data-i18n="soon"></span>` : "";
    return `<a href="${m.href}"${active}><span class="num">0${i + 1}</span><span data-i18n="${m.key}"></span>${pill}</a>`;
  }).join("");
  const insta = INSTAGRAM.map(x =>
    `<a href="https://www.instagram.com/${x.handle}/" target="_blank" rel="noopener">${x.label}</a>`).join("");

  const DL = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>`;
  const drawer = el(`
    <aside class="drawer" id="site-drawer" aria-hidden="true">
      <nav>${links}</nav>
      <div class="drawer-foot">
        <div class="install-row">
          <button class="install-btn" type="button" data-app="here" hidden>${DL}<span></span></button>
          <a class="install-btn ghost" data-app="other" hidden>${DL}<span></span></a>
        </div>
        <p class="install-ios" data-i18n="install_ios" hidden></p>
        <p class="install-ios" data-i18n="install_hint" data-hint hidden></p>
        <span class="eyebrow" data-i18n="follow"></span>
        ${insta}
      </div>
    </aside>`);
  const backdrop = el(`<div class="drawer-backdrop"></div>`);

  // ---------- Footer ----------
  const footer = el(`
    <footer class="site-foot">
      <span>© ${new Date().getFullYear()} Jacking to the Max</span>
      <nav>${MENU.filter(m => !m.soon).map(m => `<a href="${m.href}" data-i18n="${m.key}"></a>`).join("")}
        <a href="https://www.instagram.com/jackingtothemax/" target="_blank" rel="noopener">Instagram</a></nav>
      <nav class="legal-links"><a href="/impressum" data-i18n="foot_imprint"></a><a href="/datenschutz" data-i18n="foot_privacy"></a></nav>
    </footer>`);

  // Hintergrund je Seite: Foto, passende Felstextur und Seitenverhältnis (Höhe / Breite)
  const BGS = {
    home:  { photo: "/bg-home.jpg",  rock: "/bg-home-rock.jpg",  ratio: 976 / 555 },
    rock:  { photo: "",              rock: "/bg-rock-plain.jpg?v=2", ratio: 1320 / 1000 }
  };
  const noBg = document.body.dataset.bg === "none"; // z. B. Boulder-Datenbank: schlichter Hintergrund
  const bgConf = BGS[document.body.dataset.bg] || BGS.home;
  const bg = el(`<div class="site-bg" aria-hidden="true" style="--bg-r:${bgConf.ratio}">
      <div class="bg-move">
        <div class="bg-rock" style="background-image:url('${bgConf.rock}')"></div>
        <div class="bg-photo" style="background-image:url('${bgConf.photo}')"></div>
      </div>
    </div>`);
  if (!bgConf.photo) bg.classList.add("plain");
  const bgMove = bg.querySelector(".bg-move");
  const bgMain = bg.querySelector(bgConf.photo ? ".bg-photo" : ".bg-rock");
  if (!noBg) document.body.prepend(bg);
  document.body.prepend(backdrop);
  document.body.prepend(drawer);
  document.body.prepend(topbar);
  if (!document.querySelector("footer.site-foot")) document.body.append(footer);
  if (document.body.dataset.brand === "always") topbar.classList.add("always-brand");

  // ---------- Öffnen / Schließen ----------
  const btn = topbar.querySelector(".menu-btn");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open);
    drawer.setAttribute("aria-hidden", !open);
  }
  btn.addEventListener("click", () => {
    const open = !document.body.classList.contains("menu-open");
    if (open) document.body.classList.remove("ac-open"); // Profil-Fenster zu
    setMenu(open);
  });

  // ---------- Als App installieren ----------
  // Android/Chrome: echter Installieren-Dialog. iPhone: geht nur über Teilen → Home-Bildschirm, darum dort ein Hinweis.
  // Zwei Apps: die Website und die Boulder-DB. Installieren geht immer nur für die App der aktuellen Seite,
  // darum führt der zweite Knopf zur anderen Seite (?install) und öffnet dort das Menü.
  const inDB = location.pathname.startsWith("/boulder");
  const installBtn = drawer.querySelector('[data-app="here"]'), otherBtn = drawer.querySelector('[data-app="other"]');
  const installIOS = drawer.querySelector(".install-ios:not([data-hint])"), installHint = drawer.querySelector("[data-hint]");
  installBtn.querySelector("span").setAttribute("data-i18n", inDB ? "install_db" : "install_main");
  otherBtn.querySelector("span").setAttribute("data-i18n", inDB ? "install_main" : "install_db");
  otherBtn.href = inDB ? "/?install" : "/boulder/?install";
  const isStandalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installEvt = null;
  const drawInstall = () => {
    installBtn.hidden = isStandalone || !(installEvt || isIOS);
    otherBtn.hidden = isStandalone; // innerhalb einer installierten App nicht anbieten
  };
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; installHint.hidden = true; drawInstall(); });
  window.addEventListener("appinstalled", () => { installEvt = null; installBtn.hidden = true; installIOS.hidden = true; });
  installBtn.addEventListener("click", async () => {
    if (installEvt) {
      installEvt.prompt();
      try { await installEvt.userChoice; } catch (e) {}
      installEvt = null; drawInstall();
    } else installIOS.hidden = !installIOS.hidden;
  });
  drawInstall();
  // Kommt man über den Knopf der anderen App hierher: Menü öffnen, damit man direkt installieren kann
  if (new URLSearchParams(location.search).has("install") && !isStandalone) {
    history.replaceState(null, "", location.pathname + location.hash);
    setTimeout(() => {
      setMenu(true);
      if (isIOS) installIOS.hidden = false;
      else if (!installEvt) installHint.hidden = false;
    }, 600);
  }
  backdrop.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  drawer.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  // Leiste bekommt beim Scrollen einen Hintergrund.
  // Der Fels scrollt genau so schnell, dass am Seitenende das Bildende erreicht ist.
  const onScroll = () => {
    topbar.classList.toggle("scrolled", window.scrollY > 40);
    if (noBg || !bgConf.photo) return; // Felsrauschen scrollt einfach mit der Seite
    const room = Math.max(0, bgMain.offsetHeight - innerHeight);
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bgMove.style.transform = `translate3d(0, ${-room * p}px, 0)`;
  };
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Sprache ----------
  function setLang(lang) {
    if (!T[lang]) lang = "en";
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(n => {
      const v = T[lang][n.dataset.i18n];
      if (v !== undefined) n.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(n => {
      const v = T[lang][n.dataset.i18nHtml];
      if (v !== undefined) n.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(n => {
      const v = T[lang][n.dataset.i18nAria];
      if (v !== undefined) n.setAttribute("aria-label", v);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(n => {
      const v = T[lang][n.dataset.i18nPlaceholder];
      if (v !== undefined) n.setAttribute("placeholder", v);
    });
    topbar.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    try { localStorage.setItem("lang", lang); } catch (e) {}
    window.JTTM.lang = lang;
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang, t: T[lang] } }));
  }
  topbar.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  // Logbuch laden (kompaktes Format: fields + rows) und in Objekte umwandeln
  function loadLog() {
    return fetch("/data/logbook.json").then(r => r.json()).then(d => ({
      updated: d.updated,
      ascents: d.rows.map(r => {
        const o = {};
        d.fields.forEach((f, i) => o[f] = r[i]);
        o.climber = o.climber === "j" ? "jack" : "max";
        return o;
      })
    }));
  }

  // ---------- Für Suchmaschinen ----------
  // Kanonische Adresse jeder Seite (immer ohne www und ohne .html)
  const canonicalUrl = "https://jackingtothemax.com" + (here === "/" ? "/" : here);
  if (!document.querySelector('link[rel="canonical"]')) {
    const l = document.createElement("link");
    l.rel = "canonical"; l.href = canonicalUrl;
    document.head.appendChild(l);
  }
  if (!document.querySelector('meta[property="og:url"]')) {
    const m = document.createElement("meta");
    m.setAttribute("property", "og:url"); m.content = canonicalUrl;
    document.head.appendChild(m);
  }
  // Strukturierte Daten: wer hinter der Seite steckt und wo man euch sonst findet
  if (here === "/") {
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Jacking to the Max",
      "url": "https://jackingtothemax.com/",
      "logo": "https://jackingtothemax.com/favicon.svg",
      "sameAs": ["https://www.instagram.com/jackingtothemax/"],
      "member": [
        { "@type": "Person", "name": "Jack Vermaak", "sameAs": ["https://www.instagram.com/jack_vermaak/"] },
        { "@type": "Person", "name": "Max von Dziembowski", "sameAs": ["https://www.instagram.com/max_bouldern/"] }
      ]
    });
    document.head.appendChild(ld);
  }

  window.JTTM = { lang: "en", t: k => (T[window.JTTM.lang] || T.en)[k] ?? k, setLang, loadLog };

  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  setLang(saved || "en");

  // Konto (Profil-Knopf oben rechts) – eigenes Modul, wird hier für alle Seiten geladen
  const acc = document.createElement("script");
  acc.type = "module"; acc.src = "/assets/account.js?v=6";
  document.head.appendChild(acc);
})();
