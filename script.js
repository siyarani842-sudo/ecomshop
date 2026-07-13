/* =========================================================
   LUMEN — Interactive ecommerce logic
   ========================================================= */

const PRODUCTS = [
    { id: 1, title: "Camel Wool Overcoat", cat: "apparel", catLabel: "Outerwear", price: 389, img: "images/hero.jpg", badge: "new" },
    { id: 2, title: "Caramel Leather Tote", cat: "bags", catLabel: "Bags", price: 265, img: "images/p1.jpg", badge: null },
    { id: 3, title: "Cotton Everyday Shirt", cat: "apparel", catLabel: "Shirts", price: 95, img: "images/p2.jpg", badge: null },
    { id: 4, title: "Chestnut Ankle Boot", cat: "shoes", catLabel: "Footwear", price: 310, oldPrice: 380, img: "images/p3.jpg", badge: "sale" },
    { id: 5, title: "Oat Cashmere Knit", cat: "apparel", catLabel: "Knitwear", price: 220, img: "images/p4.jpg", badge: "new" },
    { id: 6, title: "Silk Neck Scarf", cat: "bags", catLabel: "Accessories", price: 78, img: "images/cat-acc.jpg", badge: null },
    { id: 7, title: "Tailored Trench Coat", cat: "apparel", catLabel: "Outerwear", price: 445, img: "images/cat-women.jpg", badge: null },
    { id: 8, title: "Turtleneck Merino", cat: "apparel", catLabel: "Knitwear", price: 165, img: "images/cat-men.jpg", badge: null },
];

/* ------- CART (persisted) ------- */
let cart = JSON.parse(localStorage.getItem("lumen_cart") || "[]");

function saveCart() { localStorage.setItem("lumen_cart", JSON.stringify(cart)); renderCart(); updateCartCount(); }
function updateCartCount() {
    const el = document.getElementById("cartCount");
    if (!el) return;
    const n = cart.reduce((s, i) => s + i.qty, 0);
    el.textContent = n;
    el.style.display = n ? "flex" : "none";
}
function addToCart(id, opts = {}) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const key = id + "|" + (opts.size || "M");
    const existing = cart.find(i => i.key === key);
    if (existing) existing.qty++;
    else cart.push({ key, id: p.id, title: p.title, price: p.price, img: p.img, size: opts.size || "M", qty: 1 });
    saveCart();
    toast(`${p.title} added to bag`);
}
function removeFromCart(key) { cart = cart.filter(i => i.key !== key); saveCart(); }
function changeQty(key, delta) {
    const it = cart.find(i => i.key === key); if (!it) return;
    it.qty = Math.max(1, it.qty + delta); saveCart();
}
function cartSubtotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }

function renderCart() {
    const items = document.getElementById("cartItems");
    const sub = document.getElementById("cartSubtotal");
    if (items) {
        if (cart.length === 0) {
            items.innerHTML = `<div class="cart-empty"><h4>Your bag is empty</h4><p>Discover something you'll love.</p></div>`;
        } else {
            items.innerHTML = cart.map(i => `
        <div class="cart-item">
          <div class="cart-item-img" style="background-image:url('${i.img}')"></div>
          <div>
            <h4>${i.title}</h4>
            <div class="meta">Size ${i.size}</div>
            <div class="qty">
              <button onclick="changeQty('${i.key}',-1)">−</button>
              <span>${i.qty}</span>
              <button onclick="changeQty('${i.key}',1)">+</button>
            </div>
            <button class="cart-remove" onclick="removeFromCart('${i.key}')">Remove</button>
          </div>
          <div class="cart-item-price">$${(i.price * i.qty).toFixed(2)}</div>
        </div>`).join("");
        }
    }
    if (sub) sub.textContent = "$" + cartSubtotal().toFixed(2);

    // full cart page
    const list = document.getElementById("cartPageList");
    if (list) {
        if (cart.length === 0) {
            list.innerHTML = `<div class="cart-empty"><h4>Your bag is empty</h4><p style="margin:12px 0 24px">Discover something you'll love.</p><a class="btn btn-primary" href="shop.html">Continue shopping</a></div>`;
        } else {
            list.innerHTML = cart.map(i => `
        <div class="cart-row">
          <div class="cart-row-img" style="background-image:url('${i.img}')"></div>
          <div>
            <h4 style="font-family:var(--f-display);font-size:1.15rem">${i.title}</h4>
            <div class="meta" style="color:var(--muted);font-size:13px;margin:6px 0 12px">Size ${i.size}</div>
            <div class="qty">
              <button onclick="changeQty('${i.key}',-1)">−</button>
              <span>${i.qty}</span>
              <button onclick="changeQty('${i.key}',1)">+</button>
            </div>
          </div>
          <div class="cart-item-price">$${(i.price * i.qty).toFixed(2)}</div>
          <button class="cart-remove" onclick="removeFromCart('${i.key}')">Remove</button>
        </div>`).join("");
        }
        const s = cartSubtotal();
        const shipping = s > 75 || s === 0 ? 0 : 8;
        document.getElementById("sumSub").textContent = "$" + s.toFixed(2);
        document.getElementById("sumShip").textContent = shipping ? "$" + shipping.toFixed(2) : "Free";
        document.getElementById("sumTotal").textContent = "$" + (s + shipping).toFixed(2);
    }
}

/* ------- UI TOGGLES ------- */
function toggleCart() {
    document.getElementById("cartDrawer")?.classList.toggle("open");
    document.getElementById("cartOverlay")?.classList.toggle("open");
}
function toggleMenu() { document.getElementById("nav")?.classList.toggle("open"); }
function toggleSearch() { document.getElementById("searchBar")?.classList.toggle("open"); }

/* ------- TOAST ------- */
let toastTimer;
function toast(msg) {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ------- PRODUCT GRID (home) ------- */
function renderProducts(filter = "all", target = "productGrid") {
    const grid = document.getElementById(target); if (!grid) return;
    const list = filter === "all" ? PRODUCTS : PRODUCTS.filter(p => p.cat === filter);
    grid.innerHTML = list.map(p => `
    <article class="product" onclick="location.href='product.html?id=${p.id}'">
      <div class="product-img">
        ${p.badge ? `<span class="product-badge ${p.badge}">${p.badge}</span>` : ""}
        <img src="${p.img}" alt="${p.title}" loading="lazy" />
        <button class="quick-add" onclick="event.stopPropagation();addToCart(${p.id})">Quick add +</button>
      </div>
      <div class="product-info">
        <span class="product-cat">${p.catLabel}</span>
        <span class="product-title">${p.title}</span>
        <span class="product-price">
          $${p.price}
          ${p.oldPrice ? `<span class="price-old">$${p.oldPrice}</span>` : ""}
        </span>
      </div>
    </article>`).join("");
}

/* ------- FILTER TABS ------- */
document.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts(btn.dataset.filter);
    });
});

/* ------- NEWSLETTER ------- */
function subscribe(e) {
    e.preventDefault();
    const status = document.getElementById("newsStatus");
    if (status) { status.textContent = "Thank you — check your inbox for 10% off."; e.target.reset(); }
    return false;
}

/* ------- HEADER SCROLL ------- */
window.addEventListener("scroll", () => {
    document.getElementById("header")?.classList.toggle("scrolled", window.scrollY > 20);
});

/* ------- INIT ------- */
document.addEventListener("DOMContentLoaded", () => {
    renderProducts("all");
    updateCartCount();
    renderCart();

    // Shop page render
    if (document.getElementById("shopGrid")) renderProducts("all", "shopGrid");

    // Product detail
    const pdp = document.getElementById("pdp");
    if (pdp) {
        const id = parseInt(new URLSearchParams(location.search).get("id") || "1");
        const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];
        document.getElementById("pdpTitle").textContent = p.title;
        document.getElementById("pdpCat").textContent = p.catLabel;
        document.getElementById("pdpPrice").textContent = "$" + p.price;
        document.getElementById("pdpMain").style.backgroundImage = `url('${p.img}')`;
        document.querySelectorAll(".pdp-thumbs button").forEach((t, i) => {
            const src = [p.img, "images/p1.jpg", "images/p4.jpg", "images/p2.jpg"][i];
            t.style.backgroundImage = `url('${src}')`;
            t.addEventListener("click", () => {
                document.querySelectorAll(".pdp-thumbs button").forEach(x => x.classList.remove("active"));
                t.classList.add("active");
                document.getElementById("pdpMain").style.backgroundImage = `url('${src}')`;
            });
        });
        let size = "M";
        document.querySelectorAll(".size-row button").forEach(b => {
            b.addEventListener("click", () => {
                document.querySelectorAll(".size-row button").forEach(x => x.classList.remove("active"));
                b.classList.add("active"); size = b.textContent;
            });
        });
        document.getElementById("pdpAdd").addEventListener("click", () => addToCart(p.id, { size }));
    }
});
