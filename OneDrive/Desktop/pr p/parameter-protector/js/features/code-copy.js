// Feature - Code copy to clipboard
class CodeCopy {
  constructor() {
    this.initializeCodeBlocks();
  }

  initializeCodeBlocks() {
    document.querySelectorAll('pre code, code[data-copy]').forEach((block) => {
      this.addCopyButton(block);
    });
  }

  addCopyButton(codeBlock) {
    const container = codeBlock.closest('pre') || codeBlock.parentElement;
    if (!container) return;

    const button = document.createElement('button');
    button.className = 'code-copy-btn';
    button.textContent = '📋 Copy';
    button.title = 'Copy code to clipboard';

    button.addEventListener('click', () => this.copyCode(codeBlock, button));

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    wrapper.style.cssText = 'position: relative;';

    container.parentNode.insertBefore(wrapper, container);
    wrapper.appendChild(container);
    wrapper.appendChild(button);
  }

  copyCode(codeBlock, button) {
    const code = codeBlock.textContent;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        this.showCopyFeedback(button);
      }).catch(err => {
        console.error('Failed to copy:', err);
        this.fallbackCopy(code, button);
      });
    } else {
      this.fallbackCopy(code, button);
    }
  }

  fallbackCopy(code, button) {
    const textarea = document.createElement('textarea');
    textarea.value = code;
    textarea.style.cssText = 'position: fixed; left: -9999px;';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    this.showCopyFeedback(button);
  }

  showCopyFeedback(button) {
    const originalText = button.textContent;
    button.textContent = '✓ Copied!';
    button.style.background = 'rgba(16, 185, 129, 0.2)';
    button.style.borderColor = 'rgba(16, 185, 129, 0.5)';

    setTimeout(() => {
      button.textContent = originalText;
      button.style.background = '';
      button.style.borderColor = '';
    }, 2000);
  }

  observeDOM() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.matches('pre code, code[data-copy]')) {
                this.addCopyButton(node);
              }
              node.querySelectorAll('pre code, code[data-copy]').forEach((block) => {
                this.addCopyButton(block);
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  getCopyButton() {
    return `
      <button class="code-copy-btn" title="Copy code">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path fill="currentColor" d="M19 2H9c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H9V4h10v16zm-3-7H12v2h4v-2zm0 4H12v2h4v-2zM6 0H4c-1.1 0-2 .9-2 2v14h2V2h2V0z"/>
        </svg>
        Copy
      </button>
    `;
  }
}

window.CodeCopy = new CodeCopy();
