// Feature - Share functionality
class ShareManager {
  constructor() {
    this.currentTitle = document.title;
    this.currentUrl = window.location.href;
    this.shareData = {
      title: this.currentTitle,
      text: 'Check out Parameter Protector',
      url: this.currentUrl
    };
  }

  share() {
    if (navigator.share) {
      return navigator.share(this.shareData).catch(err => {
        if (err.name !== 'AbortError') console.error('Share failed:', err);
      });
    } else {
      this.fallbackShare();
    }
  }

  fallbackShare() {
    const text = `${this.shareData.title}\n${this.shareData.url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => {
        this.showNotification('Copied to clipboard!');
      });
    }
  }

  shareTwitter() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(this.shareData.text)}&url=${encodeURIComponent(this.currentUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  shareFacebook() {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.currentUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  shareLinkedIn() {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(this.currentUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  shareEmail() {
    const subject = encodeURIComponent(this.shareData.title);
    const body = encodeURIComponent(`${this.shareData.text}\n${this.currentUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  shareReddit() {
    const url = `https://reddit.com/submit?url=${encodeURIComponent(this.currentUrl)}&title=${encodeURIComponent(this.shareData.title)}`;
    window.open(url, '_blank', 'width=550,height=420');
  }

  generateShareLink(data) {
    const params = new URLSearchParams(data);
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }

  showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'share-notification';
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: rgba(0, 245, 255, 0.1);
      border: 1px solid rgba(0, 245, 255, 0.5);
      color: rgba(248, 250, 252, 0.8);
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  }

  setShareData(title, text, url = this.currentUrl) {
    this.currentTitle = title;
    this.shareData = { title, text, url };
  }
}

window.ShareManager = new ShareManager();
(() => {
  "use strict";

  class ShareController {
    constructor(options = {}) {
      this.defaultTitle = options.defaultTitle || "Parameter Protector";
      this.defaultText = options.defaultText || "Check this algorithm view.";
    }

    async copyToClipboard(text) {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }

      if (typeof document === "undefined") return false;
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    }

    async share({ title, text, url }) {
      const payload = {
        title: title || this.defaultTitle,
        text: text || this.defaultText,
        url: url || (typeof window !== "undefined" ? window.location.href : "")
      };

      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share(payload);
          return { method: "native", ok: true };
        } catch (error) {
          if (error && error.name === "AbortError") return { method: "native", ok: false };
        }
      }

      const copied = await this.copyToClipboard(payload.url);
      return { method: "clipboard", ok: copied, url: payload.url };
    }

    createStateUrl(stateObject) {
      const url = new URL(typeof window !== "undefined" ? window.location.href : "");
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(stateObject || {}))));
      url.searchParams.set("state", encoded);
      return url.toString();
    }

    bindButtons(selector = "[data-share], #shareUrlBtn") {
      if (typeof document === "undefined") return;
      const buttons = document.querySelectorAll(selector);

      buttons.forEach((button) => {
        if (button.dataset.ppShareBound === "true") return;
        button.dataset.ppShareBound = "true";

        button.addEventListener("click", async () => {
          const title = button.dataset.shareTitle || this.defaultTitle;
          const text = button.dataset.shareText || this.defaultText;
          const url = button.dataset.shareUrl || window.location.href;
          const result = await this.share({ title, text, url });
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("pp:share", {
                detail: {
                  buttonId: button.id || null,
                  result
                }
              })
            );
          }
        });
      });
    }
  }

  const shareController = new ShareController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => shareController.bindButtons());
    } else {
      shareController.bindButtons();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ShareController, shareController };
  }

  if (typeof window !== "undefined") {
    window.ShareController = ShareController;
    window.ppShare = shareController;
  }
})();
