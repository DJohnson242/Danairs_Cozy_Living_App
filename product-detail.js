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

function safeImageUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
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
    cartLink.textContent = " Checkout";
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

function renderGallery(product, rawImages) {
  const gallery = document.createElement("div");
  gallery.className = "digital-product-gallery";

  if (!rawImages.length) {
    const noPreview = document.createElement("p");
    noPreview.className = "digital-product-no-preview";
    noPreview.textContent = "Product previews will be added soon.";
    gallery.append(noPreview);
    return gallery;
  }

  const images = rawImages;
  let activeImageIndex = 0;

  const viewer = document.createElement("div");
  viewer.className = "digital-product-viewer";

  const mainImageButton = document.createElement("button");
  mainImageButton.type = "button";
  mainImageButton.className = "digital-product-main-image-button";
  mainImageButton.setAttribute("aria-label", "Open larger product image");

  const image = document.createElement("img");
  image.className = "digital-product-image";
  image.alt = product.name + " preview";
  image.decoding = "async";
  mainImageButton.append(image);

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "digital-image-arrow digital-image-previous";
  previousButton.textContent = "‹";
  previousButton.setAttribute("aria-label", "View previous product image");

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "digital-image-arrow digital-image-next";
  nextButton.textContent = "›";
  nextButton.setAttribute("aria-label", "View next product image");

  const counter = document.createElement("span");
  counter.className = "digital-image-counter";
  counter.setAttribute("aria-live", "polite");

  viewer.append(mainImageButton, previousButton, nextButton, counter);
  gallery.append(viewer);

  const thumbnails = document.createElement("div");
  thumbnails.className = "digital-product-thumbnails";
  thumbnails.setAttribute("aria-label", "More product pictures");

  const thumbnailButtons = images.map((url, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "digital-product-thumbnail";
    button.setAttribute("aria-label", "View product picture " + (index + 1));
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");

    const thumb = document.createElement("img");
    thumb.src = url;
    thumb.alt = product.name + " picture " + (index + 1);
    thumb.loading = "lazy";
    button.append(thumb);
    button.addEventListener("click", () => {
      activeImageIndex = index;
      updateImage();
    });
    thumbnails.append(button);
    return button;
  });

  if (images.length > 1) gallery.append(thumbnails);

  const lightbox = document.createElement("dialog");
  lightbox.className = "digital-image-lightbox";
  lightbox.setAttribute("aria-label", "Enlarged product picture");

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "digital-lightbox-close";
  closeButton.textContent = "×";
  closeButton.setAttribute("aria-label", "Close enlarged picture");

  const largeImage = document.createElement("img");
  largeImage.alt = product.name + " enlarged preview";
  lightbox.append(closeButton, largeImage);
  document.body.append(lightbox);

  function updateImage() {
    image.src = images[activeImageIndex];
    image.alt = product.name + " preview " + (activeImageIndex + 1) + " of " + images.length;
    counter.textContent = (activeImageIndex + 1) + " / " + images.length;
    previousButton.disabled = images.length < 2;
    nextButton.disabled = images.length < 2;
    thumbnailButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", index === activeImageIndex ? "true" : "false");
    });
  }

  function openLightbox() {
    largeImage.src = images[activeImageIndex];
    largeImage.alt = product.name + " enlarged preview " + (activeImageIndex + 1);
    if (typeof lightbox.showModal === "function") lightbox.showModal();
    else window.open(images[activeImageIndex], "_blank", "noopener");
  }

  previousButton.addEventListener("click", () => {
    activeImageIndex = (activeImageIndex - 1 + images.length) % images.length;
    updateImage();
  });
  nextButton.addEventListener("click", () => {
    activeImageIndex = (activeImageIndex + 1) % images.length;
    updateImage();
  });
  mainImageButton.addEventListener("click", openLightbox);
  closeButton.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  updateImage();
  return gallery;
}

function renderProduct(product) {
  const title = document.querySelector("#product-title");
  const subtitle = document.querySelector("#product-subtitle");
  if (title) title.textContent = product.name || "Digital Product";
  document.title = (product.name || "Digital Product") + " | Danair’s Cozy Living";
  const isCoastalCalendar = product.slug === "danairs-coastal-calendar-2027";
  if (subtitle) subtitle.textContent = isCoastalCalendar
    ? "A little coastal calm for every month of 2027."
    : product.description || "A thoughtful digital creation from Danair’s Cozy Living.";

  const images = Array.isArray(product.image_urls)
    ? product.image_urls.map(safeImageUrl).filter(Boolean)
    : [];

  const gallery = renderGallery(product, images);
  const content = document.createElement("div");
  content.className = "digital-product-details";

  if (isCoastalCalendar) {
    const aboutHeading = document.createElement("h2");
    aboutHeading.textContent = "About this calendar";
    const about = document.createElement("p");
    about.textContent = "A 28-page coastal-inspired calendar PDF for 2027, featuring monthly layouts from January through December. Designed for digital viewing or printing in portrait 8.5 × 11-inch US Letter format.";
    content.append(aboutHeading, about);

    appendList("What’s included", [
      "12 monthly calendar pages: January–December 2027",
      "28-page digital PDF with additional calendar pages",
      "PDF for digital viewing and printing"
    ], content);

    appendList("Product specifications", [
      "Format: Digital PDF",
      "Total length: 28 pages",
      "Year: 2027",
      "Orientation: Portrait",
      "Page size: 8.5 × 11 inches (US Letter)",
      "Product: Calendar only",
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

  const cartLink = document.createElement("a");
  cartLink.className = "cart-action primary digital-product-cart-link";
  cartLink.href = "./cart.html";
  cartLink.textContent = "Checkout";

  const checkoutNote = document.createElement("p");
  checkoutNote.className = "cart-note";
  checkoutNote.textContent = "Add this product to your cart, then select Checkout to review your cart. Online payment and automatic digital delivery are not yet connected.";

  const actions = document.createElement("div");
  actions.className = "digital-product-actions";
  actions.append(addButton, cartLink);
  content.append(price, actions, checkoutNote);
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
      .select("id, name, slug, description, price, currency, image_urls, file_path, product_type, status")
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
