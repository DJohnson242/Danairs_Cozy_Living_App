"use strict";

const catalogContainer = document.querySelector("#catalog-product-list");
const categoryTitle = document.querySelector("#catalog-title");
const categoryDescription = document.querySelector("#catalog-description");

function showCatalogMessage(message) {
  if (!catalogContainer) return;
  const paragraph = document.createElement("p");
  paragraph.className = "digital-product-message";
  paragraph.textContent = message;
  catalogContainer.replaceChildren(paragraph);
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

function productTagline(product) {
  const description = typeof product.description === "string" ? product.description.trim() : "";
  return description || "A thoughtful digital find from Danair’s Cozy Living.";
}

function renderProductCard(product) {
  const card = document.createElement("a");
  card.className = "digital-catalog-card";
  card.href = "./product-detail.html?slug=" + encodeURIComponent(product.slug);
  card.setAttribute("aria-label", "View " + product.name + " product details");

  const imageUrl = Array.isArray(product.image_urls)
    ? safeImageUrl(product.image_urls[0])
    : "";

  if (imageUrl) {
    const image = document.createElement("img");
    image.className = "digital-catalog-image";
    image.src = imageUrl;
    image.alt = product.name + " preview";
    image.loading = "lazy";
    card.append(image);
  }

  const title = document.createElement("h2");
  title.className = "digital-catalog-product-title";
  title.textContent = product.name;

  const tagline = document.createElement("p");
  tagline.className = "digital-catalog-tagline";
  tagline.textContent = productTagline(product);

  card.append(title, tagline);
  return card;
}

async function loadCatalog() {
  if (!catalogContainer) return;
  const categorySlug = new URLSearchParams(window.location.search).get("category");
  if (!categorySlug) {
    showCatalogMessage("This collection link is incomplete. Please return to Digital Products.");
    return;
  }

  const client = window.danairsSupabase;
  if (!client) {
    showCatalogMessage("This collection is temporarily unavailable. Please try again shortly.");
    return;
  }

  try {
    const { data, error } = await client
      .from("categories")
      .select("id, name, slug, description, products!inner(id, name, slug, description, price, currency, image_urls, product_type, status)")
      .eq("slug", categorySlug)
      .eq("is_active", true)
      .eq("products.product_type", "digital")
      .eq("products.status", "active")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      showCatalogMessage("This collection is not available right now.");
      return;
    }

    if (categoryTitle) categoryTitle.textContent = data.name;
    if (categoryDescription) categoryDescription.textContent =
      data.description || "Browse the available products in this collection.";
    document.title = data.name + " | Danair’s Cozy Living";

    const products = Array.isArray(data.products)
      ? data.products.filter((product) => product && product.status === "active" && product.product_type === "digital")
      : [];

    if (!products.length) {
      showCatalogMessage("New products are on their way to this collection.");
      return;
    }

    catalogContainer.replaceChildren(...products.map(renderProductCard));
  } catch (error) {
    console.error("Could not load this digital collection:", error);
    showCatalogMessage("We couldn’t load this collection just now. Please refresh and try again.");
  }
}

if (window.danairsSupabase) {
  loadCatalog();
} else {
  window.addEventListener("danairs:supabase-ready", loadCatalog, { once: true });
}
