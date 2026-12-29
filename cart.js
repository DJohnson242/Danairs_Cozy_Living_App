"use strict";

const CART_KEY = "danairsCozyLivingCartV1";
const linesElement = document.querySelector("#cart-lines");
const productsElement = document.querySelector("#available-products");
const summaryElement = document.querySelector("#cart-summary");
const subtotalElement = document.querySelector("#cart-subtotal");
const feedbackElement = document.querySelector("#cart-feedback");
let products = [];
let cart = readCart();

function getClient() {
  if (window.danairsSupabase) return Promise.resolve(window.danairsSupabase);
  return new Promise((resolve) => {
    window.addEventListener("danairs:supabase-ready", (event) => resolve(event.detail.client), { once: true });
  });
}
function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) =>
      item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0
    ) : [];
  } catch (_) {
    return [];
  }
}
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function money(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch (_) {
    return currency + " " + Number(amount).toFixed(2);
  }
}
function safeImage(url) {
  if (typeof url !== "string") return "";
  try {
    const parsed = new URL(url, window.location.href);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
  } catch (_) {
    return "";
  }
}
function productImage(product) {
  return Array.isArray(product.image_urls) ? safeImage(product.image_urls[0]) : "";
}
function setFeedback(message) {
  feedbackElement.textContent = message;
}
function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity = Math.min(existing.quantity + 1, 99);
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  setFeedback(product.name + " added to your cart.");
}
function changeQuantity(id, delta) {
  const line = cart.find((item) => item.id === id);
  if (!line) return;
  line.quantity = Math.min(99, line.quantity + delta);
  if (line.quantity < 1) cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
}
function removeItem(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
}
function renderProducts() {
  productsElement.replaceChildren();
  if (!products.length) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "There are no active products in the catalogue yet.";
    productsElement.append(empty);
    return;
  }
  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "cart-product";
    const image = document.createElement("img");
    image.alt = product.name;
    image.loading = "lazy";
    image.src = productImage(product) || "./Untitled%20design.png";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = product.name;
    const price = document.createElement("p");
    price.textContent = money(Number(product.price), product.currency || "USD");
    const type = document.createElement("p");
    type.className = "cart-note";
    type.textContent = product.product_type === "digital" ? "Digital product" : "Coastal essential";
    const actions = document.createElement("div");
    actions.className = "cart-product-actions";
    const add = document.createElement("button");
    add.type = "button";
    add.textContent = "Add to Cart";
    add.addEventListener("click", () => addToCart(product.id));
    actions.append(add);
    details.append(title, price, type, actions);
    card.append(image, details);
    productsElement.append(card);
  });
}
function renderCart() {
  linesElement.replaceChildren();
  const activeCart = cart.map((line) => ({
    line,
    product: products.find((item) => item.id === line.id)
  })).filter((entry) => entry.product);
  if (activeCart.length !== cart.length) {
    cart = activeCart.map((entry) => entry.line);
    saveCart();
  }
  if (!activeCart.length) {
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    const message = document.createElement("p");
    message.textContent = "Your cart is empty.";
    const hint = document.createElement("p");
    hint.textContent = "When products are available, you can add them from the catalogue below.";
    empty.append(message, hint);
    linesElement.append(empty);
    summaryElement.hidden = true;
    return;
  }
  let subtotal = 0;
  const currency = activeCart[0].product.currency || "USD";
  activeCart.forEach(({ line, product }) => {
    const lineTotal = Number(product.price) * line.quantity;
    subtotal += lineTotal;
    const row = document.createElement("article");
    row.className = "cart-line";
    const image = document.createElement("img");
    image.alt = product.name;
    image.src = productImage(product) || "./Untitled%20design.png";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = product.name;
    const price = document.createElement("p");
    price.textContent = money(lineTotal, product.currency || currency);
    const controls = document.createElement("div");
    controls.className = "cart-quantity";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", () => changeQuantity(product.id, -1));
    const count = document.createElement("span");
    count.textContent = String(line.quantity);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", () => changeQuantity(product.id, 1));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeItem(product.id));
    controls.append(minus, count, plus, remove);
    details.append(title, price, controls);
    row.append(image, details);
    linesElement.append(row);
  });
  subtotalElement.textContent = money(subtotal, currency);
  summaryElement.hidden = false;
}
document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  setFeedback("Your cart has been cleared.");
});

(async () => {
  try {
    const client = await getClient();
    const { data, error } = await client
      .from("products")
      .select("id,name,description,product_type,price,currency,image_urls,inventory_quantity")
      .eq("status", "active")
      .order("name", { ascending: true });
    if (error) throw error;
    products = data || [];
    renderProducts();
    renderCart();
  } catch (error) {
    productsElement.textContent = "We couldn't load the product catalogue. Please try again later.";
    linesElement.textContent = "Your saved cart is on this device, but product details could not be loaded.";
    setFeedback(error.message || "Product connection needs attention.");
  }
})();
