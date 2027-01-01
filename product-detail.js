"use strict";

const detailContainer = document.querySelector("#calendar-detail");
const feedback = document.querySelector("#cart-feedback");
const CART_KEY = "danairsCozyLivingCartV1";

function showDetailMessage(message) {
  if (!detailContainer) return;
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  detailContainer.replaceChildren(paragraph);
}

function money(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD"
    }).format(Number(amount));
  } catch {
    return Number(amount).toFixed(2) + " " + (currency || "USD");
  }
}

function addCalendarToCart(product) {
  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    cart = Array.isArray(saved) ? saved : [];
  } catch {
    cart = [];
  }

  const existing = cart.find((item) => item && item.id === product.id);
  if (existing) existing.quantity = Math.min(99, (Number(existing.quantity) || 0) + 1);
  else cart.push({ id: product.id, quantity: 1 });

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  if (feedback) {
    feedback.textContent = product.name + " has been added to your cart.";
    const cartLink = document.createElement("a");
    cartLink.href = "./cart.html";
    cartLink.textContent = " View Cart";
    feedback.append(cartLink);
  }
}

function renderProduct(product) {
  const title = document.querySelector("#product-title");
  if (title) title.textContent = product.name;

  const images = Array.isArray(product.image_urls)
    ? product.image_urls.filter((url) => typeof url === "string" && url.trim()).slice(0, 2)
    : [];

  const gallery = document.createElement("div");
  gallery.className = "digital-product-gallery";
  gallery.style.display = "grid";
  gallery.style.gridTemplateColumns = "minmax(0, 1fr)";
  gallery.style.gap = "0.9rem";
  gallery.style.width = "100%";

  images.forEach((url, index) => {
    const image = document.createElement("img");
    image.className = "digital-product-image";
    image.src = url;
    image.alt = index === 0
      ? product.name + " main calendar preview"
      : product.name + " preview showing all twelve months";
    image.loading = "lazy";
    image.style.aspectRatio = "auto";
    image.style.maxHeight = "480px";
    image.style.objectFit = "contain";
    gallery.append(image);
  });

  const content = document.createElement("div");
  content.className = "digital-product-details";

  const aboutHeading = document.createElement("h2");
  aboutHeading.textContent = "About this calendar";
  const about = document.createElement("p");
  about.textContent = "Bring a relaxed coastal touch to your year while keeping important dates, plans and everyday moments organised. This downloadable calendar is designed for convenient digital use or printing at home.";

  const includedHeading = document.createElement("h2");
  includedHeading.textContent = "What’s included";
  const included = document.createElement("ul");
  [
    "12 monthly calendar pages for 2027",
    "16 additional notes pages",
    "28 pages in total"
  ].forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    included.append(li);
  });

  const specificationsHeading = document.createElement("h2");
  specificationsHeading.textContent = "Product specifications";
  const specifications = document.createElement("ul");
  [
    "Format: Digital PDF download",
    "Year: 2027",
    "Orientation: Portrait",
    "Page size: 8.5 × 11 inches (US Letter)",
    "Total length: 28 pages",
    "Delivery: Digital access; no physical product will be shipped"
  ].forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    specifications.append(li);
  });

  const price = document.createElement("p");
  price.className = "digital-product-price";
  price.textContent = money(product.price, product.currency);

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "cart-action";
  addButton.textContent = "Add to Cart";
  addButton.addEventListener("click", () => addCalendarToCart(product));

  const checkoutNote = document.createElement("p");
  checkoutNote.className = "cart-note";
  checkoutNote.textContent = "Checkout and secure PDF delivery are being connected. You can add this item to your cart now; payment is not yet enabled.";

  content.append(
    aboutHeading, about,
    includedHeading, included,
    specificationsHeading, specifications,
    price, addButton, checkoutNote
  );

  detailContainer.replaceChildren(gallery, content);
}

async function loadProduct() {
  if (!detailContainer) return;
  const client = window.danairsSupabase;
  if (!client) {
    showDetailMessage("Product details are temporarily unavailable. Please try again shortly.");
    return;
  }

  try {
    const slug = new URLSearchParams(window.location.search).get("slug") || "danairs-coastal-calendar-2027";
    const { data, error } = await client
      .from("products")
      .select("id, name, description, price, currency, image_urls, file_path")
      .eq("slug", slug)
      .eq("product_type", "digital")
      .eq("status", "active")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      showDetailMessage("This digital product could not be found.");
      return;
    }
    renderProduct(data);
  } catch (error) {
    console.error("Could not load product details:", error);
    showDetailMessage("We couldn’t load this product just now. Please refresh and try again.");
  }
}

if (window.danairsSupabase) {
  loadProduct();
} else {
  window.addEventListener("danairs:supabase-ready", loadProduct, { once: true });
}
