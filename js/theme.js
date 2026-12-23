// Favorite: se păstrează în browserul vizitatorului, ca să le regăsească la revenire.
(() => {
  const KEY = "rv_favs";
  const L = { ro: ["Favorite", "Apasă pe inimă la un anunț și îl găsești aici."], ru: ["Избранное", "Нажмите на сердце у объявления, и оно появится здесь."], en: ["Saved", "Tap the heart on a listing to keep it here."] };
  const t = () => L[document.documentElement.lang] || L.ro;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  let favs = load();
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const open = el("button", { type: "button", className: "rv-open" });
  const box = el("dialog", { className: "rv-fav" });
  const wide = matchMedia("(min-width:992px)");
  const place = () => {
    const actions = document.querySelector("nav.navbar .nav-actions"), burger = document.querySelector("nav.navbar .navbar-hamburger");
    if (wide.matches && actions) actions.append(open); else burger?.before(open);
  };
  wide.addEventListener("change", place);
  place();
  document.body.append(box);

  const toggle = item => {
    favs = favs.some(f => f.u === item.u) ? favs.filter(f => f.u !== item.u) : [item, ...favs];
    try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch { }
    draw();
  };
  const draw = () => {
    open.textContent = `♡ ${favs.length || ""}`;
    open.ariaLabel = t()[0];
    document.querySelectorAll(".rv-heart").forEach(h => { const on = favs.some(f => f.u === h.dataset.u); h.setAttribute("aria-pressed", on); h.textContent = on ? "♥" : "♡"; });
    const close = el("button", { type: "button", textContent: "✕", onclick: () => box.close() });
    box.replaceChildren(el("header", {}, t()[0], close),
      ...(favs.length ? favs.map(f => el("div", { className: "rv-row" },
        el("img", { src: f.i, alt: "" }),
        el("a", { href: f.u }, el("b", { textContent: f.p }), f.t),
        el("button", { type: "button", textContent: "✕", onclick: () => toggle(f) }))) : [el("p", { textContent: t()[1] })]));
  };
  const scan = () => {
    let added = false;
    document.querySelectorAll(".card").forEach(card => {
      const a = card.querySelector(".card-actions a[href]"), img = card.querySelector(".card-img-top");
      if (!a || !img || card.querySelector(".rv-heart")) return;
      const item = { u: a.href, i: img.src, t: card.querySelector(".card-title")?.textContent.trim(), p: card.querySelector(".card-price")?.textContent.trim() };
      const heart = el("button", { type: "button", className: "rv-heart", textContent: "♥", ariaLabel: t()[0], onclick: () => toggle(item) });
      heart.dataset.u = item.u;
      card.append(heart);
      added = true;
    });
    if (added) draw();
  };
  open.onclick = () => box.showModal();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["lang"] });
  draw(); scan();

  // Antet de categorie: comutator între categorii
  const hero = document.querySelector(".minimal-hero .container");
  if (hero) {
    const N = { ro: ["Apartamente", "Case", "Terenuri", "Comercial", "Chirii"], ru: ["Квартиры", "Дома", "Участки", "Коммерция", "Аренда"], en: ["Apartments", "Houses", "Land", "Commercial", "Rentals"] };
    const ids = ["apartments", "houses", "lands", "commercial", "chirii"];
    const nav = el("nav", { className: "rv-cats" });
    document.body.dataset.cat = ids.find(i => location.pathname.includes(i)) || "";
    const cats = () => nav.replaceChildren(...ids.map((id, i) => {
      const a = el("a", { href: id + ".html", textContent: (N[document.documentElement.lang] || N.ro)[i] });
      if (id === document.body.dataset.cat) a.setAttribute("aria-current", "page");
      return a;
    }));
    cats(); hero.append(nav);
    new MutationObserver(cats).observe(document.documentElement, { attributeFilter: ["lang"] });
  }
  // Agent: telefonul și emailul devin apăsabile
  const phone = document.getElementById("agentHeroPhone"), mail = document.getElementById("agentHeroEmail");
  if (phone && mail) {
    const link = () => {
      document.getElementById("agCall").href = "tel:" + phone.textContent.replace(/[^+\d]/g, "");
      document.getElementById("agMail").href = "mailto:" + mail.textContent.trim();
    };
    [phone, mail].forEach(n => new MutationObserver(link).observe(n, { childList: true }));
    link();
  }
  // Galerie: glisare cu degetul și contor
  const main = document.getElementById("mainImage"), thumbs = document.getElementById("thumbs");
  if (main && thumbs) {
    const count = el("span", { className: "pv-count" });
    main.parentElement.append(count);
    const update = () => {
      const all = [...thumbs.querySelectorAll("img")], i = all.findIndex(x => x.classList.contains("active"));
      count.hidden = all.length < 2;
      count.textContent = `${Math.max(i, 0) + 1} / ${all.length}`;
    };
    new MutationObserver(update).observe(thumbs, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    update();
    let x = null;
    main.addEventListener("touchstart", e => { x = e.touches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", e => {
      const d = e.changedTouches[0].clientX - x;
      if (Math.abs(d) > 40) document.getElementById(d < 0 ? "nextBtn" : "prevBtn")?.click();
    });
    // fără poză de agent: ascunde imaginea ruptă
    const ap = document.getElementById("agentPhoto");
    const hide = () => { ap.hidden = true; };
    ap?.addEventListener("error", hide);
    new MutationObserver(() => { ap.hidden = !ap.getAttribute("src"); }).observe(ap, { attributeFilter: ["src"] });
    if (ap && !ap.getAttribute("src")) hide();
  }
})();
