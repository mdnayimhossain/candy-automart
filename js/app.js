/**
 * Candy AutoMart — Main Marketplace Interactive Engine
 */
(function () {
  "use strict";

  const CONFIG = window.CANDY_CONFIG;
  const CATALOG = window.CANDY_CATALOG;
  const API = window.CANDY_API;
  let ALL_ITEMS = [...CATALOG.cars, ...CATALOG.accessories];

  function rebuildAllItems() {
    ALL_ITEMS = [...CATALOG.cars, ...CATALOG.accessories];
  }

  // Application State (persisted where helpful)
  const state = {
    backendOnline: false,
    cart: JSON.parse(localStorage.getItem("candy_cart") || "[]"),
    wishlist: JSON.parse(localStorage.getItem("candy_wishlist") || "[]"),
    orders: JSON.parse(localStorage.getItem("candy_orders") || "[]"),
    promoDiscountRate: 0,
    promoCodeApplied: "",
    activeCategory: "all",
    activeCarFilter: "all",
    searchQuery: "",
    sortBy: "featured",
    visibleAccessoriesCount: 12,
    heroIndex: 0,
    heroTimer: null,
  };

  async function syncFromBackend() {
    const pill = document.getElementById("backendStatusPill");
    const pillTxt = document.getElementById("backendStatusText");
    if (!API || !API.isHttp) {
      if (pillTxt) pillTxt.textContent = "Local Mode";
      return;
    }
    try {
      await API.health();
      state.backendOnline = true;
      if (pill) pill.classList.add("online");
      if (pillTxt) pillTxt.textContent = "Backend Live (SQLite)";

      const [cfgRes, catRes] = await Promise.all([API.getConfig(), API.getCatalog()]);
      if (cfgRes.settings) {
        const s = cfgRes.settings;
        CONFIG.ownerName = s.ownerName || CONFIG.ownerName;
        CONFIG.contact.phoneDisplay = s.phoneDisplay || CONFIG.contact.phoneDisplay;
        CONFIG.contact.email = s.email || CONFIG.contact.email;
        CONFIG.contact.address = s.address || "";
        CONFIG.socials.facebook.url = s.facebookUrl || "";
        CONFIG.socials.instagram.url = s.instagramUrl || "";
        CONFIG.socials.discord.url = s.discordUrl || CONFIG.socials.discord.url;
        applyStoreConfig();
      }
      if (catRes.cars && catRes.accessories) {
        CATALOG.cars = catRes.cars;
        CATALOG.accessories = catRes.accessories;
        rebuildAllItems();
        renderFlashSale();
        renderCars();
        renderAccessories();
        renderCartDrawer();
      }
    } catch (err) {
      state.backendOnline = false;
      if (pillTxt) pillTxt.textContent = "Offline Fallback";
    }
  }

  // Helper: Format BDT Currency
  function formatPrice(amount) {
    return `${CONFIG.currencySymbol} ${Number(amount).toLocaleString("en-IN")}`;
  }

  // Helper: Find product or car by ID
  function findItemById(id) {
    return ALL_ITEMS.find((item) => item.id === id);
  }

  function saveState() {
    localStorage.setItem("candy_cart", JSON.stringify(state.cart));
    localStorage.setItem("candy_wishlist", JSON.stringify(state.wishlist));
    localStorage.setItem("candy_orders", JSON.stringify(state.orders));
  }

  // ==========================================================
  // Toast Notification System
  // ==========================================================
  function showToast(message, icon = "fa-circle-check") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="fa-solid ${icon}" style="color: #ff7c3a;"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(30px)";
      toast.style.transition = "all 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // ==========================================================
  // Universal Click Ripple Animation
  // ==========================================================
  document.addEventListener("click", (e) => {
    const target = e.target.closest(".btn-ripple");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - rect.left - size / 2}px`;
    wave.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(wave);
    setTimeout(() => wave.remove(), 620);
  });

  // ==========================================================
  // Bind Config Details (Owner, Phone, Gmail, Socials, Address)
  // ==========================================================
  function applyStoreConfig() {
    document.querySelectorAll('[data-bind="ownerName"]').forEach((el) => {
      el.textContent = CONFIG.ownerName;
    });
    document.querySelectorAll('[data-bind="phone"]').forEach((el) => {
      el.textContent = CONFIG.contact.phoneDisplay;
    });
    document.querySelectorAll('[data-bind="email"]').forEach((el) => {
      el.textContent = CONFIG.contact.email;
    });

    const addressEl = document.getElementById("footerAddressText");
    if (addressEl) {
      addressEl.textContent = CONFIG.contact.address || CONFIG.contact.addressPlaceholder;
      if (CONFIG.contact.address) addressEl.classList.remove("address-placeholder");
    }

    // Discord URLs
    ["topDiscordLink", "cardDiscordLink", "bannerDiscordLink", "footerDiscordLink", "dockDiscordLink"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el && CONFIG.socials.discord.url) el.href = CONFIG.socials.discord.url;
      }
    );

    // Facebook & Instagram (kept blank unless owner fills them in config.js)
    const fb = document.getElementById("footerFacebookLink");
    const ig = document.getElementById("footerInstagramLink");
    [
      { el: fb, cfg: CONFIG.socials.facebook },
      { el: ig, cfg: CONFIG.socials.instagram },
    ].forEach(({ el, cfg }) => {
      if (!el) return;
      if (cfg.url && cfg.url.trim() !== "") {
        el.href = cfg.url;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
        el.classList.remove("blank-slot");
        el.title = cfg.label;
      } else {
        el.addEventListener("click", (ev) => {
          ev.preventDefault();
          showToast(`${cfg.label} link is kept blank — add it anytime in js/config.js`, "fa-circle-info");
        });
      }
    });
  }

  // ==========================================================
  // Mega Category Sidebar, Search Select & Mobile Drawer
  // ==========================================================
  function renderCategories() {
    const megaList = document.getElementById("megaCatList");
    const megaFlyout = document.getElementById("megaFlyout");
    const sidebar = document.getElementById("megaSidebar");
    const searchSelect = document.getElementById("searchCategorySelect");
    const catGrid = document.getElementById("categoryCardsGrid");
    const accFilterBar = document.getElementById("accFilterBar");
    const mobileCatBody = document.getElementById("mobileCategoryBody");

    megaList.innerHTML = "";
    catGrid.innerHTML = "";
    mobileCatBody.innerHTML = "";

    // Filter tabs
    accFilterBar.innerHTML = `
      <button type="button" class="acc-tab-btn active anim-click-pop" data-cat="all">
        <i class="fa-solid fa-border-all"></i> All Accessories
      </button>
    `;

    CATALOG.categories.forEach((cat) => {
      // Search dropdown option
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.name;
      searchSelect.appendChild(opt);

      // Left Mega Sidebar Item
      const li = document.createElement("li");
      li.className = "mega-cat-item";
      li.innerHTML = `
        <span class="mega-cat-left">
          <i class="fa-solid ${cat.icon}"></i>
          <span>${cat.name}</span>
        </span>
        <i class="fa-solid fa-chevron-right" style="font-size:10px;opacity:0.5;"></i>
      `;

      li.addEventListener("mouseenter", () => {
        document.querySelectorAll(".mega-cat-item").forEach((el) => el.classList.remove("active"));
        li.classList.add("active");
        megaFlyout.classList.remove("hidden");
        megaFlyout.innerHTML = `
          <h4><i class="fa-solid ${cat.icon}"></i> ${cat.name}</h4>
          <ul class="mega-flyout-list">
            ${cat.subcategories
              .map(
                (sub) =>
                  `<li><button type="button" data-flyout-cat="${cat.id}">${sub}</button></li>`
              )
              .join("")}
          </ul>
        `;
        megaFlyout.querySelectorAll("button").forEach((btn) => {
          btn.addEventListener("click", () => {
            navigateToCategory(cat.id);
            megaFlyout.classList.add("hidden");
          });
        });
      });

      li.addEventListener("click", () => navigateToCategory(cat.id));
      megaList.appendChild(li);

      // Shop by Category Visual Card
      const vCard = document.createElement("div");
      vCard.className = "cat-visual-card";
      vCard.innerHTML = `
        <div class="cat-visual-thumb">
          <img src="${cat.image}" alt="${cat.name}" loading="lazy" />
        </div>
        <span>${cat.shortName}</span>
      `;
      vCard.addEventListener("click", () => navigateToCategory(cat.id));
      catGrid.appendChild(vCard);

      // Accessory filter tab (skip cars-for-sale in accessory bar)
      if (cat.id !== "cars-for-sale") {
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.className = "acc-tab-btn anim-click-pop";
        tabBtn.dataset.cat = cat.id;
        tabBtn.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.shortName}`;
        accFilterBar.appendChild(tabBtn);
      }

      // Mobile drawer item
      const mobBtn = document.createElement("button");
      mobBtn.type = "button";
      mobBtn.className = "owner-action-row btn-ripple";
      mobBtn.style.width = "100%";
      mobBtn.style.marginBottom = "8px";
      mobBtn.innerHTML = `
        <span class="oar-icon" style="background:${cat.color};"><i class="fa-solid ${cat.icon}"></i></span>
        <span class="oar-text">
          <strong>${cat.name}</strong>
          <small>${cat.subcategories.slice(0, 2).join(", ")}</small>
        </span>
        <i class="fa-solid fa-chevron-right oar-arrow"></i>
      `;
      mobBtn.addEventListener("click", () => {
        closeMobileDrawer();
        navigateToCategory(cat.id);
      });
      mobileCatBody.appendChild(mobBtn);
    });

    sidebar.addEventListener("mouseleave", () => {
      megaFlyout.classList.add("hidden");
      document.querySelectorAll(".mega-cat-item").forEach((el) => el.classList.remove("active"));
    });

    // Accessory Filter Bar Clicks
    accFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".acc-tab-btn");
      if (!btn) return;
      setAccessoryCategory(btn.dataset.cat);
    });
  }

  function navigateToCategory(catId) {
    if (catId === "cars-for-sale") {
      document.getElementById("cars-section").scrollIntoView({ behavior: "smooth" });
      return;
    }
    setAccessoryCategory(catId);
    document.getElementById("accessories-section").scrollIntoView({ behavior: "smooth" });
  }

  function setAccessoryCategory(catId) {
    state.activeCategory = catId;
    state.visibleAccessoriesCount = 12;
    document.querySelectorAll(".acc-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cat === catId);
    });
    const catObj = CATALOG.categories.find((c) => c.id === catId);
    document.getElementById("activeFilterLabel").textContent =
      catId === "all"
        ? "Showing all car accessories & custom decorations"
        : `Filtered by: ${catObj ? catObj.name : catId}`;
    renderAccessories();
  }

  // ==========================================================
  // Hero Carousel
  // ==========================================================
  function renderHeroCarousel() {
    const slidesWrap = document.getElementById("heroSlides");
    const dotsWrap = document.getElementById("heroDots");
    slidesWrap.innerHTML = "";
    dotsWrap.innerHTML = "";

    CATALOG.heroSlides.forEach((slide, idx) => {
      const slideEl = document.createElement("div");
      slideEl.className = `hero-slide ${idx === 0 ? "active" : ""}`;
      slideEl.innerHTML = `
        <img src="${slide.image}" alt="${slide.title}" class="hero-slide-bg" />
        <div class="hero-slide-overlay"></div>
        <div class="hero-slide-content">
          <span class="hero-badge">${slide.badge}</span>
          <h1>${slide.title}</h1>
          <p>${slide.subtitle}</p>
          <div class="hero-cta-group">
            <button type="button" class="btn-candy btn-ripple" data-hero-action="${slide.ctaTarget}">
              ${slide.ctaText} <i class="fa-solid fa-arrow-right"></i>
            </button>
            <button type="button" class="btn-glass-white btn-ripple" data-hero-action="${slide.secondaryTarget}">
              ${slide.secondaryText}
            </button>
          </div>
        </div>
      `;
      slidesWrap.appendChild(slideEl);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `carousel-dot ${idx === 0 ? "active" : ""}`;
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => goToHeroSlide(idx));
      dotsWrap.appendChild(dot);
    });

    slidesWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hero-action]");
      if (!btn) return;
      const target = btn.dataset.heroAction;
      if (target === "whatsapp") {
        window.open(CONFIG.socials.whatsapp.url, "_blank", "noopener,noreferrer");
      } else if (target.startsWith("filter:")) {
        navigateToCategory(target.replace("filter:", ""));
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      }
    });

    document.getElementById("heroPrevBtn").addEventListener("click", () => {
      goToHeroSlide((state.heroIndex - 1 + CATALOG.heroSlides.length) % CATALOG.heroSlides.length);
    });
    document.getElementById("heroNextBtn").addEventListener("click", () => {
      goToHeroSlide((state.heroIndex + 1) % CATALOG.heroSlides.length);
    });

    const carousel = document.getElementById("heroCarousel");
    carousel.addEventListener("mouseenter", () => clearInterval(state.heroTimer));
    carousel.addEventListener("mouseleave", startHeroAutoplay);
    startHeroAutoplay();
  }

  function goToHeroSlide(index) {
    state.heroIndex = index;
    const slidesWrap = document.getElementById("heroSlides");
    slidesWrap.style.transform = `translateX(-${index * 100}%)`;
    document.querySelectorAll(".hero-slide").forEach((s, i) => s.classList.toggle("active", i === index));
    document.querySelectorAll(".carousel-dot").forEach((d, i) => d.classList.toggle("active", i === index));
  }

  function startHeroAutoplay() {
    clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => {
      goToHeroSlide((state.heroIndex + 1) % CATALOG.heroSlides.length);
    }, 5200);
  }

  // ==========================================================
  // Flash Sale Countdown Timer
  // ==========================================================
  function startFlashCountdown() {
    let remainingSeconds = 6 * 3600 + 42 * 60 + 18;
    const hEl = document.getElementById("cdHours");
    const mEl = document.getElementById("cdMinutes");
    const sEl = document.getElementById("cdSeconds");

    setInterval(() => {
      remainingSeconds = remainingSeconds > 0 ? remainingSeconds - 1 : 6 * 3600 + 42 * 60 + 18;
      const hrs = String(Math.floor(remainingSeconds / 3600)).padStart(2, "0");
      const mins = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, "0");
      const secs = String(remainingSeconds % 60).padStart(2, "0");
      hEl.textContent = hrs;
      mEl.textContent = mins;
      sEl.textContent = secs;
    }, 1000);
  }

  // ==========================================================
  // Product Card Builder
  // ==========================================================
  function createProductCard(item, isFlash = false) {
    const isSaved = state.wishlist.includes(item.id);
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-thumb">
        ${item.discount ? `<span class="discount-tag">-${item.discount}%</span>` : ""}
        ${item.badge ? `<span class="card-badge-tag">${item.badge}</span>` : ""}
        <button type="button" class="card-wishlist-btn ${isSaved ? "active" : ""}" data-wishlist-id="${item.id}" aria-label="Save item">
          <i class="${isSaved ? "fa-solid" : "fa-regular"} fa-heart"></i>
        </button>
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </div>
      <div class="product-info">
        <h3 class="product-title" title="${item.name}">${item.name}</h3>
        <div class="product-price-row">
          <span class="product-price">${formatPrice(item.price)}</span>
          ${item.originalPrice ? `<span class="product-old-price">${formatPrice(item.originalPrice)}</span>` : ""}
        </div>
        <div class="product-meta-row">
          <span class="rating-stars"><i class="fa-solid fa-star"></i> ${item.rating} (${item.reviews})</span>
          <span>${item.sold} sold</span>
        </div>
        ${
          isFlash
            ? `
          <div class="flash-progress-wrap">
            <div class="flash-progress-bar">
              <div class="flash-progress-fill" style="width:${item.flashSoldPercent || 80}%"></div>
            </div>
            <span class="flash-stock-txt">${item.stock <= 5 ? `Only ${item.stock} left!` : "Selling fast"}</span>
          </div>`
            : ""
        }
        <button type="button" class="card-add-btn btn-ripple" data-add-id="${item.id}">
          <i class="fa-solid fa-cart-plus"></i> Add to Cart
        </button>
      </div>
    `;

    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-wishlist-id]")) {
        e.stopPropagation();
        toggleWishlist(item.id);
        return;
      }
      if (e.target.closest("[data-add-id]")) {
        e.stopPropagation();
        addToCart(item.id, item.variants?.[0] || "Standard", 1);
        return;
      }
      openProductModal(item.id);
    });

    return card;
  }

  function renderFlashSale() {
    const grid = document.getElementById("flashSaleGrid");
    grid.innerHTML = "";
    const flashItems = CATALOG.accessories.filter((a) => a.flashSale).slice(0, 6);
    flashItems.forEach((item) => grid.appendChild(createProductCard(item, true)));
  }

  // ==========================================================
  // Cars For Sale Showroom
  // ==========================================================
  function renderCars() {
    const grid = document.getElementById("carsGrid");
    grid.innerHTML = "";

    const filtered = CATALOG.cars.filter(
      (car) => state.activeCarFilter === "all" || car.carCategory === state.activeCarFilter
    );

    filtered.forEach((car) => {
      const el = document.createElement("article");
      el.className = "car-showroom-item";
      const specEntries = Object.entries(car.specs).slice(0, 4);

      el.innerHTML = `
        <div class="car-thumb">
          <span class="discount-tag">${car.badge}</span>
          <img src="${car.image}" alt="${car.name}" loading="lazy" />
        </div>
        <div class="car-body">
          <div class="car-top-meta">
            <span class="car-cat-pill">${car.carCategory}</span>
            <span class="rating-stars"><i class="fa-solid fa-star"></i> ${car.rating} (${car.reviews} reviews)</span>
          </div>
          <h3 class="car-title">${car.name}</h3>
          <div class="car-specs-grid">
            ${specEntries
              .map(([k, v]) => `<div><span>${k}:</span> <strong>${v}</strong></div>`)
              .join("")}
          </div>
          <div class="car-price-bar">
            <span class="car-price">${formatPrice(car.price)}</span>
            <span class="product-old-price">${formatPrice(car.originalPrice)}</span>
          </div>
          <div class="car-actions-row">
            <button type="button" class="btn-candy btn-ripple" style="flex:1;" data-view-car="${car.id}">
              <i class="fa-solid fa-circle-info"></i> Full Specs
            </button>
            <a
              href="https://wa.me/8801642470613?text=${encodeURIComponent(
                `Hello MD. Nayim Hossain (Candy AutoMart), I am interested in the ${car.name} (${formatPrice(car.price)}).`
              )}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline-candy btn-ripple"
              style="border-color:#25d366;color:#128c7e;"
            >
              <i class="fa-brands fa-whatsapp"></i> Inquire
            </a>
          </div>
        </div>
      `;

      el.querySelector("[data-view-car]").addEventListener("click", () => openProductModal(car.id));
      el.querySelector(".car-thumb").addEventListener("click", () => openProductModal(car.id));
      grid.appendChild(el);
    });
  }

  // ==========================================================
  // Accessories Grid (Filter + Sort + Search + Load More)
  // ==========================================================
  function renderAccessories() {
    const grid = document.getElementById("accessoriesGrid");
    const emptyEl = document.getElementById("emptySearchState");
    const loadMoreBtn = document.getElementById("loadMoreBtn");

    let list = [...CATALOG.accessories];

    if (state.activeCategory !== "all") {
      list = list.filter((item) => item.category === state.activeCategory);
    }

    if (state.searchQuery.trim() !== "") {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    if (state.sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (state.sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (state.sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (state.sortBy === "discount") list.sort((a, b) => (b.discount || 0) - (a.discount || 0));

    grid.innerHTML = "";

    if (list.length === 0) {
      emptyEl.classList.remove("hidden");
      loadMoreBtn.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    const visible = list.slice(0, state.visibleAccessoriesCount);
    visible.forEach((item) => grid.appendChild(createProductCard(item, false)));

    loadMoreBtn.classList.toggle("hidden", list.length <= state.visibleAccessoriesCount);
  }

  // ==========================================================
  // Live Search & Autocomplete Dropdown
  // ==========================================================
  function setupSearch() {
    const input = document.getElementById("searchInput");
    const clearBtn = document.getElementById("searchClearBtn");
    const dropdown = document.getElementById("searchDropdown");
    const catSelect = document.getElementById("searchCategorySelect");
    const form = document.getElementById("searchForm");

    input.addEventListener("input", () => {
      const val = input.value.trim();
      clearBtn.classList.toggle("hidden", val === "");
      if (val.length < 1) {
        dropdown.classList.add("hidden");
        return;
      }
      const q = val.toLowerCase();
      const scope = catSelect.value;
      const matches = ALL_ITEMS.filter((item) => {
        const matchCat = scope === "all" || item.category === scope;
        return matchCat && (item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
      }).slice(0, 7);

      if (matches.length === 0) {
        dropdown.innerHTML = `<div style="padding:14px;text-align:center;color:#6b7280;font-size:13px;">No results for "${val}"</div>`;
      } else {
        dropdown.innerHTML = matches
          .map(
            (m) => `
          <div class="search-suggest-item" data-suggest-id="${m.id}">
            <img src="${m.image}" alt="${m.name}" />
            <div class="search-suggest-info">
              <strong>${m.name}</strong>
              <span>${formatPrice(m.price)}</span>
            </div>
            <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:12px;color:#9ca3af;"></i>
          </div>`
          )
          .join("");
      }
      dropdown.classList.remove("hidden");
    });

    dropdown.addEventListener("click", (e) => {
      const row = e.target.closest("[data-suggest-id]");
      if (!row) return;
      dropdown.classList.add("hidden");
      openProductModal(row.dataset.suggestId);
    });

    clearBtn.addEventListener("click", () => {
      input.value = "";
      state.searchQuery = "";
      clearBtn.classList.add("hidden");
      dropdown.classList.add("hidden");
      renderAccessories();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      dropdown.classList.add("hidden");
      state.searchQuery = input.value.trim();
      const scope = catSelect.value;
      if (scope === "cars-for-sale") {
        document.getElementById("cars-section").scrollIntoView({ behavior: "smooth" });
      } else {
        state.activeCategory = scope;
        renderAccessories();
        document.getElementById("accessories-section").scrollIntoView({ behavior: "smooth" });
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrapper")) dropdown.classList.add("hidden");
    });
  }

  // ==========================================================
  // Cart & Wishlist Logic
  // ==========================================================
  function addToCart(id, variant, qty = 1) {
    const item = findItemById(id);
    if (!item) return;

    const existing = state.cart.find((c) => c.id === id && c.variant === variant);
    if (existing) existing.qty += qty;
    else state.cart.push({ id, variant, qty });

    saveState();
    updateBadges(true);
    renderCartDrawer();
    showToast(`Added "${item.name.slice(0, 32)}..." to cart!`);
  }

  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx > -1) {
      state.wishlist.splice(idx, 1);
      showToast("Removed from saved items", "fa-heart-crack");
    } else {
      state.wishlist.push(id);
      showToast("Saved to your wishlist!", "fa-heart");
    }
    saveState();
    updateBadges(false);
    renderFlashSale();
    renderAccessories();
    renderWishlistDrawer();
  }

  function updateBadges(animateCart = false) {
    const totalQty = state.cart.reduce((sum, c) => sum + c.qty, 0);
    const cartBadge = document.getElementById("cartBadge");
    const wishBadge = document.getElementById("wishlistBadge");
    cartBadge.textContent = totalQty;
    wishBadge.textContent = state.wishlist.length;
    document.getElementById("cartDrawerCount").textContent = totalQty;
    document.getElementById("wishlistDrawerCount").textContent = state.wishlist.length;

    if (animateCart) {
      cartBadge.classList.remove("badge-pop");
      void cartBadge.offsetWidth;
      cartBadge.classList.add("badge-pop");
    }
  }

  function computeCartTotals() {
    let subtotal = 0;
    let hasCar = false;
    state.cart.forEach((c) => {
      const item = findItemById(c.id);
      if (item) {
        subtotal += item.price * c.qty;
        if (item.type === "car") hasCar = true;
      }
    });
    const discount = Math.round(subtotal * state.promoDiscountRate);
    const afterDiscount = subtotal - discount;
    const shipping =
      subtotal === 0 || hasCar || afterDiscount >= CONFIG.freeShippingThreshold
        ? 0
        : CONFIG.standardShippingFee;
    return { subtotal, discount, shipping, total: afterDiscount + shipping };
  }

  function renderCartDrawer() {
    const container = document.getElementById("cartItemsContainer");
    const footer = document.getElementById("cartDrawerFooter");

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="border:none;">
          <i class="fa-solid fa-cart-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Explore cars, RGB lights, seat covers &amp; decorations!</p>
        </div>
      `;
      footer.classList.add("hidden");
      return;
    }

    footer.classList.remove("hidden");
    container.innerHTML = state.cart
      .map((entry, idx) => {
        const item = findItemById(entry.id);
        if (!item) return "";
        return `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <div class="cart-item-variant">Option: ${entry.variant}</div>
            <div class="cart-item-price">${formatPrice(item.price * entry.qty)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div class="qty-stepper">
                <button type="button" data-cart-dec="${idx}">-</button>
                <span>${entry.qty}</span>
                <button type="button" data-cart-inc="${idx}">+</button>
              </div>
              <button type="button" data-cart-del="${idx}" style="color:#ef4444;font-size:12px;font-weight:600;">
                <i class="fa-solid fa-trash"></i> Remove
              </button>
            </div>
          </div>
        </div>`;
      })
      .join("");

    const totals = computeCartTotals();
    document.getElementById("cartSubtotal").textContent = formatPrice(totals.subtotal);
    document.getElementById("cartDiscount").textContent = `-${formatPrice(totals.discount)}`;
    document.getElementById("cartShipping").textContent =
      totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping);
    document.getElementById("cartTotal").textContent = formatPrice(totals.total);
  }

  function renderWishlistDrawer() {
    const container = document.getElementById("wishlistItemsContainer");
    if (state.wishlist.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="border:none;">
          <i class="fa-regular fa-heart"></i>
          <h3>No saved items yet</h3>
          <p>Tap the heart icon on any car or accessory to save it here.</p>
        </div>`;
      return;
    }

    container.innerHTML = state.wishlist
      .map((id) => {
        const item = findItemById(id);
        if (!item) return "";
        return `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" class="btn-candy btn-ripple" style="padding:6px 12px;font-size:12px;" data-wish-add="${item.id}">
                Add to Cart
              </button>
              <button type="button" class="btn-outline-candy" style="padding:6px 10px;font-size:12px;" data-wish-remove="${item.id}">
                Remove
              </button>
            </div>
          </div>
        </div>`;
      })
      .join("");
  }

  // ==========================================================
  // Product Quick-View Modal
  // ==========================================================
  function openProductModal(id) {
    const item = findItemById(id);
    if (!item) return;

    let selectedVariant = item.variants?.[0] || "Standard";
    let qty = 1;

    const specsHtml = item.specs
      ? `<div class="car-specs-grid" style="margin:12px 0;">
          ${Object.entries(item.specs)
            .map(([k, v]) => `<div><span>${k}:</span> <strong>${v}</strong></div>`)
            .join("")}
        </div>`
      : "";

    const body = document.getElementById("productModalBody");
    body.innerHTML = `
      <div class="product-modal-grid">
        <div class="modal-img-box">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div>
          <span class="showroom-tag">${item.badge || "CANDY AUTOMART"}</span>
          <h2 style="font-size:21px;line-height:1.28;margin-bottom:8px;">${item.name}</h2>
          <div class="product-meta-row" style="justify-content:flex-start;gap:16px;margin-bottom:12px;">
            <span class="rating-stars"><i class="fa-solid fa-star"></i> ${item.rating} (${item.reviews} reviews)</span>
            <span>${item.sold} sold</span>
            <span style="color:#10b981;font-weight:700;">In Stock (${item.stock})</span>
          </div>
          <div class="product-price-row" style="margin-bottom:10px;">
            <span class="product-price" style="font-size:26px;">${formatPrice(item.price)}</span>
            ${item.originalPrice ? `<span class="product-old-price" style="font-size:14px;">${formatPrice(item.originalPrice)}</span>` : ""}
            ${item.discount ? `<span class="car-cat-pill">-${item.discount}% OFF</span>` : ""}
          </div>
          <p style="font-size:13.5px;color:#4b5563;margin-bottom:12px;">${item.description}</p>
          ${specsHtml}
          <div style="font-size:12.5px;font-weight:700;">Select Variant / Color:</div>
          <div class="variant-chips" id="modalVariantChips">
            ${(item.variants || ["Standard"])
              .map(
                (v, i) =>
                  `<button type="button" class="variant-chip ${i === 0 ? "active" : ""}" data-var="${v}">${v}</button>`
              )
              .join("")}
          </div>

          <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px;">
            <span style="font-size:12.5px;font-weight:700;">Quantity:</span>
            <div class="qty-stepper" style="margin-top:0;">
              <button type="button" id="modalQtyDec">-</button>
              <span id="modalQtyVal">1</span>
              <button type="button" id="modalQtyInc">+</button>
            </div>
          </div>

          <div class="modal-actions-stack">
            <button type="button" class="btn-candy btn-ripple" id="modalAddCartBtn">
              <i class="fa-solid fa-cart-plus"></i> Add to Cart
            </button>
            <a
              id="modalWhatsappBtn"
              href="https://wa.me/8801642470613?text=${encodeURIComponent(
                `Hello Candy AutoMart! I want to order: ${item.name} (${selectedVariant}) - ${formatPrice(item.price)}`
              )}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline-candy btn-ripple"
              style="border-color:#25d366;color:#128c7e;"
            >
              <i class="fa-brands fa-whatsapp"></i> Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll(".variant-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        body.querySelectorAll(".variant-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        selectedVariant = chip.dataset.var;
        document.getElementById("modalWhatsappBtn").href = `https://wa.me/8801642470613?text=${encodeURIComponent(
          `Hello Candy AutoMart! I want to order: ${item.name} (${selectedVariant}) x${qty} - ${formatPrice(
            item.price * qty
          )}`
        )}`;
      });
    });

    document.getElementById("modalQtyDec").addEventListener("click", () => {
      if (qty > 1) {
        qty--;
        document.getElementById("modalQtyVal").textContent = qty;
      }
    });
    document.getElementById("modalQtyInc").addEventListener("click", () => {
      if (qty < item.stock) {
        qty++;
        document.getElementById("modalQtyVal").textContent = qty;
      }
    });
    document.getElementById("modalAddCartBtn").addEventListener("click", () => {
      addToCart(item.id, selectedVariant, qty);
      closeModal("productModalBackdrop");
      openDrawer("cartDrawer");
    });

    document.getElementById("productModalBackdrop").classList.remove("hidden");
  }

  // ==========================================================
  // Checkout Modal
  // ==========================================================
  function openCheckoutModal() {
    const totals = computeCartTotals();
    const content = document.getElementById("checkoutModalContent");
    content.innerHTML = `
      <h2 style="font-size:20px;margin-bottom:6px;"><i class="fa-solid fa-bag-shopping" style="color:var(--candy-primary);"></i> Checkout — Candy AutoMart</h2>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px;">Total Payable: <strong style="color:var(--candy-primary);">${formatPrice(totals.total)}</strong></p>
      <form id="checkoutForm">
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="chkName" required placeholder="Your full name" />
        </div>
        <div class="form-group">
          <label>Mobile Number</label>
          <input type="tel" id="chkPhone" required placeholder="01XXX-XXXXXX" />
        </div>
        <div class="form-group">
          <label>Delivery Address</label>
          <textarea id="chkAddress" rows="2" required placeholder="House, Road, Area, District"></textarea>
        </div>
        <div class="form-group">
          <label>Payment Method</label>
          <select id="chkPayment">
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="bKash">bKash Merchant / Send Money</option>
            <option value="Nagad">Nagad</option>
            <option value="Showroom Pickup">Showroom Pickup (Pay on Visit)</option>
          </select>
        </div>
        <button type="submit" class="btn-candy full-width btn-ripple">
          CONFIRM ORDER (${formatPrice(totals.total)})
        </button>
      </form>
    `;

    document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("chkName").value.trim();
      const phone = document.getElementById("chkPhone").value.trim();
      const address = document.getElementById("chkAddress").value.trim();
      const payment = document.getElementById("chkPayment").value;

      const summaryLines = state.cart
        .map((c) => {
          const it = findItemById(c.id);
          return `${it ? it.name : c.id} (${c.variant}) x${c.qty}`;
        })
        .join(", ");

      let orderId = "CND-" + Math.floor(100000 + Math.random() * 900000);
      let finalTotal = totals.total;

      if (state.backendOnline) {
        try {
          const res = await API.createOrder({
            customerName: name,
            customerPhone: phone,
            customerAddress: address,
            paymentMethod: payment,
            promoCode: state.promoCodeApplied,
            items: state.cart,
          });
          orderId = res.order.id;
          finalTotal = res.order.total;
          syncFromBackend();
        } catch (err) {
          showToast(err.message || "Could not save order to server", "fa-triangle-exclamation");
          return;
        }
      }

      state.orders.unshift({
        id: orderId,
        date: new Date().toLocaleDateString(),
        total: finalTotal,
        status: "Confirmed — Preparing Dispatch",
        items: summaryLines,
      });

      const waMessage = `New Order ${orderId}%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(
        phone
      )}%0AAddress: ${encodeURIComponent(address)}%0APayment: ${encodeURIComponent(
        payment
      )}%0AItems: ${encodeURIComponent(summaryLines)}%0ATotal: ${encodeURIComponent(formatPrice(finalTotal))}`;

      state.cart = [];
      state.promoDiscountRate = 0;
      state.promoCodeApplied = "";
      saveState();
      updateBadges(false);
      renderCartDrawer();

      content.innerHTML = `
        <div style="text-align:center;padding:18px 8px;">
          <div style="width:68px;height:68px;border-radius:50%;background:#ecfdf5;color:#10b981;font-size:32px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <h2>Order Confirmed!</h2>
          <p style="color:var(--text-muted);margin:6px 0 14px;">Order ID: <strong>${orderId}</strong> ${
            state.backendOnline ? '<span class="car-cat-pill" style="margin-left:6px;">Saved in Database</span>' : ""
          }</p>
          <p style="font-size:13px;margin-bottom:18px;">Send your order confirmation directly to Owner <strong>MD. Nayim Hossain</strong> via WhatsApp or Gmail for fastest delivery:</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a href="https://wa.me/8801642470613?text=${waMessage}" target="_blank" rel="noopener noreferrer" class="cta-btn whatsapp btn-ripple">
              <i class="fa-brands fa-whatsapp"></i> Send via WhatsApp
            </a>
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=lifeleskiddo@gmail.com&su=Order%20${orderId}%20-%20Candy%20AutoMart&body=${waMessage}" target="_blank" rel="noopener noreferrer" class="cta-btn gmail btn-ripple">
              <i class="fa-solid fa-envelope"></i> Send via Gmail
            </a>
          </div>
        </div>
      `;
    });

    closeDrawer("cartDrawer");
    document.getElementById("checkoutModalBackdrop").classList.remove("hidden");
  }

  // ==========================================================
  // Customer Inquiry / Test Drive Modal (Backend Connected)
  // ==========================================================
  function openInquiryModal(defaultItem = "") {
    const content = document.getElementById("infoModalContent");
    content.innerHTML = `
      <h2 style="font-size:20px;margin-bottom:6px;"><i class="fa-solid fa-calendar-check" style="color:var(--candy-primary);"></i> Book Test Drive / Custom Inquiry</h2>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">Send a request directly to Candy AutoMart's backend database for <strong>${CONFIG.ownerName}</strong>.</p>
      <form id="inquiryForm">
        <div class="form-group">
          <label>Your Name</label>
          <input type="text" id="inqName" required placeholder="Full name" />
        </div>
        <div class="form-group">
          <label>Phone Number</label>
          <input type="tel" id="inqPhone" required placeholder="01XXX-XXXXXX" />
        </div>
        <div class="form-group">
          <label>Inquiry Type</label>
          <select id="inqType">
            <option value="Car Test Drive">Car Test Drive / Purchase</option>
            <option value="Custom Car Decoration">Custom Car Decoration Package</option>
            <option value="Bulk Accessory Order">Bulk / Wholesale Accessories</option>
            <option value="General Support">General Question</option>
          </select>
        </div>
        <div class="form-group">
          <label>Car / Accessory Name (Optional)</label>
          <input type="text" id="inqItem" value="${defaultItem}" placeholder="e.g. 2022 Toyota Premio or RGB Ambient Kit" />
        </div>
        <div class="form-group">
          <label>Message</label>
          <textarea id="inqMsg" rows="3" required placeholder="Write your preferred date, car model, or decoration details..."></textarea>
        </div>
        <button type="submit" class="btn-candy full-width btn-ripple">
          SUBMIT INQUIRY <i class="fa-solid fa-paper-plane"></i>
        </button>
      </form>
    `;

    document.getElementById("inquiryForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        customerName: document.getElementById("inqName").value.trim(),
        customerPhone: document.getElementById("inqPhone").value.trim(),
        inquiryType: document.getElementById("inqType").value,
        itemName: document.getElementById("inqItem").value.trim(),
        message: document.getElementById("inqMsg").value.trim(),
      };
      try {
        if (state.backendOnline) {
          await API.createInquiry(payload);
        }
        closeModal("infoModalBackdrop");
        showToast("Inquiry submitted! MD. Nayim Hossain will contact you soon.");
      } catch (err) {
        showToast(err.message || "Failed to send inquiry", "fa-triangle-exclamation");
      }
    });
    document.getElementById("infoModalBackdrop").classList.remove("hidden");
  }

  // ==========================================================
  // Owner & Order Tracking Info Modals
  // ==========================================================
  function openOwnerModal() {
    const content = document.getElementById("infoModalContent");
    content.innerHTML = `
      <h2 style="font-size:20px;margin-bottom:6px;"><i class="fa-solid fa-crown" style="color:var(--candy-primary);"></i> Candy AutoMart — Owner Info</h2>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px;">Direct contact channels to reach <strong>${CONFIG.ownerName}</strong></p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <a href="${CONFIG.contact.telHref}" class="owner-action-row call-row btn-ripple">
          <span class="oar-icon"><i class="fa-solid fa-phone-volume"></i></span>
          <span class="oar-text"><strong>Direct Call</strong><small>${CONFIG.contact.phoneDisplay}</small></span>
        </a>
        <a href="${CONFIG.contact.gmailComposeHref}" target="_blank" rel="noopener noreferrer" class="owner-action-row gmail-row btn-ripple">
          <span class="oar-icon"><i class="fa-solid fa-envelope"></i></span>
          <span class="oar-text"><strong>Send Message on Gmail</strong><small>${CONFIG.contact.email}</small></span>
        </a>
        <a href="${CONFIG.socials.whatsapp.url}" target="_blank" rel="noopener noreferrer" class="owner-action-row btn-ripple">
          <span class="oar-icon" style="background:var(--whatsapp);"><i class="fa-brands fa-whatsapp"></i></span>
          <span class="oar-text"><strong>WhatsApp Chat</strong><small>${CONFIG.contact.phoneDisplay}</small></span>
        </a>
        <a href="${CONFIG.socials.telegram.url}" target="_blank" rel="noopener noreferrer" class="owner-action-row btn-ripple">
          <span class="oar-icon" style="background:var(--telegram);"><i class="fa-brands fa-telegram"></i></span>
          <span class="oar-text"><strong>Telegram Direct</strong><small>${CONFIG.contact.phoneDisplay}</small></span>
        </a>
        <a href="${CONFIG.socials.discord.url}" target="_blank" rel="noopener noreferrer" class="owner-action-row btn-ripple">
          <span class="oar-icon" style="background:var(--discord);"><i class="fa-brands fa-discord"></i></span>
          <span class="oar-text"><strong>Discord</strong><small>Click to open Discord</small></span>
        </a>
        <div class="owner-action-row" style="background:#f8fafc;">
          <span class="oar-icon" style="background:#64748b;"><i class="fa-solid fa-location-dot"></i></span>
          <span class="oar-text"><strong>Showroom Address</strong><small>${CONFIG.contact.address || CONFIG.contact.addressPlaceholder}</small></span>
        </div>
      </div>
    `;
    document.getElementById("infoModalBackdrop").classList.remove("hidden");
  }

  async function renderTrackResults(query = "") {
    const listBox = document.getElementById("trackOrdersList");
    if (!listBox) return;
    let orders = state.orders;
    if (state.backendOnline) {
      try {
        const res = await API.getOrders(query);
        orders = res.orders.map((o) => ({
          id: o.id,
          date: o.createdAt,
          total: o.total,
          status: o.status,
          items: o.items.map((it) => `${it.name} (${it.variant}) x${it.qty}`).join(", "),
        }));
      } catch (e) {
        // Fallback to local
      }
    } else if (query.trim()) {
      orders = orders.filter((o) => o.id.toLowerCase().includes(query.toLowerCase()));
    }

    listBox.innerHTML =
      orders.length === 0
        ? `<p style="font-size:13px;color:var(--text-muted);">No matching orders found. Place an order or contact us on WhatsApp (${CONFIG.contact.phoneDisplay})!</p>`
        : orders
            .map(
              (o) => `
            <div style="padding:12px;border:1px solid var(--border-light);border-radius:10px;margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:13.5px;">
                <span>${o.id} <small style="color:var(--text-light);font-weight:500;">(${o.date || ""})</small></span>
                <span style="color:var(--candy-primary);">${formatPrice(o.total)}</span>
              </div>
              <div style="font-size:12px;color:var(--success);font-weight:700;margin:4px 0;">${o.status}</div>
              <div style="font-size:12px;color:var(--text-muted);">${o.items}</div>
            </div>`
            )
            .join("");
  }

  function openTrackOrderModal() {
    const content = document.getElementById("infoModalContent");
    content.innerHTML = `
      <h2 style="font-size:20px;margin-bottom:10px;"><i class="fa-solid fa-truck-fast" style="color:var(--candy-primary);"></i> Track Your Orders</h2>
      <div class="promo-input-row" style="margin-bottom:14px;">
        <input type="text" id="trackQueryInput" placeholder="Search by Order ID (e.g. CND-123456) or Phone..." />
        <button type="button" id="trackSearchBtn" class="btn-candy btn-ripple" style="padding:8px 14px;">Search</button>
      </div>
      <div id="trackOrdersList">Loading orders...</div>
    `;
    document.getElementById("infoModalBackdrop").classList.remove("hidden");
    renderTrackResults("");
    document.getElementById("trackSearchBtn").addEventListener("click", () => {
      renderTrackResults(document.getElementById("trackQueryInput").value);
    });
  }

  // ==========================================================
  // Owner Admin Dashboard Modal (Full Backend CRUD)
  // ==========================================================
  async function openAdminModal(activeTab = "orders") {
    const backdrop = document.getElementById("adminModalBackdrop");
    const content = document.getElementById("adminModalContent");
    backdrop.classList.remove("hidden");

    if (!state.backendOnline) {
      content.innerHTML = `
        <div style="text-align:center;padding:30px 10px;">
          <i class="fa-solid fa-server" style="font-size:36px;color:var(--candy-primary);margin-bottom:10px;"></i>
          <h3>Backend Server Not Running</h3>
          <p style="font-size:13px;color:var(--text-muted);margin-top:8px;">Start the Python backend with <code>python3 server.py</code> to manage SQLite orders, inventory, inquiries &amp; store settings.</p>
        </div>`;
      return;
    }

    content.innerHTML = `<p style="padding:24px;text-align:center;">Loading Candy AutoMart Backend Dashboard...</p>`;

    try {
      const [statsRes, ordersRes, inqRes, cfgRes] = await Promise.all([
        API.getStats(),
        API.getOrders(),
        API.getInquiries(),
        API.getConfig(),
      ]);
      const st = statsRes.stats;
      const orders = ordersRes.orders;
      const inquiries = inqRes.inquiries;
      const settings = cfgRes.settings;

      content.innerHTML = `
        <div class="admin-header-bar">
          <div>
            <span class="showroom-tag"><i class="fa-solid fa-database"></i> SQLITE BACKEND DASHBOARD</span>
            <h2 style="font-size:21px;">Owner Admin Panel — ${CONFIG.ownerName}</h2>
          </div>
          <span class="backend-status-pill online"><span class="status-dot"></span> Live Connected</span>
        </div>

        <div class="admin-stat-grid">
          <div class="admin-stat-card"><span>Total Orders</span><strong>${st.totalOrders}</strong></div>
          <div class="admin-stat-card"><span>Total Revenue</span><strong style="color:var(--candy-primary);">${formatPrice(st.totalRevenue)}</strong></div>
          <div class="admin-stat-card"><span>Products &amp; Cars</span><strong>${st.totalProducts}</strong></div>
          <div class="admin-stat-card"><span>Inquiries</span><strong>${st.totalInquiries}</strong></div>
        </div>

        <div class="admin-tabs" id="adminTabs">
          <button type="button" class="admin-tab-btn ${activeTab === "orders" ? "active" : ""}" data-tab="orders">Orders (${orders.length})</button>
          <button type="button" class="admin-tab-btn ${activeTab === "inquiries" ? "active" : ""}" data-tab="inquiries">Inquiries (${inquiries.length})</button>
          <button type="button" class="admin-tab-btn ${activeTab === "add-product" ? "active" : ""}" data-tab="add-product">+ Add Car / Accessory</button>
          <button type="button" class="admin-tab-btn ${activeTab === "settings" ? "active" : ""}" data-tab="settings">Address &amp; Social Links</button>
        </div>

        <div id="adminTabBody"></div>
      `;

      const tabBody = document.getElementById("adminTabBody");

      function renderTab(tab) {
        document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));

        if (tab === "orders") {
          tabBody.innerHTML =
            orders.length === 0
              ? `<p style="color:var(--text-muted);font-size:13px;">No orders in database yet.</p>`
              : orders
                  .map(
                    (o) => `
                  <div class="admin-list-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                      <div>
                        <strong>${o.id}</strong> — ${o.customerName} (${o.customerPhone})
                        <div style="font-size:12px;color:var(--text-muted);">${o.customerAddress} • ${o.paymentMethod} • ${o.createdAt}</div>
                      </div>
                      <div style="display:flex;align-items:center;gap:8px;">
                        <strong style="color:var(--candy-primary);">${formatPrice(o.total)}</strong>
                        <select class="sort-select" data-order-status="${o.id}" style="padding:5px 8px;font-size:12px;">
                          ${["Confirmed — Preparing Dispatch", "Packed & Ready", "Out for Delivery", "Delivered", "Cancelled"]
                            .map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`)
                            .join("")}
                        </select>
                      </div>
                    </div>
                    <div style="font-size:12px;margin-top:6px;color:#374151;">
                      Items: ${o.items.map((it) => `${it.name} (${it.variant}) x${it.qty}`).join(", ")}
                    </div>
                  </div>`
                  )
                  .join("");

          tabBody.querySelectorAll("[data-order-status]").forEach((sel) => {
            sel.addEventListener("change", async () => {
              await API.updateOrderStatus(sel.dataset.orderStatus, sel.value);
              showToast(`Order ${sel.dataset.orderStatus} updated to "${sel.value}"`);
            });
          });
        } else if (tab === "inquiries") {
          tabBody.innerHTML =
            inquiries.length === 0
              ? `<p style="color:var(--text-muted);font-size:13px;">No customer inquiries yet.</p>`
              : inquiries
                  .map(
                    (q) => `
                  <div class="admin-list-card">
                    <div style="display:flex;justify-content:space-between;font-size:13px;">
                      <strong>${q.customer_name} (${q.customer_phone})</strong>
                      <span class="car-cat-pill">${q.inquiry_type}</span>
                    </div>
                    <div style="font-size:12px;color:var(--candy-primary);font-weight:600;margin:3px 0;">${q.item_name || "General"}</div>
                    <div style="font-size:12.5px;color:#4b5563;">${q.message}</div>
                  </div>`
                  )
                  .join("");
        } else if (tab === "add-product") {
          tabBody.innerHTML = `
            <form id="adminAddProductForm" class="admin-list-card">
              <div class="admin-form-grid">
                <div class="form-group">
                  <label>Listing Type</label>
                  <select id="admProdType">
                    <option value="accessory">Car Accessory / Decoration</option>
                    <option value="car">Car For Sale</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Category</label>
                  <select id="admProdCat">
                    ${CATALOG.categories
                      .filter((c) => c.id !== "cars-for-sale")
                      .map((c) => `<option value="${c.id}">${c.name}</option>`)
                      .join("")}
                  </select>
                </div>
                <div class="form-group">
                  <label>Product / Car Title</label>
                  <input type="text" id="admProdName" required placeholder="e.g. Custom Starlight Floor Kit" />
                </div>
                <div class="form-group">
                  <label>Price (BDT ৳)</label>
                  <input type="number" id="admProdPrice" required min="1" placeholder="2500" />
                </div>
                <div class="form-group">
                  <label>Original Price (Optional)</label>
                  <input type="number" id="admProdOrig" placeholder="3500" />
                </div>
                <div class="form-group">
                  <label>Stock Quantity</label>
                  <input type="number" id="admProdStock" value="10" min="1" />
                </div>
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea id="admProdDesc" rows="2" required placeholder="Key features & compatibility..."></textarea>
              </div>
              <button type="submit" class="btn-candy btn-ripple"><i class="fa-solid fa-plus"></i> Save Listing to Database</button>
            </form>
          `;

          document.getElementById("adminAddProductForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const type = document.getElementById("admProdType").value;
            await API.createProduct({
              type,
              carCategory: type === "car" ? "Sedan" : null,
              category: document.getElementById("admProdCat").value,
              name: document.getElementById("admProdName").value.trim(),
              price: Number(document.getElementById("admProdPrice").value),
              originalPrice: Number(document.getElementById("admProdOrig").value) || null,
              stock: Number(document.getElementById("admProdStock").value) || 10,
              description: document.getElementById("admProdDesc").value.trim(),
            });
            await syncFromBackend();
            showToast("New listing added to SQLite & storefront!");
            openAdminModal("orders");
          });
        } else if (tab === "settings") {
          tabBody.innerHTML = `
            <form id="adminSettingsForm" class="admin-list-card">
              <div class="admin-form-grid">
                <div class="form-group">
                  <label>Showroom Address (leave blank until ready)</label>
                  <input type="text" id="admAddress" value="${settings.address || ""}" placeholder="Showroom address..." />
                </div>
                <div class="form-group">
                  <label>Discord Invite / Profile URL</label>
                  <input type="text" id="admDiscord" value="${settings.discordUrl || ""}" placeholder="https://discord.gg/..." />
                </div>
                <div class="form-group">
                  <label>Facebook Page URL (optional)</label>
                  <input type="text" id="admFacebook" value="${settings.facebookUrl || ""}" placeholder="https://facebook.com/..." />
                </div>
                <div class="form-group">
                  <label>Instagram URL (optional)</label>
                  <input type="text" id="admInstagram" value="${settings.instagramUrl || ""}" placeholder="https://instagram.com/..." />
                </div>
              </div>
              <button type="submit" class="btn-candy btn-ripple"><i class="fa-solid fa-floppy-disk"></i> Save Store Settings</button>
            </form>
          `;

          document.getElementById("adminSettingsForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            await API.updateConfig({
              address: document.getElementById("admAddress").value.trim(),
              discordUrl: document.getElementById("admDiscord").value.trim(),
              facebookUrl: document.getElementById("admFacebook").value.trim(),
              instagramUrl: document.getElementById("admInstagram").value.trim(),
            });
            await syncFromBackend();
            showToast("Store settings saved to SQLite database!");
          });
        }
      }

      document.getElementById("adminTabs").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tab]");
        if (btn) renderTab(btn.dataset.tab);
      });
      renderTab(activeTab);
    } catch (err) {
      content.innerHTML = `<p style="color:#ef4444;padding:20px;">Error loading admin panel: ${err.message}</p>`;
    }
  }

  // ==========================================================
  // Drawers & Modals Helpers
  // ==========================================================
  function openDrawer(drawerId) {
    document.getElementById("mobileDrawerBackdrop").classList.remove("hidden");
    document.getElementById(drawerId).classList.remove("hidden");
  }

  function closeDrawer(drawerId) {
    document.getElementById(drawerId).classList.add("hidden");
    const anyOpen = ["cartDrawer", "wishlistDrawer", "mobileCategoryDrawer"].some(
      (id) => !document.getElementById(id).classList.contains("hidden")
    );
    if (!anyOpen) document.getElementById("mobileDrawerBackdrop").classList.add("hidden");
  }

  function closeMobileDrawer() {
    closeDrawer("mobileCategoryDrawer");
  }

  function closeModal(backdropId) {
    document.getElementById(backdropId).classList.add("hidden");
  }

  // ==========================================================
  // Scroll Reveal Observer
  // ==========================================================
  function setupScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));
  }

  // ==========================================================
  // Wire All Events & Initialize
  // ==========================================================
  function init() {
    applyStoreConfig();
    renderCategories();
    renderHeroCarousel();
    startFlashCountdown();
    renderFlashSale();
    renderCars();
    renderAccessories();
    setupSearch();
    updateBadges(false);
    renderCartDrawer();
    renderWishlistDrawer();
    setupScrollReveal();

    // Sub-nav quick category links
    document.querySelectorAll("[data-quick-cat]").forEach((el) => {
      el.addEventListener("click", () => setAccessoryCategory(el.dataset.quickCat));
    });

    // Car Filter Pills
    document.getElementById("carFilterPills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-car-filter]");
      if (!btn) return;
      document.querySelectorAll("[data-car-filter]").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      state.activeCarFilter = btn.dataset.carFilter;
      renderCars();
    });

    // Sort select
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderAccessories();
    });

    // Load More
    document.getElementById("loadMoreBtn").addEventListener("click", () => {
      state.visibleAccessoriesCount += 12;
      renderAccessories();
    });

    // Reset Filters
    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      state.searchQuery = "";
      document.getElementById("searchInput").value = "";
      document.getElementById("searchClearBtn").classList.add("hidden");
      setAccessoryCategory("all");
    });

    // Copy Promo Code
    document.getElementById("copyPromoBtn").addEventListener("click", () => {
      navigator.clipboard?.writeText("CANDY10");
      showToast("Coupon CANDY10 copied! Apply in your cart for 10% OFF.", "fa-ticket");
    });

    // Apply Promo inside Cart
    document.getElementById("applyPromoBtn").addEventListener("click", () => {
      const code = document.getElementById("promoCodeInput").value.trim().toUpperCase();
      if (CONFIG.promoCodes[code]) {
        state.promoDiscountRate = CONFIG.promoCodes[code];
        state.promoCodeApplied = code;
        renderCartDrawer();
        showToast(`Promo ${code} applied! (${CONFIG.promoCodes[code] * 100}% OFF)`);
      } else {
        showToast("Invalid code. Try CANDY10!", "fa-triangle-exclamation");
      }
    });

    // Cart Drawer item controls
    document.getElementById("cartItemsContainer").addEventListener("click", (e) => {
      const inc = e.target.closest("[data-cart-inc]");
      const dec = e.target.closest("[data-cart-dec]");
      const del = e.target.closest("[data-cart-del]");
      if (inc) {
        state.cart[Number(inc.dataset.cartInc)].qty++;
      } else if (dec) {
        const i = Number(dec.dataset.cartDec);
        if (state.cart[i].qty > 1) state.cart[i].qty--;
        else state.cart.splice(i, 1);
      } else if (del) {
        state.cart.splice(Number(del.dataset.cartDel), 1);
      } else {
        return;
      }
      saveState();
      updateBadges(false);
      renderCartDrawer();
    });

    // Wishlist Drawer item controls
    document.getElementById("wishlistItemsContainer").addEventListener("click", (e) => {
      const add = e.target.closest("[data-wish-add]");
      const rem = e.target.closest("[data-wish-remove]");
      if (add) {
        const item = findItemById(add.dataset.wishAdd);
        addToCart(item.id, item.variants?.[0] || "Standard", 1);
      } else if (rem) {
        toggleWishlist(rem.dataset.wishRemove);
      }
    });

    // Drawer / Modal Triggers
    document.getElementById("openCartBtn").addEventListener("click", () => openDrawer("cartDrawer"));
    document.getElementById("closeCartBtn").addEventListener("click", () => closeDrawer("cartDrawer"));
    document.getElementById("openWishlistBtn").addEventListener("click", () => openDrawer("wishlistDrawer"));
    document.getElementById("closeWishlistBtn").addEventListener("click", () => closeDrawer("wishlistDrawer"));
    document.getElementById("mobileMenuBtn").addEventListener("click", () => openDrawer("mobileCategoryDrawer"));
    document.getElementById("closeMobileDrawerBtn").addEventListener("click", closeMobileDrawer);
    document.getElementById("mobileDrawerBackdrop").addEventListener("click", () => {
      closeDrawer("cartDrawer");
      closeDrawer("wishlistDrawer");
      closeMobileDrawer();
    });

    document.getElementById("proceedCheckoutBtn").addEventListener("click", openCheckoutModal);
    document.getElementById("openOwnerModalBtn").addEventListener("click", openOwnerModal);
    document.getElementById("openInquiryModalBtn").addEventListener("click", () => openInquiryModal(""));
    document.getElementById("openAdminModalBtn").addEventListener("click", () => openAdminModal("orders"));
    document.getElementById("openTrackModalBtn").addEventListener("click", openTrackOrderModal);
    document.getElementById("footerTrackBtn").addEventListener("click", openTrackOrderModal);
    document.getElementById("serviceDeliveryBtn").addEventListener("click", () => {
      showToast("Free nationwide delivery on orders over ৳ 5,000!", "fa-truck-fast");
    });

    ["productModalBackdrop", "checkoutModalBackdrop", "infoModalBackdrop", "adminModalBackdrop"].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener("click", (e) => {
        if (e.target === el) closeModal(id);
      });
    });

    document.getElementById("closeProductModalBtn").addEventListener("click", () => closeModal("productModalBackdrop"));
    document.getElementById("closeCheckoutModalBtn").addEventListener("click", () => closeModal("checkoutModalBackdrop"));
    document.getElementById("closeInfoModalBtn").addEventListener("click", () => closeModal("infoModalBackdrop"));
    document.getElementById("closeAdminModalBtn").addEventListener("click", () => closeModal("adminModalBackdrop"));

    // Floating Quick-Contact Dock toggle
    const dock = document.getElementById("floatingDock");
    document.getElementById("dockToggleBtn").addEventListener("click", () => {
      dock.classList.toggle("open");
    });

    // Connect to Python + SQLite Backend
    syncFromBackend();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
