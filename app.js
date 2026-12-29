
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

// APPROVED NEWSLETTER POP-UP
// Shows once per browser session; closing it prevents another interruption that session.
const newsletterModal = document.querySelector("#newsletter-modal");
const newsletterClose = document.querySelector("#newsletter-close");
const newsletterAddEmail = document.querySelector("#newsletter-add-email");
const newsletterForm = document.querySelector("#newsletter-form");
const newsletterEmail = document.querySelector("#newsletter-email");
const newsletterFeedback = document.querySelector("#newsletter-feedback");
const newsletterSubmit = newsletterForm?.querySelector('button[type="submit"]');

let newsletterAutoCloseTimer;

newsletterAddEmail?.addEventListener("click", () => {
  if (newsletterAutoCloseTimer) {
    window.clearTimeout(newsletterAutoCloseTimer);
    newsletterAutoCloseTimer = null;
  }
  if (newsletterForm) {
    newsletterForm.hidden = false;
    newsletterEmail?.focus({ preventScroll: true });
    newsletterForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

function closeNewsletterModal() {
  if (newsletterAutoCloseTimer) {
    window.clearTimeout(newsletterAutoCloseTimer);
    newsletterAutoCloseTimer = null;
  }
  if (newsletterModal?.open) newsletterModal.close();
  try { sessionStorage.setItem("danairNewsletterDismissed", "yes"); } catch (_) {}
}

if (newsletterModal) {
  let alreadyDismissed = false;
  try { alreadyDismissed = sessionStorage.getItem("danairNewsletterDismissed") === "yes"; } catch (_) {}
  if (!alreadyDismissed) {
    window.setTimeout(() => {
      if (!newsletterModal.open) {
        newsletterModal.show();
        newsletterAutoCloseTimer = window.setTimeout(closeNewsletterModal, 10000);
      }
    }, 1800);
  }
}

newsletterClose?.addEventListener("click", closeNewsletterModal);
newsletterModal?.addEventListener("click", (event) => {
  if (event.target === newsletterModal) closeNewsletterModal();
});
newsletterModal?.addEventListener("cancel", () => {
  try { sessionStorage.setItem("danairNewsletterDismissed", "yes"); } catch (_) {}
});

newsletterForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#newsletter-email");
  const email = emailInput?.value.trim().toLowerCase();
  const client = window.danairsSupabase;

  if (!email || !client) {
    if (newsletterFeedback) newsletterFeedback.textContent = "Please try again in a moment.";
    return;
  }

  if (newsletterSubmit) newsletterSubmit.disabled = true;
  if (newsletterFeedback) newsletterFeedback.textContent = "Adding you to our coastal family…";

  try {
    const { error } = await client
      .from("newsletter_subscribers")
      .insert({ email });

    if (error && error.code === "23505") {
      if (newsletterFeedback) newsletterFeedback.textContent = "You're already part of our coastal family!";
      return;
    }
    if (error) throw error;

    if (newsletterFeedback) newsletterFeedback.textContent = "Thank you! You're part of our coastal family.";
    try { sessionStorage.setItem("danairNewsletterDismissed", "yes"); } catch (_) {}
    window.setTimeout(() => newsletterModal?.close(), 1800);
  } catch (error) {
    if (newsletterFeedback) newsletterFeedback.textContent = "We couldn't complete your subscription. Please try again.";
    console.error("Newsletter subscription failed:", error);
  } finally {
    if (newsletterSubmit) newsletterSubmit.disabled = false;
  }
});
