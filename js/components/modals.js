(function (global) {
  var ROOT = '../../';
  var activeModal = null;

  function createElement(tag, className, attrs) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function close(options) {
    options = options || {};
    if (!activeModal) return;
    var onClose = activeModal.options && activeModal.options.onClose;
    var prevFocus = activeModal.prevFocus;
    if (activeModal.overlay && activeModal.overlay.parentNode) {
      activeModal.overlay.parentNode.removeChild(activeModal.overlay);
    }
    document.removeEventListener('keydown', activeModal.keyHandler);
    activeModal = null;
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    if (options.triggeredByUser && typeof onClose === 'function') onClose();
  }

  function open(options) {
    options = options || {};
    close();

    var title = options.title || '';
    var content = options.content || null;
    var bodyHTML = options.bodyHTML || '';
    var confirmText = options.confirmText || 'Confirm';
    var cancelText = options.cancelText || 'Cancel';
    var danger = Boolean(options.danger);
    var showCancel = options.showCancel !== false;
    var onConfirm = options.onConfirm || null;
    var onCancel = options.onCancel || null;

    var prevFocus = document.activeElement;
    var overlay = createElement('div', 'modal-overlay', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Dialog' });
    var modal = createElement('div', 'modal');

    var header = createElement('div', 'modal-header');
    var titleEl = createElement('h2', 'modal-title');
    titleEl.textContent = title;
    var closeBtn = createElement('button', 'btn btn-ghost btn-icon btn-sm', { type: 'button', 'aria-label': 'Close dialog' });
    closeBtn.innerHTML = '<svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-close"></use></svg>';
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    var body = createElement('div', 'modal-body');
    if (content && content.nodeType) body.appendChild(content);
    else if (bodyHTML) body.innerHTML = bodyHTML;

    var footer = createElement('div', 'modal-footer');
    var cancelBtn = null;
    if (showCancel) {
      cancelBtn = createElement('button', 'btn btn-outline', { type: 'button' });
      cancelBtn.textContent = cancelText;
      footer.appendChild(cancelBtn);
    }
    var confirmBtn = createElement('button', 'btn ' + (danger ? 'btn-danger' : 'btn-primary'), { type: 'button' });
    confirmBtn.textContent = confirmText;
    footer.appendChild(confirmBtn);

    modal.appendChild(header);
    modal.appendChild(body);
    modal.appendChild(footer);
    overlay.appendChild(modal);

    function closeByUser() {
      if (typeof onCancel === 'function') onCancel();
      close({ triggeredByUser: true });
    }

    closeBtn.addEventListener('click', closeByUser);
    if (cancelBtn) cancelBtn.addEventListener('click', closeByUser);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeByUser();
    });

    confirmBtn.addEventListener('click', function () {
      if (typeof onConfirm !== 'function') { close({ triggeredByUser: true }); return; }
      confirmBtn.disabled = true;
      var res;
      try {
        res = onConfirm({ modalEl: modal, bodyEl: body, close: close });
      } catch (err) {
        confirmBtn.disabled = false;
        if (global.Toast) global.Toast.error(err && err.message ? err.message : 'Error');
        return;
      }
      if (res && typeof res.then === 'function') {
        res.then(function (val) {
          confirmBtn.disabled = false;
          if (val !== false) close({ triggeredByUser: true });
        }).catch(function (err) {
          confirmBtn.disabled = false;
          if (global.Toast) global.Toast.error(err && err.message ? err.message : 'Error');
        });
      } else {
        confirmBtn.disabled = false;
        if (res !== false) close({ triggeredByUser: true });
      }
    });

    var keyHandler = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeByUser(); return; }
      if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT' && modal.contains(e.target)) {
        e.preventDefault();
        confirmBtn.click();
      }
    };
    document.addEventListener('keydown', keyHandler);
    document.body.appendChild(overlay);
    activeModal = { overlay: overlay, options: options, prevFocus: prevFocus, keyHandler: keyHandler };

    var firstInput = modal.querySelector('input, select, textarea, button.btn-primary, button.btn-danger');
    (firstInput || confirmBtn).focus();
    return { close: function () { close({ triggeredByUser: false }); }, modal: modal };
  }

  function confirm(options) {
    options = options || {};
    return open({
      title: options.title || 'Are you sure?',
      bodyHTML: '<p class="text-sm text-muted">' + escapeHTML(options.message || 'This action cannot be undone.') + '</p>',
      confirmText: options.confirmText || 'Confirm',
      cancelText: options.cancelText || 'Cancel',
      danger: Boolean(options.danger),
      onConfirm: options.onConfirm,
      onCancel: options.onCancel
    });
  }

  global.Modal = { open: open, confirm: confirm, close: close };
})(window);