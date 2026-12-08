# Candy AutoMart — Full-Stack Automotive & Car Accessories Marketplace

**Candy AutoMart** is a Daraz-inspired, full-stack e-commerce marketplace built for **Cars For Sale** and **All Types of Car Accessories & Custom Decorations** in Bangladesh.

- **Owner:** MD. Nayim Hossain
- **Phone (Direct Call):** `01642-470613` (`+8801642470613`)
- **Email (Gmail):** `lifeleskiddo@gmail.com`
- **Active Channels:** WhatsApp, Telegram, Discord
- **Showroom Address / Facebook / Instagram:** Editable anytime from the **Owner Panel** (`Store Settings`) or `js/config.js`.

---

## Tech Stack & Languages

| Layer | Technology / Language |
| :--- | :--- |
| **Frontend UI** | **React 18** (`js/app.jsx`), **Tailwind CSS v3.4**, HTML5, CSS3 |
| **Backend API** | **Python 3** (`server.py` — `ThreadingHTTPServer`, REST JSON API) |
| **Database** | **SQLite 3** (`backend/db.py` -> `candy_automart.db`) |
| **SEO & Deploy** | `robots.txt`, `sitemap.xml`, JSON-LD `AutoDealer` Schema, `render.yaml`, `Procfile` |

---

## System Requirements (RAM / CPU / Storage)

Because Candy AutoMart uses Python's built-in standard library + SQLite and locally bundled React/Tailwind assets (no heavy Node build server or external database daemon required):

- **Minimum RAM:** `256 MB` (runs smoothly at `~40–80 MB` runtime memory)
- **Recommended RAM:** `512 MB+` (compatible with Render, Railway, and VPS free/starter tiers)
- **Disk Space:** `~15 MB` (including all 31 product/vehicle photographs and vendor libraries)
- **Runtime:** Python `3.8+` (no third-party `pip` packages required)

---

## Key Features

1. **Daraz-Style Marketplace UI/UX**
   - Sticky category-scoped live search with instant autocomplete dropdown.
   - 3-column Hero Marketplace Grid: Mega-Category Sidebar with flyout submenus, Auto-Playing Hero Carousel, and Official Store Owner Connect Card.
   - **Flash Sale** with live countdown timer (`HH:MM:SS`), discount badges, and stock progress bars.
   - **Cars For Sale Showroom** with Sedan / SUV / Hybrid filters, full vehicle specs, and built-in EMI preview.
   - **24+ Car Accessories & Decorations** across Interior Decor, Body Kits, RGB & Headlights, Audio & Smart Tech, Wheels & Rims, Car Care & Perfumes, and Performance.
   - Hover & click micro-animations across buttons (ripple waves), cards (glossy sweep + lift), social icons, and floating quick-contact dock.

2. **Bangladesh Payment Gateways, All Cards & Car Plans (No Cash on Delivery)**
   - **Cash on Delivery is strictly disabled** on both the frontend and backend (`HTTP 400` if attempted).
   - **BD Mobile Banking (MFS):** bKash, Nagad, Rocket (DBBL), Upay, Tap, CellFin (IBBL).
   - **All Card Types (Debit / Credit / Prepaid):** Visa, Mastercard, American Express (AMEX), DBBL Nexus, Q-Cash, UnionPay.
   - **BD Online Bank Transfer:** NPSB / BEFTN (City Bank, BRAC Bank, EBL, DBBL, Islami Bank, etc.).
   - **Car-Specific Payment Plans:**
     - **Installment (EMI):** Interactive Down Payment (`20%`–`60%`) & Tenure (`12`–`60` months) calculator.
     - **Full Payment:** 100% online payment via BD MFS, Card, or Bank Transfer.
     - **Full Cash (Showroom):** 100% full cash payment at showroom vehicle handover.

3. **Full Backend & Owner Admin Panel**
   - **Order Tracking:** Search orders live by Order ID (`CND-xxxxxx`) or phone number.
   - **Book Test Drive / Custom Inquiry:** Saves customer inquiries directly to SQLite.
   - **Owner Panel:** View live revenue/order KPIs, update order statuses, read inquiries, add new cars/accessories, and update Showroom Address & Social Links (`Facebook`, `Instagram`, `Discord`) from the browser.

---

## Quick Start (Local)

```bash
git clone https://github.com/mdnayimhossain/candy-automart.git
cd candy-automart
python3 server.py
```

Open **`http://localhost:8123`** in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend & SQLite health |
| `GET` | `/api/catalog` | Fetch all cars and accessories |
| `POST` | `/api/products` | Add a new car or accessory |
| `DELETE` | `/api/products/<id>` | Delete a listing |
| `GET` | `/api/orders?query=` | List or search orders by ID/phone |
| `POST` | `/api/orders` | Create order (validates non-COD & computes EMI) |
| `PATCH` | `/api/orders/<id>` | Update order status |
| `GET` / `POST` | `/api/inquiries` | List or submit customer inquiries |
| `GET` / `PUT` | `/api/config` | Read or update store address & social links |
| `GET` | `/api/stats` | Dashboard summary metrics |

---

## Cloud Deployment (Render.com) & Google Search

1. Sign in at **https://dashboard.render.com** with GitHub and create a **New Blueprint / Web Service** from `mdnayimhossain/candy-automart`.
2. Render uses `render.yaml` (`python3 server.py`) to publish your site on a public HTTPS URL.
3. Add your public URL to **Google Search Console** (`search.google.com/search-console`) and submit `/sitemap.xml` so anyone searching **"Candy AutoMart"** on Google can find your business.

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for full commercial usage rights.
