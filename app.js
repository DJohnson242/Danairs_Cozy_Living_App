
"use strict";

// Update the copyright year automatically.
const yearElement = document.querySelector("#year");

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

// Collection filtering elements.
const filterButtons = document.querySelectorAll("[data-filter]");
const collectionCards = document.querySelectorAll(
  ".collection-card[data-type]"
);
const collectionStatus = document.querySelector("#collection-status");

// Friendly names for the collection filters.
const filterLabels = {
  all: "all collections",
  physical: "coastal essentials",
  digital: "digital products"
};

// Update the collection display and accessibility information.
function updateCollections(filter) {
  if (!Object.hasOwn(filterLabels, filter)) {
    return;
  }

  let visibleCount = 0;

  // Update the selected filter button.
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === filter;

    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  // Show only the matching collection cards.
  collectionCards.forEach((card) => {
    const visible =
      filter === "all" || card.dataset.type === filter;

    card.hidden = !visible;

    if (visible) {
      visibleCount += 1;
    }
  });

  // Announce the result to screen readers.
  if (collectionStatus) {
    const collectionWord =
      visibleCount === 1 ? "collection preview" : "collection previews";

    collectionStatus.textContent =
      `Showing ${visibleCount} ${filterLabels[filter]} ${collectionWord}. ` +
      "Products and checkout are not connected yet.";
  }
}

// Connect each filter button to its collection filter.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateCollections(button.dataset.filter);
  });
});

// Keep the initial display consistent.
updateCollections("all");

// Register offline support when the app is hosted securely.
if (
  "serviceWorker" in navigator &&
  window.location.protocol === "https:"
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch(() => {
        // The storefront remains usable if offline support
        // is unavailable.
      });
  });
}
// SUPABASE CONNECTION
// Reuse the single client created by supabase-client.js.
// This read-only check confirms the browser can reach the Data API.
async function verifySupabaseConnection(client) {
  const statusElement = document.querySelector("#connection-status");

  try {
    const { error } = await client
      .from("categories")
      .select("id")
      .limit(1);

    if (error) {
      throw error;
    }

    if (statusElement) {
      statusElement.textContent = "Connection established.";
      statusElement.dataset.state = "connected";
    }

    console.info("Danair's Cozy Living: Supabase Data API connected.");
  } catch (error) {
    const message = error && error.message
      ? error.message
      : "Please check the connection and try again.";

    if (statusElement) {
      statusElement.textContent = "Connection needs attention: " + message;
      statusElement.dataset.state = "error";
    }

    console.error("Danair's Cozy Living: Supabase connection check failed:", error);
  }
}

// Handle either script-loading order without creating a second client.
if (window.danairsSupabase) {
  verifySupabaseConnection(window.danairsSupabase);
} else {
  window.addEventListener(
    "danairs:supabase-ready",
    (event) => {
      if (event.detail && event.detail.client) {
        verifySupabaseConnection(event.detail.client);
      }
    },
    { once: true }
  );
}