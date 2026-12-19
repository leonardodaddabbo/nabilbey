const eventsList = document.querySelector("[data-events-list]");
const eventDetail = document.querySelector("[data-event-detail]");

const formatPublicationDate = (value) => new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(`${value}T00:00:00Z`));

const validateEvent = (event) => {
  const validDate = typeof event.publication_date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(event.publication_date) &&
    !Number.isNaN(Date.parse(`${event.publication_date}T00:00:00Z`));
  const validImage = typeof event.featured_image === "string" &&
    /^assets\/media\/[A-Za-z0-9._/-]+$/.test(event.featured_image) &&
    !event.featured_image.includes("..");

  if (!event || !/^[a-z0-9-]+$/.test(event.slug || "") ||
      !/^event-content\/[a-z0-9-]+\.md$/.test(event.content || "") ||
      !event.title || !validDate || !validImage ||
      !Array.isArray(event.categories) ||
      event.categories.some((category) => typeof category !== "string" || !category.trim())) {
    throw new Error("L'indice degli eventi contiene dati non validi.");
  }
};

const loadEventIndex = async () => {
  const response = await fetch("events.json");
  if (!response.ok) {
    throw new Error(`Impossibile caricare l'indice degli eventi (HTTP ${response.status}).`);
  }

  const events = await response.json();
  if (!Array.isArray(events)) {
    throw new Error("Il file events.json deve contenere un elenco di eventi.");
  }
  events.forEach(validateEvent);
  return events;
};

const createEventCard = (event) => {
  const article = document.createElement("article");
  article.className = "news-note";

  const image = document.createElement("img");
  image.className = "news-note__image";
  image.src = event.featured_image;
  image.alt = event.title;
  image.loading = "lazy";

  const copy = document.createElement("div");
  copy.className = "news-note__copy";

  const categories = document.createElement("p");
  categories.className = "eyebrow";
  categories.textContent = event.categories.join(" · ");

  const title = document.createElement("h3");
  title.textContent = event.title;

  const date = document.createElement("p");
  date.className = "news-note__date";
  date.textContent = formatPublicationDate(event.publication_date);

  const link = document.createElement("a");
  link.className = "text-link";
  link.href = `event.html?slug=${encodeURIComponent(event.slug)}`;
  link.append("Leggi la notizia ");
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(arrow);

  copy.append(categories, title, date, link);
  article.append(image, copy);
  return article;
};

const appendInlineMarkdown = (element, text) => {
  const emphasisPattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;

  for (const match of text.matchAll(emphasisPattern)) {
    const [token] = match;
    const index = match.index;
    if (index > lastIndex) {
      element.append(document.createTextNode(text.slice(lastIndex, index)));
    }

    const isStrong = token.startsWith("**");
    const formattingElement = document.createElement(isStrong ? "strong" : "em");
    formattingElement.textContent = token.slice(isStrong ? 2 : 1, isStrong ? -2 : -1);
    element.append(formattingElement);
    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    element.append(document.createTextNode(text.slice(lastIndex)));
  }
};

const renderMarkdown = (markdown, target) => {
  const contentMatch = markdown.match(/^## Testo\s*\r?\n([\s\S]*)$/m);
  if (!contentMatch || !contentMatch[1].trim()) {
    throw new Error("Il file Markdown dell'evento non contiene la sezione Testo.");
  }

  const paragraphs = contentMatch[1].trim().split(/\n\s*\n/);
  for (const paragraph of paragraphs) {
    const text = paragraph.trim().replace(/\s*\n\s*/g, " ");
    const heading = text.match(/^(#{2,3})\s+(.+)$/);
    const element = heading
      ? document.createElement(heading[1].length === 2 ? "h2" : "h3")
      : document.createElement("p");
    appendInlineMarkdown(element, heading ? heading[2] : text);
    target.append(element);
  }
};

const renderEventDetail = async (events) => {
  const slug = new URLSearchParams(window.location.search).get("slug");
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    throw new Error("Evento non specificato o non valido.");
  }

  const event = events.find((item) => item.slug === slug);
  if (!event) {
    throw new Error("La notizia richiesta non è disponibile.");
  }

  const response = await fetch(event.content);
  if (!response.ok) {
    throw new Error(`Impossibile caricare la notizia (HTTP ${response.status}).`);
  }
  const markdown = await response.text();

  document.querySelector("[data-event-title]").textContent = event.title;
  document.querySelector("[data-event-categories]").textContent = event.categories.join(" · ");
  document.querySelector("[data-event-date]").textContent = `Pubblicato il ${formatPublicationDate(event.publication_date)}`;

  const cover = document.querySelector("[data-event-cover]");
  cover.src = event.featured_image;
  cover.alt = event.title;
  document.querySelector("[data-event-caption]").textContent = event.title;

  const content = document.querySelector("[data-event-content]");
  content.replaceChildren();
  renderMarkdown(markdown, content);

  const firstParagraph = content.querySelector("p");
  const description = document.querySelector('meta[name="description"]');
  if (firstParagraph && description) {
    description.content = firstParagraph.textContent.slice(0, 160);
  }
  document.title = `${event.title} — Events & News — Nabil Bey`;
};

const showLoadError = (error) => {
  if (eventsList) {
    eventsList.hidden = true;
    const errorElement = document.querySelector("[data-events-error]");
    errorElement.hidden = false;
    errorElement.textContent = error.message;
  }

  if (eventDetail) {
    eventDetail.hidden = true;
    const errorElement = document.querySelector("[data-event-error]");
    errorElement.hidden = false;
    errorElement.textContent = error.message;
  }
};

if (eventsList || eventDetail) {
  loadEventIndex()
    .then(async (events) => {
      if (eventsList) {
        const sortedEvents = [...events].sort((a, b) => b.publication_date.localeCompare(a.publication_date));
        eventsList.replaceChildren(...sortedEvents.map(createEventCard));
        if (sortedEvents.length === 0) {
          eventsList.textContent = "Non ci sono ancora notizie da mostrare.";
        }
      }

      if (eventDetail) {
        await renderEventDetail(events);
      }
    })
    .catch(showLoadError);
}
