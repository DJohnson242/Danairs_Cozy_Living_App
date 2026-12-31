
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
      statusElement.textContent = "Subscribe 💌";
    }

    console.info("Danair's Cozy Living: Supabase Data API connected.");
  } catch (error) {
    const message = error && error.message
      ? error.message
      : "Please check the connection and try again.";

    if (statusElement) {
      statusElement.textContent = "Subscribe 💌";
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
// One artwork, with the email field and Subscribe action directly on the artwork.
const newsletterModal = document.querySelector("#newsletter-modal");
const newsletterClose = document.querySelector("#newsletter-close");
const newsletterForm = document.querySelector("#newsletter-form");
const newsletterEmail = document.querySelector("#newsletter-email");
const newsletterFeedback = document.querySelector("#newsletter-feedback");
const newsletterSubmit = newsletterForm?.querySelector('button[type="submit"]');

let newsletterAutoCloseTimer;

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
        newsletterModal.showModal();
        newsletterAutoCloseTimer = window.setTimeout(closeNewsletterModal, 30000);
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

  if (!newsletterForm.reportValidity()) return;

  const email = newsletterEmail?.value.trim().toLowerCase();
  const client = window.danairsSupabase;

  if (!email || !client) {
    if (newsletterFeedback) newsletterFeedback.textContent = "Please wait a moment and try again.";
    return;
  }

  if (newsletterSubmit) {
    newsletterSubmit.disabled = true;
    newsletterSubmit.textContent = "Submitting…";
  }
  if (newsletterFeedback) newsletterFeedback.textContent = "";

  try {
    // The public Supabase policy permits visitors to insert only the email column.
    // Consent and subscription metadata are assigned by trusted database defaults.
    const { error } = await client
      .from("newsletter_subscribers")
      .insert({ email });

    if (error && error.code === "23505") {
      if (newsletterFeedback) newsletterFeedback.textContent = "This email has already been submitted. Thank you!";
    } else if (error) {
      throw error;
    } else if (newsletterFeedback) {
      newsletterFeedback.textContent = "Thank you for subscribing!";
    }

    if (newsletterEmail) newsletterEmail.disabled = true;
    if (newsletterSubmit) newsletterSubmit.textContent = "Subscribed";
    try { sessionStorage.setItem("danairNewsletterDismissed", "yes"); } catch (_) {}
    if (newsletterAutoCloseTimer) window.clearTimeout(newsletterAutoCloseTimer);
    window.setTimeout(() => newsletterModal?.close(), 2200);
  } catch (error) {
    if (newsletterFeedback) newsletterFeedback.textContent = "We couldn't complete your subscription. Please try again.";
    console.error("Newsletter subscription failed:", error);
    if (newsletterSubmit) {
      newsletterSubmit.disabled = false;
      newsletterSubmit.textContent = "Subscribe";
    }
  }
});


// Approved storefront update: open the existing newsletter pop-up from the side menu.
const newsletterMenuLink = document.querySelector(".menu-newsletter-link");
newsletterMenuLink?.addEventListener("click", (event) => {
  event.preventDefault();
  if (newsletterModal && !newsletterModal.open) {
    newsletterModal.showModal();
  }
});
