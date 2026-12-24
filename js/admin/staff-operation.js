(function (global) {
  var ROOT = '../../';
  var STORE_KEY = 'wc_admin_ops_v1';
  var AUDIT_KEY = 'wc_admin_audit_v1';

  var DEFAULT_OPS = {
    staffAttendance: { present: 40, absent: 2, leave: 1 },
    substitutions: [
      { id: 1, cls: 'Class 9-B', section: 'B', period: 'Period 4', subject: 'Mathematics', teacher: 'Mr. Verma', date: '16 Dec 2025', reason: 'Medical appointment', status: 'Pending', substitute: '—' },
      { id: 2, cls: 'Class 10-A', section: 'A', period: 'Period 2', subject: 'English', teacher: 'Mrs. Sharma', date: '16 Dec 2025', reason: 'Official duty', status: 'Assigned', substitute: 'Mrs. Gupta' }
    ],
    concerns: [
      { id: 1, category: 'Behaviour', cls: 'Class 9-B', student: 'Roll 11', date: '16 Dec 2025', priority: 'High', status: 'Open', description: 'Classroom disruption during Period 3; guardian meeting recommended.', assigned: 'Not assigned', resolution: '' },
      { id: 2, category: 'Academic', cls: 'Class 10-A', student: 'Roll 24', date: '16 Dec 2025', priority: 'Medium', status: 'In Progress', description: 'Repeated difficulty in Mathematics after school hours; requested extra support.', assigned: 'Principal Office', resolution: '' }
    ],
    notices: [
      { id: 1, title: 'Parent-Teacher Meeting — 20 Dec 2025', scope: 'School-wide', body: 'PTM will be held on Saturday, 20 December 2025 from 9:00 AM to 12:00 PM.', pinned: true, date: '15 Dec 2025' },
      { id: 2, title: 'Winter Vacation — 25 Dec to 1 Jan', scope: 'School-wide', body: 'School will remain closed for winter vacation from 25 December 2025 to 1 January 2026.', pinned: false, date: '12 Dec 2025' }
    ]
  };

  var AVAILABLE_TEACHERS = ['Mrs. Gupta', 'Mr. Singh', 'Ms. Khan', 'Dr. Gupta', 'Mr. Yadav'];
  var ADMINS = ['Principal Office', 'Vice Principal', 'Exam Coordinator'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_OPS));
  }

  function todayLabel() {
    return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function normalizeOps(raw) {
    var def = cloneDefault();
    if (!raw || typeof raw !== 'object') return def;

    var data = {};
    data.staffAttendance = (raw.staffAttendance && typeof raw.staffAttendance === 'object')
      ? {
          present: Number(raw.staffAttendance.present) || 0,
          absent: Number(raw.staffAttendance.absent) || 0,
          leave: Number(raw.staffAttendance.leave) || 0
        }
      : def.staffAttendance;

    data.substitutions = Array.isArray(raw.substitutions) ? raw.substitutions : def.substitutions;
    data.concerns = Array.isArray(raw.concerns) ? raw.concerns : def.concerns;
    data.notices = Array.isArray(raw.notices) ? raw.notices : def.notices;

    data.notices = data.notices.map(function (n, idx) {
      return {
        id: n && n.id ? n.id : (Date.now() + idx),
        title: n && n.title ? String(n.title) : 'Notice',
        body: n && n.body ? String(n.body) : '',
        scope: n && n.scope ? String(n.scope) : 'School-wide',
        pinned: !!(n && n.pinned),
        date: n && n.date ? String(n.date) : todayLabel()
      };
    });

    return data;
  }

  function load() {
    var raw = null;
    try {
      var stored = localStorage.getItem(STORE_KEY);
      if (stored) raw = JSON.parse(stored);
    } catch (e) {}
    var data = normalizeOps(raw);
    save(data);
    return data;
  }

  function save(d) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function logAudit(action, entity, details) {
    try {
      var list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      list.unshift({
        ts: new Date().toLocaleString('en-IN'),
        actor: 'Admin',
        action: action,
        entity: entity,
        details: details
      });
      localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (e) {}
  }

  function mount(root) {
    if (!root) return;
    var ops = load();
    var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

    function render() {
      root.innerHTML =
        '<div class="admin-page-head">' +
          '<div><h1 class="page-title">Staff Operations</h1><p class="page-subtitle">Staff attendance, substitutions, student concerns, Notice Board 2 & Staff Connect</p></div>' +
        '</div>' +

        '<div class="grid grid-2 mb-4">' +
          '<div class="card">' +
            '<div class="card-header"><div class="card-title">Staff Attendance — Today</div><button type="button" class="btn btn-outline btn-sm" id="editStaffAttBtn">Update Attendance</button></div>' +
            '<div class="grid grid-3 mb-4">' +
              '<div class="stat-card"><div class="stat-value text-success">' + ops.staffAttendance.present + '</div><div class="stat-label">Present</div></div>' +
              '<div class="stat-card"><div class="stat-value text-danger">' + ops.staffAttendance.absent + '</div><div class="stat-label">Absent</div></div>' +
              '<div class="stat-card"><div class="stat-value text-warning">' + ops.staffAttendance.leave + '</div><div class="stat-label">On Leave</div></div>' +
            '</div>' +
            '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
              '<thead><tr><th>Staff</th><th>Designation</th><th>Status</th></tr></thead><tbody>' +
              '<tr><td data-label="Staff">Mr. Verma</td><td data-label="Designation">Mathematics Teacher</td><td data-label="Status"><span class="badge badge-success">Present</span></td></tr>' +
              '<tr><td data-label="Staff">Mrs. Sharma</td><td data-label="Designation">English Teacher</td><td data-label="Status"><span class="badge badge-warning">On Leave</span></td></tr>' +
              '<tr><td data-label="Staff">Dr. Gupta</td><td data-label="Designation">Science Teacher</td><td data-label="Status"><span class="badge badge-success">Present</span></td></tr>' +
            '</tbody></table></div>' +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header"><div class="card-title">Period Substitution Requests</div><a class="link text-xs" href="' + ROOT + 'pages/staff/substitutions.html">Staff Connect</a></div>' +
            (ops.substitutions.length ? ops.substitutions.map(function (s) {
              return '<article class="card sub-card" style="box-shadow:none">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<span class="badge badge-primary">' + esc(s.cls) + ' · ' + esc(s.period) + '</span>' +
                  '<span class="badge ' + (s.status === 'Assigned' ? 'badge-success' : s.status === 'Completed' ? 'badge-info' : s.status === 'Cancelled' ? 'badge-neutral' : 'badge-warning') + '">' + esc(s.status) + '</span>' +
                '</div>' +
                '<div class="sub-grid">' +
                  '<div><div class="sub-label">Regular Teacher</div><div class="sub-value">' + esc(s.teacher) + '</div></div>' +
                  '<div><div class="sub-label">Subject</div><div class="sub-value">' + esc(s.subject) + '</div></div>' +
                  '<div><div class="sub-label">Reason</div><div class="sub-value">' + esc(s.reason) + '</div></div>' +
                  '<div><div class="sub-label">Substitute</div><div class="sub-value">' + esc(s.substitute) + '</div></div>' +
                '</div>' +
                '<div class="flex gap-2 mt-3 flex-wrap">' +
                  (s.status === 'Pending' ? '<button type="button" class="btn btn-primary btn-sm" data-assign-sub="' + s.id + '">Assign Substitute</button>' : '') +
                  (s.status === 'Assigned' ? '<button type="button" class="btn btn-secondary btn-sm" data-complete-sub="' + s.id + '">Mark Completed</button>' : '') +
                  (['Pending', 'Assigned'].indexOf(s.status) !== -1 ? '<button type="button" class="btn btn-outline btn-sm" data-cancel-sub="' + s.id + '">Cancel</button>' : '') +
                '</div>' +
              '</article>';
            }).join('') : '<div class="empty-state"><div class="empty-state-text">No substitution requests.</div></div>') +
          '</div>' +
        '</div>' +

        '<div class="grid grid-2 mb-4">' +
          '<div class="card">' +
            '<div class="card-header"><div class="card-title">Student Concern Reports</div><a class="link text-xs" href="' + ROOT + 'pages/staff/student-concerns.html">Open Module</a></div>' +
            (ops.concerns.length ? ops.concerns.map(function (c) {
              return '<article class="card concern-card priority-' + String(c.priority || 'Medium').toLowerCase() + '" style="box-shadow:none">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<span class="badge badge-primary">' + esc(c.category) + '</span>' +
                  '<span class="badge ' + (c.priority === 'High' ? 'badge-danger' : c.priority === 'Medium' ? 'badge-warning' : 'badge-info') + '">' + esc(c.priority) + ' Priority</span>' +
                '</div>' +
                '<div class="text-sm font-semibold mt-2">' + esc(c.cls) + ' · ' + esc(c.student) + '</div>' +
                '<p class="text-sm text-muted mt-1">' + esc(c.description) + '</p>' +
                '<div class="entry-meta"><span>Status: ' + esc(c.status) + '</span><span>Assigned: ' + esc(c.assigned) + '</span></div>' +
                '<div class="flex gap-2 mt-3 flex-wrap">' +
                  (c.status !== 'Resolved' ? '<button type="button" class="btn btn-primary btn-sm" data-assign-concern="' + c.id + '">Assign / Update</button>' : '<span class="badge badge-success">Resolved</span>') +
                '</div>' +
              '</article>';
            }).join('') : '<div class="empty-state"><div class="empty-state-text">No concerns logged.</div></div>') +
          '</div>' +

          '<div class="card">' +
            '<div class="card-header"><div class="card-title">Staff Connect — Preview</div><a class="btn btn-primary btn-sm" href="' + ROOT + 'pages/staff/staff-connect.html">Open Staff Connect</a></div>' +
            '<div class="chat-list">' +
              '<div class="chat-bubble-wrap"><span class="chat-meta">Principal · 9:10 AM</span><div class="chat-bubble">Staff meeting today at 3:30 PM in the conference room.</div></div>' +
              '<div class="chat-bubble-wrap"><span class="chat-meta">Mrs. Sharma · 9:18 AM</span><div class="chat-bubble">Noted, Ma\'am. Class 10-A English period adjusted.</div></div>' +
              '<div class="chat-bubble-wrap own"><span class="chat-meta">Admin · 9:25 AM</span><div class="chat-bubble">Substitution assigned for Class 10-A Period 2.</div></div>' +
            '</div>' +
            '<div class="private-badge mt-3"><svg class="icon icon-sm"><use href="' + icon('icon-lock') + '"></use></svg>Students have zero access</div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><div class="card-title"><svg class="icon"><use href="' + icon('icon-megaphone') + '"></use></svg>School-wide Notice Board 2</div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="publishNoticeBtn">+ Publish Notice</button></div>' +
          (ops.notices.length ? ops.notices.map(function (n) {
            return '<div class="notice-board-item">' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                (n.pinned ? '<span class="badge badge-danger">Pinned</span>' : '') +
                '<span class="badge badge-primary">' + esc(n.scope) + '</span>' +
                '<span class="text-xs text-muted">' + esc(n.date) + '</span>' +
              '</div>' +
              '<div class="notice-board-title mt-2">' + esc(n.title) + '</div>' +
              '<div class="notice-board-meta">' + esc(n.body) + '</div>' +
              '<div class="mt-2"><button type="button" class="btn btn-ghost btn-sm" data-del-notice="' + n.id + '">Remove</button></div>' +
            '</div>';
          }).join('') : '<div class="empty-state"><div class="empty-state-text">Koi notice publish nahi hua.</div></div>') +
        '</div>';

      bind();
    }

    function openPublishModal() {
      Modal.open({
        title: 'Publish School Notice (Board 2)',
        bodyHTML:
          '<div class="form-group"><label class="form-label" for="bnTitle">Title <span class="required">*</span></label>' +
            '<input class="form-input" id="bnTitle" placeholder="e.g. Republic Day Celebration" autocomplete="off"></div>' +
          '<div class="form-group"><label class="form-label" for="bnBody">Message <span class="required">*</span></label>' +
            '<textarea class="form-textarea" id="bnBody" placeholder="Write notice details..."></textarea></div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label" for="bnScope">Scope</label><select class="form-select" id="bnScope">' +
              '<option>School-wide</option><option>Class 10-A</option><option>Class 9-B</option><option>Class 12 (Science)</option>' +
            '</select></div>' +
            '<div class="form-group"><label class="form-label" for="bnPin">Pin Notice</label><select class="form-select" id="bnPin">' +
              '<option value="false">No</option><option value="true">Yes (Pinned)</option>' +
            '</select></div>' +
          '</div>',
        confirmText: 'Publish Notice',
        cancelText: 'Cancel',
        onConfirm: function (ctx) {
          var b = ctx.bodyEl;
          var titleEl = b.querySelector('#bnTitle');
          var bodyEl = b.querySelector('#bnBody');
          var scopeEl = b.querySelector('#bnScope');
          var pinEl = b.querySelector('#bnPin');

          var title = titleEl ? titleEl.value.trim() : '';
          var bodyText = bodyEl ? bodyEl.value.trim() : '';
          if (!title || !bodyText) {
            if (global.Toast) global.Toast.error('Title aur Message dono required hain');
            if (!title && titleEl) titleEl.focus();
            else if (bodyEl) bodyEl.focus();
            return false;
          }

          var notice = {
            id: Date.now(),
            title: title,
            body: bodyText,
            scope: scopeEl ? scopeEl.value : 'School-wide',
            pinned: pinEl ? pinEl.value === 'true' : false,
            date: todayLabel()
          };

          ops.notices = Array.isArray(ops.notices) ? ops.notices : [];
          ops.notices.unshift(notice);
          save(ops);
          logAudit('notice.published', title, 'Scope: ' + notice.scope);
          render();
          if (global.Toast) global.Toast.success('Notice published to Board 2');
          return true;
        }
      });
    }

    function bind() {
      var editBtn = root.querySelector('#editStaffAttBtn');
      if (editBtn) {
        editBtn.addEventListener('click', function () {
          Modal.open({
            title: 'Update Staff Attendance Summary',
            bodyHTML:
              '<div class="form-row-3">' +
                '<div class="form-group"><label class="form-label">Present</label><input class="form-input" id="saP" type="number" min="0" value="' + ops.staffAttendance.present + '"></div>' +
                '<div class="form-group"><label class="form-label">Absent</label><input class="form-input" id="saA" type="number" min="0" value="' + ops.staffAttendance.absent + '"></div>' +
                '<div class="form-group"><label class="form-label">On Leave</label><input class="form-input" id="saL" type="number" min="0" value="' + ops.staffAttendance.leave + '"></div>' +
              '</div>',
            confirmText: 'Save Attendance',
            onConfirm: function (ctx) {
              var b = ctx.bodyEl;
              ops.staffAttendance.present = Math.max(0, Number(b.querySelector('#saP').value || 0));
              ops.staffAttendance.absent = Math.max(0, Number(b.querySelector('#saA').value || 0));
              ops.staffAttendance.leave = Math.max(0, Number(b.querySelector('#saL').value || 0));
              logAudit('staff_attendance.updated', 'Today', 'P:' + ops.staffAttendance.present + ' A:' + ops.staffAttendance.absent + ' L:' + ops.staffAttendance.leave);
              save(ops);
              render();
              if (global.Toast) global.Toast.success('Staff attendance updated');
              return true;
            }
          });
        });
      }

      var assignSubBtns = root.querySelectorAll('[data-assign-sub]');
      for (var i = 0; i < assignSubBtns.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var s = ops.substitutions.filter(function (x) { return x.id === Number(btn.dataset.assignSub); })[0];
            if (!s) return;
            Modal.open({
              title: 'Assign Substitute — ' + s.cls + ' ' + s.period,
              bodyHTML:
                '<p class="text-sm text-muted mb-3">Regular Teacher: <strong>' + esc(s.teacher) + '</strong> · Subject: <strong>' + esc(s.subject) + '</strong></p>' +
                '<div class="form-group"><label class="form-label">Available Teachers</label><select class="form-select" id="subTeacherSelect">' +
                AVAILABLE_TEACHERS.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') +
                '</select></div>',
              confirmText: 'Assign',
              onConfirm: function (ctx) {
                var chosen = ctx.bodyEl.querySelector('#subTeacherSelect').value;
                s.substitute = chosen;
                s.status = 'Assigned';
                logAudit('substitution.assigned', s.cls + ' ' + s.period, s.teacher + ' → ' + chosen);
                save(ops);
                render();
                if (global.Toast) global.Toast.success(chosen + ' assigned as substitute');
                return true;
              }
            });
          });
        })(assignSubBtns[i]);
      }

      var completeBtns = root.querySelectorAll('[data-complete-sub]');
      for (var j = 0; j < completeBtns.length; j++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var s = ops.substitutions.filter(function (x) { return x.id === Number(btn.dataset.completeSub); })[0];
            if (!s) return;
            s.status = 'Completed';
            logAudit('substitution.completed', s.cls + ' ' + s.period, s.substitute + ' completed substitution');
            save(ops);
            render();
            if (global.Toast) global.Toast.success('Substitution marked Completed');
          });
        })(completeBtns[j]);
      }

      var cancelBtns = root.querySelectorAll('[data-cancel-sub]');
      for (var k = 0; k < cancelBtns.length; k++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var s = ops.substitutions.filter(function (x) { return x.id === Number(btn.dataset.cancelSub); })[0];
            if (!s) return;
            Modal.confirm({
              title: 'Cancel substitution request?',
              message: s.cls + ' ' + s.period + ' request cancel ho jayegi.',
              danger: true,
              onConfirm: function () {
                s.status = 'Cancelled';
                logAudit('substitution.cancelled', s.cls + ' ' + s.period, 'Request cancelled');
                save(ops);
                render();
                if (global.Toast) global.Toast.info('Request cancelled');
              }
            });
          });
        })(cancelBtns[k]);
      }

      var concernBtns = root.querySelectorAll('[data-assign-concern]');
      for (var l = 0; l < concernBtns.length; l++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var c = ops.concerns.filter(function (x) { return x.id === Number(btn.dataset.assignConcern); })[0];
            if (!c) return;
            Modal.open({
              title: 'Update Concern — ' + c.cls + ' ' + c.student,
              bodyHTML:
                '<div class="form-group"><label class="form-label">Assign Administrator</label><select class="form-select" id="conAdmin">' +
                  ADMINS.map(function (a) { return '<option ' + (c.assigned === a ? 'selected' : '') + '>' + esc(a) + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="form-group"><label class="form-label">Status</label><select class="form-select" id="conStatus">' +
                  ['Open', 'In Progress', 'Resolved'].map(function (st) { return '<option ' + (c.status === st ? 'selected' : '') + '>' + st + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="form-group"><label class="form-label">Resolution Notes</label><textarea class="form-textarea" id="conNote" placeholder="Follow-up / resolution details...">' + esc(c.resolution || '') + '</textarea></div>',
              confirmText: 'Save Update',
              onConfirm: function (ctx) {
                var b = ctx.bodyEl;
                c.assigned = b.querySelector('#conAdmin').value;
                c.status = b.querySelector('#conStatus').value;
                c.resolution = b.querySelector('#conNote').value.trim();
                logAudit('incident.updated', c.cls + ' ' + c.student, 'Status: ' + c.status + ' · Assigned: ' + c.assigned);
                save(ops);
                render();
                if (global.Toast) global.Toast.success('Concern updated');
                return true;
              }
            });
          });
        })(concernBtns[l]);
      }

      var publishBtn = root.querySelector('#publishNoticeBtn');
      if (publishBtn) {
        publishBtn.addEventListener('click', openPublishModal);
      }

      var delNoticeBtns = root.querySelectorAll('[data-del-notice]');
      for (var m = 0; m < delNoticeBtns.length; m++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var id = Number(btn.dataset.delNotice);
            Modal.confirm({
              title: 'Remove notice?',
              message: 'Notice board se remove ho jayega.',
              danger: true,
              onConfirm: function () {
                ops.notices = ops.notices.filter(function (n) { return n.id !== id; });
                logAudit('notice.deleted', String(id), 'Notice removed from Board 2');
                save(ops);
                render();
                if (global.Toast) global.Toast.success('Notice removed');
              }
            });
          });
        })(delNoticeBtns[m]);
      }
    }

    render();
  }

  global.AdminStaffOperations = { mount: mount };
})(window);