(function (global) {
  'use strict';
  var ROOT = '../../';
  var THEME_KEY = 'wembley:portal-theme';
  var AUTH_THEME_KEY = 'wembley:auth-theme';
  var SESSION_KEY = 'wembley:session';

  function iconUrl(n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; }

  /* ---------- Inline SVG Sprite (Spck WebView safe) ---------- */
  function injectInlineSprite() {
    if (document.getElementById('wc-inline-sprite')) return;
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.id = 'wc-inline-sprite';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.overflow = 'hidden';

    var symbols = {
      'icon-home': '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
      'icon-diary': '<path d="M4 4h13a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
      'icon-homework': '<path d="M9 11l2 2 4-4"/><path d="M5 3h14v18H5z"/><path d="M9 17h6"/>',
      'icon-attendance': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/><path d="M9 15l2 2 4-4"/>',
      'icon-timetable': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h3M13 14h3M8 18h3M13 18h3"/>',
      'icon-notice': '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
      'icon-records': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8M8 9h2"/>',
      'icon-chat': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      'icon-profile': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      'icon-users': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M17.5 14.5a5.5 5.5 0 0 1 4 5.5"/>',
      'icon-academics': '<path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
      'icon-finance': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
      'icon-staff': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      'icon-settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      'icon-reports': '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
      'icon-menu': '<path d="M3 6h18M3 12h18M3 18h18"/>',
      'icon-close': '<path d="M18 6L6 18M6 6l12 12"/>',
      'icon-plus': '<path d="M12 5v14M5 12h14"/>',
      'icon-edit': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
      'icon-trash': '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
      'icon-check': '<path d="M20 6L9 17l-5-5"/>',
      'icon-alert': '<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17h.01"/>',
      'icon-clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      'icon-bell': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
      'icon-lock': '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
      'icon-logout': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
      'icon-sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      'icon-moon': '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
      'icon-search': '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
      'icon-filter': '<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>',
      'icon-upload': '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
      'icon-download': '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
      'icon-send': '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
      'icon-back': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
      'icon-more': '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
      'icon-shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
      'icon-refresh': '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
      'icon-calendar': '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
      'icon-book': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5V21h16"/>',
      'icon-exam': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 14l2 2 4-4"/>',
      'icon-fee': '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6M12 15v3"/>',
      'icon-receipt': '<path d="M6 2h12v20l-2-1.5L14 22l-2-1.5L10 22l-2-1.5L6 22V2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
      'icon-megaphone': '<path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M14 8a4 4 0 0 1 0 8"/><path d="M18 5a8 8 0 0 1 0 14"/>',
      'icon-pin': '<path d="M12 17v5"/><path d="M9 3h6l1 7 3 3H5l3-3 1-7z"/>',
      'icon-group': '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M7 21a5 5 0 0 1 10 0"/><path d="M1.5 19a4 4 0 0 1 4-3"/><path d="M22.5 19a4 4 0 0 0-4-3"/>',
      'icon-arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
      'icon-chevron-down': '<path d="M6 9l6 6 6-6"/>',
      'icon-user-check': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11l2 2 4-4"/>',
      'icon-user-x': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 8l5 5M22 8l-5 5"/>',
      'icon-palette': '<path d="M12 2a10 10 0 0 0 0 20 2.5 2.5 0 0 0 2-4 2.5 2.5 0 0 1 2-4h2a4 4 0 0 0 4-4c0-4.4-4.5-8-10-8z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/><circle cx="17.5" cy="11" r="1"/>',
      'icon-crown': '<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7z"/><path d="M5 19h14"/>',
      'icon-sparkles': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
      'icon-check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>'
    };

    var defs = document.createElementNS(svgNS, 'defs');
    Object.keys(symbols).forEach(function (id) {
      var sym = document.createElementNS(svgNS, 'symbol');
      sym.setAttribute('id', id);
      sym.setAttribute('viewBox', '0 0 24 24');
      sym.setAttribute('fill', 'none');
      sym.setAttribute('stroke', 'currentColor');
      sym.setAttribute('stroke-width', '2');
      sym.setAttribute('stroke-linecap', 'round');
      sym.setAttribute('stroke-linejoin', 'round');
      sym.innerHTML = symbols[id];
      defs.appendChild(sym);
    });
    svg.appendChild(defs);
    document.body.insertBefore(svg, document.body.firstChild);
  }

  /* Rewrite external SVG <use href="...icon-placeholder.svg#icon-x"> to internal "#icon-x" */
  function fixUseElements(scope) {
    var root = scope || document;
    var uses = root.querySelectorAll ? root.querySelectorAll('use') : [];
    for (var i = 0; i < uses.length; i++) {
      var u = uses[i];
      var href = u.getAttribute('href') || u.getAttribute('xlink:href') || '';
      if (href.indexOf('icon-placeholder.svg#') !== -1) {
        var id = href.split('#')[1];
        if (id) {
          u.setAttribute('href', '#' + id);
          try { u.removeAttribute('xlink:href'); } catch (e) {}
        }
      }
    }
  }

  function startIconObserver() {
    injectInlineSprite();
    fixUseElements(document);
    if (window.MutationObserver && !window.__wcIconObserver) {
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var node = m.addedNodes[j];
              if (node.nodeType === 1) {
                if (node.tagName && node.tagName.toLowerCase() === 'use') fixUseElements(node.parentNode || document);
                else fixUseElements(node);
              }
            }
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      window.__wcIconObserver = observer;
    }
  }

  /* ---------- Theme ---------- */
  function getSavedTheme() {
    var t = null;
    try { t = localStorage.getItem(THEME_KEY) || localStorage.getItem(AUTH_THEME_KEY); } catch (e) {}
    if (t === 'maroon' || t === 'black-gold' || t === 'classic') return t;
    try { var legacy = localStorage.getItem('wembley:theme'); if (legacy === 'dark') return 'black-gold'; } catch (e) {}
    return 'classic';
  }

  function applyPortalTheme(themeId) {
    if (themeId !== 'maroon' && themeId !== 'black-gold') themeId = 'classic';
    var html = document.documentElement;
    if (themeId === 'maroon') html.setAttribute('data-theme', 'maroon');
    else if (themeId === 'black-gold') html.setAttribute('data-theme', 'black-gold');
    else {
      var legacy = null;
      try { legacy = localStorage.getItem('wembley:classic-mode'); } catch (e) {}
      html.setAttribute('data-theme', legacy === 'dark' ? 'dark' : 'light');
    }
    html.setAttribute('data-portal-theme', themeId);
    try {
      localStorage.setItem(THEME_KEY, themeId);
      localStorage.setItem(AUTH_THEME_KEY, themeId);
    } catch (e) {}
    return themeId;
  }

  function initTheme() {
    var saved = getSavedTheme();
    applyPortalTheme(saved);
    return saved;
  }

  /* ---------- Session & Role Guard ---------- */
  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.clear();
    } catch (e) {}
  }

  function enforcePortalAccess() {
    if (window.__wcGuardChecked) return true;
    var portal = document.body && document.body.dataset ? document.body.dataset.portal : '';
    if (!portal) return true;
    if (window.location.pathname.indexOf('/pages/auth/') !== -1) return true;

    var session = getSession();
    if (!session || !session.role) {
      var login = portal === 'admin' ? '../auth/admin-login.html' : portal === 'student' ? '../auth/student-login.html' : '../auth/teacher-login.html';
      window.location.replace(login);
      return false;
    }
    var role = session.role;
    var allowed = portal === 'admin' ? ['admin'] : portal === 'student' ? ['student'] : ['teacher', 'admin'];
    if (allowed.indexOf(role) === -1) {
      if (global.Toast) global.Toast.error('Access denied: ' + role + ' cannot open ' + portal + ' portal');
      var dest = role === 'admin' ? '../admin/dashboard.html' : role === 'teacher' ? '../teacher/dashboard.html' : '../student/dashboard.html';
      setTimeout(function () { window.location.replace(dest); }, 650);
      return false;
    }
    return true;
  }

  /* ---------- Theme Picker ---------- */
  var THEMES = [
    { id: 'classic', label: 'Classic Wembley', sub: 'Navy · Orange / Emerald / Purple', swatch: 'swatch-classic' },
    { id: 'maroon', label: 'Maroon Burgundy', sub: 'Burgundy · Champagne Gold', swatch: 'swatch-maroon' },
    { id: 'black-gold', label: 'Black & Gold', sub: 'Obsidian · Metallic Gold', swatch: 'swatch-blackgold' }
  ];
  var pickerEl = null;

  function getPortalConfig(portal) {
    var map = {
      student: { label: 'Student', home: ROOT + 'pages/student/dashboard.html' },
      teacher: { label: 'Teacher', home: ROOT + 'pages/teacher/dashboard.html' },
      admin: { label: 'Admin', home: ROOT + 'pages/admin/dashboard.html' },
      staff: { label: 'Staff Connect', home: ROOT + 'pages/staff/staff-connect.html' }
    };
    return map[portal] || map.student;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function closeThemePicker() {
    if (pickerEl && pickerEl.parentNode) pickerEl.parentNode.removeChild(pickerEl);
    pickerEl = null;
  }

  function openThemePicker() {
    if (pickerEl) { closeThemePicker(); return; }
    var active = getSavedTheme();
    pickerEl = document.createElement('div');
    pickerEl.className = 'theme-picker';
    pickerEl.setAttribute('role', 'dialog');
    pickerEl.setAttribute('aria-label', 'Choose Theme');

    pickerEl.innerHTML =
      '<div class="theme-picker-head"><span>Choose Theme</span>' +
        '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-close-picker aria-label="Close theme picker">' +
          '<svg class="icon icon-sm"><use href="#icon-close"></use></svg>' +
        '</button>' +
      '</div>' +
      THEMES.map(function (t) {
        var isActive = t.id === active;
        return '<button type="button" class="theme-option ' + (isActive ? 'active' : '') + '" data-theme-pick="' + t.id + '">' +
          '<span class="theme-option-swatch ' + t.swatch + '"></span>' +
          '<span class="theme-option-text">' +
            '<span class="theme-option-title">' + t.label + '</span>' +
            '<span class="theme-option-sub">' + t.sub + '</span>' +
          '</span>' +
          '<span class="theme-option-check"><svg class="icon"><use href="#icon-check"></use></svg></span>' +
        '</button>';
      }).join('');

    document.body.appendChild(pickerEl);

    pickerEl.querySelector('[data-close-picker]').addEventListener('click', closeThemePicker);
    var opts = pickerEl.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < opts.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-theme-pick');
          applyPortalTheme(id);
          closeThemePicker();
          updateThemeButtons();
          var t = THEMES.filter(function (x) { return x.id === id; })[0];
          if (global.Toast && t) global.Toast.info(t.label + ' theme applied');
        });
      })(opts[i]);
    }
  }

  function updateThemeButtons() {
    var btns = document.querySelectorAll('[data-navbar-theme]');
    var active = getSavedTheme();
    var found = THEMES.filter(function (x) { return x.id === active; })[0];
    for (var i = 0; i < btns.length; i++) {
      var labelEl = btns[i].querySelector('.theme-switch-text');
      if (labelEl && found) {
        labelEl.textContent = found.id === 'classic' ? 'Theme' : found.id === 'maroon' ? 'Maroon' : 'Gold';
      }
    }
  }

  document.addEventListener('click', function (e) {
    if (!pickerEl) return;
    if (e.target.closest('.theme-picker')) return;
    if (e.target.closest('[data-navbar-theme]')) return;
    closeThemePicker();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeThemePicker(); });

  /* ---------- Navbar Render ---------- */
  function renderNavbar(el) {
    var portal = el.dataset.portal || document.body.dataset.portal || 'student';
    var title = el.dataset.title || 'Wembley Connect';
    var showMenu = el.dataset.showMenu === 'true';
    var showUser = el.dataset.showUser !== 'false';
    var showLogout = el.dataset.showLogout !== 'false';
    var config = getPortalConfig(portal);
    var session = getSession();
    var displayName = session && session.name ? session.name : 'User';

    el.innerHTML =
      '<header class="navbar" role="banner">' +
        '<div class="flex items-center gap-2" style="min-width:0">' +
          (showMenu ? '<button type="button" class="btn btn-icon btn-ghost" data-navbar-menu aria-label="Open menu"><svg class="icon"><use href="#icon-menu"></use></svg></button>' : '') +
          '<a class="navbar-brand" href="' + config.home + '">' +
            '<img src="' + ROOT + 'assets/logo/favicon.png" alt="" width="32" height="32" onerror="this.style.display=\'none\'">' +
            '<span class="navbar-brand-name">' + escapeHtml(title) + '</span>' +
          '</a>' +
        '</div>' +
        '<div class="navbar-actions">' +
          '<span class="badge badge-accent" data-navbar-role>' + escapeHtml(config.label) + '</span>' +
          '<button type="button" class="theme-switch-btn" data-navbar-theme aria-label="Change Theme" title="Change Theme">' +
            '<span class="theme-switch-ring"><svg class="icon"><use href="#icon-palette"></use></svg></span>' +
            '<span class="theme-switch-text">Theme</span>' +
          '</button>' +
          (showUser ? '<div class="navbar-user" data-navbar-user>' +
            '<span class="avatar avatar-sm" data-navbar-avatar aria-hidden="true">' + escapeHtml((displayName || 'U').slice(0, 2).toUpperCase()) + '</span>' +
            '<span class="sr-only" data-navbar-username>' + escapeHtml(displayName) + '</span>' +
          '</div>' : '') +
          (showLogout ? '<button type="button" class="btn btn-icon btn-ghost" data-navbar-logout aria-label="Log out" title="Log out"><svg class="icon"><use href="#icon-logout"></use></svg></button>' : '') +
        '</div>' +
      '</header>';

    var menuBtn = el.querySelector('[data-navbar-menu]');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        el.dispatchEvent(new CustomEvent('wembley:menu-toggle', { bubbles: true }));
        var sidebar = document.querySelector('[data-component="sidebar"]');
        if (sidebar && typeof sidebar.toggle === 'function') sidebar.toggle();
      });
    }
    var themeBtn = el.querySelector('[data-navbar-theme]');
    if (themeBtn) themeBtn.addEventListener('click', function (e) { e.stopPropagation(); openThemePicker(); });
    var logoutBtn = el.querySelector('[data-navbar-logout]');
    if (logoutBtn) logoutBtn.addEventListener('click', function () {
      clearSession();
      el.dispatchEvent(new CustomEvent('wembley:logout', { bubbles: true }));
    });

    if (session) {
      global.Navbar.setUser({ fullName: session.name || 'User', roleLabel: session.loginId || config.label });
    }
    updateThemeButtons();
  }

  global.Navbar = {
    initTheme: initTheme,
    applyPortalTheme: applyPortalTheme,
    openThemePicker: openThemePicker,
    getSession: getSession,
    clearSession: clearSession,
    enforcePortalAccess: enforcePortalAccess,
    fixIcons: function () { injectInlineSprite(); fixUseElements(document); },
    mountAll: function () {
      injectInlineSprite();
      fixUseElements(document);
      startIconObserver();
      if (!enforcePortalAccess()) return;
      var nodes = document.querySelectorAll('[data-component="navbar"]');
      for (var i = 0; i < nodes.length; i++) renderNavbar(nodes[i]);
    },
    setUser: function (opts) {
      opts = opts || {};
      var fullName = opts.fullName || '';
      var roleLabel = opts.roleLabel || '';
      var nameEl = document.querySelector('[data-navbar-username]');
      var avatarEl = document.querySelector('[data-navbar-avatar]');
      var roleEl = document.querySelector('[data-navbar-role]');
      if (nameEl) nameEl.textContent = fullName || 'User';
      if (avatarEl) {
        var parts = String(fullName || '?').trim().split(/\s+/);
        avatarEl.textContent = parts.length > 1
          ? (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
          : (parts[0] || '?').slice(0, 2).toUpperCase();
      }
      if (roleEl && roleLabel) roleEl.textContent = roleLabel;
    }
  };
})(window);