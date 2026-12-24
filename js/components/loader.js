/**
 * Wembley Connect — Loaders & Skeleton States
 */

export const Loader = {
  /**
   * Toggle loading state on a button
   */
  button(buttonEl, isLoading, loadingText = '') {
    if (!buttonEl) return;
    if (isLoading) {
      if (!buttonEl.dataset.originalHtml) {
        buttonEl.dataset.originalHtml = buttonEl.innerHTML;
      }
      buttonEl.disabled = true;
      buttonEl.classList.add('btn-loading');
      if (loadingText) {
        buttonEl.setAttribute('aria-label', loadingText);
      }
    } else {
      buttonEl.disabled = false;
      buttonEl.classList.remove('btn-loading');
      if (buttonEl.dataset.originalHtml) {
        buttonEl.innerHTML = buttonEl.dataset.originalHtml;
        delete buttonEl.dataset.originalHtml;
      }
    }
  },
  
  /**
   * Render skeleton cards into a container
   */
  skeleton(container, { count = 3, type = 'card' } = {}) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      if (type === 'list') {
        const wrap = document.createElement('div');
        wrap.className = 'flex items-center gap-3 mb-4';
        wrap.innerHTML = `
          <div class="skeleton skeleton-circle"></div>
          <div class="flex-1">
            <div class="skeleton skeleton-text" style="width:60%"></div>
            <div class="skeleton skeleton-text" style="width:35%"></div>
          </div>
        `;
        frag.appendChild(wrap);
      } else {
        const card = document.createElement('div');
        card.className = 'skeleton skeleton-card';
        frag.appendChild(card);
      }
    }
    container.innerHTML = '';
    container.appendChild(frag);
  },
  
  /**
   * Render a full page skeleton
   */
  page(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="skeleton skeleton-title"></div>
      <div class="skeleton skeleton-text" style="width:35%"></div>
      <div class="mt-4">
        <div class="skeleton skeleton-card"></div>
        <div class="skeleton skeleton-card"></div>
        <div class="skeleton skeleton-card"></div>
      </div>
    `;
  },
  
  /**
   * Show an empty state
   */
  empty(container, { icon = 'icon-records', title = 'Nothing here yet', text = '' } = {}) {
    if (!container) return;
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'empty-state';
    wrap.innerHTML = `
      <svg class="icon" aria-hidden="true"><use href="/assets/icons/icon-placeholder.svg#${icon}"></use></svg>
      <div class="empty-state-title"></div>
      <div class="empty-state-text"></div>
    `;
    wrap.querySelector('.empty-state-title').textContent = title;
    wrap.querySelector('.empty-state-text').textContent = text;
    container.appendChild(wrap);
  },
  
  clear(container) {
    if (container) container.innerHTML = '';
  }
};

export default Loader;