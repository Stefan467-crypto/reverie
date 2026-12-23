(() => {
  const root = document.currentScript.src.replace(/js\/theme\.js.*$/, "");
  const nav = document.querySelector("nav.navbar");
  if (!nav) return;
  const L = {
    ro: ["Toate ofertele", "Apartamente", "Case", "Terenuri", "Comercial", "Chirii", "Agenție imobiliară în Cahul"],
    ru: ["Все объявления", "Квартиры", "Дома", "Участки", "Коммерческая", "Аренда", "Агентство недвижимости в Кагуле"],
    en: ["All listings", "Apartments", "Houses", "Land", "Commercial", "Rentals", "Real estate agency in Cahul"]
  };
  const urls = ["index.html#oferte", "pages/apartments.html", "pages/houses.html", "pages/lands.html", "pages/commercial.html", "pages/chirii.html"];
  const top = document.createElement("div"), cats = document.createElement("div");
  top.className = "rv-top"; cats.className = "rv-cats";
  nav.before(top); nav.after(cats);
  const draw = () => {
    const t = L[document.documentElement.lang] || L.ro;
    top.innerHTML = `<span>${t[6]}</span><a href="tel:+37379844040">+373 79 844 040</a><a href="tel:029933255">0299 33 255</a>`;
    cats.innerHTML = "<div>" + urls.map((u, i) => `<a href="${root + u}"${location.pathname.endsWith(u) ? ' aria-current="page"' : ""}>${t[i]}</a>`).join("") + "</div>";
  };
  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["lang"] });
})();
