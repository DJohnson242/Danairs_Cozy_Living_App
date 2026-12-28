// Small progressive enhancement for the storefront preview.
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const filterButtons = document.querySelectorAll("[data-filter]");
const collectionCards = document.querySelectorAll(".collection-card[data-type]");
const collectionStatus = document.querySelector("#collection-status");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visibleCount = 0;

    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });

    collectionCards.forEach((card) => {
      const visible = filter === "all" || card.dataset.type === filter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (collectionStatus) {
      const label = filter === "all" ? "all" : filter === "physical" ? "coastal essentials" : "digital product";
      collectionStatus.textContent = `Showing ${visibleCount} ${label} collection previews. Products and checkout are not connected yet.`;
    }
  });
});

if ("serviceWorker" in navigator && window.location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // The storefront remains usable if offline support is unavailable.
    });
  });
}
