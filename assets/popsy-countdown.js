/**
 * Lightweight countdown web component for Popsy-3D urgency banners.
 * Supports daily evergreen reset or fixed ISO target timestamp.
 */
class PopsyCountdown extends HTMLElement {
  #intervalId = null;

  connectedCallback() {
    this.#update();
    this.#intervalId = window.setInterval(() => this.#update(), 1000);
  }

  disconnectedCallback() {
    if (this.#intervalId !== null) {
      window.clearInterval(this.#intervalId);
      this.#intervalId = null;
    }
  }

  #getTargetTime() {
    const mode = this.dataset.mode || 'evergreen';
    if (mode === 'fixed' && this.dataset.endDate) {
      const parsed = Date.parse(this.dataset.endDate);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }

    // Evergreen: count down to local midnight so urgency resets daily
    const now = new Date();
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return endOfDay.getTime();
  }

  #update() {
    const diffMs = Math.max(0, this.#getTargetTime() - Date.now());
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    this.#setUnit('days', days);
    this.#setUnit('hours', hours);
    this.#setUnit('minutes', minutes);
    this.#setUnit('seconds', seconds);
  }

  #setUnit(unit, value) {
    const el = this.querySelector(`[data-unit="${unit}"]`);
    if (!el) return;
    el.textContent = String(value).padStart(2, '0');
  }
}

if (!customElements.get('popsy-countdown')) {
  customElements.define('popsy-countdown', PopsyCountdown);
}
