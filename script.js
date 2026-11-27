/* ==========================================================
   JOTA STORE — script.js
   ----------------------------------------------------------
   ✏️  CONFIGURAÇÕES (edite aqui)
   whatsappNumber: código do país + DDD + número, só dígitos.
   groupLink:      link do grupo oficial no WhatsApp.
   ========================================================== */
const CONFIG = {
  whatsappNumber: "5585998293423",   // +55 85 99829-3423
  groupLink: "https://chat.whatsapp.com/L0ERWC2xef6FGXu3b59N7Y?s=cl&p=i&iam=2",
};

(function () {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- WhatsApp (botões de atendimento) ---------- */
  function wireWA(root = document) {
    $$("[data-wa]", root).forEach((el) => {
      const msg = encodeURIComponent(el.dataset.waMsg || "Olá, Jota Store!");
      el.href = `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, "")}?text=${msg}`;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    });
  }
  wireWA();

  /* ---------- grupo oficial ---------- */
  $$("[data-group]").forEach((el) => { el.href = CONFIG.groupLink; el.target = "_blank"; el.rel = "noopener noreferrer"; });

  /* ---------- ano do rodapé ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- cabeçalho: estado ao rolar + esconder ao descer ---------- */
  const header = $("#header");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 30);
    const menuOpen = $("#nav").classList.contains("is-open");
    if (y > 400 && y > lastY + 6 && !menuOpen) header.classList.add("is-hidden");
    else if (y < lastY - 6 || y <= 400) header.classList.remove("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- menu mobile ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    burger.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) header.classList.remove("is-hidden");
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- link ativo no menu ---------- */
  const links = $$(".nav__link");
  const targets = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((t) => spy.observe(t));
  }

  /* ---------- animações de entrada ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- galeria: arrastar para rolar + lightbox ---------- */
  const rail = $("#gallery");
  const items = $$(".gallery__item", rail);
  let down = false, startX = 0, startLeft = 0, moved = false;

  rail.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; rail.classList.add("is-dragging"); }
    rail.scrollLeft = startLeft - dx;
  });
  window.addEventListener("pointerup", () => { down = false; rail.classList.remove("is-dragging"); });

  const lb = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbCap = $("#lightbox-cap");
  let current = 0, lastFocus = null;

  const show = (i) => {
    current = (i + items.length) % items.length;
    const it = items[current];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.dataset.alt || "";
    lbCap.textContent = `${it.dataset.alt || ""}  ·  ${current + 1}/${items.length}`;
  };
  const openLb = (i) => {
    lastFocus = document.activeElement;
    show(i); lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lightbox__close", lb).focus();
  };
  const closeLb = () => {
    lb.hidden = true; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  items.forEach((it, i) => it.addEventListener("click", () => { if (!moved) openLb(i); }));
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__prev", lb).addEventListener("click", () => show(current - 1));
  $(".lightbox__next", lb).addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  // gesto de deslizar no celular
  let tx = 0;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });

})();
