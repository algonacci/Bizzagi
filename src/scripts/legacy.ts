// Behaviour of the old Gp template (main.js) plus small replacements for AOS, Swiper, Isotope, GLightbox, PureCounter and validate.js.
const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector);
const $$ = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

const header = $("#header");
const navbar = $("#navbar");

const pageTop = (el: HTMLElement) => {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
};

const scrollToHash = (hash: string) => {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  window.scrollTo({ top: target.offsetTop - (header?.offsetHeight ?? 0), behavior: "smooth" });
};

const navLinks = $$<HTMLAnchorElement>("#navbar .scrollto");
const onScroll = () => {
  const position = window.scrollY + 200;
  for (const link of navLinks) {
    if (!link.hash) continue;
    const section = document.querySelector<HTMLElement>(link.hash);
    if (!section) continue;
    link.classList.toggle("active", position >= section.offsetTop && position <= section.offsetTop + section.offsetHeight);
  }
  header?.classList.toggle("header-scrolled", window.scrollY > 100);
  $(".back-to-top")?.classList.toggle("active", window.scrollY > 100);
};
window.addEventListener("load", onScroll);
document.addEventListener("scroll", onScroll);

$(".mobile-nav-toggle")?.addEventListener("click", () => navbar?.classList.toggle("navbar-mobile"));

for (const link of $$<HTMLAnchorElement>(".navbar .dropdown > a")) {
  link.addEventListener("click", (event) => {
    if (!navbar?.classList.contains("navbar-mobile")) return;
    event.preventDefault();
    link.nextElementSibling?.classList.toggle("dropdown-active");
  });
}

for (const link of $$<HTMLAnchorElement>(".scrollto")) {
  link.addEventListener("click", (event) => {
    if (!link.hash || !document.querySelector(link.hash)) return;
    event.preventDefault();
    navbar?.classList.remove("navbar-mobile");
    scrollToHash(link.hash);
  });
}

window.addEventListener("load", () => {
  if (window.location.hash) scrollToHash(window.location.hash);
  $("#preloader")?.remove();
});

// Reveal on scroll (AOS: offset 120px, once).
const revealItems = $$("[data-aos]");
if (revealItems.length) {
  const reveal = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const bottom = Math.min(window.scrollY, maxScroll) + window.innerHeight;
    for (const el of revealItems) {
      if (!el.classList.contains("aos-animate") && (pageTop(el) + 120 <= bottom || window.scrollY >= maxScroll)) el.classList.add("aos-animate");
    }
  };
  window.addEventListener("load", () => {
    reveal();
    document.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("resize", reveal);
  });
}

// Client logo carousel (Swiper: loop, 5s autoplay, 400ms slide, responsive slides per view).
for (const carousel of $$("[data-carousel]")) {
  const track = carousel.querySelector<HTMLElement>("[data-carousel-track]");
  const dots = carousel.querySelector<HTMLElement>("[data-carousel-dots]");
  if (!track) continue;
  const originals = [...track.children] as HTMLElement[];
  const count = originals.length;
  track.prepend(...originals.map((slide) => cloneSlide(slide)));
  track.append(...originals.map((slide) => cloneSlide(slide)));
  const slides = [...track.children] as HTMLElement[];
  let index = 0;
  let timer = 0;

  const layout = () => {
    const width = window.innerWidth;
    const [perView, gap] = carousel.hasAttribute("data-carousel-single") ? [1, 0] : width >= 992 ? [6, 120] : width >= 640 ? [4, 80] : width >= 480 ? [3, 60] : [2, 40];
    const slideWidth = (carousel.clientWidth - gap * (perView - 1)) / perView;
    for (const slide of slides) {
      slide.style.width = `${slideWidth}px`;
      slide.style.marginRight = `${gap}px`;
    }
    return slideWidth + gap;
  };
  let step = layout();
  const go = (next: number, animate = true) => {
    index = next;
    track.style.transitionDuration = animate ? "400ms" : "0ms";
    track.style.transform = `translate3d(${-(index + count) * step}px, 0, 0)`;
    dots?.querySelectorAll("span").forEach((dot, i) => dot.classList.toggle("active", i === ((index % count) + count) % count));
  };
  track.addEventListener("transitionend", () => {
    if (index >= count || index < 0) go(((index % count) + count) % count, false);
  });
  const restart = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => go(index + 1), 5000);
  };
  if (dots) {
    originals.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className =
        dots.dataset.dotStyle === "outline"
          ? "inline-block mx-1 w-3 h-3 rounded-full bg-white border border-brand cursor-pointer [&.active]:bg-brand"
          : "inline-block mx-1 w-3 h-3 rounded-full bg-[#ddd] cursor-pointer [&.active]:bg-brand";
      dot.setAttribute("role", "button");
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", () => {
        go(i);
        restart();
      });
      dots.append(dot);
    });
  }
  let startX: number | null = null;
  track.addEventListener("pointerdown", (event) => (startX = event.clientX));
  track.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) {
      go(index + (dx < 0 ? 1 : -1));
      restart();
    }
  });
  window.addEventListener("resize", () => {
    step = layout();
    go(index, false);
  });
  carousel.addEventListener("carousel:stop", () => window.clearInterval(timer));
  go(0, false);
  restart();
}

function cloneSlide(slide: HTMLElement) {
  const copy = slide.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  copy.querySelector("img")?.setAttribute("alt", "");
  return copy;
}

// Portfolio masonry and filter (Isotope masonry layout, 0.4s transitions).
const masonry = $("[data-masonry]");
if (masonry) {
  const items = [...masonry.querySelectorAll<HTMLElement>(".portfolio-item")];
  let filter = "*";
  const arrange = () => {
    const visible = items.filter((item) => filter === "*" || item.matches(filter));
    for (const item of items) {
      const show = visible.includes(item);
      item.style.opacity = show ? "1" : "0";
      item.style.transform = show ? "scale(1)" : "scale(0.001)";
      item.style.pointerEvents = show ? "" : "none";
    }
    const columnWidth = items[0].offsetWidth;
    const columns = Math.max(1, Math.floor((masonry.clientWidth + 1) / columnWidth));
    const heights = new Array(columns).fill(0);
    for (const item of visible) {
      const style = getComputedStyle(item);
      const column = heights.indexOf(Math.min(...heights));
      item.style.left = `${column * columnWidth}px`;
      item.style.top = `${heights[column]}px`;
      heights[column] += item.offsetHeight + parseFloat(style.marginBottom);
    }
    masonry.style.height = `${Math.max(...heights)}px`;
  };
  for (const item of items) {
    item.style.position = "absolute";
    item.style.transition = "left 0.4s, top 0.4s, opacity 0.4s, transform 0.4s";
    item.querySelector("img")?.addEventListener("load", arrange);
  }
  arrange();
  window.addEventListener("load", arrange);
  window.addEventListener("resize", arrange);
  for (const option of $$("#portfolio-flters li")) {
    option.addEventListener("click", (event) => {
      event.preventDefault();
      $$("#portfolio-flters li").forEach((el) => el.classList.remove("filter-active"));
      option.classList.add("filter-active");
      filter = option.dataset.filter ?? "*";
      arrange();
    });
  }
}

// Portfolio lightbox (GLightbox: gallery, arrows, Esc).
const galleryLinks = $$<HTMLAnchorElement>(".portfolio-lightbox");
if (galleryLinks.length) {
  const overlay = document.createElement("div");
  overlay.className = "fixed inset-0 z-[999999] hidden items-center justify-center bg-black/90 [&.open]:flex";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML =
    '<img class="max-w-[90vw] max-h-[90vh] object-contain" alt="" />' +
    '<button type="button" data-lb="close" aria-label="Close" class="absolute top-4 right-4 w-9 h-9 border-0 bg-black/30 text-white text-[28px] leading-none cursor-pointer">&times;</button>' +
    '<button type="button" data-lb="prev" aria-label="Previous" class="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 border-0 bg-black/30 text-white text-[32px] leading-none cursor-pointer">&lsaquo;</button>' +
    '<button type="button" data-lb="next" aria-label="Next" class="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 border-0 bg-black/30 text-white text-[32px] leading-none cursor-pointer">&rsaquo;</button>';
  document.body.append(overlay);
  const image = overlay.querySelector("img")!;
  let current = 0;
  const show = (i: number) => {
    current = (i + galleryLinks.length) % galleryLinks.length;
    image.src = galleryLinks[current].href;
    overlay.classList.add("open");
  };
  const close = () => overlay.classList.remove("open");
  galleryLinks.forEach((link, i) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      show(i);
    }),
  );
  overlay.addEventListener("click", (event) => {
    const action = (event.target as HTMLElement).dataset.lb;
    if (action === "prev") show(current - 1);
    else if (action === "next") show(current + 1);
    else if (event.target !== image) close();
  });
  document.addEventListener("keydown", (event) => {
    if (!overlay.classList.contains("open")) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
}

// Count-up numbers (PureCounter: start at 0, run once when visible).
const counters = $$("[data-counter-end]");
if (counters.length) {
  const run = (el: HTMLElement) => {
    const end = Number(el.dataset.counterEnd);
    const duration = Number(el.dataset.counterDuration ?? 2) * 1000;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(end * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      run(entry.target as HTMLElement);
    }
  });
  for (const el of counters) {
    el.textContent = "0";
    observer.observe(el);
  }
}

// Contact form (validate.js: POST to the form action, show loading, error or sent message).
for (const form of $$<HTMLFormElement>("[data-contact-form]")) {
  const loading = form.querySelector(".loading");
  const error = form.querySelector(".error-message");
  const sent = form.querySelector(".sent-message");
  const fail = (message: unknown) => {
    loading?.classList.remove("is-visible");
    if (error) error.innerHTML = String(message);
    error?.classList.add("is-visible");
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const action = form.getAttribute("action");
    if (!action) return fail("The form action property is not set!");
    loading?.classList.add("is-visible");
    error?.classList.remove("is-visible");
    sent?.classList.remove("is-visible");
    try {
      const response = await fetch(action, { method: "POST", body: new FormData(form), headers: { "X-Requested-With": "XMLHttpRequest" } });
      const data = await response.text();
      loading?.classList.remove("is-visible");
      if (data.trim() !== "OK") throw new Error(data ? data : `Form submission failed and no error message returned from: ${action}`);
      sent?.classList.add("is-visible");
      form.reset();
    } catch (err) {
      fail(err);
    }
  });
}
