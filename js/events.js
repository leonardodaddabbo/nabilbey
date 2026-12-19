const eventsList = document.querySelector("[data-events-list]");

if (eventsList) {
  const errorElement = document.querySelector("[data-events-error]");

  const createEventCard = (event) => {
    if (!event.slug || !/^[a-z0-9-]+$/.test(event.slug) ||
        !event.title || !event.eyebrow || !event.summary ||
        !/^assets\/media\/[A-Za-z0-9._/-]+$/.test(event.cover || "") || event.cover.includes("..")) {
      throw new Error("Un evento in events.json contiene dati non validi.");
    }

    const article = document.createElement("article");
    article.className = "news-note";

    const image = document.createElement("img");
    image.className = "news-note__image";
    image.src = event.cover;
    image.alt = event.coverAlt || event.title;
    image.loading = "lazy";

    const copy = document.createElement("div");
    copy.className = "news-note__copy";

    const eyebrow = document.createElement("span");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = event.eyebrow;

    const title = document.createElement("h3");
    title.textContent = event.title;

    const summary = document.createElement("p");
    summary.textContent = event.summary;

    const link = document.createElement("a");
    link.className = "text-link";
    link.href = `event.html?event=${encodeURIComponent(event.slug)}`;
    link.append("Leggi la notizia ");
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);

    copy.append(eyebrow, title, summary, link);
    article.append(image, copy);
    return article;
  };

  const loadEvents = async () => {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`Impossibile caricare gli eventi (HTTP ${response.status}).`);
    }

    const events = await response.json();
    if (!Array.isArray(events)) {
      throw new Error("Il file events.json deve contenere un elenco di eventi.");
    }

    eventsList.replaceChildren(...events.map(createEventCard));
  };

  loadEvents().catch((error) => {
    eventsList.hidden = true;
    errorElement.hidden = false;
    errorElement.textContent = error.message;
  });
}
