(function (global) {
  var ROOT = '../../';
  function iconUrl(n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; }
  var OPS_URL = ROOT + 'pages/admin/staff-operations.html?publish=1';

  var AUDIT_KEY = 'wc_admin_audit_v1';
  var OPS_KEY = 'wc_admin_ops_v1';

  function cloneDefaultOps() {
    return {
      staffAttendance: { present: 40, absent: 2, leave: 1 },
      substitutions: [
        { id: 1, cls: 'Class 9-B', section: 'B', period: 'Period 4', subject: 'Mathematics', teacher: 'Mr. Verma', date: '16 Dec 2025', reason: 'Medical appointment', status: 'Pending', substitute: '—' },
        { id: 2, cls: 'Class 10-A', section: 'A', period: 'Period 2', subject: 'English', teacher: 'Mrs. Sharma', date: '16 Dec 2025', reason: 'Official duty', status: 'Assigned', substitute: 'Mrs. Gupta' }
      ],
      concerns: [],
      notices: [
        { id: 1, title: 'Parent-Teacher Meeting — 20 Dec 2025', scope: 'School-wide', body: 'PTM will be held on Saturday, 20 December 2025 from 9:00 AM to 12:00 PM.', pinned: true, date: '15 Dec 2025' },
        { id: 2, title: 'Winter Vacation — 25 Dec to 1 Jan', scope: 'School-wide', body: 'School will remain closed for winter vacation from 25 December 2025 to 1 January 2026.', pinned: false, date: '12 Dec 2025' }
      ]
    };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function todayLabel() {
    return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function normalizeOps(raw) {
    var def = cloneDefaultOps();
    if (!raw || typeof raw !== 'object') return def;
    var data = {};
    data.staffAttendance = (raw.staffAttendance && typeof raw.staffAttendance === 'object')
      ? { present: Number(raw.staffAttendance.present) || 0, absent: Number(raw.staffAttendance.absent) || 0, leave: Number(raw.staffAttendance.leave) || 0 }
      : def.staffAttendance;
    data.substitutions = Array.isArray(raw.substitutions) ? raw.substitutions : def.substitutions;
    data.concerns = Array.isArray(raw.concerns) ? raw.concerns : def.concerns;
    data.notices = Array.isArray(raw.notices) ? raw.notices : def.notices;
    data.notices = data.notices.map(function (n, idx) {
      return {
        id: n && n.id ? n.id : Date.now() + idx,
        title: n && n.title ? String(n.title) : 'Notice',
        body: n && n.body ? String(n.body) : '',
        scope: n && n.scope ? String(n.scope) : 'School-wide',
        pinned: !!(n && n.pinned),
        date: n && n.date ? String(n.date) : todayLabel()
      };
    });
    return data;
  }

  function loadOps() {
    var raw = null;
    try {
      var s = localStorage.getItem(OPS_KEY);
      if (s) raw = JSON.parse(s);
    } catch (e) {}
    var data = normalizeOps(raw);
    try { localStorage.setItem(OPS_KEY, JSON.stringify(data)); } catch (e) {}
    return data;
  }

  function getAudit() {
    try {
      var raw = localStorage.getItem(AUDIT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      { ts: '16 Dec 2025 · 10:15 AM', actor: 'Admin', action: 'result.published', entity: 'Mid-Term 2025', details: 'Class 10 results published' },
      { ts: '16 Dec 2025 · 09:40 AM', actor: 'Admin', action: 'user.provisioned', entity: 'STU-2025-0024', details: 'New student account created' },
      { ts: '16 Dec 2025 · 09:20 AM', actor: 'Admin', action: 'substitution.assigned', entity: 'SUB #12', details: 'Class 10-A Period 2 → Mrs. Gupta' },
      { ts: '15 Dec 2025 · 04:05 PM', actor: 'Accounts', action: 'fee.paid', entity: 'STU-2025-0024', details: 'Term 2 receipt marked Paid' }
    ];
  }

  function getCounts() {
    var students = 640, teachers = 42, attendance = 94, pendingQueries = 5;
    try {
      var people = JSON.parse(localStorage.getItem('wc_admin_people_v1') || '[]');
      if (Array.isArray(people) && people.length) {
        var st = people.filter(function (p) { return p.role === 'Student' && p.status === 'Active'; }).length;
        var tc = people.filter(function (p) { return p.role === 'Teacher' && p.status === 'Active'; }).length;
        students = Math.max(students, 635 + st);
        teachers = Math.max(42, 36 + tc);
      }
      var ops = loadOps();
      pendingQueries = (ops.concerns || []).filter(function (c) { return c.status !== 'Resolved'; }).length + 3;
    } catch (e) {}
    return { students: students, teachers: teachers, attendance: attendance, pendingQueries: pendingQueries };
  }

  function animateCounter(el, target, suffix) {
    var start = performance.now();
    var duration = 650;
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (suffix || '');
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function mount(root) {
    if (!root) return;
    var counts = getCounts();
    var ops = loadOps();
    var months = [
      { m: 'Jul', pct: 92 }, { m: 'Aug', pct: 88 }, { m: 'Sep', pct: 95 },
      { m: 'Oct', pct: 90 }, { m: 'Nov', pct: 86 }, { m: 'Dec', pct: 94, accent: true }
    ];
    var audit = getAudit().slice(0, 5);
    var pendingSubs = ops.substitutions.filter(function (s) { return s.status === 'Pending' || s.status === 'Assigned'; }).slice(0, 4);
    var notices = ops.notices.slice(0, 4);
    var dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

    root.innerHTML =
      '<section class="admin-hero">' +
        '<div>' +
          '<div class="admin-hero-title">Good morning, Administrator</div>' +
          '<div class="admin-hero-sub">Wembley Academy, Khatauli · Session 2025–26 · Nursery to Class 12</div>' +
          '<div class="admin-hero-pills">' +
            '<a class="admin-hero-pill" href="' + ROOT + 'pages/admin/people-management.html">+ Add Student / Teacher</a>' +
            '<a class="admin-hero-pill" href="' + OPS_URL + '">Publish Notice</a>' +
            '<a class="admin-hero-pill" href="' + ROOT + 'pages/admin/finance-exams.html">Create Exam</a>' +
            '<a class="admin-hero-pill" href="' + ROOT + 'pages/admin/settings-reports.html">Reports & Audit</a>' +
          '</div>' +
        '</div>' +
        '<div class="admin-hero-date"><strong>' + dateStr + '</strong><span>Admin Portal · Secure</span></div>' +
      '</section>' +

      '<section class="kpi-grid stagger">' +
        '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon"><svg class="icon"><use href="' + iconUrl('icon-users') + '"></use></svg></div><span class="kpi-delta">+12 this month</span></div><div class="kpi-value" data-count="' + counts.students + '">0</div><div class="kpi-label">Total Students (Nursery–12)</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon green"><svg class="icon"><use href="' + iconUrl('icon-staff') + '"></use></svg></div><span class="kpi-delta">Active</span></div><div class="kpi-value" data-count="' + counts.teachers + '">0</div><div class="kpi-label">Teachers & Staff</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon orange"><svg class="icon"><use href="' + iconUrl('icon-attendance') + '"></use></svg></div><span class="kpi-delta">Today</span></div><div class="kpi-value" data-count="' + counts.attendance + '" data-suffix="%">0%</div><div class="kpi-label">Today\'s Attendance</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon blue"><svg class="icon"><use href="' + iconUrl('icon-chat') + '"></use></svg></div><span class="kpi-delta warn">' + counts.pendingQueries + ' open</span></div><div class="kpi-value" data-count="' + counts.pendingQueries + '">0</div><div class="kpi-label">Pending Queries / Concerns</div></div>' +
      '</section>' +

      '<section class="grid grid-2 mb-4">' +
        '<div class="card"><div class="card-header"><div class="card-title">Monthly Attendance Overview</div><span class="text-xs text-muted">Jul – Dec 2025</span></div>' +
          '<div class="chart-bars">' +
            months.map(function (x) {
              return '<div class="chart-col ' + (x.accent ? 'accent' : '') + '"><span class="chart-pct">' + x.pct + '%</span><div class="chart-track"><div class="chart-fill" data-h="' + x.pct + '" style="height:0%"></div></div><span class="chart-label">' + x.m + '</span></div>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="card"><div class="card-header"><div class="card-title">Attendance Health</div><span class="badge badge-success">On Track</span></div>' +
          '<div class="donut-wrap"><div class="donut" style="--pct:' + counts.attendance + '"><div class="donut-center">' + counts.attendance + '%<small>Average</small></div></div>' +
          '<div class="flex-1 stack-sm text-sm"><div class="flex justify-between"><span>Present Today</span><strong class="text-success">94%</strong></div><div class="flex justify-between"><span>Absent</span><strong class="text-danger">4%</strong></div><div class="flex justify-between"><span>Late / Leave</span><strong class="text-warning">2%</strong></div><div class="flex justify-between"><span>Classes Covered</span><strong>Nursery – 12</strong></div></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="grid grid-2 mb-4">' +
        '<div class="card"><div class="card-header"><div class="card-title">Quick Actions</div></div><div class="grid grid-2 gap-2">' +
          '<a class="btn btn-primary" href="' + ROOT + 'pages/admin/people-management.html">+ Add Student / Teacher</a>' +
          '<a class="btn btn-outline" href="' + OPS_URL + '">Publish Notice</a>' +
          '<a class="btn btn-outline" href="' + ROOT + 'pages/admin/staff-operations.html">Review Substitutions</a>' +
          '<a class="btn btn-outline" href="' + ROOT + 'pages/admin/settings-reports.html">Generate Reports</a>' +
        '</div></div>' +
        '<div class="card"><div class="card-header"><div class="card-title">Pending Substitutions</div><a class="link text-xs" href="' + ROOT + 'pages/admin/staff-operations.html">Manage</a></div>' +
          (pendingSubs.length ? pendingSubs.map(function (s) {
            return '<div class="list-item"><div class="list-item-icon"><svg class="icon"><use href="' + iconUrl('icon-clock') + '"></use></svg></div><div class="list-item-content"><div class="list-item-title">' + esc(s.cls) + ' · ' + esc(s.period) + ' · ' + esc(s.teacher) + '</div><div class="list-item-subtitle">' + esc(s.reason) + '</div></div><span class="badge ' + (s.status === 'Assigned' ? 'badge-success' : 'badge-warning') + '">' + esc(s.status) + '</span></div>';
          }).join('') : '<div class="empty-state"><div class="empty-state-text">No pending substitutions.</div></div>') +
        '</div>' +
      '</section>' +

      '<section class="grid grid-2">' +
        '<div class="card"><div class="card-header"><div class="card-title">Recent Activity</div><a class="link text-xs" href="' + ROOT + 'pages/admin/settings-reports.html">View Audit Logs</a></div>' +
          '<div class="activity-list">' +
            audit.map(function (a) {
              return '<div class="activity-item"><span class="activity-dot"></span><div><div class="activity-title">' + esc(a.details) + '</div><div class="activity-meta">' + esc(a.actor) + ' · ' + esc(a.action) + ' · ' + esc(a.ts) + '</div></div></div>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<div class="card-title">School Notice Board 2</div>' +
            '<a class="btn btn-primary btn-sm" href="' + OPS_URL + '">+ Publish</a>' +
          '</div>' +
          '<div class="notice-board-list">' +
            (notices.length ? notices.map(function (n) {
              return '<div class="notice-board-item">' +
                '<div class="flex items-center gap-2 flex-wrap">' +
                  (n.pinned ? '<span class="badge badge-danger">Pinned</span>' : '') +
                  '<span class="badge badge-primary">' + esc(n.scope) + '</span>' +
                  '<span class="text-xs text-muted">' + esc(n.date) + '</span>' +
                '</div>' +
                '<div class="notice-board-title mt-2">' + esc(n.title) + '</div>' +
                '<div class="notice-board-meta">' + esc(n.body) + '</div>' +
              '</div>';
            }).join('') : '<div class="empty-state"><div class="empty-state-text">Koi notice publish nahi hua.</div></div>') +
          '</div>' +
        '</div>' +
      '</section>';

    var countEls = root.querySelectorAll('[data-count]');
    for (var i = 0; i < countEls.length; i++) {
      animateCounter(countEls[i], Number(countEls[i].dataset.count || 0), countEls[i].dataset.suffix || '');
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var fills = root.querySelectorAll('.chart-fill');
        for (var k = 0; k < fills.length; k++) {
          fills[k].style.height = fills[k].dataset.h + '%';
        }
      });
    });
  }

  global.AdminDashboard = { mount: mount };
})(window);