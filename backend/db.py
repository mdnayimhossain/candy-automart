"""
Candy AutoMart — SQLite Database Layer
Handles schema creation, initial seeding of cars & accessories, and CRUD operations.
"""
import json
import os
import sqlite3
import time
import random

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = (
    "/tmp/candy_automart.db"
    if os.environ.get("VERCEL")
    else os.path.join(BASE_DIR, "candy_automart.db")
)


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _load_seed_from_js():
    """Extract initial cars and accessories cleanly from js/catalog.js."""
    catalog_js = os.path.join(BASE_DIR, "js", "catalog.js")
    if not os.path.exists(catalog_js):
        return {"categories": [], "heroSlides": [], "cars": [], "accessories": []}
    with open(catalog_js, "r", encoding="utf-8") as f:
        text = f.read()

    return None


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS store_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            car_category TEXT,
            category TEXT NOT NULL,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            original_price INTEGER,
            discount INTEGER DEFAULT 0,
            rating REAL DEFAULT 4.8,
            reviews INTEGER DEFAULT 0,
            sold INTEGER DEFAULT 0,
            stock INTEGER DEFAULT 10,
            flash_sale INTEGER DEFAULT 0,
            flash_sold_percent INTEGER DEFAULT 0,
            badge TEXT,
            image TEXT NOT NULL,
            variants_json TEXT NOT NULL,
            specs_json TEXT,
            description TEXT NOT NULL,
            created_at INTEGER NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            payment_plan TEXT DEFAULT 'Full Payment',
            payment_details_json TEXT DEFAULT '{}',
            promo_code TEXT,
            subtotal INTEGER NOT NULL,
            discount INTEGER NOT NULL,
            shipping INTEGER NOT NULL,
            total INTEGER NOT NULL,
            status TEXT NOT NULL,
            items_json TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    # Safe column migration for existing databases
    existing_cols = {r[1] for r in cur.execute("PRAGMA table_info(orders)").fetchall()}
    if "payment_plan" not in existing_cols:
        cur.execute("ALTER TABLE orders ADD COLUMN payment_plan TEXT DEFAULT 'Full Payment'")
    if "payment_details_json" not in existing_cols:
        cur.execute("ALTER TABLE orders ADD COLUMN payment_details_json TEXT DEFAULT '{}'")

    cur.execute("""
        CREATE TABLE IF NOT EXISTS inquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            item_name TEXT,
            inquiry_type TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'New',
            created_at TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL UNIQUE,
            email TEXT,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    conn.commit()

    # Seed store_settings if empty
    cur.execute("SELECT COUNT(*) FROM store_settings")
    if cur.fetchone()[0] == 0:
        defaults = {
            "storeName": "Candy AutoMart",
            "ownerName": "MD. Nayim Hossain",
            "phoneDisplay": "01642-470613",
            "phoneRaw": "+8801642470613",
            "email": "md.nayimhoosain.me.bd@gmail.com",
            "address": "",
            "facebookUrl": "",
            "instagramUrl": "",
            "discordUrl": "https://discord.com/app",
            "whatsappUrl": "https://wa.me/8801642470613",
            "telegramUrl": "https://t.me/+8801642470613",
        }
        cur.executemany(
            "INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)",
            list(defaults.items()),
        )
        conn.commit()

    # Seed products if empty
    cur.execute("SELECT COUNT(*) FROM products")
    if cur.fetchone()[0] == 0:
        seed_path = os.path.join(BASE_DIR, "backend", "seed_products.json")
        if os.path.exists(seed_path):
            with open(seed_path, "r", encoding="utf-8") as f:
                items = json.load(f)
            now = int(time.time())
            for idx, item in enumerate(items):
                cur.execute(
                    """
                    INSERT OR IGNORE INTO products (
                        id, type, car_category, category, name, price, original_price,
                        discount, rating, reviews, sold, stock, flash_sale, flash_sold_percent,
                        badge, image, variants_json, specs_json, description, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["id"],
                        item["type"],
                        item.get("carCategory"),
                        item["category"],
                        item["name"],
                        item["price"],
                        item.get("originalPrice"),
                        item.get("discount", 0),
                        item.get("rating", 4.8),
                        item.get("reviews", 0),
                        item.get("sold", 0),
                        item.get("stock", 10),
                        1 if item.get("flashSale") else 0,
                        item.get("flashSoldPercent", 0),
                        item.get("badge", ""),
                        item["image"],
                        json.dumps(item.get("variants", ["Standard"])),
                        json.dumps(item["specs"]) if item.get("specs") else None,
                        item.get("description", ""),
                        now - idx,
                    ),
                )
            conn.commit()

    conn.close()


def row_to_product(row):
    item = {
        "id": row["id"],
        "type": row["type"],
        "category": row["category"],
        "name": row["name"],
        "price": row["price"],
        "originalPrice": row["original_price"],
        "discount": row["discount"],
        "rating": row["rating"],
        "reviews": row["reviews"],
        "sold": row["sold"],
        "stock": row["stock"],
        "flashSale": bool(row["flash_sale"]),
        "flashSoldPercent": row["flash_sold_percent"],
        "badge": row["badge"],
        "image": row["image"],
        "variants": json.loads(row["variants_json"]),
        "description": row["description"],
    }
    if row["car_category"]:
        item["carCategory"] = row["car_category"]
    if row["specs_json"]:
        item["specs"] = json.loads(row["specs_json"])
    return item


def get_store_settings():
    conn = get_connection()
    rows = conn.execute("SELECT key, value FROM store_settings").fetchall()
    conn.close()
    return {r["key"]: r["value"] for r in rows}


def update_store_settings(updates: dict):
    allowed = {"address", "facebookUrl", "instagramUrl", "discordUrl", "phoneDisplay", "email", "ownerName"}
    conn = get_connection()
    for k, v in updates.items():
        if k in allowed:
            conn.execute(
                "INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (k, str(v).strip()),
            )
    conn.commit()
    conn.close()
    return get_store_settings()


def get_all_products():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM products ORDER BY created_at DESC").fetchall()
    conn.close()
    cars = []
    accessories = []
    for r in rows:
        prod = row_to_product(r)
        if prod["type"] == "car":
            cars.append(prod)
        else:
            accessories.append(prod)
    return {"cars": cars, "accessories": accessories}


def create_product(data: dict):
    prod_type = data.get("type", "accessory")
    prod_id = f"{'car' if prod_type == 'car' else 'acc'}-{int(time.time())}-{random.randint(100,999)}"
    price = int(data["price"])
    orig = int(data.get("originalPrice") or price)
    discount = int(round(((orig - price) / orig) * 100)) if orig > price else 0

    default_img = (
        "assets/photos/car-premio.jpg" if prod_type == "car" else "assets/photos/acc-seat-cover.jpg"
    )
    variants = data.get("variants") or ["Standard"]
    if isinstance(variants, str):
        variants = [v.strip() for v in variants.split(",") if v.strip()] or ["Standard"]

    specs = data.get("specs")
    if prod_type == "car" and not specs:
        specs = {
            "Year": data.get("year", "2023"),
            "Engine": data.get("engine", "1500cc"),
            "Mileage": data.get("mileage", "12,000 km"),
            "Transmission": "Automatic",
        }

    conn = get_connection()
    conn.execute(
        """
        INSERT INTO products (
            id, type, car_category, category, name, price, original_price,
            discount, rating, reviews, sold, stock, flash_sale, flash_sold_percent,
            badge, image, variants_json, specs_json, description, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            prod_id,
            prod_type,
            data.get("carCategory") if prod_type == "car" else None,
            "cars-for-sale" if prod_type == "car" else data.get("category", "interior-decor"),
            data["name"].strip(),
            price,
            orig,
            discount,
            5.0,
            1,
            0,
            int(data.get("stock", 10)),
            1 if data.get("flashSale") else 0,
            65 if data.get("flashSale") else 0,
            data.get("badge", "New Arrival"),
            data.get("image") or default_img,
            json.dumps(variants),
            json.dumps(specs) if specs else None,
            data.get("description", "Genuine Candy AutoMart product."),
            int(time.time()),
        ),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (prod_id,)).fetchone()
    conn.close()
    return row_to_product(row)


def delete_product(prod_id: str):
    conn = get_connection()
    cur = conn.execute("DELETE FROM products WHERE id = ?", (prod_id,))
    conn.commit()
    deleted = cur.rowcount > 0
    conn.close()
    return deleted


def create_order(data: dict):
    items = data.get("items", [])
    if not items:
        raise ValueError("Cart cannot be empty")

    conn = get_connection()
    subtotal = 0
    has_car = False
    enriched_items = []

    for entry in items:
        prod = conn.execute("SELECT * FROM products WHERE id = ?", (entry["id"],)).fetchone()
        qty = max(1, int(entry.get("qty", 1)))
        if prod:
            unit_price = prod["price"]
            prod_name = prod["name"]
            prod_type = prod["type"]
            new_stock = max(0, prod["stock"] - qty)
            new_sold = prod["sold"] + qty
            conn.execute("UPDATE products SET stock = ?, sold = ? WHERE id = ?", (new_stock, new_sold, prod["id"]))
        else:
            unit_price = int(entry.get("unitPrice") or 0)
            prod_name = (entry.get("name") or entry["id"]).strip()
            prod_type = entry.get("type") or ("car" if str(entry["id"]).startswith("car-") else "accessory")
            if unit_price <= 0:
                continue

        subtotal += unit_price * qty
        if prod_type == "car":
            has_car = True
        enriched_items.append({
            "id": entry["id"],
            "name": prod_name,
            "variant": entry.get("variant", "Standard"),
            "qty": qty,
            "unitPrice": unit_price,
            "lineTotal": unit_price * qty,
        })

    if not enriched_items:
        conn.close()
        raise ValueError("No valid items in order")

    promo = (data.get("promoCode") or "").strip().upper()
    promo_rates = {"CANDY10": 0.10, "NAYIM5": 0.05}
    rate = promo_rates.get(promo, 0.0)
    discount = round(subtotal * rate)
    after_discount = subtotal - discount
    shipping = 0 if (has_car or after_discount >= 5000) else 120
    total = after_discount + shipping

    payment_method = (data.get("paymentMethod") or "").strip()
    if not payment_method or "cash on delivery" in payment_method.lower():
        conn.close()
        raise ValueError("Cash on Delivery is disabled. Please choose BD MFS, Card, Bank Transfer, or Car Installment/Full Cash.")

    payment_plan = (data.get("paymentPlan") or "Full Payment").strip()
    if not has_car and ("installment" in payment_plan.lower() or "full cash" in payment_plan.lower()):
        payment_plan = "Full Payment"

    payment_details = data.get("paymentDetails") or {}
    # Server-side EMI verification for car installment orders
    if has_car and payment_plan == "Car Installment (EMI)":
        dp_pct = int(payment_details.get("downPaymentPercent") or 30)
        dp_pct = min(max(dp_pct, 20), 70)
        months = int(payment_details.get("tenureMonths") or 36)
        if months not in (12, 24, 36, 48, 60):
            months = 36
        dp_amount = round(total * (dp_pct / 100.0))
        financed = total - dp_amount
        annual_rate = 0.09
        monthly_rate = annual_rate / 12.0
        emi = round(
            financed * monthly_rate * ((1 + monthly_rate) ** months) / (((1 + monthly_rate) ** months) - 1)
        )
        payment_details["downPaymentPercent"] = dp_pct
        payment_details["downPaymentAmount"] = dp_amount
        payment_details["tenureMonths"] = months
        payment_details["financedAmount"] = financed
        payment_details["monthlyEmi"] = emi
        payment_details["paidNow"] = dp_amount
    else:
        payment_details["paidNow"] = total

    order_id = f"CND-{random.randint(100000, 999999)}"
    created_at = time.strftime("%Y-%m-%d %H:%M")

    conn.execute(
        """
        INSERT INTO orders (
            id, customer_name, customer_phone, customer_address, payment_method,
            payment_plan, payment_details_json, promo_code, subtotal, discount,
            shipping, total, status, items_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            order_id,
            data["customerName"].strip(),
            data["customerPhone"].strip(),
            data["customerAddress"].strip(),
            payment_method,
            payment_plan,
            json.dumps(payment_details),
            promo,
            subtotal,
            discount,
            shipping,
            total,
            "Confirmed — Preparing Dispatch",
            json.dumps(enriched_items),
            created_at,
        ),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
    conn.close()
    return row_to_order(row)


def row_to_order(row):
    keys = row.keys()
    details_raw = row["payment_details_json"] if "payment_details_json" in keys and row["payment_details_json"] else "{}"
    return {
        "id": row["id"],
        "customerName": row["customer_name"],
        "customerPhone": row["customer_phone"],
        "customerAddress": row["customer_address"],
        "paymentMethod": row["payment_method"],
        "paymentPlan": row["payment_plan"] if "payment_plan" in keys and row["payment_plan"] else "Full Payment",
        "paymentDetails": json.loads(details_raw),
        "promoCode": row["promo_code"],
        "subtotal": row["subtotal"],
        "discount": row["discount"],
        "shipping": row["shipping"],
        "total": row["total"],
        "status": row["status"],
        "items": json.loads(row["items_json"]),
        "createdAt": row["created_at"],
    }


def list_orders(query: str = ""):
    conn = get_connection()
    if query.strip():
        q = f"%{query.strip()}%"
        rows = conn.execute(
            "SELECT * FROM orders WHERE id LIKE ? OR customer_phone LIKE ? ORDER BY rowid DESC",
            (q, q),
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM orders ORDER BY rowid DESC LIMIT 50").fetchall()
    conn.close()
    return [row_to_order(r) for r in rows]


def update_order_status(order_id: str, status: str):
    conn = get_connection()
    cur = conn.execute("UPDATE orders SET status = ? WHERE id = ?", (status, order_id))
    conn.commit()
    row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
    conn.close()
    return row_to_order(row) if (cur.rowcount > 0 and row) else None


def create_inquiry(data: dict):
    conn = get_connection()
    created_at = time.strftime("%Y-%m-%d %H:%M")
    cur = conn.execute(
        """
        INSERT INTO inquiries (customer_name, customer_phone, item_name, inquiry_type, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'New', ?)
        """,
        (
            data["customerName"].strip(),
            data["customerPhone"].strip(),
            (data.get("itemName") or "General Inquiry").strip(),
            data.get("inquiryType", "General"),
            data["message"].strip(),
            created_at,
        ),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM inquiries WHERE id = ?", (cur.lastrowid,)).fetchone()
    conn.close()
    return dict(row)


def list_inquiries():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM inquiries ORDER BY id DESC LIMIT 50").fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_dashboard_stats():
    conn = get_connection()
    orders_count = conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    revenue = conn.execute("SELECT COALESCE(SUM(total), 0) FROM orders").fetchone()[0]
    products_count = conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    inquiries_count = conn.execute("SELECT COUNT(*) FROM inquiries").fetchone()[0]
    conn.close()
    return {
        "totalOrders": orders_count,
        "totalRevenue": revenue,
        "totalProducts": 49972 + products_count,
        "totalInquiries": inquiries_count,
    }


def _hash_password(password: str) -> str:
    import hashlib
    salt = "candy_automart_2026"
    return hashlib.sha256((salt + password).encode("utf-8")).hexdigest()


def register_user(data: dict):
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""
    if not name or not phone or len(password) < 4:
        raise ValueError("Name, phone, and password (min 4 chars) are required")

    conn = get_connection()
    existing = conn.execute("SELECT id FROM users WHERE phone = ?", (phone,)).fetchone()
    if existing:
        conn.close()
        raise ValueError("An account with this phone number already exists")

    created_at = time.strftime("%Y-%m-%d %H:%M")
    cur = conn.execute(
        "INSERT INTO users (name, phone, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
        (name, phone, email, _hash_password(password), created_at),
    )
    conn.commit()
    user_id = cur.lastrowid
    conn.close()
    return {"id": user_id, "name": name, "phone": phone, "email": email}


def login_user(data: dict):
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""
    if not phone or not password:
        raise ValueError("Phone and password are required")

    conn = get_connection()
    row = conn.execute(
        "SELECT id, name, phone, email, password_hash FROM users WHERE phone = ?",
        (phone,),
    ).fetchone()
    conn.close()
    if not row or row["password_hash"] != _hash_password(password):
        raise ValueError("Invalid phone number or password")

    return {"id": row["id"], "name": row["name"], "phone": row["phone"], "email": row["email"]}
