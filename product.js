(function () {
  "use strict";

  const domain = "jeh1wh-jt.myshopify.com";
  const apiVersion = "2026-07";
  const endpoint = `https://${domain}/api/${apiVersion}/graphql.json`;
  const params = new URLSearchParams(window.location.search);
  const handle = params.get("handle");

  const elements = {
    title: document.getElementById("gmProductTitle"),
    type: document.getElementById("gmProductType"),
    price: document.getElementById("gmProductPrice"),
    status: document.getElementById("gmProductStatus"),
    groups: document.getElementById("gmOptionGroups"),
    mainImage: document.getElementById("gmProductMainImage"),
    thumbnails: document.getElementById("gmProductThumbnails"),
    description: document.getElementById("gmProductDescription"),
    quantity: document.getElementById("gmQuantity"),
    add: document.getElementById("gmAddToCart"),
    error: document.getElementById("gmProductError")
  };

  let product = null;
  let quantity = 1;
  let selections = {};

  async function request(query, variables) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables })
    });
    const result = await response.json();
    if (!response.ok || result.errors) {
      throw new Error(result.errors?.[0]?.message || "Shopify request failed");
    }
    return result.data;
  }

  function formatMoney(amount, currency) {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency || "INR",
        maximumFractionDigits: 0
      }).format(Number(amount));
    } catch {
      return `${currency || "₹"} ${Number(amount).toLocaleString("en-IN")}`;
    }
  }

  function variantMatchesSelections(variant) {
    return (variant.selectedOptions || []).every((option) =>
      selections[option.name] === option.value
    );
  }

  function getSelectedVariant() {
    if (!product) return null;
    const variants = product.variants.nodes;
    return variants.find((variant) => variantMatchesSelections(variant)) || null;
  }

  function updateVariantState() {
    const variant = getSelectedVariant();
    if (!variant) {
      elements.status.textContent = "Select available options";
      elements.add.disabled = true;
      elements.add.textContent = "Select options";
      return;
    }
    elements.status.textContent = variant.availableForSale ? "In stock" : "Unavailable";
    elements.price.textContent = formatMoney(variant.price.amount, variant.price.currencyCode);
    elements.add.disabled = !variant.availableForSale;
    elements.add.textContent = variant.availableForSale ? "Add to Cart" : "Unavailable";
  }

  function renderOptions() {
    elements.groups.innerHTML = "";
    (product.options || []).forEach((option) => {
      if (!option || option.name === "Title" && option.values.length === 1 && option.values[0] === "Default Title") return;
      const group = document.createElement("div");
      group.className = "gm-option-group";
      const title = document.createElement("p");
      title.textContent = option.name;
      group.appendChild(title);
      const choices = document.createElement("div");
      option.values.forEach((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = value;
        button.addEventListener("click", () => {
          selections[option.name] = value;
          choices.querySelectorAll("button").forEach((candidate) => candidate.classList.remove("selected"));
          button.classList.add("selected");
          updateVariantState();
        });
        choices.appendChild(button);
      });
      group.appendChild(choices);
      elements.groups.appendChild(group);
    });

    (product.options || []).forEach((option) => {
      if (option.values.length === 1) selections[option.name] = option.values[0];
    });
  }

  function setMainImage(url, alt) {
    if (!url) return;
    elements.mainImage.src = url;
    elements.mainImage.alt = alt || product.title;
  }

  function renderImages() {
    const images = product.images.nodes;
    elements.thumbnails.innerHTML = "";
    images.forEach((image, index) => {
      const button = document.createElement("button");
      button.type = "button";
      const thumb = document.createElement("img");
      thumb.src = image.url;
      thumb.alt = image.altText || `${product.title} view ${index + 1}`;
      button.appendChild(thumb);
      button.addEventListener("click", () => setMainImage(image.url, thumb.alt));
      elements.thumbnails.appendChild(button);
    });
    if (images[0]) setMainImage(images[0].url, images[0].altText || product.title);
  }

  async function loadProduct() {
    if (!handle) throw new Error("Missing product handle.");
    const data = await request(`
      query Product($handle: String!) {
        product(handle: $handle) {
          id
          title
          handle
          descriptionHtml
          productType
          options { name values }
          images(first: 20) { nodes { url altText } }
          variants(first: 100) {
            nodes {
              id
              title
              availableForSale
              selectedOptions { name value }
              price { amount currencyCode }
            }
          }
        }
      }
    `, { handle });
    if (!data.product) throw new Error("Product not found.");
    product = data.product;
  }

  async function cartCreateOrAdd(variantId) {
    const cartId = localStorage.getItem("genzmodeShopifyCartId");
    if (cartId) {
      const data = await request(`
        mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
          cartLinesAdd(cartId: $cartId, lines: $lines) {
            cart { id checkoutUrl }
            userErrors { message }
          }
        }
      `, { cartId, lines: [{ merchandiseId: variantId, quantity }] });
      if (data.cartLinesAdd.cart) return data.cartLinesAdd.cart;
      throw new Error(data.cartLinesAdd.userErrors?.[0]?.message || "Stored cart is unavailable.");
    }

    const data = await request(`
      mutation CartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart { id checkoutUrl }
          userErrors { message }
        }
      }
    `, { input: { lines: [{ merchandiseId: variantId, quantity }] } });
    if (data.cartCreate.userErrors?.length) throw new Error(data.cartCreate.userErrors[0].message);
    if (!data.cartCreate.cart) throw new Error("Unable to create cart.");
    return data.cartCreate.cart;
  }

  document.getElementById("gmQtyDecrease").addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    elements.quantity.textContent = quantity;
  });
  document.getElementById("gmQtyIncrease").addEventListener("click", () => {
    quantity = Math.min(99, quantity + 1);
    elements.quantity.textContent = quantity;
  });

  elements.add.addEventListener("click", async () => {
    const variant = getSelectedVariant();
    if (!variant?.availableForSale) return;
    elements.add.disabled = true;
    elements.error.textContent = "";
    try {
      const cart = await cartCreateOrAdd(variant.id);
      localStorage.setItem("genzmodeShopifyCartId", cart.id);
      if (cart.checkoutUrl) localStorage.setItem("genzmodeShopifyCheckoutUrl", cart.checkoutUrl);
      elements.add.textContent = "Added to Cart";
    } catch (error) {
      localStorage.removeItem("genzmodeShopifyCartId");
      localStorage.removeItem("genzmodeShopifyCheckoutUrl");
      elements.error.textContent = error.message || "Unable to add item.";
    } finally {
      setTimeout(() => {
        elements.add.disabled = false;
        updateVariantState();
      }, 1200);
    }
  });

  (async () => {
    try {
      await loadProduct();
      document.title = `${product.title} — GENZMODE`;
      elements.title.textContent = product.title;
      elements.type.textContent = product.productType || "GENZMODE";
      elements.description.innerHTML = product.descriptionHtml || "";
      renderImages();
      renderOptions();
      updateVariantState();
    } catch (error) {
      elements.title.textContent = "Product unavailable";
      elements.error.textContent = error.message;
    }
  })();
})();
