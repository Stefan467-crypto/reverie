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
})();
