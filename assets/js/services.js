(() => {
  "use strict";

  const isEn = (document.documentElement.lang || "id").toLowerCase().startsWith("en");
  const t = isEn
    ? {
        toDark: "Switch to dark mode",
        toLight: "Switch to light mode",
        darkTitle: "Dark mode",
        lightTitle: "Light mode",
        skuUnit: (n) => `${n} ${n === 1 ? "SKU" : "SKUs"}`,
        errMissing: "Please fill in your name, contact, and a brief description of your need.",
        errAgree: "Please confirm you have read the service terms first.",
        openingWa: (url) =>
          `Opening WhatsApp… If it did not open automatically, <a href="${url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline">click here</a>.`,
        waLines: ({ sku, title, price, name, contact, brief }) => [
          `Hi Bizzagi Team, I would like to order a service:`,
          `SKU: ${sku} — ${title}`,
          `Starting price: ${price}`,
          `Name: ${name}`,
          `Contact: ${contact}`,
          `Requirements:`,
          brief,
          ``,
          `(I have read the terms for ${sku} on bizzagi.com)`
        ]
      }
    : {
        toDark: "Beralih ke mode gelap",
        toLight: "Beralih ke mode terang",
        darkTitle: "Mode gelap",
        lightTitle: "Mode terang",
        skuUnit: (n) => `${n} SKU`,
        errMissing: "Lengkapi nama, kontak, dan ringkasan kebutuhan Anda.",
        errAgree: "Centang persetujuan ketentuan layanan terlebih dahulu.",
        openingWa: (url) =>
          `Membuka WhatsApp… Jika tidak terbuka otomatis, <a href="${url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline">klik di sini</a>.`,
        waLines: ({ sku, title, price, name, contact, brief }) => [
          `Halo Tim Bizzagi, saya ingin memesan layanan:`,
          `SKU: ${sku} — ${title}`,
          `Harga mulai: ${price}`,
          `Nama: ${name}`,
          `Kontak: ${contact}`,
          `Kebutuhan:`,
          brief,
          ``,
          `(Saya telah membaca ketentuan layanan ${sku} di bizzagi.com)`
        ]
      };

  // Theme toggle (dark default, optional light mode persisted in localStorage)
  const root = document.documentElement;
  const savedTheme = (() => {
    try {
      return localStorage.getItem("bizzagi-theme");
    } catch {
      return null;
    }
  })();
  if (savedTheme === "light") root.setAttribute("data-theme", "light");

  const themeBtn = document.querySelector("[data-theme-toggle]");
  const syncThemeIcon = () => {
    if (!themeBtn) return;
    const isLight = root.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-label", isLight ? t.toDark : t.toLight);
    themeBtn.setAttribute("title", isLight ? t.darkTitle : t.lightTitle);
    themeBtn.innerHTML = isLight
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  };
  syncThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (next === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      try {
        localStorage.setItem("bizzagi-theme", next);
      } catch {
        // ignore storage restrictions
      }
      syncThemeIcon();
    });
  }

  // Mobile navigation drawer
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Catalog live search & category filter
  const searchInput = document.querySelector("[data-catalog-search]");
  const clearBtn = document.querySelector("[data-catalog-clear]");
  const categorySelect = document.querySelector("[data-catalog-category]");
  const matchCountEl = document.querySelector("[data-catalog-count]");
  const emptyStateEl = document.querySelector("[data-catalog-empty]");
  const categorySections = [...document.querySelectorAll("[data-cat-section]")];

  if (searchInput && categorySections.length) {
    const applyFilter = () => {
      const q = searchInput.value.trim().toLowerCase();
      const selectedCat = categorySelect ? categorySelect.value : "all";
      if (clearBtn) clearBtn.classList.toggle("is-visible", q.length > 0);

      let totalMatches = 0;
      categorySections.forEach((section) => {
        const catId = section.getAttribute("data-cat-section");
        const catAllowed = selectedCat === "all" || selectedCat === catId;
        let sectionVisible = 0;

        section.querySelectorAll("[data-sku-item]").forEach((item) => {
          const haystack = (item.getAttribute("data-search") || "").toLowerCase();
          const show = catAllowed && (!q || haystack.includes(q));
          item.hidden = !show;
          if (show) {
            sectionVisible += 1;
            totalMatches += 1;
          }
        });

        section.hidden = sectionVisible === 0;
      });

      if (matchCountEl) {
        matchCountEl.textContent = t.skuUnit(totalMatches);
      }
      if (emptyStateEl) {
        emptyStateEl.classList.toggle("is-visible", totalMatches === 0);
      }
    };

    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchInput.value = params.get("q");
    if (params.get("category") && categorySelect) {
      const target = params.get("category");
      if ([...categorySelect.options].some((opt) => opt.value === target)) {
        categorySelect.value = target;
      }
    }

    searchInput.addEventListener("input", applyFilter);
    if (categorySelect) categorySelect.addEventListener("change", applyFilter);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        applyFilter();
        searchInput.focus();
      });
    }

    applyFilter();
  }

  // FAQ accordion
  document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest("[data-faq-item]");
      if (!item) return;
      const open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  // SKU order brief form -> pre-filled WhatsApp message
  const orderForm = document.querySelector("[data-sku-order-form]");
  if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const statusEl = orderForm.querySelector("[data-form-status]");
      const name = orderForm.querySelector('[name="name"]')?.value.trim() || "";
      const contact = orderForm.querySelector('[name="contact"]')?.value.trim() || "";
      const brief = orderForm.querySelector('[name="brief"]')?.value.trim() || "";
      const agreed = orderForm.querySelector('[name="agree"]')?.checked || false;

      if (!name || !contact || !brief) {
        if (statusEl) {
          statusEl.textContent = t.errMissing;
          statusEl.className = "bz-form-status is-error";
        }
        return;
      }
      if (!agreed) {
        if (statusEl) {
          statusEl.textContent = t.errAgree;
          statusEl.className = "bz-form-status is-error";
        }
        return;
      }

      const waPhone = orderForm.getAttribute("data-wa-phone") || "6281299851190";
      const sku = orderForm.getAttribute("data-sku") || "";
      const title = orderForm.getAttribute("data-title") || "";
      const price = orderForm.getAttribute("data-price") || "";

      const lines = t.waLines({ sku, title, price, name, contact, brief });
      const waUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(waPhone)}&text=${encodeURIComponent(lines.join("\n"))}`;

      if (statusEl) {
        statusEl.innerHTML = t.openingWa(waUrl);
        statusEl.className = "bz-form-status is-success";
      }
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
})();
