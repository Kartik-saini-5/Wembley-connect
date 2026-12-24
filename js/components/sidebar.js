(function (global) {
  'use strict';
  var ROOT = '../../';

  var ADMIN_LINKS = [
    { href: ROOT + 'pages/admin/dashboard.html', label: 'Dashboard', icon: 'icon-home' },
    { href: ROOT + 'pages/admin/people-management.html', label: 'People Management', icon: 'icon-users' },
    { href: ROOT + 'pages/admin/academic-management.html', label: 'Academic Management', icon: 'icon-academics' },
    { href: ROOT + 'pages/admin/finance-exams.html', label: 'Finance & Exams', icon: 'icon-finance' },
    { href: ROOT + 'pages/admin/staff-operations.html', label: 'Staff Operations', icon: 'icon-staff' },
    { section: 'Staff Connect' },
    { href: ROOT + 'pages/staff/staff-connect.html', label: 'General Staff Group', icon: 'icon-chat' },
    { href: ROOT + 'pages/staff/substitutions.html', label: 'Period Substitutions', icon: 'icon-timetable' },
    { href: ROOT + 'pages/staff/student-concerns.html', label: 'Student Concerns', icon: 'icon-shield' },
    { href: ROOT + 'pages/admin/settings-reports.html', label: 'Settings & Reports', icon: 'icon-settings' }
  ];

  var STAFF_LINKS = [
    { href: ROOT + 'pages/staff/staff-connect.html', label: 'General Staff Group', icon: 'icon-chat' },
    { href: ROOT + 'pages/staff/substitutions.html', label: 'Period Substitutions', icon: 'icon-timetable' },
    { href: ROOT + 'pages/staff/student-concerns.html', label: 'Student Concerns', icon: 'icon-shield' },
    { section: 'Return' },
    { href: ROOT + 'pages/admin/dashboard.html', label: 'Admin Dashboard', icon: 'icon-back' }
  ];

  function isActivePath(href) {
    var cur = window.location.pathname.replace(/\/+$/, '');
    var clean = href.replace(/^\.\.\/\.\.\//, '').replace(/\/+$/, '');
    if (!clean) return false;
    return cur.slice(-clean.length) === clean;
  }

  function mountSidebar(el) {
    var portal = el.dataset.portal || 'admin';
    var links = portal === 'staff' ? STAFF_LINKS : ADMIN_LINKS;
    var badge = portal === 'staff' ? 'Staff Connect' : 'Admin Portal';

    var backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    backdrop.hidden = true;

    var navHTML = '';
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.section) {
        navHTML += '<div class="sidebar-section-label">' + link.section + '</div>';
      } else {
        var active = isActivePath(link.href) ? ' active' : '';
        navHTML += '<a class="nav-item' + active + '" href="' + link.href + '">' +
          '<svg class="icon"><use href="#' + link.icon + '"></use></svg>' +
          '<span>' + link.label + '</span></a>';
      }
    }

    el.innerHTML =
      '<aside class="sidebar" aria-label="' + badge + ' navigation">' +
        '<div class="sidebar-brand">' +
          '<img src="' + ROOT + 'assets/logo/favicon.png" alt="" width="40" height="40" onerror="this.style.display=\'none\'">' +
          '<div style="min-width:0"><div class="truncate">Wembley Connect</div>' +
          '<div class="text-xs" style="opacity:.75;font-weight:400">' + badge + '</div></div>' +
        '</div>' +
        '<nav class="sidebar-nav">' +
          '<div class="sidebar-section-label">Main Menu</div>' +
          navHTML +
        '</nav>' +
        '<div class="sidebar-footer">' +
          '<button type="button" class="btn btn-ghost btn-block" data-sidebar-theme style="color:rgba(255,255,255,.88);margin-bottom:6px">' +
            '<svg class="icon"><use href="#icon-palette"></use></svg><span>Switch Theme</span>' +
          '</button>' +
          '<button type="button" class="btn btn-ghost btn-block" data-sidebar-close style="color:rgba(255,255,255,.75)">' +
            '<svg class="icon"><use href="#icon-close"></use></svg><span>Close Menu</span>' +
          '</button>' +
        '</div>' +
      '</aside>';

    el.appendChild(backdrop);

    var sidebarEl = el.querySelector('.sidebar');
    function open() { sidebarEl.classList.add('open'); backdrop.hidden = false; }
    function close() { sidebarEl.classList.remove('open'); backdrop.hidden = true; }
    function toggle() { if (sidebarEl.classList.contains('open')) close(); else open(); }

    var themeBtn = el.querySelector('[data-sidebar-theme]');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        if (window.innerWidth < 1024) close();
        if (global.Navbar && global.Navbar.openThemePicker) global.Navbar.openThemePicker();
      });
    }

    el.querySelector('[data-sidebar-close]').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    var items = el.querySelectorAll('.nav-item');
    for (var j = 0; j < items.length; j++) {
      items[j].addEventListener('click', function () {
        if (window.innerWidth < 1024) close();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebarEl.classList.contains('open')) close();
    });

    el.toggle = toggle;
    el.open = open;
    el.close = close;
  }

  global.Sidebar = {
    mountAll: function () {
      if (global.Navbar && global.Navbar.fixIcons) global.Navbar.fixIcons();
      var nodes = document.querySelectorAll('[data-component="sidebar"]');
      for (var i = 0; i < nodes.length; i++) mountSidebar(nodes[i]);
      if (global.Navbar && global.Navbar.fixIcons) global.Navbar.fixIcons();
    }
  };
})(window);