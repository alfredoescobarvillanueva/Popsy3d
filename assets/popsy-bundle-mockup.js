/**
 * Visual-only 3-pack bundle selector for Popsy-3D.
 * Highlights the active pack card and swaps the main product gallery photo on selection.
 */
class PopsyBundleMockup extends HTMLElement {
  #abortController = null;

  connectedCallback() {
    this.#abortController = new AbortController();
    const { signal } = this.#abortController;

    this.addEventListener(
      'change',
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return;
        this.#onPackSelected(input);
      },
      { signal }
    );
  }

  disconnectedCallback() {
    this.#abortController?.abort();
    this.#abortController = null;
  }

  #onPackSelected(input) {
    const cards = this.querySelectorAll('.popsy-bundle__card');
    for (const card of cards) {
      card.classList.toggle('is-selected', card.contains(input));
    }

    const card = input.closest('.popsy-bundle__card');
    if (!card) return;

    const imageSrc = card.dataset.imageSrc;
    const slideIndex = Number.parseInt(card.dataset.slideIndex || '1', 10);

    const section = this.closest('.shopify-section') || document;
    const gallery = section.querySelector('media-gallery, [data-testid="product-information-media-gallery"]');
    if (!gallery) return;

    if (imageSrc) {
      // Find the currently visible or first product image inside the gallery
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

    // Fallback: click the matching thumbnail if no custom image_picker was set on the pack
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
