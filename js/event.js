const eventPage = document.querySelector("[data-event-detail]");

if (eventPage) {
  const titleElement = document.querySelector("[data-event-title]");
  const eyebrowElement = document.querySelector("[data-event-eyebrow]");
  const coverElement = document.querySelector("[data-event-cover]");
  const contentElement = document.querySelector("[data-event-content]");
  const errorElement = document.querySelector("[data-event-error]");

  const escapeHTML = (text) => text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

  const renderInlineMarkdown = (text) => {
    const links = [];
    const tokenizedText = text.replace(/\[(.+?)\]\(([^)]+)\)/g, (match, label, href) => {
      const safeHref = /^(https?:\/\/|\/|[a-z0-9][a-z0-9._/-]*$)/i.test(href);
      if (!safeHref) {
        return label;
      }

      links.push(`<a href="${escapeHTML(href)}">${escapeHTML(label)}</a>`);
      return `EVENTLINKTOKEN${links.length - 1}END`;
    });

    return escapeHTML(tokenizedText)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/EVENTLINKTOKEN(\d+)END/g, (match, index) => links[Number(index)]);
  };

  const renderMarkdown = (markdown) => markdown
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const text = block.trim();
      const heading = text.match(/^(#{2,3})\s+(.+)$/);
      if (heading) {
        const level = heading[1].length;
        return `<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`;
      }

      if (text.startsWith("[") && /\]\([^)]+\)$/.test(text)) {
        return `<p>${renderInlineMarkdown(text)}</p>`;
      }

      return `<p>${renderInlineMarkdown(text.replace(/\s*\n\s*/g, " "))}</p>`;
    })
    .join("\n");

  const loadEvent = async () => {
    const slug = new URLSearchParams(window.location.search).get("event");
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error("Evento non specificato o non valido.");
    }

    const eventsResponse = await fetch("events.json");
    if (!eventsResponse.ok) {
      throw new Error(`Impossibile caricare l'elenco degli eventi (HTTP ${eventsResponse.status}).`);
    }
    const events = await eventsResponse.json();
    if (!Array.isArray(events)) {
      throw new Error("Il file events.json deve contenere un elenco di eventi.");
    }

    const event = events.find((item) => item.slug === slug);
    if (!event || !/^[a-z0-9-]+\.md$/.test(event.content || "")) {
      throw new Error("La notizia richiesta non è disponibile.");
    }

    const contentResponse = await fetch(`event-content/${event.content}`);
    if (!contentResponse.ok) {
      throw new Error(`Impossibile caricare la notizia (HTTP ${contentResponse.status}).`);
    }
    const markdown = await contentResponse.text();

    if (!event.title || !event.eyebrow || !/^assets\/media\/[A-Za-z0-9._/-]+$/.test(event.cover || "") || event.cover.includes("..")) {
      throw new Error("I metadati dell'evento non sono validi in events.json.");
    }

    titleElement.textContent = event.title;
    eyebrowElement.textContent = event.eyebrow;
    coverElement.src = event.cover;
    coverElement.alt = event.coverAlt || event.title;
    contentElement.innerHTML = renderMarkdown(markdown);
    document.title = `${event.title} — Nabil Bey`;

    const description = document.querySelector('meta[name="description"]');
    if (description && event.description) {
      description.content = event.description;
    }
  };

  loadEvent().catch((error) => {
    titleElement.textContent = "Notizia non disponibile";
    eventPage.hidden = true;
    errorElement.hidden = false;
    errorElement.textContent = error.message;
  });
}
