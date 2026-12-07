
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".route-card");
  const search = document.getElementById("busquedaRuta");
  const form = document.getElementById("formBusqueda");

  function filterRoutes() {
    const term = search.value.trim().toLowerCase();

    cards.forEach(card => {
      const name = card.dataset.name.toLowerCase();
      const zone = card.dataset.zone.toLowerCase();

      const match = name.includes(term) || zone.includes(term);

      card.classList.toggle("d-none", !match);
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    filterRoutes();

    document.getElementById("rutas-locales").scrollIntoView({
      behavior: "smooth"
    });
  });
});
