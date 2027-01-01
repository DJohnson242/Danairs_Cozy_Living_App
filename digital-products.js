"use strict";

const categoryContainer = document.querySelector("#digital-category-list");

function showCategoryMessage(message) {
  if (!categoryContainer) return;
  const paragraph = document.createElement("p");
  paragraph.className = "digital-product-message";
  paragraph.textContent = message;
  categoryContainer.replaceChildren(paragraph);
}

function isDigitalCategory(category) {
  const products = Array.isArray(category.products) ? category.products : [];
  const hasDigitalProducts = products.some((product) =>
    product && product.status === "active" && product.product_type === "digital"
  );
  const name = String(category.name || "").toLowerCase();
  // Keep the agreed category headings visible even before their first item is added.
  const isApprovedHeading = name.includes("calendar") || name.includes("artwork");
  return hasDigitalProducts || isApprovedHeading;
}

function renderCategory(category) {
  const link = document.createElement("a");
  link.className = "digital-category-card";
  link.href = "./digital-catalog.html?category=" + encodeURIComponent(category.slug);
  link.setAttribute("aria-label", "Explore " + category.name);

  const content = document.createElement("div");
  content.className = "digital-category-copy";

  const title = document.createElement("h2");
  title.textContent = category.name;

  const description = document.createElement("p");
  description.textContent = category.description || "Browse products in this collection.";

  const action = document.createElement("span");
  action.className = "digital-category-action";
  action.textContent = "Browse catalogue →";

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
    // Use a LEFT relationship (no !inner and no joined-table filters) so the
    // category headings remain visible when a collection currently has no products.
    const { data, error } = await client
      .from("categories")
      .select("id, name, slug, description, sort_order, products(id, name, slug, description, product_type, status)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;

    const categories = (data || []).filter(isDigitalCategory);
    if (!categories.length) {
      showCategoryMessage("Our coastal digital collections will appear here as products become available.");
      return;
    }

    categoryContainer.replaceChildren(...categories.map(renderCategory));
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
