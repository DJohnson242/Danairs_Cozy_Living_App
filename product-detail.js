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
  const value = Number(amount);
  if (!Number.isFinite(value)) return "Price unavailable";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD"
    }).format(value);
  } catch {
    return value.toFixed(2) + " " + (currency || "USD");
  }
}

function addProductToCart(product) {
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

function appendList(headingText, items, parent) {
  const heading = document.createElement("h2");
  heading.textContent = headingText;
  const list = document.createElement("ul");
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.append(li);
  });
  parent.append(heading, list);
}

function renderProduct(product) {
  const title = document.querySelector("#product-title");
  const subtitle = document.querySelector("#product-subtitle");
  if (title) title.textContent = product.name || "Digital Product";
  document.title = (product.name || "Digital Product") + " | Danair’s Cozy Living";
  if (subtitle) subtitle.textContent = product.description || "A thoughtful digital creation from Danair’s Cozy Living.";

  const images = Array.isArray(product.image_urls)
    ? product.image_urls.filter((url) => typeof url === "string" && url.trim())
    : [];

  const gallery = document.createElement("div");
  gallery.className = "digital-product-gallery";

  if (images.length) {
    let activeImageIndex = 0;
    const viewer = document.createElement("div");
    viewer.className = "digital-product-viewer";

    const image = document.createElement("img");
    image.className = "digital-product-image";
    image.alt = product.name + " preview";
    image.decoding = "async";

    const updateImage = () => {
      image.src = images[activeImageIndex];
      image.alt = product.name + " preview " + (activeImageIndex + 1) + " of " + images.length;
      counter.textContent = (activeImageIndex + 1) + " / " + images.length;
      previousButton.disabled = images.length < 2;
      nextButton.disabled = images.length < 2;
    };

    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.className = "digital-image-arrow digital-image-previous";
    previousButton.textContent = "‹";
    previousButton.setAttribute("aria-label", "View previous product image");
    previousButton.addEventListener("click", () => {
      activeImageIndex = (activeImageIndex - 1 + images.length) % images.length;
      updateImage();
    });

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "digital-image-arrow digital-image-next";
    nextButton.textContent = "›";
    nextButton.setAttribute("aria-label", "View next product image");
    nextButton.addEventListener("click", () => {
      activeImageIndex = (activeImageIndex + 1) % images.length;
      updateImage();
    });

    const counter = document.createElement("span");
    counter.className = "digital-image-counter";
    counter.setAttribute("aria-live", "polite");

    viewer.append(image, previousButton, nextButton, counter);
    gallery.append(viewer);
    updateImage();
  } else {
    const noPreview = document.createElement("p");
    noPreview.className = "digital-product-no-preview";
    noPreview.textContent = "Product previews will be added soon.";
    gallery.append(noPreview);
  }

  const content = document.createElement("div");
  content.className = "digital-product-details";

  if (product.slug === "danairs-coastal-calendar-2027") {
    appendList("What’s included", [
      "12 monthly calendar pages for 2027",
      "16 additional notes pages",
      "28 pages in total"
    ], content);

    appendList("Product specifications", [
      "Format: Digital PDF download",
      "Year: 2027",
      "Orientation: Portrait",
      "Page size: 8.5 × 11 inches (US Letter)",
      "Total length: 28 pages",
      "Access: Digital product only",
      "Shipping: No physical item will be shipped"
    ], content);
  } else {
    const aboutHeading = document.createElement("h2");
    aboutHeading.textContent = "About this product";
    const about = document.createElement("p");
    about.textContent = product.description || "A digital creation from Danair’s Cozy Living.";
    content.append(aboutHeading, about);
    appendList("Product specifications", [
      "Product type: Digital",
      "Access: Digital product only",
      "Shipping: No physical item will be shipped"
    ], content);
  }

  const price = document.createElement("p");
  price.className = "digital-product-price";
  price.textContent = money(product.price, product.currency);

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "cart-action";
  addButton.textContent = "Add to Cart";
  addButton.addEventListener("click", () => addProductToCart(product));

  const checkoutNote = document.createElement("p");
  checkoutNote.className = "cart-note";
  checkoutNote.textContent = "You can add this product to your app cart. Online payment and automatic PDF delivery are not connected yet.";

  content.append(price, addButton, checkoutNote);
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
      .select("id, name, description, price, currency, image_urls, file_path, product_type, status")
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
