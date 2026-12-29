(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const nav = document.querySelector(".nav");

  const links = [...document.querySelectorAll(".nav nav a")];
  const sections = links.map(a => document.querySelector(a.getAttribute("href")));
  const heroCopy = document.querySelector(".hero-copy");
  let ticking = false;

  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 60);

    const mark = window.innerHeight * 0.4;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mark) current = i; });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 2) current = links.length - 1;
    links.forEach((a, i) => a.classList.toggle("active", i === current));

    if (!reduced && heroCopy && y < window.innerHeight) {
      heroCopy.style.translate = `0 ${y * 0.25}px`;
      heroCopy.style.opacity = Math.max(1 - y / (window.innerHeight * 0.8), 0);
    }
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (reduced) return;

  const welcome = document.querySelector("#welcome-screen");
  if (welcome) {
    document.body.classList.add("anim");
    welcome.addEventListener("click", () => document.body.classList.add("entered"), { once: true });
  }

  const glow = document.querySelector(".cursor-glow");
  const sigil = document.querySelector(".sigil-main");
  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const pos = { ...target };
  let running = false;

  function follow() {
    pos.x += (target.x - pos.x) * 0.09;
    pos.y += (target.y - pos.y) * 0.09;
    if (glow) glow.style.translate = `${pos.x}px ${pos.y}px`;
    if (sigil && window.innerWidth >= 800) {
      const x = (pos.x / window.innerWidth - 0.5) * 30;
      const y = (pos.y / window.innerHeight - 0.5) * 30;
      sigil.style.translate = `${x}px ${y}px`;
    }
    running = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3;
    if (running) requestAnimationFrame(follow);
  }

  if (finePointer) {
    follow();
    window.addEventListener("mousemove", e => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });

    document.querySelectorAll(".project-image").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${-y * 9}deg`);
        card.style.setProperty("--ry", `${x * 11}deg`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
  }

  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_<>#";
  function decode(el) {
    const text = el.textContent;
    const start = performance.now();
    (function step(now) {
      const done = Math.floor(Math.max(now - start, 0) / 45);
      el.textContent = [...text].map((c, i) =>
        i < done || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)]
      ).join("");
      if (done < text.length) requestAnimationFrame(step);
      else el.textContent = text;
    })(start);
  }
  const decoder = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      decode(entry.target);
      decoder.unobserve(entry.target);
    });
  }, { threshold: 1 });
  document.querySelectorAll(".section-heading .eyebrow, .skills .eyebrow, .contact .eyebrow")
    .forEach(el => decoder.observe(el));
  document.querySelectorAll(".skill-line").forEach((line, i) => {
    line.style.transitionDelay = `${i * 0.09}s`;
    line.addEventListener("transitionend", () => { line.style.transitionDelay = ""; }, { once: true });
  });
})();
