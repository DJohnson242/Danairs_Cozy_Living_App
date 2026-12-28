// Small progressive enhancement for the static storefront preview.
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

if ("serviceWorker" in navigator && window.location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // The storefront remains usable if offline support is unavailable.
    });
  });
}
