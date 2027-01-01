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

  if (imagePaths.length) {
    const gallery = document.createElement("div");
    gallery.className = "digital-product-gallery";
    gallery.style.display = "grid";
    gallery.style.gridTemplateColumns = "minmax(0, 1fr)";
    gallery.style.gap = "0.75rem";
    gallery.style.width = "100%";

    imagePaths.slice(0, 2).forEach((path, index) => {
      const image = document.createElement("img");
      image.className = "digital-product-image";
      image.src = path;
      image.alt = index === 0
        ? product.name + " main preview"
        : product.name + " preview showing all 12 months";
      image.loading = "lazy";
      image.style.aspectRatio = "auto";
      image.style.maxHeight = "380px";
      image.style.objectFit = "contain";
      gallery.append(image);
    });

    card.append(gallery);
  }

  const details = document.createElement("div");
  details.className = "digital-product-details";

  const title = document.createElement("h3");
  title.textContent = product.name || "Coastal Calendar";

  const description = document.createElement("p");
  description.className = "digital-product-description";
  description.textContent = product.description || "A downloadable coastal calendar from Danair’s Cozy Living.";

  const price = document.createElement("p");
  price.className = "digital-product-price";
  price.textContent = formatPrice(product.price, product.currency);

  const availability = document.createElement("p");
  availability.className = "digital-product-availability";
  availability.textContent = "Coming soon";

  const note = document.createElement("p");
  note.className = "digital-product-note";
  note.textContent = "Secure checkout and customer downloads are the next step. This listing does not accept payment yet.";

  details.append(title, description, price, availability, note);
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
