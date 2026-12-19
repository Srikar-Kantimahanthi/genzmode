(function () {
  const mobileQuery = window.matchMedia("(max-width: 767px)");

  function createDrawer() {
    if (document.querySelector(".gm-nav-drawer")) return;

    const overlay = document.createElement("div");
    overlay.className = "gm-nav-overlay";

    const drawer = document.createElement("aside");
    drawer.className = "gm-nav-drawer";
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="gm-drawer-head">
        <span class="gm-drawer-logo">genzmode</span>
        <button class="gm-drawer-close" type="button" aria-label="Close menu">×</button>
      </div>
      <nav class="gm-drawer-links" aria-label="Mobile navigation">
        <a href="index.html#collection">New Arrivals</a>
        <button class="gm-accordion-trigger" type="button">Clothing</button>
        <div class="gm-accordion-panel">
          <a href="category.html?category=mini">Mini Dresses</a>
          <a href="category.html?category=midi">Midi Dresses</a>
          <a href="category.html?category=maxi">Maxi Dresses</a>
          <a href="category.html?category=bodycon">Bodycon Dresses</a>
          <a href="category.html?category=satin">Satin Dresses</a>
          <a href="category.html?category=partywear">Partywear</a>
        </div>
        <button class="gm-accordion-trigger" type="button">Denim</button>
        <div class="gm-accordion-panel">
          <a href="category.html?category=denim">Denim</a>
          <a href="category.html?category=t-shirts-shirts">T-shirts &amp; Shirts</a>
          <a href="category.html?category=shorts-pajamas">Shorts &amp; Pajamas</a>
        </div>
        <a href="#menComingSoon">Men <small>Coming Soon</small></a>
        <a href="auth.html">My Account</a>
        <a href="index.html#wishlist">Wishlist</a>
      </nav>`;

    document.body.append(overlay, drawer);

    const open = () => {
      overlay.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("gm-menu-open");
    };

    const close = () => {
      overlay.classList.remove("open");
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("gm-menu-open");
    };

    drawer.querySelector(".gm-drawer-close").addEventListener("click", close);
    overlay.addEventListener("click", close);
    drawer.querySelectorAll(".gm-accordion-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        trigger.classList.toggle("open");
        trigger.nextElementSibling.classList.toggle("open");
      });
    });

    document.addEventListener("click", (event) => {
      if (event.target.closest(".gm-menu-button")) open();
    });
  }

  function ensureMenuButton() {
    if (!mobileQuery.matches) return;
    const nav = document.querySelector(".navbar");
    if (!nav || nav.querySelector(".gm-menu-button")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "gm-menu-button";
    button.setAttribute("aria-label", "Open navigation menu");
    button.innerHTML = "<span></span>";

    const navRight = nav.querySelector(".nav-right");
    if (navRight) {
      navRight.appendChild(button);
    } else {
      nav.appendChild(button);
    }
  }

  createDrawer();
  ensureMenuButton();

  mobileQuery.addEventListener?.("change", ensureMenuButton);

  if (document.querySelector("main") && !document.querySelector(".gm-luxury-footer")) {
    const footer = document.createElement("footer");
    footer.className = "gm-luxury-footer";
    footer.innerHTML = `
      <div class="gm-footer-brand">
        <a href="index.html">genzmode</a>
        <p>Contemporary fashion for women who define their own style.</p>
      </div>
      <div>
        <h2>Explore</h2>
        <a href="index.html#collection">New Arrivals</a>
        <a href="category.html?category=mini">Dresses</a>
        <a href="category.html?category=tshirts">T-shirts</a>
      </div>
      <div>
        <h2>Information</h2>
        <a href="about.html">About GENZMODE</a>
        <a href="policies.html">Policies</a>
        <a href="auth.html">My Account</a>
      </div>
      <div>
        <h2>Follow</h2>
        <a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a>
      </div>
      <small>© ${new Date().getFullYear()} GENZMODE</small>`;
    document.body.appendChild(footer);
  }

  if (document.body.contains(document.getElementById("categories")) &&
      !document.querySelector(".gm-editorial")) {
    const editorial = document.createElement("section");
    editorial.className = "gm-editorial";
    editorial.innerHTML = `
      <div class="gm-editorial-copy">
        <p>THE GENZMODE EDIT</p>
        <h2>Designed for your moment.</h2>
        <span>Modern silhouettes, considered details and everyday confidence.</span>
        <a href="category.html?category=mini">Explore the collection</a>
      </div>
      <div class="gm-editorial-image" aria-hidden="true"></div>`;
    document.querySelector("main")?.appendChild(editorial);
  }
})();
