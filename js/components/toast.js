(function (global) {
  var ROOT = '../../';
  var CONTAINER_ID = 'wc-toast-container';

  function ensureContainer() {
    var container = document.getElementById(CONTAINER_ID);
    if (!container) {
      container = document.createElement('div');
      container.id = CONTAINER_ID;
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function show(message, options) {
    options = options || {};
    var type = options.type || 'info';
    var title = options.title || '';
    var duration = options.duration !== undefined ? options.duration : 4000;

    var container = ensureContainer();
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var content = document.createElement('div');
    content.className = 'toast-content';
    if (title) {
      var t = document.createElement('div');
      t.className = 'toast-title';
      t.textContent = title;
      content.appendChild(t);
    }
    var m = document.createElement('div');
    m.className = title ? 'toast-message' : '';
    m.textContent = String(message == null ? '' : message);
    content.appendChild(m);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close btn-icon btn-sm';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.innerHTML = '<svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-close"></use></svg>';

    var timeoutId = null;
    function remove() {
      if (timeoutId) clearTimeout(timeoutId);
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }
    closeBtn.addEventListener('click', remove);

    toast.appendChild(content);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    if (duration > 0) timeoutId = setTimeout(remove, duration);
    return { dismiss: remove };
  }

  global.Toast = {
    show: show,
    success: function (msg, title) { return show(msg, { type: 'success', title: title || 'Success' }); },
    error: function (msg, title) { return show(msg, { type: 'error', title: title || 'Error', duration: 6000 }); },
    warning: function (msg, title) { return show(msg, { type: 'warning', title: title || 'Warning', duration: 5000 }); },
    info: function (msg, title) { return show(msg, { type: 'info', title: title || '' }); }
  };
})(window);