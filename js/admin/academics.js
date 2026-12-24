(function (global) {
  'use strict';
  var ROOT = '../../';
  var STORE_KEY = 'wc_admin_academics_v1';
  var AUDIT_KEY = 'wc_admin_audit_v1';
  var AUTH_KEY = 'wc_attendance_authority_v1';

  var DEFAULT_DATA = {
    classes: [
      { id: 1, name: 'Nursery', stage: 'Pre-Primary', stream: '—', sections: ['A', 'B'], active: true },
      { id: 2, name: 'LKG', stage: 'Pre-Primary', stream: '—', sections: ['A', 'B'], active: true },
      { id: 3, name: 'UKG', stage: 'Pre-Primary', stream: '—', sections: ['A', 'B'], active: true },
      { id: 4, name: 'Class 1 to Class 5', stage: 'Primary', stream: '—', sections: ['A', 'B', 'C'], active: true },
      { id: 5, name: 'Class 6 to Class 8', stage: 'Middle', stream: '—', sections: ['A', 'B', 'C'], active: true },
      { id: 6, name: 'Class 9 & Class 10', stage: 'Secondary', stream: '—', sections: ['A', 'B', 'C'], active: true },
      { id: 7, name: 'Class 11 & Class 12', stage: 'Senior Secondary', stream: 'Science / Commerce / Arts', sections: ['Science-A', 'Science-B', 'Commerce-A', 'Arts-A'], active: true }
    ],
    subjects: [
      { id: 1, name: 'Mathematics', code: 'MAT', active: true },
      { id: 2, name: 'English', code: 'ENG', active: true },
      { id: 3, name: 'Science', code: 'SCI', active: true },
      { id: 4, name: 'Hindi', code: 'HIN', active: true },
      { id: 5, name: 'Social Science', code: 'SST', active: true },
      { id: 6, name: 'Physics', code: 'PHY', active: true },
      { id: 7, name: 'Chemistry', code: 'CHE', active: true },
      { id: 8, name: 'Biology', code: 'BIO', active: true },
      { id: 9, name: 'Computer Science', code: 'CS', active: true },
      { id: 10, name: 'Commerce / Accountancy / Economics', code: 'COM/ACC/ECO', active: true }
    ],
    assignments: [
      { id: 1, teacher: 'Mr. Verma', cls: 'Class 10', section: 'A', subject: 'Mathematics', session: '2025–26' },
      { id: 2, teacher: 'Mrs. Sharma', cls: 'Class 10', section: 'A', subject: 'English', session: '2025–26' }
    ],
    timetable: [
      { id: 1, cls: 'Class 10-A', day: 'Monday', period: 1, time: '8:00–8:45', subject: 'Mathematics', teacher: 'Mr. Verma' },
      { id: 2, cls: 'Class 10-A', day: 'Monday', period: 2, time: '8:45–9:30', subject: 'English', teacher: 'Mrs. Sharma' }
    ]
  };

  var AUTH_CLASSES = [
    { id: '10-A', label: 'Class 10-A' },
    { id: '9-B', label: 'Class 9-B' },
    { id: '8-A', label: 'Class 8-A' },
    { id: '12-A', label: 'Class 12 (Science)-A' }
  ];

  var AUTH_TEACHERS = [
    { id: 'TCH-0012', name: 'Mr. Verma' },
    { id: 'TCH-0018', name: 'Mrs. Sharma' },
    { id: 'TCH-0020', name: 'Dr. Gupta' },
    { id: 'TCH-0021', name: 'Ms. Khan' }
  ];

  var DEFAULT_AUTHORITY = {
    'TCH-0012': ['10-A', '9-B'],
    'TCH-0018': ['10-A'],
    'TCH-0020': ['12-A'],
    'TCH-0021': ['9-B']
  };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() {
    try { var raw = localStorage.getItem(STORE_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    try { localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DATA)); } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
  function save(d) { try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {} }
  function logAudit(action, entity, details) {
    try {
      var list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      list.unshift({ ts: new Date().toLocaleString('en-IN'), actor: 'Admin', action: action, entity: entity, details: details });
      localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (e) {}
  }

  function loadAuthority() {
    var map = null;
    try { map = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) {}
    if (!map || typeof map !== 'object') {
      map = JSON.parse(JSON.stringify(DEFAULT_AUTHORITY));
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(map)); } catch (e) {}
    }
    return map;
  }
  function saveAuthority(map) { try { localStorage.setItem(AUTH_KEY, JSON.stringify(map)); } catch (e) {} }

  function mount(root) {
    if (!root) return;
    var data = load();
    var authority = loadAuthority();

    function render() {
      root.innerHTML =
        '<div class="admin-page-head">' +
          '<div><h1 class="page-title">Academic Management</h1><p class="page-subtitle">Classes (Nursery–12), Sections, Subjects, Assignments, Timetable & Attendance Authority</p></div>' +
          '<button type="button" class="btn btn-primary" id="addClassBtn"><svg class="icon"><use href="#icon-plus"></use></svg>Add Class / Group</button>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Classes & Sections</div><span class="text-xs text-muted">Nursery · LKG · UKG · Class 1–12</span></div>' +
          '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
            '<thead><tr><th>Class</th><th>Stage</th><th>Sections</th><th>Stream</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.classes.map(function (c) {
              return '<tr>' +
                '<td data-label="Class"><strong>' + esc(c.name) + '</strong></td>' +
                '<td data-label="Stage">' + esc(c.stage) + '</td>' +
                '<td data-label="Sections">' + c.sections.map(function (s) { return '<span class="badge badge-primary" style="margin:2px">' + esc(s) + '</span>'; }).join('') + '</td>' +
                '<td data-label="Stream">' + esc(c.stream) + '</td>' +
                '<td data-label="Status"><span class="badge ' + (c.active ? 'badge-success' : 'badge-neutral') + '">' + (c.active ? 'Active' : 'Inactive') + '</span></td>' +
                '<td data-label="Actions"><div class="action-icons">' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" title="Add Section" data-add-sec="' + c.id + '"><svg class="icon icon-sm"><use href="#icon-plus"></use></svg></button>' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" title="Delete" data-del-class="' + c.id + '"><svg class="icon icon-sm"><use href="#icon-trash"></use></svg></button>' +
                '</div></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Subjects</div><button type="button" class="btn btn-outline btn-sm" id="addSubjectBtn">+ Add Subject</button></div>' +
          '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
            '<thead><tr><th>Subject</th><th>Code</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.subjects.map(function (s) {
              return '<tr>' +
                '<td data-label="Subject"><strong>' + esc(s.name) + '</strong></td>' +
                '<td data-label="Code">' + esc(s.code) + '</td>' +
                '<td data-label="Status"><span class="badge ' + (s.active ? 'badge-success' : 'badge-neutral') + '">' + (s.active ? 'Active' : 'Inactive') + '</span></td>' +
                '<td data-label="Actions"><div class="action-icons"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-toggle-subject="' + s.id + '" title="Toggle"><svg class="icon icon-sm"><use href="#icon-refresh"></use></svg></button></div></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Teacher Assignments</div><button type="button" class="btn btn-outline btn-sm" id="assignTeacherBtn">+ Assign Teacher</button></div>' +
          '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
            '<thead><tr><th>Teacher</th><th>Class</th><th>Section</th><th>Subject</th><th>Session</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.assignments.map(function (a) {
              return '<tr>' +
                '<td data-label="Teacher">' + esc(a.teacher) + '</td>' +
                '<td data-label="Class">' + esc(a.cls) + '</td>' +
                '<td data-label="Section">' + esc(a.section) + '</td>' +
                '<td data-label="Subject">' + esc(a.subject) + '</td>' +
                '<td data-label="Session">' + esc(a.session) + '</td>' +
                '<td data-label="Actions"><div class="action-icons"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-del-assign="' + a.id + '" title="Remove"><svg class="icon icon-sm"><use href="#icon-trash"></use></svg></button></div></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>' +

        /* ---------- Attendance Authority (Separate per Class) ---------- */
        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title"><svg class="icon"><use href="#icon-shield"></use></svg>Attendance Authority — Separate per Class</div>' +
            '<span class="text-xs text-muted">Teacher sirf selected classes ki attendance mark kar sakta hai</span></div>' +
          AUTH_TEACHERS.map(function (t) {
            var list = Array.isArray(authority[t.id]) ? authority[t.id] : [];
            return '<div class="card mb-3" style="box-shadow:none">' +
              '<div class="flex items-center justify-between gap-2 mb-2">' +
                '<strong>' + esc(t.name) + '</strong><span class="text-xs text-muted">' + esc(t.id) + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-3">' +
                AUTH_CLASSES.map(function (c) {
                  var checked = list.indexOf(c.id) !== -1;
                  return '<label class="flex items-center gap-2 text-sm">' +
                    '<input type="checkbox" data-auth-teacher="' + esc(t.id) + '" data-auth-class="' + esc(c.id) + '" ' + (checked ? 'checked' : '') + '>' +
                    esc(c.label) + '</label>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
          '<p class="text-xs text-muted mt-2">Ye authority Teacher Portal → Mark Attendance dropdown ko control karti hai.</p>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><div class="card-title">Timetable Management</div><button type="button" class="btn btn-outline btn-sm" id="addSlotBtn">+ Add Period Slot</button></div>' +
          '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
            '<thead><tr><th>Class</th><th>Day</th><th>Period</th><th>Time</th><th>Subject</th><th>Teacher</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.timetable.map(function (t) {
              return '<tr>' +
                '<td data-label="Class">' + esc(t.cls) + '</td><td data-label="Day">' + esc(t.day) + '</td><td data-label="Period">' + esc(t.period) + '</td>' +
                '<td data-label="Time">' + esc(t.time) + '</td><td data-label="Subject">' + esc(t.subject) + '</td><td data-label="Teacher">' + esc(t.teacher) + '</td>' +
                '<td data-label="Actions"><div class="action-icons"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-del-slot="' + t.id + '" title="Remove"><svg class="icon icon-sm"><use href="#icon-trash"></use></svg></button></div></td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>';

      bind();
      if (global.Navbar && global.Navbar.fixIcons) global.Navbar.fixIcons();
    }

    function refresh() { save(data); render(); }

    function bind() {
      // Attendance Authority checkboxes
      var authChecks = root.querySelectorAll('[data-auth-teacher]');
      for (var ai = 0; ai < authChecks.length; ai++) {
        (function (cb) {
          cb.addEventListener('change', function () {
            var tid = cb.getAttribute('data-auth-teacher');
            var cid = cb.getAttribute('data-auth-class');
            var map = loadAuthority();
            if (!Array.isArray(map[tid])) map[tid] = [];
            if (cb.checked) {
              if (map[tid].indexOf(cid) === -1) map[tid].push(cid);
            } else {
              map[tid] = map[tid].filter(function (x) { return x !== cid; });
            }
            authority = map;
            saveAuthority(map);
            logAudit('attendance_authority.updated', tid, (cb.checked ? 'Granted: ' : 'Revoked: ') + cid);
            if (global.Toast) global.Toast.success('Attendance authority updated');
          });
        })(authChecks[ai]);
      }

      var addClassBtn = root.querySelector('#addClassBtn');
      if (addClassBtn) addClassBtn.addEventListener('click', function () {
        Modal.open({
          title: 'Add Class / Group',
          bodyHTML:
            '<div class="form-group"><label class="form-label">Class Name</label><input class="form-input" id="acName" placeholder="e.g. Class 6"></div>' +
            '<div class="form-group"><label class="form-label">Stage</label><select class="form-select" id="acStage"><option>Pre-Primary</option><option>Primary</option><option>Middle</option><option>Secondary</option><option>Senior Secondary</option></select></div>' +
            '<div class="form-group"><label class="form-label">Stream (optional)</label><input class="form-input" id="acStream" placeholder="e.g. Science / Commerce"></div>' +
            '<div class="form-group"><label class="form-label">Sections (comma separated)</label><input class="form-input" id="acSections" value="A, B"></div>',
          confirmText: 'Add Class',
          onConfirm: function (ctx) {
            var b = ctx.bodyEl;
            var name = b.querySelector('#acName').value.trim();
            if (!name) { if (global.Toast) Toast.error('Class name required'); return false; }
            var sections = b.querySelector('#acSections').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            data.classes.push({ id: Date.now(), name: name, stage: b.querySelector('#acStage').value, stream: b.querySelector('#acStream').value.trim() || '—', sections: sections.length ? sections : ['A'], active: true });
            logAudit('class.created', name, 'New class added');
            refresh();
            if (global.Toast) Toast.success(name + ' added');
            return true;
          }
        });
      });

      var addSecBtns = root.querySelectorAll('[data-add-sec]');
      for (var i = 0; i < addSecBtns.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var cls = data.classes.filter(function (c) { return c.id === Number(btn.getAttribute('data-add-sec')); })[0];
            if (!cls) return;
            Modal.open({
              title: 'Add Section — ' + cls.name,
              bodyHTML: '<div class="form-group"><label class="form-label">Section Name</label><input class="form-input" id="secName" placeholder="e.g. D"></div>',
              confirmText: 'Add Section',
              onConfirm: function (ctx) {
                var val = ctx.bodyEl.querySelector('#secName').value.trim().toUpperCase();
                if (!val) { if (global.Toast) Toast.error('Section name required'); return false; }
                if (cls.sections.indexOf(val) !== -1) { if (global.Toast) Toast.error('Section already exists'); return false; }
                cls.sections.push(val);
                logAudit('section.created', cls.name, 'Section ' + val + ' added');
                refresh();
                if (global.Toast) Toast.success('Section ' + val + ' added');
                return true;
              }
            });
          });
        })(addSecBtns[i]);
      }

      var delClassBtns = root.querySelectorAll('[data-del-class]');
      for (var j = 0; j < delClassBtns.length; j++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var cls = data.classes.filter(function (c) { return c.id === Number(btn.getAttribute('data-del-class')); })[0];
            if (!cls) return;
            Modal.confirm({
              title: 'Delete ' + cls.name + '?', message: 'Class group remove ho jayega.', danger: true,
              onConfirm: function () {
                data.classes = data.classes.filter(function (c) { return c.id !== cls.id; });
                logAudit('class.deleted', cls.name, 'Class removed');
                refresh();
                if (global.Toast) Toast.success('Class removed');
              }
            });
          });
        })(delClassBtns[j]);
      }

      var addSubjectBtn = root.querySelector('#addSubjectBtn');
      if (addSubjectBtn) addSubjectBtn.addEventListener('click', function () {
        Modal.open({
          title: 'Add Subject',
          bodyHTML:
            '<div class="form-group"><label class="form-label">Subject Name</label><input class="form-input" id="subName" placeholder="e.g. Sanskrit"></div>' +
            '<div class="form-group"><label class="form-label">Code</label><input class="form-input" id="subCode" placeholder="e.g. SAN"></div>',
          confirmText: 'Add Subject',
          onConfirm: function (ctx) {
            var name = ctx.bodyEl.querySelector('#subName').value.trim();
            var code = ctx.bodyEl.querySelector('#subCode').value.trim().toUpperCase();
            if (!name || !code) { if (global.Toast) Toast.error('Name and code required'); return false; }
            data.subjects.push({ id: Date.now(), name: name, code: code, active: true });
            logAudit('subject.created', code, name + ' subject added');
            refresh();
            if (global.Toast) Toast.success(name + ' added');
            return true;
          }
        });
      });

      var toggleSubBtns = root.querySelectorAll('[data-toggle-subject]');
      for (var k = 0; k < toggleSubBtns.length; k++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var s = data.subjects.filter(function (x) { return x.id === Number(btn.getAttribute('data-toggle-subject')); })[0];
            if (!s) return;
            s.active = !s.active;
            logAudit('subject.updated', s.code, s.name + ' marked ' + (s.active ? 'Active' : 'Inactive'));
            refresh();
            if (global.Toast) Toast.info(s.name + ' ' + (s.active ? 'activated' : 'deactivated'));
          });
        })(toggleSubBtns[k]);
      }

      var assignTeacherBtn = root.querySelector('#assignTeacherBtn');
      if (assignTeacherBtn) assignTeacherBtn.addEventListener('click', function () {
        Modal.open({
          title: 'Assign Teacher',
          bodyHTML:
            '<div class="form-group"><label class="form-label">Teacher Name</label><input class="form-input" id="asTeacher" placeholder="e.g. Mr. Verma"></div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Class</label><select class="form-select" id="asClass">' + data.classes.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Section</label><input class="form-input" id="asSection" value="A"></div>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Subject</label><select class="form-select" id="asSubject">' + data.subjects.map(function (s) { return '<option>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Session</label><input class="form-input" id="asSession" value="2025–26"></div>' +
            '</div>',
          confirmText: 'Assign',
          onConfirm: function (ctx) {
            var b = ctx.bodyEl;
            var teacher = b.querySelector('#asTeacher').value.trim();
            if (!teacher) { if (global.Toast) Toast.error('Teacher name required'); return false; }
            var rec = {
              id: Date.now(), teacher: teacher, cls: b.querySelector('#asClass').value,
              section: b.querySelector('#asSection').value.trim().toUpperCase() || 'A',
              subject: b.querySelector('#asSubject').value,
              session: b.querySelector('#asSession').value.trim() || '2025–26'
            };
            data.assignments.push(rec);
            logAudit('assignment.created', rec.teacher, rec.cls + '-' + rec.section + ' ' + rec.subject);
            refresh();
            if (global.Toast) Toast.success('Teacher assigned');
            return true;
          }
        });
      });

      var delAssignBtns = root.querySelectorAll('[data-del-assign]');
      for (var m = 0; m < delAssignBtns.length; m++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var id = Number(btn.getAttribute('data-del-assign'));
            Modal.confirm({
              title: 'Remove assignment?', message: 'Teacher assignment remove ho jayega.', danger: true,
              onConfirm: function () {
                data.assignments = data.assignments.filter(function (a) { return a.id !== id; });
                logAudit('assignment.deleted', String(id), 'Assignment removed');
                refresh();
                if (global.Toast) Toast.success('Assignment removed');
              }
            });
          });
        })(delAssignBtns[m]);
      }

      var addSlotBtn = root.querySelector('#addSlotBtn');
      if (addSlotBtn) addSlotBtn.addEventListener('click', function () {
        Modal.open({
          title: 'Add Timetable Period',
          bodyHTML:
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Class-Section</label><input class="form-input" id="ttCls" value="Class 10-A"></div>' +
              '<div class="form-group"><label class="form-label">Day</label><select class="form-select" id="ttDay"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option><option>Saturday</option></select></div>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Period</label><input class="form-input" id="ttPeriod" type="number" min="1" max="8" value="1"></div>' +
              '<div class="form-group"><label class="form-label">Time</label><input class="form-input" id="ttTime" value="8:00–8:45"></div>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Subject</label><select class="form-select" id="ttSubject">' + data.subjects.map(function (s) { return '<option>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label">Teacher</label><input class="form-input" id="ttTeacher" placeholder="e.g. Mr. Verma"></div>' +
            '</div>',
          confirmText: 'Add Period',
          onConfirm: function (ctx) {
            var b = ctx.bodyEl;
            var teacher = b.querySelector('#ttTeacher').value.trim();
            if (!teacher) { if (global.Toast) Toast.error('Teacher name required'); return false; }
            var cls = b.querySelector('#ttCls').value.trim() || 'Class 10-A';
            var day = b.querySelector('#ttDay').value;
            var period = Number(b.querySelector('#ttPeriod').value || 1);
            if (data.timetable.some(function (t) { return t.cls === cls && t.day === day && Number(t.period) === period; })) {
              if (global.Toast) Toast.error('Is slot me period pehle se hai');
              return false;
            }
            data.timetable.push({ id: Date.now(), cls: cls, day: day, period: period, time: b.querySelector('#ttTime').value.trim() || '8:00–8:45', subject: b.querySelector('#ttSubject').value, teacher: teacher });
            logAudit('timetable.slot_added', cls, day + ' P' + period + ' ' + teacher);
            refresh();
            if (global.Toast) Toast.success('Period added to timetable');
            return true;
          }
        });
      });

      var delSlotBtns = root.querySelectorAll('[data-del-slot]');
      for (var n = 0; n < delSlotBtns.length; n++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var id = Number(btn.getAttribute('data-del-slot'));
            data.timetable = data.timetable.filter(function (t) { return t.id !== id; });
            logAudit('timetable.slot_deleted', String(id), 'Timetable slot removed');
            refresh();
            if (global.Toast) Toast.success('Slot removed');
          });
        })(delSlotBtns[n]);
      }
    }

    render();
  }

  global.AdminAcademics = { mount: mount };
})(window);