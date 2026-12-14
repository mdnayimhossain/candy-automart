/* global React, ReactDOM */
const { useState, useEffect, useMemo } = React;

const BD_MFS_METHODS = [
  { id: "bKash", label: "bKash", color: "#E2136E", group: "mfs", icon: "fa-mobile-screen-button" },
  { id: "Nagad", label: "Nagad", color: "#F26522", group: "mfs", icon: "fa-wallet" },
  { id: "Rocket", label: "Rocket (DBBL)", color: "#8C3494", group: "mfs", icon: "fa-rocket" },
  { id: "Upay", label: "Upay", color: "#0055A5", group: "mfs", icon: "fa-money-bill-transfer" },
  { id: "Tap", label: "Tap", color: "#00B894", group: "mfs", icon: "fa-hand-pointer" },
  { id: "CellFin", label: "CellFin (IBBL)", color: "#007A3D", group: "mfs", icon: "fa-building-columns" },
];

const BD_CARD_METHODS = [
  { id: "Visa", label: "Visa (Debit / Credit)", color: "#1A1F71", group: "card", icon: "fa-brands fa-cc-visa" },
  { id: "Mastercard", label: "Mastercard", color: "#EB001B", group: "card", icon: "fa-brands fa-cc-mastercard" },
  { id: "AMEX", label: "American Express", color: "#006FCF", group: "card", icon: "fa-brands fa-cc-amex" },
  { id: "DBBL Nexus", label: "DBBL Nexus Card", color: "#0054A6", group: "card", icon: "fa-solid fa-credit-card" },
  { id: "Q-Cash", label: "Q-Cash Card", color: "#0D9488", group: "card", icon: "fa-solid fa-credit-card" },
  { id: "UnionPay", label: "UnionPay Card", color: "#D9232E", group: "card", icon: "fa-solid fa-credit-card" },
];

const BD_BANK_METHODS = [
  { id: "Bank Transfer (NPSB/BEFTN)", label: "BD Bank Transfer (NPSB / BEFTN / Citytouch / EBL / BRAC)", color: "#0F172A", group: "bank", icon: "fa-solid fa-landmark" },
];

const ALL_DIGITAL_METHODS = [...BD_MFS_METHODS, ...BD_CARD_METHODS, ...BD_BANK_METHODS];

function formatPrice(amount) {
  return `৳ ${Number(amount || 0).toLocaleString("en-IN")}`;
}

function calculateEmi(total, downPct, months) {
  const dpAmount = Math.round(total * (downPct / 100));
  const financed = Math.max(0, total - dpAmount);
  const monthlyRate = 0.09 / 12;
  const emi =
    financed > 0
      ? Math.round(
          (financed * monthlyRate * Math.pow(1 + monthlyRate, months)) /
            (Math.pow(1 + monthlyRate, months) - 1)
        )
      : 0;
  return { downPct, dpAmount, financed, months, emi };
}

function CandyAutoMartApp() {
  const defaultCfg = window.CANDY_CONFIG;
  const baseCatalog = window.CANDY_CATALOG;
  const API = window.CANDY_API;

  // Store & Backend State
  const [backendOnline, setBackendOnline] = useState(false);
  const [storeConfig, setStoreConfig] = useState({
    storeName: defaultCfg.storeName,
    ownerName: defaultCfg.ownerName,
    phoneDisplay: defaultCfg.contact.phoneDisplay,
    telHref: defaultCfg.contact.telHref,
    email: defaultCfg.contact.email,
    gmailHref: defaultCfg.contact.gmailComposeHref,
    address: defaultCfg.contact.address || "",
    whatsappUrl: defaultCfg.socials.whatsapp.url,
    telegramUrl: defaultCfg.socials.telegram.url,
    discordUrl: defaultCfg.socials.discord.url,
    facebookUrl: defaultCfg.socials.facebook.url || "",
    instagramUrl: defaultCfg.socials.instagram.url || "",
  });

  const [cars, setCars] = useState(baseCatalog.cars);
  const [accessories, setAccessories] = useState(baseCatalog.accessories);
  const allItems = useMemo(() => [...cars, ...accessories], [cars, accessories]);

  // Shopping State
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("candy_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("candy_wishlist") || "[]");
    } catch {
      return [];
    }
  });
  const [localOrders, setLocalOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("candy_orders") || "[]");
    } catch {
      return [];
    }
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("candy_user") || "null");
    } catch {
      return null;
    }
  });

  // UI & Filter State
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeCarFilter, setActiveCarFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState("all");
  const [showSuggest, setShowSuggest] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(12);
  const [visibleCarsCount, setVisibleCarsCount] = useState(6);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [countdown, setCountdown] = useState(6 * 3600 + 42 * 60 + 18);

  // Promo State
  const [promoInput, setPromoInput] = useState("");
  const [promoCodeApplied, setPromoCodeApplied] = useState("");
  const [promoRate, setPromoRate] = useState(0);

  // Drawers & Modals
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryDefaultItem, setInquiryDefaultItem] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [cartBadgePop, setCartBadgePop] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Persist Cart, Wishlist, Local Orders
  useEffect(() => {
    localStorage.setItem("candy_cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem("candy_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    localStorage.setItem("candy_orders", JSON.stringify(localOrders));
  }, [localOrders]);

  // Global Ripple Wave Effect
  useEffect(() => {
    const handler = (e) => {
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
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // Toast Helper
  function pushToast(message, icon = "fa-circle-check") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }

  // Sync Backend on Mount
  async function syncBackend() {
    if (!API || !API.isHttp) return;
    try {
      await API.health();
      setBackendOnline(true);
      const [cfgRes, catRes] = await Promise.all([API.getConfig(), API.getCatalog()]);
      if (cfgRes.settings) {
        const s = cfgRes.settings;
        setStoreConfig((prev) => ({
          ...prev,
          ownerName: s.ownerName || prev.ownerName,
          phoneDisplay: s.phoneDisplay || prev.phoneDisplay,
          email: s.email || prev.email,
          address: s.address || "",
          facebookUrl: s.facebookUrl || "",
          instagramUrl: s.instagramUrl || "",
          discordUrl: s.discordUrl || prev.discordUrl,
        }));
      }
      if (catRes.cars && catRes.accessories) {
        const dbCarIds = new Set(catRes.cars.map((c) => c.id));
        const dbAccIds = new Set(catRes.accessories.map((a) => a.id));
        setCars([...catRes.cars, ...baseCatalog.cars.filter((c) => !dbCarIds.has(c.id))]);
        setAccessories([...catRes.accessories, ...baseCatalog.accessories.filter((a) => !dbAccIds.has(a.id))]);
      }
    } catch {
      setBackendOnline(false);
    }
  }

  useEffect(() => {
    syncBackend();
  }, []);

  // Hero Autoplay & Flash Countdown
  useEffect(() => {
    if (heroPaused) return;
    const t = setInterval(() => {
      setHeroIndex((i) => (i + 1) % baseCatalog.heroSlides.length);
    }, 5200);
    return () => clearInterval(t);
  }, [heroPaused]);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown((s) => (s > 0 ? s - 1 : 6 * 3600 + 42 * 60 + 18));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const cdHours = String(Math.floor(countdown / 3600)).padStart(2, "0");
  const cdMins = String(Math.floor((countdown % 3600) / 60)).padStart(2, "0");
  const cdSecs = String(countdown % 60).padStart(2, "0");

  // Helpers
  function findItem(id) {
    return allItems.find((i) => i.id === id);
  }

  function addToCart(id, variant, qty = 1, openCheckoutImmediately = false) {
    const item = findItem(id);
    if (!item) return;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.id === id && c.variant === variant);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { id, variant, qty }];
    });
    setCartBadgePop(true);
    setTimeout(() => setCartBadgePop(false), 450);
    if (openCheckoutImmediately) {
      setSelectedProduct(null);
      setCartOpen(false);
      setCheckoutOpen(true);
    } else {
      pushToast(`Added "${item.name.slice(0, 34)}..." to cart!`);
    }
  }

  function toggleWishlist(id) {
    setWishlist((prev) => {
      if (prev.includes(id)) {
        pushToast("Removed from saved items", "fa-heart-crack");
        return prev.filter((x) => x !== id);
      }
      pushToast("Saved to your wishlist!", "fa-heart");
      return [...prev, id];
    });
  }

  // Cart Calculations
  const cartTotals = useMemo(() => {
    let subtotal = 0;
    let hasCar = false;
    let totalQty = 0;
    cart.forEach((c) => {
      const it = findItem(c.id);
      if (it) {
        subtotal += it.price * c.qty;
        totalQty += c.qty;
        if (it.type === "car") hasCar = true;
      }
    });
    const discount = Math.round(subtotal * promoRate);
    const afterDiscount = subtotal - discount;
    const shipping = subtotal === 0 || hasCar || afterDiscount >= 5000 ? 0 : 120;
    return {
      subtotal,
      discount,
      shipping,
      total: afterDiscount + shipping,
      hasCar,
      totalQty,
    };
  }, [cart, allItems, promoRate]);

  // Filtered Cars & Accessories
  const filteredCars = useMemo(() => {
    return cars.filter((c) => activeCarFilter === "all" || c.carCategory === activeCarFilter);
  }, [cars, activeCarFilter]);

  const filteredAccessories = useMemo(() => {
    let list = [...accessories];
    if (activeCategory !== "all") {
      list = list.filter((i) => i.category === activeCategory);
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "discount") list.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    return list;
  }, [accessories, activeCategory, searchQuery, sortBy]);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allItems
      .filter((i) => {
        const matchScope = searchScope === "all" || i.category === searchScope;
        return matchScope && (i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
      })
      .slice(0, 7);
  }, [allItems, searchQuery, searchScope]);

  function navigateToCategory(catId) {
    if (catId === "cars-for-sale") {
      document.getElementById("cars-section")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setActiveCategory(catId);
    setVisibleCount(12);
    document.getElementById("accessories-section")?.scrollIntoView({ behavior: "smooth" });
  }

  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (defaultCfg.promoCodes[code]) {
      setPromoRate(defaultCfg.promoCodes[code]);
      setPromoCodeApplied(code);
      pushToast(`Promo ${code} applied! (${defaultCfg.promoCodes[code] * 100}% OFF)`, "fa-ticket");
    } else {
      pushToast("Invalid code. Try CANDY10 or NAYIM5!", "fa-triangle-exclamation");
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Daraz-Style Utility Bar */}
      <div className="bg-navy text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-[1240px] mx-auto px-4 min-h-[36px] flex items-center justify-between gap-2 flex-wrap py-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 bg-candy/20 text-[#ff9d6c] px-2.5 py-0.5 rounded-full border border-candy/30 whitespace-nowrap">
              <i className="fa-solid fa-crown"></i>
              Owner: <strong className="text-white">{storeConfig.ownerName}</strong>
            </span>
            <span className="text-white/25 hidden sm:inline">|</span>
            <a href={storeConfig.telHref} className="inline-flex items-center gap-1.5 text-white font-medium hover:text-candy-light transition whitespace-nowrap" title="Click to Call Directly">
              <i className="fa-solid fa-phone-volume text-candy-light animate-pulse"></i>
              <span>{storeConfig.phoneDisplay}</span>
            </a>
            <span className="text-white/25 hidden md:inline">|</span>
            <a
              href={storeConfig.gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-white font-medium hover:text-candy-light transition whitespace-nowrap"
              title="Click to Send Gmail Message"
            >
              <i className="fa-solid fa-envelope text-candy-light"></i>
              <span>{storeConfig.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${backendOnline ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
              <span className={`w-2 h-2 rounded-full ${backendOnline ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400"}`}></span>
              {backendOnline ? "Backend Live (SQLite)" : "Local Mode"}
            </span>
            <button onClick={() => { setInquiryDefaultItem(""); setInquiryOpen(true); }} className="px-2 py-1 rounded hover:bg-white/10 transition whitespace-nowrap text-slate-300 hover:text-white btn-ripple">
              <i className="fa-solid fa-calendar-check mr-1"></i>Book / Inquire
            </button>
            <button onClick={() => setTrackOpen(true)} className="px-2 py-1 rounded hover:bg-white/10 transition whitespace-nowrap text-slate-300 hover:text-white btn-ripple">
              <i className="fa-solid fa-truck-fast mr-1"></i>Track Order
            </button>
            <button onClick={() => setContactOpen(true)} className="px-2 py-1 rounded hover:bg-white/10 transition whitespace-nowrap text-slate-300 hover:text-white btn-ripple hidden sm:inline-flex">
              <i className="fa-solid fa-id-card mr-1"></i>Contact
            </button>
            <button onClick={() => setAdminOpen(true)} className="px-2.5 py-1 rounded bg-candy/25 hover:bg-candy text-[#ffb189] hover:text-white font-bold transition whitespace-nowrap btn-ripple">
              <i className="fa-solid fa-screwdriver-wrench mr-1"></i>Owner Panel
            </button>
            {currentUser ? (
              <button
                onClick={() => {
                  setCurrentUser(null);
                  localStorage.removeItem("candy_user");
                  pushToast("Signed out successfully", "fa-right-from-bracket");
                }}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-red-500/80 text-white font-semibold transition whitespace-nowrap btn-ripple"
                title="Click to Sign Out"
              >
                <i className="fa-solid fa-user-check mr-1 text-emerald-400"></i>{currentUser.name.split(" ")[0]} (Logout)
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-candy text-white font-semibold transition whitespace-nowrap btn-ripple"
              >
                <i className="fa-solid fa-user mr-1"></i>Sign In / Up
              </button>
            )}
            <div className="flex items-center gap-1.5 ml-1">
              <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center text-xs anim-bounce" title="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
              <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-[#229ED9] text-white flex items-center justify-center text-xs anim-bounce" title="Telegram"><i className="fa-brands fa-telegram"></i></a>
              <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="w-6 h-6 rounded-full bg-[#5865F2] text-white flex items-center justify-center text-xs anim-bounce" title="Discord"><i className="fa-brands fa-discord"></i></a>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-white shadow-md">
        <div className="max-w-[1240px] mx-auto px-4 py-3 flex items-center gap-3 md:gap-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden w-10 h-10 rounded-xl bg-candy-soft text-candy flex items-center justify-center text-lg shrink-0 btn-ripple"
            aria-label="Open Categories"
          >
            <i className="fa-solid fa-bars"></i>
          </button>

          <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#ff7426] via-[#f85606] to-[#d63b00] text-white flex items-center justify-center text-xl shadow-lg shadow-candy/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <i className="fa-solid fa-car-burst"></i>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-navy">
                Candy <span className="text-candy">AutoMart</span>
              </span>
              <span className="text-[10px] font-bold tracking-widest text-gray-500">CARS &amp; ALL ACCESSORIES</span>
            </span>
          </a>

          {/* Live Search Bar */}
          <div className="flex-1 min-w-0 relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowSuggest(false);
                if (searchScope === "cars-for-sale") {
                  document.getElementById("cars-section")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setActiveCategory(searchScope);
                  document.getElementById("accessories-section")?.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="flex items-center bg-gray-100 rounded-xl border-2 border-transparent focus-within:bg-white focus-within:border-candy focus-within:ring-4 focus-within:ring-candy/15 transition overflow-hidden"
            >
              <select
                value={searchScope}
                onChange={(e) => setSearchScope(e.target.value)}
                className="hidden md:block bg-transparent border-r border-gray-300 px-3 py-2.5 text-xs font-semibold text-gray-700 outline-none max-w-[145px] cursor-pointer"
              >
                <option value="all">All Categories</option>
                {baseCatalog.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggest(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggest(true);
                }}
                placeholder="Search cars, ambient LEDs, seat covers, spoilers..."
                className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(""); setShowSuggest(false); }}
                  className="px-2 text-gray-400 hover:text-candy"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
              <button type="submit" className="bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white px-5 py-2.5 text-base btn-ripple">
                <i className="fa-solid fa-magnifying-glass"></i>
              </button>
            </form>

            {showSuggest && searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white rounded-xl shadow-2xl border border-gray-200 max-h-80 overflow-y-auto z-50">
                {searchSuggestions.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">No results for "{searchQuery}"</div>
                ) : (
                  searchSuggestions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => { setShowSuggest(false); setSelectedProduct(m); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-candy-soft transition border-b border-gray-100"
                    >
                      <img src={m.image} alt={m.name} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-800 truncate">{m.name}</div>
                        <div className="text-xs font-bold text-candy">{formatPrice(m.price)}</div>
                      </div>
                      <i className="fa-solid fa-arrow-up-right-from-square text-xs text-gray-400"></i>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={storeConfig.telHref}
              className="hidden xl:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-candy-soft text-candy-dark font-bold text-xs border border-candy/25 btn-ripple"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <i className="fa-solid fa-phone"></i>
              <span>{storeConfig.phoneDisplay}</span>
            </a>

            <button
              onClick={() => setWishlistOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-candy-soft border border-gray-200 hover:border-candy/40 text-sm font-semibold transition btn-ripple"
            >
              <i className="fa-regular fa-heart text-candy"></i>
              <span className="hidden sm:inline">Saved</span>
              <span className="px-1.5 py-0.5 rounded-full bg-candy text-white text-[11px] font-extrabold">{wishlist.length}</span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy hover:bg-candy text-white text-sm font-semibold transition btn-ripple"
            >
              <i className="fa-solid fa-cart-shopping"></i>
              <span className="hidden sm:inline">Cart</span>
              <span className={`px-1.5 py-0.5 rounded-full bg-white text-candy text-[11px] font-extrabold transition-transform ${cartBadgePop ? "scale-125" : ""}`}>
                {cartTotals.totalQty}
              </span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation */}
        <nav className="border-t border-gray-100 bg-white">
          <div className="max-w-[1240px] mx-auto px-4 min-h-[40px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar py-1.5 text-[13px] font-semibold">
              <a href="#cars-section" className="whitespace-nowrap flex items-center gap-1.5 hover:text-candy anim-underline">
                <i className="fa-solid fa-car text-candy text-xs"></i> Cars For Sale
              </a>
              <a href="#flash-sale-section" className="whitespace-nowrap flex items-center gap-1.5 text-candy font-bold anim-underline">
                <i className="fa-solid fa-bolt text-xs"></i> Flash Sale
              </a>
              {baseCatalog.categories.filter((c) => c.id !== "cars-for-sale").map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => navigateToCategory(cat.id)}
                  className="whitespace-nowrap flex items-center gap-1.5 hover:text-candy anim-underline"
                >
                  <i className={`fa-solid ${cat.icon} text-candy text-xs`}></i> {cat.shortName}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText("CANDY10");
                pushToast("Coupon CANDY10 copied! Apply in Cart for 10% OFF.", "fa-ticket");
              }}
              className="hidden md:inline-flex items-center gap-1.5 text-xs bg-candy-soft text-candy-dark px-3 py-1 rounded-full border border-dashed border-candy whitespace-nowrap btn-ripple"
            >
              <i className="fa-solid fa-ticket"></i> Code: <strong>CANDY10</strong> (10% OFF)
            </button>
          </div>
        </nav>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Marketplace Grid */}
        <section className="py-4">
          <div className="max-w-[1240px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-[235px_1fr] xl:grid-cols-[235px_1fr_270px] gap-3.5">
            {/* Left Mega-Category Sidebar */}
            <aside
              onMouseLeave={() => setHoveredCat(null)}
              className="hidden lg:block relative bg-white rounded-xl border border-gray-200 shadow-sm py-2.5"
            >
              <div className="px-3.5 pb-2.5 mb-1 text-xs font-extrabold uppercase tracking-wider text-gray-500 border-b border-gray-100 flex items-center gap-2">
                <i className="fa-solid fa-layer-group text-candy"></i> All Categories
              </div>
              <ul className="space-y-0.5">
                {baseCatalog.categories.map((cat) => (
                  <li
                    key={cat.id}
                    onMouseEnter={() => setHoveredCat(cat)}
                    onClick={() => navigateToCategory(cat.id)}
                    className={`flex items-center justify-between px-3.5 py-2 text-[13px] cursor-pointer transition-all ${
                      hoveredCat?.id === cat.id
                        ? "bg-candy-soft text-candy font-semibold pl-5"
                        : "text-gray-700 hover:bg-candy-soft hover:text-candy"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <i className={`fa-solid ${cat.icon} w-4 text-center`}></i>
                      <span>{cat.name}</span>
                    </span>
                    <i className="fa-solid fa-chevron-right text-[10px] opacity-50"></i>
                  </li>
                ))}
              </ul>

              {hoveredCat && (
                <div className="absolute top-0 left-[calc(100%+6px)] w-72 min-h-full bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-40">
                  <h4 className="font-bold text-candy text-sm pb-2 mb-2.5 border-b border-gray-100 flex items-center gap-2">
                    <i className={`fa-solid ${hoveredCat.icon}`}></i> {hoveredCat.name}
                  </h4>
                  <ul className="space-y-1.5">
                    {hoveredCat.subcategories.map((sub) => (
                      <li key={sub}>
                        <button
                          onClick={() => { setHoveredCat(null); navigateToCategory(hoveredCat.id); }}
                          className="w-full text-left text-xs px-2.5 py-1.5 rounded-lg hover:bg-candy-soft hover:text-candy transition"
                        >
                          {sub}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>

            {/* Center Carousel */}
            <div
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              className="relative rounded-xl overflow-hidden min-h-[340px] md:min-h-[370px] bg-navy shadow-md"
            >
              <div
                className="flex h-full transition-transform duration-700 ease-out"
                style={{ transform: `translateX(-${heroIndex * 100}%)` }}
              >
                {baseCatalog.heroSlides.map((slide) => (
                  <div key={slide.id} className="min-w-full relative flex items-center px-6 md:px-10 py-8">
                    <img src={slide.image} alt={slide.title} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#090b12]/90 via-[#090b12]/65 to-[#090b12]/20"></div>
                    <div className="relative z-10 max-w-md text-white">
                      <span className="inline-block text-[11px] font-extrabold tracking-widest px-3 py-1 rounded-full bg-candy/30 border border-candy text-[#ffad85] mb-3">
                        {slide.badge}
                      </span>
                      <h1 className="text-2xl md:text-3xl font-extrabold leading-tight mb-3">{slide.title}</h1>
                      <p className="text-xs md:text-sm text-gray-200 mb-5">{slide.subtitle}</p>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          onClick={() => {
                            if (slide.ctaTarget.startsWith("filter:")) navigateToCategory(slide.ctaTarget.replace("filter:", ""));
                            else document.querySelector(slide.ctaTarget)?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-bold text-xs md:text-sm shadow-lg btn-ripple"
                        >
                          {slide.ctaText} <i className="fa-solid fa-arrow-right ml-1"></i>
                        </button>
                        <button
                          onClick={() => {
                            if (slide.secondaryTarget === "whatsapp") window.open(storeConfig.whatsappUrl, "_blank", "noopener,noreferrer");
                            else document.querySelector(slide.secondaryTarget)?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/35 backdrop-blur-md text-white font-semibold text-xs md:text-sm btn-ripple"
                        >
                          {slide.secondaryText}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setHeroIndex((heroIndex - 1 + baseCatalog.heroSlides.length) % baseCatalog.heroSlides.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-navy/65 hover:bg-candy text-white flex items-center justify-center transition btn-ripple"
                aria-label="Previous slide"
              >
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              <button
                onClick={() => setHeroIndex((heroIndex + 1) % baseCatalog.heroSlides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-navy/65 hover:bg-candy text-white flex items-center justify-center transition btn-ripple"
                aria-label="Next slide"
              >
                <i className="fa-solid fa-chevron-right"></i>
              </button>

              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex gap-2">
                {baseCatalog.heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setHeroIndex(idx)}
                    className={`h-2.5 rounded-full transition-all ${idx === heroIndex ? "w-7 bg-candy" : "w-2.5 bg-white/45"}`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Right Official Owner Connect Card */}
            <aside className="hidden xl:flex flex-col justify-between bg-gradient-to-b from-white to-[#fffaf7] rounded-xl border border-candy/25 shadow-sm p-3.5 gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ff7426] to-[#d63b00] text-white flex items-center justify-center text-xl shrink-0">
                  <i className="fa-solid fa-user-tie"></i>
                  <span className="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"></span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold tracking-wider text-candy">OFFICIAL STORE</span>
                  <h3 className="font-bold text-base text-navy leading-tight">Candy AutoMart</h3>
                  <p className="text-xs text-gray-500">Owner: <strong className="text-gray-800">{storeConfig.ownerName}</strong></p>
                </div>
              </div>

              <div className="space-y-2">
                <a href={storeConfig.telHref} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-200 hover:border-candy bg-white shadow-sm transition btn-ripple">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff7426] to-[#f85606] text-white flex items-center justify-center text-sm"><i className="fa-solid fa-phone-volume"></i></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-navy">Direct Call</div>
                    <div className="text-[11px] text-gray-500">{storeConfig.phoneDisplay}</div>
                  </div>
                  <i className="fa-solid fa-arrow-up-right-from-square text-[11px] text-gray-400"></i>
                </a>

                <a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-200 hover:border-candy bg-white shadow-sm transition btn-ripple">
                  <span className="w-8 h-8 rounded-lg bg-[#EA4335] text-white flex items-center justify-center text-sm"><i className="fa-solid fa-envelope"></i></span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-navy">Send Gmail Message</div>
                    <div className="text-[11px] text-gray-500 truncate">{storeConfig.email}</div>
                  </div>
                  <i className="fa-solid fa-arrow-up-right-from-square text-[11px] text-gray-400"></i>
                </a>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[11px] font-bold text-gray-500 mb-2">Instant Chat Channels:</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center py-2 rounded-lg bg-[#25D366] text-white text-[11px] font-semibold anim-bounce">
                    <i className="fa-brands fa-whatsapp text-base mb-0.5"></i> WhatsApp
                  </a>
                  <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center py-2 rounded-lg bg-[#229ED9] text-white text-[11px] font-semibold anim-bounce">
                    <i className="fa-brands fa-telegram text-base mb-0.5"></i> Telegram
                  </a>
                  <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center py-2 rounded-lg bg-[#5865F2] text-white text-[11px] font-semibold anim-bounce">
                    <i className="fa-brands fa-discord text-base mb-0.5"></i> Discord
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-2 rounded-lg">
                <i className="fa-solid fa-shield-halved"></i>
                <span>BD All Cards, MFS &amp; Car EMI Accepted</span>
              </div>
            </aside>
          </div>
        </section>

        {/* Quick Services Strip */}
        <section className="py-2">
          <div className="max-w-[1240px] mx-auto px-4 grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { icon: "fa-car-rear", bg: "from-[#ff7426] to-[#f85606]", title: "Car EMI / Full Cash", sub: "Flexible Auto Plans", onClick: () => document.getElementById("cars-section")?.scrollIntoView({ behavior: "smooth" }) },
              { icon: "fa-credit-card", bg: "from-indigo-500 to-blue-600", title: "All BD Cards & MFS", sub: "Visa, Master, AMEX, bKash", onClick: () => pushToast("We accept bKash, Nagad, Rocket, Upay, Visa, Mastercard, AMEX & DBBL Nexus (No COD).", "fa-credit-card") },
              { icon: "fa-wand-magic-sparkles", bg: "from-purple-500 to-violet-700", title: "Custom Car Decor", sub: "Interior & Ambient RGB", onClick: () => navigateToCategory("interior-decor") },
              { icon: "fa-bolt", bg: "from-amber-400 to-orange-600", title: "Daily Flash Deals", sub: "Up to 40% OFF", onClick: () => document.getElementById("flash-sale-section")?.scrollIntoView({ behavior: "smooth" }) },
              { icon: "fa-brands fa-whatsapp", bg: "from-emerald-400 to-green-600", title: "Instant Support", sub: "WhatsApp, TG & Discord", onClick: () => window.open(storeConfig.whatsappUrl, "_blank", "noopener,noreferrer") },
            ].map((srv) => (
              <button
                key={srv.title}
                onClick={srv.onClick}
                className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-200 shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-candy/40 transition-all text-left btn-ripple"
              >
                <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${srv.bg} text-white flex items-center justify-center text-base shrink-0`}>
                  <i className={srv.icon.startsWith("fa-brands") ? srv.icon : `fa-solid ${srv.icon}`}></i>
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-xs md:text-sm text-navy truncate">{srv.title}</div>
                  <div className="text-[11px] text-gray-500 truncate">{srv.sub}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Flash Sale Section */}
        <section className="py-4" id="flash-sale-section">
          <div className="max-w-[1240px] mx-auto px-4">
            <div className="bg-white rounded-2xl p-4 md:p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between gap-4 pb-3.5 mb-4 border-b-2 border-gray-100 flex-wrap">
                <div className="flex items-center gap-5 flex-wrap">
                  <h2 className="text-xl font-extrabold text-navy flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff7426] to-[#f85606] text-white flex items-center justify-center text-sm animate-pulse">
                      <i className="fa-solid fa-bolt"></i>
                    </span>
                    Flash Sale
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">Ending in</span>
                    <div className="flex items-center gap-1 font-extrabold text-sm">
                      <span className="bg-candy text-white px-2 py-1 rounded-md min-w-[32px] text-center">{cdHours}</span>
                      <span className="text-candy">:</span>
                      <span className="bg-candy text-white px-2 py-1 rounded-md min-w-[32px] text-center">{cdMins}</span>
                      <span className="text-candy">:</span>
                      <span className="bg-candy text-white px-2 py-1 rounded-md min-w-[32px] text-center">{cdSecs}</span>
                    </div>
                  </div>
                </div>
                <a href="#accessories-section" className="px-4 py-2 rounded-lg border border-candy text-candy hover:bg-candy hover:text-white font-bold text-xs transition btn-ripple">
                  SHOP ALL PRODUCTS <i className="fa-solid fa-angle-right ml-1"></i>
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {accessories.filter((a) => a.flashSale).slice(0, 6).map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    isFlash
                    saved={wishlist.includes(item.id)}
                    onToggleWish={() => toggleWishlist(item.id)}
                    onAddCart={() => addToCart(item.id, item.variants?.[0] || "Standard", 1)}
                    onOpen={() => setSelectedProduct(item)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Shop By Category Grid */}
        <section className="py-4" id="categories-section">
          <div className="max-w-[1240px] mx-auto px-4">
            <div className="flex items-center justify-between gap-2 mb-3.5 flex-wrap">
              <h2 className="text-xl font-extrabold text-navy">Shop By Category</h2>
              <span className="text-xs md:text-sm text-gray-500">All Types of Cars, Decorations &amp; Auto Parts Available</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {baseCatalog.categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => navigateToCategory(cat.id)}
                  className="bg-white rounded-xl border border-gray-200 p-3 flex flex-col items-center gap-2.5 candy-card text-center btn-ripple"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-navy">
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <span className="text-xs font-bold text-gray-800 leading-tight">{cat.shortName}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Cars For Sale Showroom */}
        <section className="py-4" id="cars-section">
          <div className="max-w-[1240px] mx-auto px-4">
            <div className="bg-gradient-to-b from-white to-slate-50 rounded-2xl p-4 md:p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-candy mb-1">
                    <i className="fa-solid fa-gem"></i> CANDY SHOWROOM — EMI / FULL CASH / FULL PAYMENT
                  </span>
                  <h2 className="text-2xl font-extrabold text-navy">Cars For Sale</h2>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {["all", "Sedan", "SUV", "Hybrid"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setActiveCarFilter(f)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition btn-ripple ${
                        activeCarFilter === f
                          ? "bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white shadow-md"
                          : "bg-slate-200/70 text-gray-700 hover:text-candy"
                      }`}
                    >
                      {f === "all" ? "All Cars" : f === "SUV" ? "SUV & 4WD" : f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredCars.slice(0, visibleCarsCount).map((car) => {
                  const emiSample = calculateEmi(car.price, 30, 36);
                  return (
                    <article key={car.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden grid grid-cols-1 sm:grid-cols-[240px_1fr] candy-card">
                      <div onClick={() => setSelectedProduct(car)} className="relative bg-navy min-h-[210px] cursor-pointer overflow-hidden">
                        <span className="absolute top-2.5 left-2.5 z-10 bg-candy text-white text-[11px] font-extrabold px-2.5 py-1 rounded-md">
                          {car.badge}
                        </span>
                        <img src={car.image} alt={car.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" loading="lazy" />
                      </div>
                      <div className="p-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-candy bg-candy-soft px-2.5 py-0.5 rounded-md">{car.carCategory}</span>
                          <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                            <i className="fa-solid fa-star"></i> {car.rating} ({car.reviews} reviews)
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-navy leading-snug">{car.name}</h3>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 bg-slate-50 p-2.5 rounded-lg text-[11.5px]">
                          {Object.entries(car.specs || {}).slice(0, 4).map(([k, v]) => (
                            <div key={k}><span className="text-gray-500">{k}:</span> <strong className="text-navy">{v}</strong></div>
                          ))}
                        </div>
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <div>
                            <span className="text-xl font-extrabold text-candy">{formatPrice(car.price)}</span>
                            {car.originalPrice && <span className="text-xs text-gray-400 line-through ml-2">{formatPrice(car.originalPrice)}</span>}
                          </div>
                          <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                            EMI from {formatPrice(emiSample.emi)}/mo
                          </span>
                        </div>
                        <div className="mt-auto flex gap-2 flex-wrap">
                          <button
                            onClick={() => addToCart(car.id, car.variants?.[0] || "Standard", 1, true)}
                            className="flex-1 px-3 py-2 rounded-lg bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-bold text-xs btn-ripple"
                          >
                            <i className="fa-solid fa-calculator mr-1"></i> Buy / EMI Plan
                          </button>
                          <button
                            onClick={() => setSelectedProduct(car)}
                            className="px-3 py-2 rounded-lg border border-gray-300 hover:border-candy text-gray-700 hover:text-candy font-bold text-xs btn-ripple"
                          >
                            Specs
                          </button>
                          <a
                            href={`https://wa.me/8801642470613?text=${encodeURIComponent(`Hello MD. Nayim Hossain (Candy AutoMart), I am interested in ${car.name} (${formatPrice(car.price)}).`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-lg border border-[#25D366] text-[#128C7E] hover:bg-[#25D366] hover:text-white font-bold text-xs transition btn-ripple"
                          >
                            <i className="fa-brands fa-whatsapp"></i>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {filteredCars.length > visibleCarsCount && (
                <div className="flex justify-center mt-5">
                  <button
                    onClick={() => setVisibleCarsCount((v) => v + 6)}
                    className="px-7 py-2.5 rounded-xl border-2 border-candy text-candy hover:bg-candy hover:text-white font-extrabold text-xs transition btn-ripple"
                  >
                    LOAD MORE CARS ({filteredCars.length - visibleCarsCount} MORE) <i className="fa-solid fa-angles-down ml-1.5"></i>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* All Car Accessories & Decorations */}
        <section className="py-4" id="accessories-section">
          <div className="max-w-[1240px] mx-auto px-4">
            <div className="flex items-center justify-between gap-4 mb-3 flex-wrap">
              <div>
                <h2 className="text-2xl font-extrabold text-navy">Car Accessories &amp; Decorations</h2>
                <p className="text-xs md:text-sm text-gray-500">
                  {activeCategory === "all"
                    ? `Showing ${Math.min(visibleCount, filteredAccessories.length)} of ${filteredAccessories.length.toLocaleString()} accessories (50,000+ total items with cars)`
                    : `Filtered by: ${baseCatalog.categories.find((c) => c.id === activeCategory)?.name || activeCategory} (${filteredAccessories.length.toLocaleString()} items)`}
                </p>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs md:text-sm font-semibold outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3.5">
              <button
                onClick={() => { setActiveCategory("all"); setVisibleCount(12); }}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition btn-ripple ${
                  activeCategory === "all"
                    ? "bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white border-transparent shadow-md"
                    : "bg-white border-gray-200 text-gray-700 hover:border-candy hover:text-candy"
                }`}
              >
                <i className="fa-solid fa-border-all mr-1.5"></i>All Accessories
              </button>
              {baseCatalog.categories.filter((c) => c.id !== "cars-for-sale").map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setActiveCategory(cat.id); setVisibleCount(12); }}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition btn-ripple ${
                    activeCategory === cat.id
                      ? "bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white border-transparent shadow-md"
                      : "bg-white border-gray-200 text-gray-700 hover:border-candy hover:text-candy"
                  }`}
                >
                  <i className={`fa-solid ${cat.icon} mr-1.5`}></i>{cat.shortName}
                </button>
              ))}
            </div>

            {filteredAccessories.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
                <i className="fa-solid fa-car-side text-4xl text-candy mb-3"></i>
                <h3 className="font-bold text-lg text-navy">No matching items found</h3>
                <p className="text-sm text-gray-500 mt-1 mb-4">Try another keyword or reset filters.</p>
                <button
                  onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}
                  className="px-5 py-2.5 rounded-xl bg-candy text-white font-bold text-sm btn-ripple"
                >
                  Show All Products
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  {filteredAccessories.slice(0, visibleCount).map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      saved={wishlist.includes(item.id)}
                      onToggleWish={() => toggleWishlist(item.id)}
                      onAddCart={() => addToCart(item.id, item.variants?.[0] || "Standard", 1)}
                      onOpen={() => setSelectedProduct(item)}
                    />
                  ))}
                </div>
                {filteredAccessories.length > visibleCount && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={() => setVisibleCount((v) => v + 12)}
                      className="px-8 py-3 rounded-xl border-2 border-candy text-candy hover:bg-candy hover:text-white font-extrabold text-xs md:text-sm transition btn-ripple"
                    >
                      LOAD MORE ACCESSORIES <i className="fa-solid fa-angles-down ml-1.5"></i>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Direct Owner CTA Banner */}
        <section className="py-4">
          <div className="max-w-[1240px] mx-auto px-4">
            <div className="bg-gradient-to-br from-navy via-navy-slate to-[#33190f] rounded-2xl p-6 md:p-8 text-white flex items-center justify-between gap-6 flex-wrap shadow-xl">
              <div>
                <span className="text-[11px] font-extrabold tracking-widest text-[#ff9c69]">
                  NEED CUSTOM CAR DECOR OR WANT TO BOOK A CAR INSTALLMENT?
                </span>
                <h2 className="text-2xl font-extrabold mt-1 mb-1.5">
                  Talk Directly With Owner <span className="text-candy-light">{storeConfig.ownerName}</span>
                </h2>
                <p className="text-xs md:text-sm text-slate-300 max-w-xl">
                  Click to call directly, open Gmail compose, or message live on WhatsApp, Telegram, or Discord!
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a href={storeConfig.telHref} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] font-bold text-xs flex items-center gap-2 btn-ripple">
                  <i className="fa-solid fa-phone-volume"></i> Call {storeConfig.phoneDisplay}
                </a>
                <a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-[#EA4335] font-bold text-xs flex items-center gap-2 btn-ripple">
                  <i className="fa-solid fa-envelope"></i> Gmail Us
                </a>
                <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-[#25D366] font-bold text-xs flex items-center gap-2 btn-ripple">
                  <i className="fa-brands fa-whatsapp"></i> WhatsApp
                </a>
                <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-[#229ED9] font-bold text-xs flex items-center gap-2 btn-ripple">
                  <i className="fa-brands fa-telegram"></i> Telegram
                </a>
                <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-[#5865F2] font-bold text-xs flex items-center gap-2 btn-ripple">
                  <i className="fa-brands fa-discord"></i> Discord
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Daraz-Style Footer with All BD Payment Badges (No COD) */}
      <footer className="bg-white border-t-[3px] border-candy mt-6 pt-9">
        <div className="max-w-[1240px] mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 pb-8">
          <div>
            <h4 className="font-extrabold text-sm text-navy mb-3.5">Customer Care</h4>
            <ul className="space-y-2 text-xs md:text-sm text-gray-500">
              <li><a href="#flash-sale-section" className="hover:text-candy anim-underline">Flash Sale Terms</a></li>
              <li><a href="#cars-section" className="hover:text-candy anim-underline">Car EMI &amp; Full Cash Policy</a></li>
              <li><button onClick={() => setTrackOpen(true)} className="hover:text-candy anim-underline">Track Your Order</button></li>
              <li><a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="hover:text-candy anim-underline">Email Support (Gmail)</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-navy mb-3.5">Candy AutoMart</h4>
            <ul className="space-y-2 text-xs md:text-sm text-gray-500">
              <li><a href="#cars-section" className="hover:text-candy anim-underline">Cars For Sale</a></li>
              <li><button onClick={() => navigateToCategory("interior-decor")} className="hover:text-candy anim-underline">Interior Decorations</button></li>
              <li><button onClick={() => navigateToCategory("exterior-kits")} className="hover:text-candy anim-underline">Exterior Body Kits</button></li>
              <li><button onClick={() => navigateToCategory("led-lighting")} className="hover:text-candy anim-underline">Headlights &amp; RGB</button></li>
              <li><button onClick={() => navigateToCategory("audio-tech")} className="hover:text-candy anim-underline">Audio &amp; Dashcams</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-navy mb-3.5">Owner &amp; Direct Contact</h4>
            <ul className="space-y-2.5 text-xs md:text-sm text-gray-600">
              <li className="flex items-center gap-2"><i className="fa-solid fa-user-tie text-candy"></i> Owner: <strong>{storeConfig.ownerName}</strong></li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-phone text-candy"></i> <a href={storeConfig.telHref} className="hover:text-candy anim-underline">{storeConfig.phoneDisplay} (Click to Call)</a></li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-envelope text-candy"></i> <a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="hover:text-candy anim-underline">{storeConfig.email}</a></li>
              <li className="flex items-start gap-2">
                <i className="fa-solid fa-location-dot text-candy mt-0.5"></i>
                <span className={storeConfig.address ? "text-gray-700" : "italic text-gray-400"}>
                  {storeConfig.address || defaultCfg.contact.addressPlaceholder}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-navy mb-2">Connect With Us</h4>
            <p className="text-[11px] text-gray-500 mb-2.5">Active messaging apps — click to open directly:</p>
            <div className="flex items-center gap-2.5 flex-wrap">
              <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center text-base anim-bounce" title="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
              <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#229ED9] text-white flex items-center justify-center text-base anim-bounce" title="Telegram"><i className="fa-brands fa-telegram"></i></a>
              <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#5865F2] text-white flex items-center justify-center text-base anim-bounce" title="Discord"><i className="fa-brands fa-discord"></i></a>

              {/* Blank slots for Facebook & Instagram */}
              {storeConfig.facebookUrl ? (
                <a href={storeConfig.facebookUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center text-base anim-bounce" title="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
              ) : (
                <button
                  onClick={() => pushToast("Facebook link is kept blank — add it anytime in Owner Panel.", "fa-circle-info")}
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-400 border border-dashed border-slate-300 flex items-center justify-center text-base hover:border-candy hover:text-candy transition"
                  title="Facebook (Link not added yet)"
                ><i className="fa-brands fa-facebook-f"></i></button>
              )}
              {storeConfig.instagramUrl ? (
                <a href={storeConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center text-base anim-bounce" title="Instagram"><i className="fa-brands fa-instagram"></i></a>
              ) : (
                <button
                  onClick={() => pushToast("Instagram link is kept blank — add it anytime in Owner Panel.", "fa-circle-info")}
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-400 border border-dashed border-slate-300 flex items-center justify-center text-base hover:border-candy hover:text-candy transition"
                  title="Instagram (Link not added yet)"
                ><i className="fa-brands fa-instagram"></i></button>
              )}
            </div>

            <h4 className="font-extrabold text-sm text-navy mt-4 mb-2">BD Payment Gateways (No COD)</h4>
            <div className="flex flex-wrap gap-1.5 text-[10.5px] font-bold">
              {["bKash", "Nagad", "Rocket", "Upay", "Visa", "Mastercard", "AMEX", "DBBL Nexus", "UnionPay", "Car EMI"].map((b) => (
                <span key={b} className="px-2 py-1 rounded bg-slate-100 text-navy-slate border border-slate-200">{b}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-navy text-slate-300 text-xs py-3.5">
          <div className="max-w-[1240px] mx-auto px-4 flex items-center justify-between gap-2 flex-wrap">
            <span>&copy; 2026 <strong className="text-white">Candy AutoMart</strong> — Owner: {storeConfig.ownerName}. All rights reserved.</span>
            <span>React + Tailwind CSS • Python + SQLite Full-Stack</span>
          </div>
        </div>
      </footer>

      {/* Floating Quick-Contact Dock */}
      <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2.5">
        {dockOpen && (
          <div className="flex flex-col items-end gap-2 animate-modal-pop">
            <a href={storeConfig.telHref} className="px-3.5 py-2 rounded-full bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white text-xs font-bold shadow-lg flex items-center gap-2 hover:-translate-x-1 transition"><i className="fa-solid fa-phone"></i> Call Now</a>
            <a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#EA4335] text-white text-xs font-bold shadow-lg flex items-center gap-2 hover:-translate-x-1 transition"><i className="fa-solid fa-envelope"></i> Gmail</a>
            <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#25D366] text-white text-xs font-bold shadow-lg flex items-center gap-2 hover:-translate-x-1 transition"><i className="fa-brands fa-whatsapp"></i> WhatsApp</a>
            <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#229ED9] text-white text-xs font-bold shadow-lg flex items-center gap-2 hover:-translate-x-1 transition"><i className="fa-brands fa-telegram"></i> Telegram</a>
            <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-full bg-[#5865F2] text-white text-xs font-bold shadow-lg flex items-center gap-2 hover:-translate-x-1 transition"><i className="fa-brands fa-discord"></i> Discord</a>
          </div>
        )}
        <button
          onClick={() => setDockOpen((d) => !d)}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#ff7426] to-[#d63b00] text-white text-xl shadow-2xl shadow-candy/45 flex items-center justify-center btn-ripple"
          aria-label="Quick Contact Menu"
        >
          <i className={`fa-solid ${dockOpen ? "fa-xmark" : "fa-comments"}`}></i>
          <span className="absolute -inset-1 rounded-full border-2 border-candy animate-ping opacity-60 pointer-events-none"></span>
        </button>
      </div>

      {/* Mobile Category Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-navy/60 backdrop-blur-sm"></div>
          <aside className="relative w-80 max-w-[90vw] bg-white h-full z-10 flex flex-col shadow-2xl animate-slide-left">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2"><i className="fa-solid fa-layer-group text-candy"></i> Candy Categories</h3>
              <button onClick={() => setMobileMenuOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {baseCatalog.categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setMobileMenuOpen(false); navigateToCategory(cat.id); }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:border-candy text-left btn-ripple"
                >
                  <span className="w-9 h-9 rounded-lg text-white flex items-center justify-center text-sm shrink-0" style={{ backgroundColor: cat.color }}>
                    <i className={`fa-solid ${cat.icon}`}></i>
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-navy">{cat.name}</div>
                    <div className="text-[11px] text-gray-500 truncate">{cat.subcategories.slice(0, 2).join(", ")}</div>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="fixed inset-0 bg-navy/60 backdrop-blur-sm"></div>
          <aside className="relative w-[420px] max-w-[95vw] bg-white h-full z-10 flex flex-col shadow-2xl animate-slide-right">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2"><i className="fa-solid fa-cart-shopping text-candy"></i> Your Cart ({cartTotals.totalQty})</h3>
              <button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fa-solid fa-cart-shopping text-4xl text-candy mb-3"></i>
                  <h4 className="font-bold text-navy">Your cart is empty</h4>
                  <p className="text-xs text-gray-500 mt-1">Explore cars, RGB lights, seat covers &amp; decorations!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {cart.map((entry, idx) => {
                    const item = findItem(entry.id);
                    if (!item) return null;
                    return (
                      <div key={`${entry.id}-${entry.variant}`} className="py-3 flex gap-3">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover border shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-navy line-clamp-2">{item.name}</h4>
                          <div className="text-[11px] text-gray-500 my-0.5">Option: {entry.variant}</div>
                          <div className="text-sm font-extrabold text-candy">{formatPrice(item.price * entry.qty)}</div>
                          <div className="flex items-center justify-between mt-1.5">
                            <div className="inline-flex items-center border rounded-lg overflow-hidden text-xs font-bold">
                              <button
                                onClick={() => setCart((p) => p[idx].qty > 1 ? p.map((x, i) => i === idx ? { ...x, qty: x.qty - 1 } : x) : p.filter((_, i) => i !== idx))}
                                className="w-7 h-7 bg-slate-50 hover:bg-candy-soft hover:text-candy"
                              >-</button>
                              <span className="px-2.5">{entry.qty}</span>
                              <button
                                onClick={() => setCart((p) => p.map((x, i) => i === idx ? { ...x, qty: x.qty + 1 } : x))}
                                className="w-7 h-7 bg-slate-50 hover:bg-candy-soft hover:text-candy"
                              >+</button>
                            </div>
                            <button
                              onClick={() => setCart((p) => p.filter((_, i) => i !== idx))}
                              className="text-xs text-red-500 font-semibold hover:underline"
                            >
                              <i className="fa-solid fa-trash mr-1"></i>Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t bg-slate-50 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. CANDY10)"
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                  />
                  <button onClick={applyPromo} className="px-3.5 py-2 rounded-lg border border-candy text-candy hover:bg-candy hover:text-white font-bold text-xs btn-ripple">
                    Apply
                  </button>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span>Subtotal</span><strong>{formatPrice(cartTotals.subtotal)}</strong></div>
                  <div className="flex justify-between"><span>Discount</span><strong className="text-emerald-600">-{formatPrice(cartTotals.discount)}</strong></div>
                  <div className="flex justify-between"><span>Delivery Fee</span><strong>{cartTotals.shipping === 0 ? "FREE" : formatPrice(cartTotals.shipping)}</strong></div>
                  <div className="flex justify-between text-base pt-2 border-t border-dashed border-gray-300">
                    <span className="font-bold">Total</span>
                    <strong className="text-candy">{formatPrice(cartTotals.total)}</strong>
                  </div>
                </div>

                <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg">
                  <i className="fa-solid fa-shield-check mr-1"></i>
                  Prepaid BD MFS, All Cards &amp; Bank Transfer {cartTotals.hasCar ? "/ Car EMI & Showroom Cash" : "(No Cash on Delivery)"}
                </div>

                <button
                  onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-extrabold text-xs md:text-sm shadow-lg btn-ripple"
                >
                  PROCEED TO CHECKOUT <i className="fa-solid fa-arrow-right ml-1"></i>
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="fixed inset-0 bg-navy/60 backdrop-blur-sm"></div>
          <aside className="relative w-[400px] max-w-[94vw] bg-white h-full z-10 flex flex-col shadow-2xl animate-slide-right">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2"><i className="fa-solid fa-heart text-candy"></i> Saved Items ({wishlist.length})</h3>
              <button onClick={() => setWishlistOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {wishlist.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fa-regular fa-heart text-4xl text-candy mb-3"></i>
                  <h4 className="font-bold text-navy">No saved items yet</h4>
                  <p className="text-xs text-gray-500 mt-1">Tap the heart icon on any car or accessory.</p>
                </div>
              ) : (
                wishlist.map((id) => {
                  const item = findItem(id);
                  if (!item) return null;
                  return (
                    <div key={id} className="py-3 border-b border-gray-100 flex gap-3">
                      <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover border shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-navy line-clamp-2">{item.name}</h4>
                        <div className="text-sm font-extrabold text-candy my-1">{formatPrice(item.price)}</div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => addToCart(item.id, item.variants?.[0] || "Standard", 1)}
                            className="px-3 py-1 rounded-lg bg-candy text-white text-xs font-bold btn-ripple"
                          >Add to Cart</button>
                          <button
                            onClick={() => toggleWishlist(id)}
                            className="px-2.5 py-1 rounded-lg border border-gray-300 text-xs font-semibold"
                          >Remove</button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Product / Car Quick-View Modal */}
      {selectedProduct && (
        <ProductModal
          item={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddCart={(variant, qty, buyNow) => addToCart(selectedProduct.id, variant, qty, buyNow)}
          onBookInquiry={() => {
            const nm = selectedProduct.name;
            setSelectedProduct(null);
            setInquiryDefaultItem(nm);
            setInquiryOpen(true);
          }}
        />
      )}

      {/* Full BD Payment & Car Installment/Cash Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          cart={cart}
          cartTotals={cartTotals}
          findItem={findItem}
          promoCodeApplied={promoCodeApplied}
          backendOnline={backendOnline}
          API={API}
          storeConfig={storeConfig}
          onClose={() => setCheckoutOpen(false)}
          onOrderSuccess={(orderObj) => {
            setLocalOrders((prev) => [orderObj, ...prev]);
            setCart([]);
            setPromoRate(0);
            setPromoCodeApplied("");
            setPromoInput("");
            syncBackend();
          }}
          pushToast={pushToast}
        />
      )}

      {/* Track Order Modal */}
      {trackOpen && (
        <TrackOrderModal
          backendOnline={backendOnline}
          API={API}
          localOrders={localOrders}
          storeConfig={storeConfig}
          onClose={() => setTrackOpen(false)}
        />
      )}

      {/* Inquiry / Test Drive Modal */}
      {inquiryOpen && (
        <InquiryModal
          defaultItem={inquiryDefaultItem}
          backendOnline={backendOnline}
          API={API}
          storeConfig={storeConfig}
          onClose={() => setInquiryOpen(false)}
          pushToast={pushToast}
        />
      )}

      {/* Owner Contact Modal */}
      {contactOpen && (
        <ContactModal storeConfig={storeConfig} defaultCfg={defaultCfg} onClose={() => setContactOpen(false)} />
      )}

      {/* Owner Admin Panel Modal */}
      {adminOpen && (
        <OwnerAdminModal
          backendOnline={backendOnline}
          API={API}
          storeConfig={storeConfig}
          categories={baseCatalog.categories}
          onSync={syncBackend}
          onClose={() => setAdminOpen(false)}
          pushToast={pushToast}
        />
      )}

      {/* Customer Sign In / Sign Up Modal */}
      {authOpen && (
        <AuthModal
          backendOnline={backendOnline}
          API={API}
          onSuccess={(user) => {
            setCurrentUser(user);
            localStorage.setItem("candy_user", JSON.stringify(user));
            setAuthOpen(false);
            pushToast(`Welcome, ${user.name}!`);
          }}
          onClose={() => setAuthOpen(false)}
          pushToast={pushToast}
        />
      )}

      {/* Bottom-Left Toast Stack */}
      <div className="fixed bottom-5 left-5 z-[60] flex flex-col gap-2 max-w-[min(360px,calc(100vw-40px))]">
        {toasts.map((t) => (
          <div key={t.id} className="bg-navy text-white px-4 py-3 rounded-xl text-xs md:text-sm font-semibold flex items-center gap-2.5 shadow-2xl border-l-4 border-candy animate-modal-pop">
            <i className={`fa-solid ${t.icon} text-candy-light`}></i>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductCard({ item, isFlash, saved, onToggleWish, onAddCart, onOpen }) {
  return (
    <article onClick={onOpen} className="bg-white rounded-xl border border-gray-200 flex flex-col cursor-pointer candy-card">
      <div className="relative aspect-square bg-navy overflow-hidden">
        {item.discount > 0 && (
          <span className="absolute top-2 left-2 z-10 bg-candy text-white text-[11px] font-extrabold px-2 py-0.5 rounded-md">
            -{item.discount}%
          </span>
        )}
        {item.badge && (
          <span className="absolute bottom-2 left-2 z-10 bg-navy/85 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            {item.badge}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleWish(); }}
          className={`absolute top-2 right-2 z-10 w-7 h-7 rounded-full flex items-center justify-center shadow transition hover:scale-110 ${
            saved ? "bg-red-100 text-red-500" : "bg-white/90 text-gray-500 hover:text-red-500"
          }`}
          aria-label="Save item"
        >
          <i className={`${saved ? "fa-solid" : "fa-regular"} fa-heart text-xs`}></i>
        </button>
        <img src={item.image} alt={item.name} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" loading="lazy" />
      </div>

      <div className="p-2.5 flex flex-col flex-1 gap-1.5">
        <h3 className="text-xs font-semibold text-gray-800 line-clamp-2 min-h-[32px]" title={item.name}>{item.name}</h3>
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-sm md:text-base font-extrabold text-candy">{formatPrice(item.price)}</span>
          {item.originalPrice && <span className="text-[11px] text-gray-400 line-through">{formatPrice(item.originalPrice)}</span>}
        </div>
        <div className="flex items-center justify-between text-[11px] text-gray-500">
          <span className="text-amber-500 font-bold"><i className="fa-solid fa-star"></i> {item.rating} ({item.reviews})</span>
          <span>{item.sold} sold</span>
        </div>
        {isFlash && (
          <div>
            <div className="h-1.5 rounded-full bg-orange-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#ff7426] to-[#f85606] rounded-full" style={{ width: `${item.flashSoldPercent || 80}%` }}></div>
            </div>
            <span className="text-[10px] font-bold text-candy-dark">{item.stock <= 5 ? `Only ${item.stock} left!` : "Selling fast"}</span>
          </div>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onAddCart(); }}
          className="mt-auto w-full py-2 rounded-lg bg-candy-soft text-candy hover:bg-candy hover:text-white font-bold text-[11.5px] transition btn-ripple"
        >
          <i className="fa-solid fa-cart-plus mr-1"></i> Add to Cart
        </button>
      </div>
    </article>
  );
}

function ProductModal({ item, onClose, onAddCart, onBookInquiry }) {
  const [variant, setVariant] = useState(item.variants?.[0] || "Standard");
  const [qty, setQty] = useState(1);
  const emi36 = item.type === "car" ? calculateEmi(item.price, 30, 36) : null;

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 md:p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition">
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-6">
          <div className="rounded-xl overflow-hidden bg-navy border border-gray-200 min-h-[260px] max-h-[360px]">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
          </div>

          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-candy">{item.badge || "CANDY AUTOMART"}</span>
            <h2 className="text-xl font-extrabold text-navy mt-1 mb-2">{item.name}</h2>
            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
              <span className="text-amber-500 font-bold"><i className="fa-solid fa-star"></i> {item.rating} ({item.reviews} reviews)</span>
              <span>{item.sold} sold</span>
              <span className="text-emerald-600 font-bold">In Stock ({item.stock})</span>
            </div>

            <div className="flex items-baseline gap-2.5 mb-2.5">
              <span className="text-2xl font-extrabold text-candy">{formatPrice(item.price)}</span>
              {item.originalPrice && <span className="text-sm text-gray-400 line-through">{formatPrice(item.originalPrice)}</span>}
              {item.discount > 0 && <span className="text-xs font-extrabold bg-candy-soft text-candy px-2 py-0.5 rounded">-{item.discount}% OFF</span>}
            </div>

            {emi36 && (
              <div className="mb-3 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
                <i className="fa-solid fa-calculator mr-1.5 text-indigo-600"></i>
                <strong>Car Options:</strong> Full Payment, Full Cash at Showroom, or <strong>EMI from {formatPrice(emi36.emi)}/mo</strong> (30% Down Payment).
              </div>
            )}

            <p className="text-xs md:text-sm text-gray-600 mb-3">{item.description}</p>

            {item.specs && (
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl text-xs mb-3">
                {Object.entries(item.specs).map(([k, v]) => (
                  <div key={k}><span className="text-gray-500">{k}:</span> <strong className="text-navy">{v}</strong></div>
                ))}
              </div>
            )}

            <div className="text-xs font-bold mb-1.5">Select Variant / Color:</div>
            <div className="flex flex-wrap gap-2 mb-4">
              {(item.variants || ["Standard"]).map((v) => (
                <button
                  key={v}
                  onClick={() => setVariant(v)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                    variant === v ? "border-candy bg-candy-soft text-candy" : "border-gray-200 hover:border-candy"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold">Quantity:</span>
              <div className="inline-flex items-center border rounded-lg overflow-hidden text-xs font-bold">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-7 h-7 bg-slate-50 hover:bg-candy-soft">-</button>
                <span className="px-3">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(item.stock, q + 1))} className="w-7 h-7 bg-slate-50 hover:bg-candy-soft">+</button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button onClick={() => onAddCart(variant, qty, true)} className="py-2.5 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-bold text-xs btn-ripple">
                <i className="fa-solid fa-bolt mr-1.5"></i> {item.type === "car" ? "Buy / Choose EMI Plan" : "Buy Now (BD Pay)"}
              </button>
              <button onClick={() => { onAddCart(variant, qty, false); onClose(); }} className="py-2.5 rounded-xl border border-candy text-candy hover:bg-candy hover:text-white font-bold text-xs btn-ripple">
                <i className="fa-solid fa-cart-plus mr-1.5"></i> Add to Cart
              </button>
              <a
                href={`https://wa.me/8801642470613?text=${encodeURIComponent(`Hello Candy AutoMart! I want to order: ${item.name} (${variant}) x${qty} - ${formatPrice(item.price * qty)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 rounded-xl border border-[#25D366] text-[#128C7E] hover:bg-[#25D366] hover:text-white font-bold text-xs text-center transition btn-ripple"
              >
                <i className="fa-brands fa-whatsapp mr-1"></i> WhatsApp Order
              </a>
              <button onClick={onBookInquiry} className="py-2.5 rounded-xl border border-gray-300 hover:border-navy text-navy font-bold text-xs btn-ripple">
                <i className="fa-solid fa-calendar-check mr-1"></i> Book Test Drive / Ask
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutModal({
  cart,
  cartTotals,
  findItem,
  promoCodeApplied,
  backendOnline,
  API,
  storeConfig,
  onClose,
  onOrderSuccess,
  pushToast,
}) {
  const hasCar = cartTotals.hasCar;

  // Car Payment Plan vs Accessories Full Prepaid (NO Cash on Delivery!)
  const [paymentPlan, setPaymentPlan] = useState(hasCar ? "Car Installment (EMI)" : "Full Payment");
  const [downPct, setDownPct] = useState(30);
  const [tenureMonths, setTenureMonths] = useState(36);

  // Digital Payment Method
  const [selectedChannel, setSelectedChannel] = useState("bKash");
  const [walletNumber, setWalletNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [bankName, setBankName] = useState("City Bank (Citytouch)");

  // Customer Info
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const emiCalc = useMemo(
    () => calculateEmi(cartTotals.total, downPct, tenureMonths),
    [cartTotals.total, downPct, tenureMonths]
  );

  const activeMethodObj = ALL_DIGITAL_METHODS.find((m) => m.id === selectedChannel) || BD_MFS_METHODS[0];
  const needsDigitalChannel = !(hasCar && paymentPlan === "Full Cash (Showroom)");
  const amountDueNow =
    hasCar && paymentPlan === "Car Installment (EMI)" ? emiCalc.dpAmount : cartTotals.total;

  function formatCardNum(val) {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      pushToast("Please fill in your name, phone, and address.", "fa-triangle-exclamation");
      return;
    }

    if (needsDigitalChannel) {
      if (activeMethodObj.group === "card") {
        const rawDigits = cardNumber.replace(/\s/g, "");
        if (rawDigits.length < 13 || !cardExpiry.trim() || cardCvv.trim().length < 3 || !cardHolder.trim()) {
          pushToast(`Please enter valid ${selectedChannel} card details.`, "fa-credit-card");
          return;
        }
      } else if (activeMethodObj.group === "mfs") {
        if (walletNumber.trim().length < 11 || trxId.trim().length < 4) {
          pushToast(`Enter your ${selectedChannel} wallet number & TrxID.`, "fa-mobile-screen");
          return;
        }
      } else if (activeMethodObj.group === "bank") {
        if (trxId.trim().length < 4) {
          pushToast("Enter your Bank Transfer reference number.", "fa-landmark");
          return;
        }
      }
    }

    const paymentMethodLabel =
      hasCar && paymentPlan === "Full Cash (Showroom)"
        ? "Full Cash at Showroom"
        : selectedChannel;

    const paymentDetails = {
      channel: paymentMethodLabel,
      paidNow: amountDueNow,
      ...(activeMethodObj.group === "card" && needsDigitalChannel
        ? { cardLast4: cardNumber.replace(/\s/g, "").slice(-4), cardHolder }
        : {}),
      ...(activeMethodObj.group === "mfs" && needsDigitalChannel
        ? { walletNumber, trxId }
        : {}),
      ...(activeMethodObj.group === "bank" && needsDigitalChannel
        ? { bankName, reference: trxId }
        : {}),
      ...(hasCar && paymentPlan === "Car Installment (EMI)"
        ? {
            downPaymentPercent: downPct,
            downPaymentAmount: emiCalc.dpAmount,
            tenureMonths,
            financedAmount: emiCalc.financed,
            monthlyEmi: emiCalc.emi,
          }
        : {}),
    };

    const summaryLines = cart
      .map((c) => {
        const it = findItem(c.id);
        return `${it ? it.name : c.id} (${c.variant}) x${c.qty}`;
      })
      .join(", ");

    setSubmitting(true);
    try {
      let orderObj;
      if (backendOnline) {
        const res = await API.createOrder({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerAddress: address.trim(),
          paymentMethod: paymentMethodLabel,
          paymentPlan,
          paymentDetails,
          promoCode: promoCodeApplied,
          items: cart.map((c) => {
            const it = findItem(c.id);
            return {
              id: c.id,
              variant: c.variant,
              qty: c.qty,
              name: it ? it.name : c.id,
              unitPrice: it ? it.price : 0,
              type: it ? it.type : "accessory",
            };
          }),
        });
        orderObj = res.order;
      } else {
        orderObj = {
          id: "CND-" + Math.floor(100000 + Math.random() * 900000),
          createdAt: new Date().toLocaleDateString(),
          total: cartTotals.total,
          paymentMethod: paymentMethodLabel,
          paymentPlan,
          paymentDetails,
          status: "Confirmed — Preparing Dispatch",
          items: cart.map((c) => {
            const it = findItem(c.id);
            return { name: it ? it.name : c.id, variant: c.variant, qty: c.qty };
          }),
          summaryLines,
        };
      }
      setConfirmedOrder({ ...orderObj, summaryLines });
      onOrderSuccess({
        id: orderObj.id,
        date: orderObj.createdAt,
        total: orderObj.total,
        status: orderObj.status,
        paymentPlan: orderObj.paymentPlan,
        paymentMethod: orderObj.paymentMethod,
        paymentDetails: orderObj.paymentDetails,
        items: summaryLines,
      });
    } catch (err) {
      pushToast(err.message || "Checkout failed", "fa-triangle-exclamation");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 md:p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition">
          <i className="fa-solid fa-xmark"></i>
        </button>

        {confirmedOrder ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 text-3xl inline-flex items-center justify-center mb-3">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <h2 className="text-2xl font-extrabold text-navy">Order Confirmed!</h2>
            <p className="text-sm text-gray-500 mt-1 mb-3">
              Order ID: <strong className="text-navy">{confirmedOrder.id}</strong>{" "}
              {backendOnline && <span className="ml-1.5 text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">Saved in SQLite</span>}
            </p>
            <div className="bg-slate-50 rounded-xl border border-gray-200 p-3.5 text-left text-xs space-y-1.5 mb-4 max-w-md mx-auto">
              <div className="flex justify-between"><span>Payment Plan:</span><strong>{confirmedOrder.paymentPlan}</strong></div>
              <div className="flex justify-between"><span>Method:</span><strong>{confirmedOrder.paymentMethod}</strong></div>
              <div className="flex justify-between"><span>Total Order Value:</span><strong className="text-candy">{formatPrice(confirmedOrder.total)}</strong></div>
              {confirmedOrder.paymentDetails?.monthlyEmi > 0 && (
                <>
                  <div className="flex justify-between"><span>Down Payment Paid:</span><strong className="text-emerald-600">{formatPrice(confirmedOrder.paymentDetails.downPaymentAmount)}</strong></div>
                  <div className="flex justify-between"><span>Monthly EMI ({confirmedOrder.paymentDetails.tenureMonths} mo):</span><strong className="text-indigo-700">{formatPrice(confirmedOrder.paymentDetails.monthlyEmi)} / mo</strong></div>
                </>
              )}
            </div>
            <p className="text-xs text-gray-600 mb-4">Send your order receipt directly to Owner <strong>{storeConfig.ownerName}</strong>:</p>
            <div className="flex gap-2.5 justify-center flex-wrap">
              <a
                href={`https://wa.me/8801642470613?text=${encodeURIComponent(`Order ${confirmedOrder.id} (${confirmedOrder.paymentPlan} via ${confirmedOrder.paymentMethod}) - ${confirmedOrder.summaryLines} - Total: ${formatPrice(confirmedOrder.total)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#25D366] text-white font-bold text-xs btn-ripple"
              >
                <i className="fa-brands fa-whatsapp mr-1.5"></i> Send via WhatsApp
              </a>
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${storeConfig.email}&su=${encodeURIComponent(`Order ${confirmedOrder.id} - Candy AutoMart`)}&body=${encodeURIComponent(`Order ${confirmedOrder.id}\nPlan: ${confirmedOrder.paymentPlan}\nMethod: ${confirmedOrder.paymentMethod}\nItems: ${confirmedOrder.summaryLines}\nTotal: ${formatPrice(confirmedOrder.total)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#EA4335] text-white font-bold text-xs btn-ripple"
              >
                <i className="fa-solid fa-envelope mr-1.5"></i> Send via Gmail
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-navy flex items-center gap-2">
                <i className="fa-solid fa-shield-halved text-candy"></i> Secure Checkout — Candy AutoMart
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Order Total: <strong className="text-candy">{formatPrice(cartTotals.total)}</strong> • <span className="text-red-600 font-bold">No Cash on Delivery</span>
              </p>
            </div>

            {/* Car Payment Plan Selector OR Accessories Prepaid Notice */}
            {hasCar ? (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-indigo-200 space-y-3">
                <div className="text-xs font-extrabold text-navy flex items-center gap-1.5">
                  <i className="fa-solid fa-car text-candy"></i> Choose Car Payment Plan:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: "Car Installment (EMI)", title: "Installment (EMI)", sub: "Down payment + Monthly EMI" },
                    { id: "Full Payment", title: "Full Payment", sub: "100% Online / Card / Bank" },
                    { id: "Full Cash (Showroom)", title: "Full Cash", sub: "100% Cash at Showroom" },
                  ].map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setPaymentPlan(plan.id)}
                      className={`p-2.5 rounded-xl border text-left transition btn-ripple ${
                        paymentPlan === plan.id
                          ? "border-candy bg-candy-soft text-candy-dark ring-2 ring-candy/20"
                          : "border-gray-200 bg-white hover:border-candy"
                      }`}
                    >
                      <div className="text-xs font-extrabold">{plan.title}</div>
                      <div className="text-[10.5px] text-gray-500">{plan.sub}</div>
                    </button>
                  ))}
                </div>

                {paymentPlan === "Car Installment (EMI)" && (
                  <div className="bg-white p-3 rounded-xl border border-indigo-100 space-y-2.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Down Payment (%)</label>
                        <select
                          value={downPct}
                          onChange={(e) => setDownPct(Number(e.target.value))}
                          className="w-full px-2.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold outline-none"
                        >
                          {[20, 30, 40, 50, 60].map((p) => (
                            <option key={p} value={p}>{p}% Down Payment</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Installment Tenure</label>
                        <select
                          value={tenureMonths}
                          onChange={(e) => setTenureMonths(Number(e.target.value))}
                          className="w-full px-2.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold outline-none"
                        >
                          {[12, 24, 36, 48, 60].map((m) => (
                            <option key={m} value={m}>{m} Months ({m / 12} Yr)</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center bg-indigo-50/70 p-2 rounded-lg text-xs">
                      <div>
                        <span className="block text-[10px] text-gray-500">Pay Down Now</span>
                        <strong className="text-candy">{formatPrice(emiCalc.dpAmount)}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-500">Financed</span>
                        <strong className="text-navy">{formatPrice(emiCalc.financed)}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-500">Monthly EMI</span>
                        <strong className="text-indigo-700">{formatPrice(emiCalc.emi)}/mo</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl text-xs font-semibold text-amber-900">
                <i className="fa-solid fa-credit-card mr-1.5 text-candy"></i>
                Full Prepaid Payment Required for Accessories &amp; Decorations — Cash on Delivery is not available.
              </div>
            )}

            {/* All Bangladesh Payment Gateways & All Cards */}
            {needsDigitalChannel ? (
              <div className="space-y-3 border border-gray-200 rounded-xl p-3.5 bg-slate-50/60">
                <div className="text-xs font-extrabold text-navy">
                  Select Bangladesh Payment Gateway / Card ({formatPrice(amountDueNow)} due now):
                </div>

                <div>
                  <div className="text-[11px] font-bold text-gray-500 mb-1.5">BD Mobile Banking (MFS):</div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {BD_MFS_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedChannel(m.id)}
                        className={`p-2 rounded-lg border text-center transition btn-ripple ${
                          selectedChannel === m.id ? "border-candy bg-white ring-2 ring-candy/30" : "border-gray-200 bg-white/80 hover:border-candy"
                        }`}
                      >
                        <i className={`fa-solid ${m.icon} text-sm mb-0.5 block`} style={{ color: m.color }}></i>
                        <span className="text-[10.5px] font-bold block truncate">{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-gray-500 mb-1.5">All Cards (Debit / Credit / Prepaid):</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {BD_CARD_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedChannel(m.id)}
                        className={`px-2.5 py-2 rounded-lg border flex items-center gap-2 transition btn-ripple ${
                          selectedChannel === m.id ? "border-candy bg-white ring-2 ring-candy/30" : "border-gray-200 bg-white/80 hover:border-candy"
                        }`}
                      >
                        <i className={`${m.icon} text-base`} style={{ color: m.color }}></i>
                        <span className="text-[11px] font-bold truncate">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-gray-500 mb-1.5">Bangladesh Bank Transfer:</div>
                  {BD_BANK_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedChannel(m.id)}
                      className={`w-full px-3 py-2 rounded-lg border flex items-center gap-2 transition btn-ripple ${
                        selectedChannel === m.id ? "border-candy bg-white ring-2 ring-candy/30" : "border-gray-200 bg-white/80 hover:border-candy"
                      }`}
                    >
                      <i className={`${m.icon} text-sm text-navy`}></i>
                      <span className="text-xs font-bold">{m.label}</span>
                    </button>
                  ))}
                </div>

                {/* Dynamic Payment Inputs */}
                {activeMethodObj.group === "mfs" && (
                  <div className="bg-white p-3 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="sm:col-span-2 text-[11.5px] text-gray-600">
                      Send <strong>{formatPrice(amountDueNow)}</strong> to Candy AutoMart {selectedChannel}: <strong className="text-candy">{storeConfig.phoneDisplay}</strong>
                    </div>
                    <input
                      type="tel"
                      value={walletNumber}
                      onChange={(e) => setWalletNumber(e.target.value)}
                      placeholder={`Your ${selectedChannel} Number (01XXX...)`}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                      required
                    />
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder={`${selectedChannel} TrxID (e.g. TXN9821)`}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                      required
                    />
                  </div>
                )}

                {activeMethodObj.group === "card" && (
                  <div className="bg-white p-3 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="sm:col-span-2 text-[11.5px] font-bold text-navy flex items-center gap-2">
                      <i className={activeMethodObj.icon} style={{ color: activeMethodObj.color }}></i>
                      Pay securely with {activeMethodObj.label}
                    </div>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNum(e.target.value))}
                      placeholder="Card Number (XXXX XXXX XXXX XXXX)"
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                      required
                    />
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Cardholder Name"
                      className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                        required
                      />
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        maxLength={4}
                        className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                        required
                      />
                    </div>
                  </div>
                )}

                {activeMethodObj.group === "bank" && (
                  <div className="bg-white p-3 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none"
                    >
                      <option>City Bank (Citytouch)</option>
                      <option>BRAC Bank (Astha)</option>
                      <option>Eastern Bank (EBL Skybanking)</option>
                      <option>Dutch-Bangla Bank (DBBL)</option>
                      <option>Islami Bank Bangladesh</option>
                      <option>Prime / Standard Chartered BD</option>
                    </select>
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="NPSB / BEFTN Reference ID"
                      className="px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
                      required
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-900">
                <i className="fa-solid fa-handshake mr-1.5 text-emerald-600"></i>
                <strong>Showroom Full Cash Handover:</strong> Reserve your vehicle now and pay 100% full cash ({formatPrice(cartTotals.total)}) directly at Candy AutoMart showroom inspection with MD. Nayim Hossain.
              </div>
            )}

            {/* Buyer Contact & Delivery Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your full name" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Mobile Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="01XXX-XXXXXX" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Delivery / Registration Address</label>
                <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="House, Road, Area, District" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-extrabold text-sm shadow-lg btn-ripple disabled:opacity-60"
            >
              {submitting
                ? "PROCESSING..."
                : hasCar && paymentPlan === "Full Cash (Showroom)"
                ? `CONFIRM SHOWROOM CASH BOOKING (${formatPrice(cartTotals.total)})`
                : hasCar && paymentPlan === "Car Installment (EMI)"
                ? `PAY DOWN PAYMENT ${formatPrice(emiCalc.dpAmount)} (${selectedChannel})`
                : `PAY ${formatPrice(cartTotals.total)} NOW (${selectedChannel})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function TrackOrderModal({ backendOnline, API, localOrders, storeConfig, onClose }) {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchOrders(q = "") {
    setLoading(true);
    if (backendOnline) {
      try {
        const res = await API.getOrders(q);
        setOrders(res.orders);
        setLoading(false);
        return;
      } catch {
        // fallback
      }
    }
    const filtered = q.trim()
      ? localOrders.filter((o) => o.id.toLowerCase().includes(q.toLowerCase()))
      : localOrders;
    setOrders(filtered);
    setLoading(false);
  }

  useEffect(() => {
    fetchOrders("");
  }, []);

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
        <h2 className="text-xl font-extrabold text-navy mb-3"><i className="fa-solid fa-truck-fast text-candy mr-2"></i>Track Your Orders</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID (e.g. CND-123456) or Phone..."
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-candy"
          />
          <button onClick={() => fetchOrders(query)} className="px-4 py-2 rounded-lg bg-candy text-white font-bold text-xs btn-ripple">Search</button>
        </div>

        {loading ? (
          <p className="text-xs text-gray-500">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-xs text-gray-500">No matching orders found. Need help? Call {storeConfig.phoneDisplay}.</p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((o) => (
              <div key={o.id} className="p-3 rounded-xl border border-gray-200 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{o.id} <small className="text-gray-400 font-normal">({o.createdAt || o.date || ""})</small></span>
                  <span className="text-candy">{formatPrice(o.total)}</span>
                </div>
                <div className="text-emerald-600 font-bold">{o.status}</div>
                <div className="text-gray-600">
                  Plan: <strong>{o.paymentPlan || "Full Payment"}</strong> • Method: <strong>{o.paymentMethod || "BD Pay"}</strong>
                  {o.paymentDetails?.monthlyEmi ? ` • EMI: ${formatPrice(o.paymentDetails.monthlyEmi)}/mo (${o.paymentDetails.tenureMonths}m)` : ""}
                </div>
                <div className="text-gray-500">
                  {Array.isArray(o.items) ? o.items.map((it) => `${it.name} (${it.variant}) x${it.qty}`).join(", ") : o.items}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InquiryModal({ defaultItem, backendOnline, API, storeConfig, onClose, pushToast }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState("Car Test Drive");
  const [item, setItem] = useState(defaultItem || "");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (backendOnline) {
        await API.createInquiry({
          customerName: name,
          customerPhone: phone,
          inquiryType: type,
          itemName: item,
          message,
        });
      }
      onClose();
      pushToast(`Inquiry submitted! ${storeConfig.ownerName} will contact you soon.`);
    } catch (err) {
      pushToast(err.message || "Failed to submit inquiry", "fa-triangle-exclamation");
    }
  }

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
        <h2 className="text-lg font-extrabold text-navy mb-1"><i className="fa-solid fa-calendar-check text-candy mr-2"></i>Book Test Drive / Custom Inquiry</h2>
        <p className="text-xs text-gray-500 mb-4">Sent directly to Candy AutoMart database for {storeConfig.ownerName}.</p>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your Name" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="Phone Number (01XXX-XXXXXX)" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none">
            <option value="Car Test Drive">Car Test Drive / Purchase / EMI</option>
            <option value="Custom Car Decoration">Custom Car Decoration Package</option>
            <option value="Bulk Accessory Order">Wholesale / Bulk Accessories</option>
            <option value="General Support">General Question</option>
          </select>
          <input type="text" value={item} onChange={(e) => setItem(e.target.value)} placeholder="Car / Accessory Name (Optional)" className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Preferred date, car model, or decoration request..." className="w-full px-3 py-2 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-bold btn-ripple">
            SUBMIT INQUIRY <i className="fa-solid fa-paper-plane ml-1"></i>
          </button>
        </form>
      </div>
    </div>
  );
}

function ContactModal({ storeConfig, defaultCfg, onClose }) {
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>
        <h2 className="text-xl font-extrabold text-navy mb-1"><i className="fa-solid fa-crown text-candy mr-2"></i>Candy AutoMart — Contact</h2>
        <p className="text-xs text-gray-500 mb-4">Direct contact channels for <strong>{storeConfig.ownerName}</strong></p>
        <div className="space-y-2.5">
          <a href={storeConfig.telHref} className="flex items-center gap-3 p-3 rounded-xl border hover:border-candy btn-ripple">
            <span className="w-9 h-9 rounded-lg bg-candy text-white flex items-center justify-center"><i className="fa-solid fa-phone-volume"></i></span>
            <div><div className="text-xs font-bold">Direct Call</div><div className="text-xs text-gray-500">{storeConfig.phoneDisplay}</div></div>
          </a>
          <a href={storeConfig.gmailHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl border hover:border-candy btn-ripple">
            <span className="w-9 h-9 rounded-lg bg-[#EA4335] text-white flex items-center justify-center"><i className="fa-solid fa-envelope"></i></span>
            <div><div className="text-xs font-bold">Send Gmail Message</div><div className="text-xs text-gray-500">{storeConfig.email}</div></div>
          </a>
          <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl border hover:border-candy btn-ripple">
            <span className="w-9 h-9 rounded-lg bg-[#25D366] text-white flex items-center justify-center"><i className="fa-brands fa-whatsapp"></i></span>
            <div><div className="text-xs font-bold">WhatsApp</div><div className="text-xs text-gray-500">{storeConfig.phoneDisplay}</div></div>
          </a>
          <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl border hover:border-candy btn-ripple">
            <span className="w-9 h-9 rounded-lg bg-[#229ED9] text-white flex items-center justify-center"><i className="fa-brands fa-telegram"></i></span>
            <div><div className="text-xs font-bold">Telegram</div><div className="text-xs text-gray-500">{storeConfig.phoneDisplay}</div></div>
          </a>
          <a href={storeConfig.discordUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-xl border hover:border-candy btn-ripple">
            <span className="w-9 h-9 rounded-lg bg-[#5865F2] text-white flex items-center justify-center"><i className="fa-brands fa-discord"></i></span>
            <div><div className="text-xs font-bold">Discord</div><div className="text-xs text-gray-500">Click to open Discord</div></div>
          </a>
          <div className="flex items-center gap-3 p-3 rounded-xl border bg-slate-50">
            <span className="w-9 h-9 rounded-lg bg-slate-500 text-white flex items-center justify-center"><i className="fa-solid fa-location-dot"></i></span>
            <div><div className="text-xs font-bold">Showroom Address</div><div className="text-xs text-gray-500">{storeConfig.address || defaultCfg.contact.addressPlaceholder}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OwnerAdminModal({ backendOnline, API, storeConfig, categories, onSync, onClose, pushToast }) {
  const [tab, setTab] = useState("orders");
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, totalProducts: 0, totalInquiries: 0 });
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Product Form
  const [prodType, setProdType] = useState("accessory");
  const [prodCat, setProdCat] = useState("interior-decor");
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodOrig, setProdOrig] = useState("");
  const [prodStock, setProdStock] = useState(10);
  const [prodDesc, setProdDesc] = useState("");

  // Settings Form
  const [addr, setAddr] = useState(storeConfig.address || "");
  const [disc, setDisc] = useState(storeConfig.discordUrl || "");
  const [fb, setFb] = useState(storeConfig.facebookUrl || "");
  const [ig, setIg] = useState(storeConfig.instagramUrl || "");

  async function loadDashboard() {
    if (!backendOnline) { setLoading(false); return; }
    setLoading(true);
    try {
      const [sRes, oRes, iRes, cRes] = await Promise.all([
        API.getStats(),
        API.getOrders(),
        API.getInquiries(),
        API.getConfig(),
      ]);
      setStats(sRes.stats);
      setOrders(oRes.orders);
      setInquiries(iRes.inquiries);
      if (cRes.settings) {
        setAddr(cRes.settings.address || "");
        setDisc(cRes.settings.discordUrl || "");
        setFb(cRes.settings.facebookUrl || "");
        setIg(cRes.settings.instagramUrl || "");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition"><i className="fa-solid fa-xmark"></i></button>

        {!backendOnline ? (
          <div className="text-center py-8">
            <i className="fa-solid fa-server text-4xl text-candy mb-2"></i>
            <h3 className="font-bold text-lg">Backend Server Not Connected</h3>
            <p className="text-xs text-gray-500 mt-1">Run <code>python3 server.py</code> to manage SQLite orders, inquiries, listings &amp; store settings.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b flex-wrap pr-10">
              <div>
                <span className="text-[11px] font-extrabold tracking-widest text-candy"><i className="fa-solid fa-database mr-1"></i> SQLITE BACKEND DASHBOARD</span>
                <h2 className="text-xl font-extrabold text-navy">Owner Admin Panel — {storeConfig.ownerName}</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">Live Connected</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="bg-slate-50 border rounded-xl p-3"><span className="text-[11px] text-gray-500 font-semibold">Total Orders</span><strong className="block text-xl font-extrabold text-navy">{stats.totalOrders}</strong></div>
              <div className="bg-slate-50 border rounded-xl p-3"><span className="text-[11px] text-gray-500 font-semibold">Total Revenue</span><strong className="block text-xl font-extrabold text-candy">{formatPrice(stats.totalRevenue)}</strong></div>
              <div className="bg-slate-50 border rounded-xl p-3"><span className="text-[11px] text-gray-500 font-semibold">Products &amp; Cars</span><strong className="block text-xl font-extrabold text-navy">{stats.totalProducts}</strong></div>
              <div className="bg-slate-50 border rounded-xl p-3"><span className="text-[11px] text-gray-500 font-semibold">Inquiries</span><strong className="block text-xl font-extrabold text-navy">{stats.totalInquiries}</strong></div>
            </div>

            <div className="flex gap-2 mb-4 flex-wrap">
              {[
                { id: "orders", label: `Orders (${orders.length})` },
                { id: "inquiries", label: `Inquiries (${inquiries.length})` },
                { id: "add", label: "+ Add Car / Accessory" },
                { id: "settings", label: "Address & Social Links" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition btn-ripple ${
                    tab === t.id ? "bg-candy text-white" : "bg-slate-100 text-gray-700 hover:bg-candy-soft"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-xs text-gray-500">Loading...</p>
            ) : tab === "orders" ? (
              orders.length === 0 ? (
                <p className="text-xs text-gray-500">No orders in database yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {orders.map((o) => (
                    <div key={o.id} className="border rounded-xl p-3 text-xs space-y-1.5">
                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <div>
                          <strong>{o.id}</strong> — {o.customerName} ({o.customerPhone})
                          <div className="text-gray-500">{o.customerAddress} • {o.paymentPlan} • {o.paymentMethod} • {o.createdAt}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <strong className="text-candy text-sm">{formatPrice(o.total)}</strong>
                          <select
                            value={o.status}
                            onChange={async (e) => {
                              await API.updateOrderStatus(o.id, e.target.value);
                              pushToast(`Order ${o.id} updated to "${e.target.value}"`);
                              loadDashboard();
                            }}
                            className="px-2 py-1 rounded border border-gray-300 text-xs font-semibold"
                          >
                            {["Confirmed — Preparing Dispatch", "Packed & Ready", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="text-gray-700">
                        Items: {o.items.map((it) => `${it.name} (${it.variant}) x${it.qty}`).join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : tab === "inquiries" ? (
              inquiries.length === 0 ? (
                <p className="text-xs text-gray-500">No customer inquiries yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {inquiries.map((q) => (
                    <div key={q.id} className="border rounded-xl p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <strong>{q.customer_name} ({q.customer_phone})</strong>
                        <span className="bg-candy-soft text-candy font-bold px-2 py-0.5 rounded">{q.inquiry_type}</span>
                      </div>
                      <div className="text-candy font-semibold">{q.item_name}</div>
                      <div className="text-gray-600">{q.message}</div>
                    </div>
                  ))}
                </div>
              )
            ) : tab === "add" ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await API.createProduct({
                    type: prodType,
                    carCategory: prodType === "car" ? "Sedan" : null,
                    category: prodCat,
                    name: prodName,
                    price: Number(prodPrice),
                    originalPrice: Number(prodOrig) || null,
                    stock: Number(prodStock) || 10,
                    description: prodDesc,
                  });
                  await onSync();
                  await loadDashboard();
                  setProdName(""); setProdPrice(""); setProdOrig(""); setProdDesc("");
                  pushToast("New listing added to SQLite & storefront!");
                  setTab("orders");
                }}
                className="border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <div>
                  <label className="font-bold block mb-1">Listing Type</label>
                  <select value={prodType} onChange={(e) => setProdType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300">
                    <option value="accessory">Car Accessory / Decoration</option>
                    <option value="car">Car For Sale</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Category</label>
                  <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300">
                    {categories.filter((c) => c.id !== "cars-for-sale").map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} required placeholder="Product / Car Title" className="px-3 py-2 rounded-lg border border-gray-300" />
                <input type="number" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} required placeholder="Price (BDT ৳)" className="px-3 py-2 rounded-lg border border-gray-300" />
                <input type="number" value={prodOrig} onChange={(e) => setProdOrig(e.target.value)} placeholder="Original Price (Optional)" className="px-3 py-2 rounded-lg border border-gray-300" />
                <input type="number" value={prodStock} onChange={(e) => setProdStock(e.target.value)} placeholder="Stock Quantity" className="px-3 py-2 rounded-lg border border-gray-300" />
                <textarea rows={2} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} required placeholder="Description..." className="sm:col-span-2 px-3 py-2 rounded-lg border border-gray-300" />
                <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl bg-candy text-white font-bold btn-ripple">
                  <i className="fa-solid fa-plus mr-1"></i> Save Listing to SQLite
                </button>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await API.updateConfig({
                    address: addr.trim(),
                    discordUrl: disc.trim(),
                    facebookUrl: fb.trim(),
                    instagramUrl: ig.trim(),
                  });
                  await onSync();
                  pushToast("Store settings saved to SQLite database!");
                }}
                className="border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <div>
                  <label className="font-bold block mb-1">Showroom Address</label>
                  <input type="text" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Leave blank until ready..." className="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Discord URL</label>
                  <input type="text" value={disc} onChange={(e) => setDisc(e.target.value)} placeholder="https://discord.gg/..." className="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Facebook URL (optional)</label>
                  <input type="text" value={fb} onChange={(e) => setFb(e.target.value)} placeholder="https://facebook.com/..." className="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Instagram URL (optional)</label>
                  <input type="text" value={ig} onChange={(e) => setIg(e.target.value)} placeholder="https://instagram.com/..." className="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl bg-candy text-white font-bold btn-ripple">
                  <i className="fa-solid fa-floppy-disk mr-1"></i> Save Store Settings
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AuthModal({ backendOnline, API, onSuccess, onClose, pushToast }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (!backendOnline) {
        onSuccess({ id: 1, name: name || "Customer", phone, email });
        return;
      }
      const res =
        mode === "register"
          ? await API.registerUser({ name, phone, email, password })
          : await API.loginUser({ phone, password });
      onSuccess(res.user);
    } catch (err) {
      pushToast(err.message || "Authentication failed", "fa-triangle-exclamation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-modal-pop">
        <button onClick={onClose} className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-candy hover:text-white transition">
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition btn-ripple ${mode === "login" ? "bg-candy text-white" : "bg-slate-100 text-gray-700"}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition btn-ripple ${mode === "register" ? "bg-candy text-white" : "bg-slate-100 text-gray-700"}`}
          >
            Sign Up
          </button>
        </div>

        <h2 className="text-lg font-extrabold text-navy mb-1">
          {mode === "login" ? "Welcome Back to Candy AutoMart" : "Create Your Candy AutoMart Account"}
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          {mode === "login" ? "Sign in with your mobile number & password." : "Register to track orders & checkout faster."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {mode === "register" && (
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Full Name" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          )}
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="Mobile Number (e.g. 017XXXXXXXX)" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          {mode === "register" && (
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (Optional)" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          )}
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={4} placeholder="Password (min 4 characters)" className="w-full px-3 py-2.5 rounded-lg border border-gray-300 outline-none focus:border-candy" />
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff7426] to-[#f85606] text-white font-bold btn-ripple disabled:opacity-60">
            {loading ? "PLEASE WAIT..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
          </button>
        </form>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<CandyAutoMartApp />);
