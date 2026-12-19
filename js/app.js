const pages = [
  ["biography", "Biography", "biography.html"],
  ["music", "Music", "music.html"],
  ["radiodervish", "Radiodervish", "radiodervish.html"],
  ["projects", "Projects", "projects.html"],
  ["writing", "Writing & Thought", "writing-and-thought.html"],
  ["events", "Events & News", "events-and-news.html"],
  ["media", "Media", "media.html"],
  ["shop", "Shop", "shop.html"],
  ["contacts", "Contacts", "contacts.html"],
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const activePage = this.getAttribute("active-page");
    const links = pages.map(([id, label, href]) => {
      const current = id === activePage;
      return `<a href="${href}"${current ? ' aria-current="page"' : ""}>${label}</a>`;
    }).join("");

    this.innerHTML = `
      <header class="site-header">
        <a class="brand" href="index.html" aria-label="Nabil Bey, pagina iniziale">
          <span class="brand__name">Nabil Bey</span>
          <span class="brand__descriptor">World music · Memory · Mediterranean</span>
        </a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
          <span class="menu-toggle__label">Menu</span><span class="menu-toggle__icon" aria-hidden="true"></span>
        </button>
        <nav class="primary-navigation" id="primary-navigation" aria-label="Navigazione principale">${links}</nav>
      </header>`;

    const toggle = this.querySelector(".menu-toggle");
    const navigation = this.querySelector(".primary-navigation");
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      navigation.classList.toggle("is-open", !expanded);
    });
    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
      }
    });
    this.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        toggle.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
        toggle.focus();
      }
    });
  }
}

class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="site-footer">
        <div class="site-footer__top">
          <a class="footer-brand" href="index.html">Nabil Bey<span>World music · Memory · Mediterranean</span></a>
          <nav class="footer-socials" aria-label="Social">
            <a href="https://www.instagram.com/nabilbey/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">ig</a>
            <a href="https://www.facebook.com/NabilbeyOfficial/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">fb</a>
            <a href="https://www.youtube.com/@NabilBey" target="_blank" rel="noopener noreferrer" aria-label="YouTube">yt</a>
          </nav>
        </div>
        <div class="site-footer__bottom">
          <span>© <span class="copyright-year"></span> Nabil Bey</span>
          <a href="mailto:info@nabilbey.com">info@nabilbey.com</a>
          <a href="#top" class="back-to-top">Torna su ↑</a>
        </div>
      </footer>`;
    this.querySelector(".copyright-year").textContent = new Date().getFullYear();
  }
}

customElements.define("site-header", SiteHeader);
customElements.define("site-footer", SiteFooter);
