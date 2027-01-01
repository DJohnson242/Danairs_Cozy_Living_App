"use strict";

const categoryContainer = document.querySelector("#digital-category-list");

function showCategoryMessage(message) {
  if (!categoryContainer) return;
  const paragraph = document.createElement("p");
  paragraph.className = "digital-product-message";
  paragraph.textContent = message;
  categoryContainer.replaceChildren(paragraph);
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

function renderCategory(category) {
  const products = Array.isArray(category.products) ? category.products : [];
  const hasActiveDigitalProduct = products.some((product) =>
    product && product.status === "active" && product.product_type === "digital"
  );
  if (!hasActiveDigitalProduct) return null;

  const link = document.createElement("a");
  link.className = "digital-category-card";
  link.href = "./digital-catalog.html?category=" + encodeURIComponent(category.slug);
  link.setAttribute("aria-label", "Explore " + category.name);

  // Category artwork is independent of product artwork. Never use the first
  // product image as a category cover because it misrepresents the collection.
  const imageUrl = safeImageUrl(category.category_image_url);
  if (imageUrl) {
    const image = document.createElement("img");
    image.className = "digital-category-image";
    image.src = imageUrl;
    image.alt = category.name + " collection";
    image.loading = "lazy";
    link.append(image);
  }

  const content = document.createElement("div");
  content.className = "digital-category-copy";

  const title = document.createElement("h2");
  title.textContent = category.name;

  const description = document.createElement("p");
  description.textContent = category.description || "Explore thoughtful coastal digital designs.";

  const action = document.createElement("span");
  action.className = "digital-category-action";
  action.textContent = "Explore Collection →";

  content.append(title, description, action);
  link.append(content);
  return link;
}

async function loadCategories() {
  if (!categoryContainer) return;
  const client = window.danairsSupabase;
  if (!client) {
    showCategoryMessage("Our digital collections are temporarily unavailable. Please try again shortly.");
    return;
  }

  try {
    const { data, error } = await client
      .from("categories")
      .select("id, name, slug, description, category_image_url, sort_order, products!inner(id, name, slug, description, product_type, status)")
      .eq("is_active", true)
      .eq("products.product_type", "digital")
      .eq("products.status", "active")
      .order("sort_order", { ascending: true });

    if (error) throw error;

    const categories = (data || []).filter((category) =>
      Array.isArray(category.products) && category.products.some((product) =>
        product && product.product_type === "digital" && product.status === "active"
      )
    );

    if (!categories.length) {
      showCategoryMessage("Our coastal digital collections will appear here as products become available.");
      return;
    }

    const cards = categories.map(renderCategory).filter(Boolean);
    categoryContainer.replaceChildren(...cards);
  } catch (error) {
    console.error("Could not load digital product categories:", error);
    showCategoryMessage("We couldn’t load the digital collections just now. Please refresh and try again.");
  }
}

if (window.danairsSupabase) {
  loadCategories();
} else {
  window.addEventListener("danairs:supabase-ready", loadCategories, { once: true });
}
