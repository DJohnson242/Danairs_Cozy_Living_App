"use strict";

const categoryContainer = document.querySelector("#digital-category-list");

// These are the approved app-wide digital product categories.
// Category cards are intentionally text-only; product imagery belongs in each catalogue.
const APPROVED_DIGITAL_CATEGORIES = new Set([
  "calendars-planners",
  "wedding-party-invitations",
  "audio-printable-books",
  "artwork",
  "other-digital-downloads"
]);

function showCategoryMessage(message) {
  if (!categoryContainer) return;
  const paragraph = document.createElement("p");
  paragraph.className = "digital-product-message";
  paragraph.textContent = message;
  categoryContainer.replaceChildren(paragraph);
}

function renderCategory(category) {
  const link = document.createElement("a");
  link.className = "digital-category-card";
  link.href = "./digital-catalog.html?category=" + encodeURIComponent(category.slug);
  link.setAttribute("aria-label", "Open " + category.name);
  const title = document.createElement("h2");
  title.textContent = category.name;
  link.append(title);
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
      .select("id, name, slug, sort_order")
      .eq("is_active", true)
      .in("slug", Array.from(APPROVED_DIGITAL_CATEGORIES))
      .order("sort_order", { ascending: true });

    if (error) throw error;
    const categories = data || [];
    if (!categories.length) {
      showCategoryMessage("Our digital collections are temporarily unavailable. Please try again shortly.");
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
