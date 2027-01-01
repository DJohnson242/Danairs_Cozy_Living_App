"use strict";

const calendarContainer = document.querySelector("#calendar-product-list");

function showCalendarMessage(message) {
  if (!calendarContainer) return;
  const paragraph = document.createElement("p");
  paragraph.className = "digital-product-message";
  paragraph.textContent = message;
  calendarContainer.replaceChildren(paragraph);
}

function formatPrice(price, currency) {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return "";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD"
    }).format(amount);
  } catch {
    return amount.toFixed(2) + " " + (currency || "USD");
  }
}

function renderCalendar(product) {
  if (!calendarContainer) return;

  const card = document.createElement("article");
  card.className = "digital-product-card";

  const imagePaths = Array.isArray(product.image_urls)
    ? product.image_urls.filter((path) => typeof path === "string" && path.trim())
    : [];

  const detailUrl = "./product-detail.html?slug=danairs-coastal-calendar-2027";

  if (imagePaths.length) {
    const imageLink = document.createElement("a");
    imageLink.href = detailUrl;
    imageLink.className = "digital-product-image-link";
    imageLink.setAttribute("aria-label", "View full details for " + product.name);

    const image = document.createElement("img");
    image.className = "digital-product-image";
    image.src = imagePaths[0];
    image.alt = product.name + " calendar preview. Open for full product details.";
    image.loading = "lazy";
    image.style.aspectRatio = "auto";
    image.style.maxHeight = "380px";
    image.style.objectFit = "contain";
    imageLink.append(image);
    card.append(imageLink);
  }

  const details = document.createElement("div");
  details.className = "digital-product-details";

  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = detailUrl;
  titleLink.textContent = product.name || "Coastal Calendar";
  title.append(titleLink);

  const description = document.createElement("p");
  description.className = "digital-product-description";
  description.textContent = "A coastal-inspired 2027 calendar to help you plan your year.";

  const price = document.createElement("p");
  price.className = "digital-product-price";
  price.textContent = formatPrice(product.price, product.currency);

  const viewLink = document.createElement("a");
  viewLink.className = "cart-action";
  viewLink.href = detailUrl;
  viewLink.textContent = "View Product Details";

  details.append(title, description, price, viewLink);
  card.append(details);
  calendarContainer.replaceChildren(card);
}

async function loadCalendar() {
  if (!calendarContainer) return;

  const client = window.danairsSupabase;
  if (!client) {
    showCalendarMessage("Our digital products are temporarily unavailable. Please check back shortly.");
    return;
  }

  try {
    const { data, error } = await client
      .from("products")
      .select("id, name, description, price, currency, image_urls")
      .eq("slug", "danairs-coastal-calendar-2027")
      .eq("product_type", "digital")
      .eq("status", "active")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      showCalendarMessage("Our coastal calendar will appear here once it is ready.");
      return;
    }

    renderCalendar(data);
  } catch (error) {
    console.error("Could not load the coastal calendar:", error);
    showCalendarMessage("We couldn’t load the calendar just now. Please refresh and try again.");
  }
}

if (window.danairsSupabase) {
  loadCalendar();
} else {
  window.addEventListener("danairs:supabase-ready", loadCalendar, { once: true });
}
