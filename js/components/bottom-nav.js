(function(global) {
  'use strict';
  var ROOT = '../../';
  
  var STUDENT_LINKS = [
    { href: ROOT + 'pages/student/dashboard.html', label: 'Home', icon: 'icon-home' },
    { href: ROOT + 'pages/student/diary.html', label: 'Diary', icon: 'icon-diary' },
    { href: ROOT + 'pages/student/attendance.html', label: 'Attendance', icon: 'icon-attendance' },
    { href: ROOT + 'pages/student/timetable.html', label: 'Timetable', icon: 'icon-timetable' },
    { href: ROOT + 'pages/student/profile.html', label: 'Profile', icon: 'icon-profile' }
  ];
  
  var TEACHER_LINKS = [
    { href: ROOT + 'pages/teacher/dashboard.html', label: 'Home', icon: 'icon-home' },
    { href: ROOT + 'pages/teacher/attendance.html', label: 'Attendance', icon: 'icon-attendance' },
    { href: ROOT + 'pages/teacher/academic-publishing.html', label: 'Publish', icon: 'icon-homework' },
    { href: ROOT + 'pages/staff/staff-connect.html', label: 'Staff', icon: 'icon-chat' },
    { href: ROOT + 'pages/teacher/timetable.html', label: 'Timetable', icon: 'icon-timetable' }
  ];
  
  function isActive(href) {
    var cur = window.location.pathname.replace(/\/+$/, '');
    var clean = href.replace(/^\.\.\/\.\.\//, '').replace(/\/+$/, '');
    return cur.indexOf(clean) !== -1;
  }
  
  function mountBottomNav(el) {
    var portal = el.dataset.portal || document.body.dataset.portal || 'student';
    var links = portal === 'teacher' ? TEACHER_LINKS : STUDENT_LINKS;
    var html = '';
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      var active = isActive(l.href) ? ' active' : '';
      html += '<a class="bottom-nav-item' + active + '" href="' + l.href + '">' +
        '<svg class="icon" aria-hidden="true"><use href="#' + l.icon + '"></use></svg>' +
        '<span>' + l.label + '</span></a>';
    }
    el.innerHTML = '<nav class="bottom-nav" aria-label="Primary navigation">' + html + '</nav>';
  }
  
  global.BottomNav = {
    mountAll: function() {
      if (global.Navbar && global.Navbar.fixIcons) global.Navbar.fixIcons();
      var nodes = document.querySelectorAll('[data-component="bottom-nav"]');
      for (var i = 0; i < nodes.length; i++) mountBottomNav(nodes[i]);
      if (global.Navbar && global.Navbar.fixIcons) global.Navbar.fixIcons();
    }
  };
})(window);