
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

// Newsletter sign-up: original artwork stays untouched; only the overlaid form is interactive.
const newsletterBackdrop = document.querySelector("#newsletter-backdrop");
const newsletterForm = document.querySelector("#newsletter-form");
const newsletterClose = document.querySelector("#newsletter-close");
const newsletterEmail = document.querySelector("#newsletter-email");
const newsletterFeedback = document.querySelector("#newsletter-feedback");
let newsletterDisplayTimer;

function closeNewsletter() {
  if (!newsletterBackdrop) return;
  window.clearTimeout(newsletterDisplayTimer);
  newsletterDisplayTimer = undefined;
  newsletterBackdrop.hidden = true;
  document.body.classList.remove("newsletter-open");
}

function openNewsletter() {
  if (!newsletterBackdrop) return;
  window.clearTimeout(newsletterDisplayTimer);
  newsletterBackdrop.hidden = false;
  document.body.classList.add("newsletter-open");
  window.setTimeout(() => newsletterEmail?.focus(), 100);
  newsletterDisplayTimer = window.setTimeout(() => {
    sessionStorage.setItem("danairNewsletterDismissed", "1");
    closeNewsletter();
  }, 30000);
}

// Add the dedicated Subscribe page to the existing top-right menu.
const menuPanel = document.querySelector(".menu-panel");
const shopMenuLink = menuPanel?.querySelector('a[href="#store"]');
if (menuPanel && shopMenuLink && !menuPanel.querySelector('a[href="./subscribe.html"]')) {
  const subscribeMenuLink = document.createElement("a");
  subscribeMenuLink.href = "./subscribe.html";
  subscribeMenuLink.textContent = "Subscribe 💌";
  shopMenuLink.insertAdjacentElement("afterend", subscribeMenuLink);
}

if (newsletterBackdrop) {
  window.setTimeout(() => {
    if (window.location.hash === "#newsletter-signup" || !sessionStorage.getItem("danairNewsletterDismissed")) openNewsletter();
  }, 1200);
  newsletterClose?.addEventListener("click", () => {
    sessionStorage.setItem("danairNewsletterDismissed", "1");
    closeNewsletter();
  });
  newsletterBackdrop.addEventListener("click", (event) => {
    if (event.target === newsletterBackdrop) {
      sessionStorage.setItem("danairNewsletterDismissed", "1");
      closeNewsletter();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !newsletterBackdrop.hidden) {
      sessionStorage.setItem("danairNewsletterDismissed", "1");
      closeNewsletter();
    }
  });
}

newsletterForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = newsletterEmail.value.trim().toLowerCase();
  const submitButton = newsletterForm.querySelector("button[type=submit]");
  if (!email || !newsletterEmail.checkValidity()) {
    newsletterEmail.reportValidity();
    return;
  }
  if (!window.danairsSupabase) {
    newsletterFeedback.textContent = "Sign-up is temporarily unavailable. Please try again shortly.";
    return;
  }
  submitButton.disabled = true;
  newsletterFeedback.textContent = "Adding you to our coastal community…";
  try {
    const { error } = await window.danairsSupabase
      .from("newsletter_subscribers")
      .insert({ email });
    if (error && error.code === "23505") {
      newsletterFeedback.textContent = "You’re already on our list. Thank you!";
      newsletterForm.reset();
      return;
    }
    if (error) throw error;
    newsletterFeedback.textContent = "Thank you! You’re part of our coastal community.";
    newsletterForm.reset();
    sessionStorage.setItem("danairNewsletterDismissed", "1");
    window.setTimeout(closeNewsletter, 2200);
  } catch (error) {
    console.error("Newsletter sign-up failed:", error);
    newsletterFeedback.textContent = "We couldn’t complete your sign-up. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});
