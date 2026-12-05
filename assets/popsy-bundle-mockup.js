/**
 * Customizable multi-pack bundle selector for Popsy-3D.
 * - Supports any number of `_popsy-bundle-pack` blocks
 * - Syncs variant ID, quantity, and `properties[Paquete]` to Shopify's cart form
 * - Updates main product price, sticky bar price, and CTA button label
 * - Swaps main product gallery photo on selection
 */
class PopsyBundleMockup extends HTMLElement {
  #abortController = null;

  connectedCallback() {
    this.#abortController = new AbortController();
    const { signal } = this.#abortController;

    let checked = this.querySelector('input[type="radio"]:checked');
    if (!(checked instanceof HTMLInputElement)) {
      const first = this.querySelector('input[type="radio"]');
      if (first instanceof HTMLInputElement) {
        first.checked = true;
        checked = first;
      }
    }

    if (checked instanceof HTMLInputElement) {
      this.#syncAll(checked, false);
    }

    this.addEventListener(
      'change',
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return;
        this.#syncAll(input, true);
      },
      { signal }
    );
  }

  disconnectedCallback() {
    this.#abortController?.abort();
    this.#abortController = null;
  }

  #syncAll(input, swapPhoto) {
    const cards = this.querySelectorAll('.popsy-bundle__card');
    for (const card of cards) {
      card.classList.toggle('is-selected', card.contains(input));
    }

    const card = input.closest('.popsy-bundle__card');
    if (!card) return;

    const section = this.closest('.shopify-section') || document;
    const variantId = input.dataset.variantId;
    const quantity = input.dataset.quantity || '1';
    const packTitle = input.dataset.packTitle || card.dataset.packTitle || '';
    const priceText = card.dataset.priceText || '';
    const compareText = card.dataset.compareText || '';

    // 1. Sync variant ID, quantity, and line-item property `Paquete` to Shopify product form
    const form = section.querySelector('product-form-component form[data-type="add-to-cart-form"]');
    if (form) {
      const variantInput = form.querySelector('input[name="id"]');
      if (variantInput instanceof HTMLInputElement && variantId) {
        variantInput.value = variantId;
      }

      const qtyInput = form.querySelector('input[name="quantity"]');
      if (qtyInput instanceof HTMLInputElement) {
        qtyInput.value = variantId ? '1' : quantity;
      }

      if (packTitle) {
        let propInput = form.querySelector('input[name="properties[Paquete]"]');
        if (!(propInput instanceof HTMLInputElement)) {
          propInput = document.createElement('input');
          propInput.type = 'hidden';
          propInput.name = 'properties[Paquete]';
          form.appendChild(propInput);
        }
        propInput.value = packTitle;
      }
    }

    const stickyBar = section.querySelector('sticky-add-to-cart');
    if (stickyBar instanceof HTMLElement && variantId) {
      stickyBar.dataset.currentVariantId = variantId;
    }

    // 2. Sync main product price & sticky bar price
    if (priceText) {
      const priceEls = section.querySelectorAll('product-price .price, .sticky-add-to-cart__price .price');
      for (const el of priceEls) {
        el.textContent = priceText;
      }

      const compareEls = section.querySelectorAll('product-price .compare-at-price, .sticky-add-to-cart__price .compare-at-price');
      for (const el of compareEls) {
        el.textContent = compareText;
        el.style.display = compareText ? '' : 'none';
      }

      // 3. Sync CTA button label with active pack price
      const addToCartTextEl = section.querySelector('product-form-component .add-to-cart-text__content');
      if (addToCartTextEl) {
        const baseLabel = addToCartTextEl.dataset.baseLabel || addToCartTextEl.textContent.split('·')[0].trim();
        addToCartTextEl.dataset.baseLabel = baseLabel;
        addToCartTextEl.textContent = `${baseLabel} · ${priceText}`;
      }
    }

    if (!swapPhoto) return;

    // 4. Swap product gallery photo
    const imageSrc = card.dataset.imageSrc;
    const slideIndex = Number.parseInt(card.dataset.slideIndex || '1', 10);
    const gallery = section.querySelector('media-gallery, [data-testid="product-information-media-gallery"]');
    if (!gallery) return;

    if (imageSrc) {
      const activeSlide =
        gallery.querySelector('slideshow-slide[aria-hidden="false"] img') ||
        gallery.querySelector('.product-media-container img') ||
        gallery.querySelector('img');

      if (activeSlide) {
        activeSlide.src = imageSrc;
        activeSlide.srcset = imageSrc;
      }
      return;
    }

    if (!Number.isNaN(slideIndex) && slideIndex >= 1) {
      const thumbs = gallery.querySelectorAll('.slideshow-controls__thumbnail, [ref="thumbnails[]"]');
      const targetThumb = thumbs[slideIndex - 1];
      if (targetThumb instanceof HTMLElement) {
        targetThumb.click();
      }
    }
  }
}

if (!customElements.get('popsy-bundle-mockup')) {
  customElements.define('popsy-bundle-mockup', PopsyBundleMockup);
}
