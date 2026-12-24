(function (global) {
  var ROOT = '../../';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function mount(root) {
    if (!root) return;
    var activeTab = 'General Staff Group';

    function render() {
      var messages = global.StaffRealtime ? StaffRealtime.loadMessages() : [];
      var announcements = global.StaffRealtime ? StaffRealtime.loadAnnouncements() : [];
      var unread = global.StaffRealtime ? StaffRealtime.getUnread() : 0;

      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Staff Connect</h1><p class="page-subtitle">Private — Teachers & Admin only</p></div>' +
          '<span class="private-badge"><svg class="icon icon-sm"><use href="' + icon('icon-lock') + '"></use></svg>Staff Only</span>' +
        '</div>' +

        '<div class="private-banner">' +
          '<svg class="icon icon-sm"><use href="' + icon('icon-shield') + '"></use></svg>' +
          'Students have zero access. Sensitive concerns yahan post na karein — Student Concerns module use karein.' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="tabs">' +
            '<button type="button" class="tab-btn ' + (activeTab === 'General Staff Group' ? 'active' : '') + '" data-tab="General Staff Group">General Staff Group ' + (unread > 0 ? '<span class="unread-dot">' + unread + '</span>' : '') + '</button>' +
            '<button type="button" class="tab-btn ' + (activeTab === 'Announcements' ? 'active' : '') + '" data-tab="Announcements">Announcements</button>' +
          '</div>' +
          '<div id="staffTabContent"></div>' +
        '</div>' +

        '<div class="teacher-actions-grid">' +
          '<a class="teacher-action-card" href="substitutions.html">' +
            '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-timetable') + '"></use></svg></div>' +
            '<div class="teacher-action-title">Period Substitutions</div>' +
            '<div class="teacher-action-sub">Request / assign substitutes</div>' +
          '</a>' +
          '<a class="teacher-action-card" href="student-concerns.html">' +
            '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-shield') + '"></use></svg></div>' +
            '<div class="teacher-action-title">Student Concerns</div>' +
            '<div class="teacher-action-sub">Restricted reporting & follow-up</div>' +
          '</a>' +
          '<a class="teacher-action-card" href="../teacher/dashboard.html">' +
            '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-home') + '"></use></svg></div>' +
            '<div class="teacher-action-title">Teacher Dashboard</div>' +
            '<div class="teacher-action-sub">Classes, attendance & publishing</div>' +
          '</a>' +
          '<a class="teacher-action-card" href="../admin/dashboard.html">' +
            '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-users') + '"></use></svg></div>' +
            '<div class="teacher-action-title">Admin Portal</div>' +
            '<div class="teacher-action-sub">Administrative overview</div>' +
          '</a>' +
        '</div>';

      var tabBody = root.querySelector('#staffTabContent');
      if (activeTab === 'General Staff Group') {
        tabBody.innerHTML = global.StaffGroupChat.renderHTML(messages) + global.StaffGroupChat.renderComposer();
        global.StaffGroupChat.bind(root, function () { render(); });
        var chatList = root.querySelector('#staffChatList');
        if (chatList) chatList.scrollTop = chatList.scrollHeight;
      } else {
        tabBody.innerHTML = global.StaffAnnouncements.renderHTML(announcements);
        global.StaffAnnouncements.bind(root, function () { render(); });
      }

      var tabs = root.querySelectorAll('[data-tab]');
      for (var i = 0; i < tabs.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            activeTab = btn.getAttribute('data-tab');
            if (activeTab === 'General Staff Group' && global.StaffRealtime) StaffRealtime.setUnread(0);
            render();
          });
        })(tabs[i]);
      }
    }

    render();
    if (global.StaffRealtime) {
      StaffRealtime.subscribe(function () { render(); });
    }
  }

  global.StaffConnect = { mount: mount };
})(window);