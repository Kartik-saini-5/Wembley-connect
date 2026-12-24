(function (global) {
  var ROOT = '../../';
  var STORE_KEY = 'wc_admin_people_v1';
  var AUDIT_KEY = 'wc_admin_audit_v1';

  var CLASS_OPTIONS = ['Nursery', 'LKG', 'UKG'];
  for (var ci = 1; ci <= 12; ci++) CLASS_OPTIONS.push('Class ' + ci);
  CLASS_OPTIONS.push('Class 11 (Science)', 'Class 11 (Commerce)', 'Class 11 (Arts)',
    'Class 12 (Science)', 'Class 12 (Commerce)', 'Class 12 (Arts)');
  var SECTION_OPTIONS = ['A', 'B', 'C'];

  var DEFAULT_PEOPLE = [
    { id: 1, loginId: 'STU-2025-0024', name: 'Student Name', role: 'Student', cls: 'Class 10', section: 'A', roll: '24', subject: '—', phone: '+91 98765 43210', status: 'Active' },
    { id: 2, loginId: 'STU-2025-0102', name: 'Ananya Verma', role: 'Student', cls: 'Class 5', section: 'B', roll: '12', subject: '—', phone: '+91 91234 56780', status: 'Active' },
    { id: 3, loginId: 'STU-2025-0207', name: 'Kabir Singh', role: 'Student', cls: 'Class 12 (Science)', section: 'A', roll: '07', subject: '—', phone: '+91 99887 76655', status: 'Active' },
    { id: 4, loginId: 'TCH-0012', name: 'Mr. Verma', role: 'Teacher', cls: '—', section: '—', roll: 'TCH-0012', subject: 'Mathematics', phone: '+91 98111 22334', status: 'Active' },
    { id: 5, loginId: 'TCH-0018', name: 'Mrs. Sharma', role: 'Teacher', cls: '—', section: '—', roll: 'TCH-0018', subject: 'English', phone: '+91 98222 33445', status: 'Inactive' },
    { id: 6, loginId: 'STF-0004', name: 'Mr. Yadav', role: 'Staff', cls: '—', section: '—', roll: 'STF-0004', subject: 'Office Staff', phone: '+91 98333 44556', status: 'Active' }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function loadPeople() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try { localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_PEOPLE)); } catch (e) {}
    return DEFAULT_PEOPLE.slice();
  }
  function savePeople(list) { try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {} }

  function logAudit(action, entity, details) {
    try {
      var list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      list.unshift({
        ts: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        actor: 'Admin', action: action, entity: entity, details: details
      });
      localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (e) {}
  }

  function generateLoginId(role, existing) {
    var prefix = role === 'Student' ? 'STU-2025-' : role === 'Teacher' ? 'TCH-' : 'STF-';
    var max = 100;
    existing.forEach(function (p) {
      if (p.loginId && p.loginId.indexOf(prefix) === 0) {
        var n = parseInt(p.loginId.replace(prefix, ''), 10);
        if (!isNaN(n) && n > max) max = n;
      }
    });
    return prefix + String(max + 1).padStart(4, '0');
  }

  function generatePassword() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#';
    var out = '';
    for (var i = 0; i < 12; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function showCredentialsModal(info) {
    Modal.open({
      title: info.role + ' Account Provisioned',
      bodyHTML:
        '<p class="text-sm text-muted mb-2"><strong>' + esc(info.name) + '</strong> ka account ready hai. Ye credentials sirf ek baar dikhaye ja rahe hain — securely hand over karein.</p>' +
        '<div class="credential-box">' +
          '<div class="credential-row"><span>Login ID</span><strong>' + esc(info.loginId) + '</strong></div>' +
          '<div class="credential-row"><span>Temp Password</span><strong>' + esc(info.password) + '</strong></div>' +
        '</div>' +
        '<p class="text-xs text-muted">Phase 5 me ye Supabase <code>manage-users</code> edge function dwara securely create hoga.</p>',
      confirmText: 'Copy Credentials', showCancel: true, cancelText: 'Close',
      onConfirm: function () {
        var text = 'Wembley Connect ' + info.role + ' Login\nLogin ID: ' + info.loginId + '\nPassword: ' + info.password;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            Toast.success('Credentials copied to clipboard');
          }).catch(function () {
            Toast.info('Please copy manually from the box');
          });
        } else {
          Toast.info('Please copy manually from the box');
        }
        return true;
      }
    });
  }

  function mount(root) {
    if (!root) return;
    var people = loadPeople();
    var activeTab = 'Students';
    var search = '';
    var filterClass = 'All';
    var filterStatus = 'All';

    root.innerHTML =
      '<div class="admin-page-head">' +
        '<div><h1 class="page-title">People Management</h1><p class="page-subtitle">Students, Teachers & Staff · Nursery to Class 12</p></div>' +
        '<button type="button" class="btn btn-primary" id="addPersonBtn"><svg class="icon"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-plus"></use></svg>Add Person</button>' +
      '</div>' +
      '<div class="toolbar">' +
        '<div class="search-wrap"><svg class="icon"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-search"></use></svg>' +
          '<input class="form-input" id="peopleSearch" placeholder="Search by name, login ID or roll number..."></div>' +
        '<select class="form-select" id="filterClass" style="width:auto;min-width:170px">' +
          '<option value="All">All Classes / Roles</option>' +
          CLASS_OPTIONS.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') +
        '</select>' +
        '<select class="form-select" id="filterStatus" style="width:auto">' +
          '<option value="All">All Status</option><option value="Active">Active</option><option value="Inactive">Inactive</option>' +
        '</select>' +
      '</div>' +
      '<div class="tabs" id="peopleTabs"></div>' +
      '<div class="table-wrap" data-mobile-cards="true" id="peopleTableWrap"></div>';

    var tabsEl = root.querySelector('#peopleTabs');
    var tableWrap = root.querySelector('#peopleTableWrap');

    function renderTabs() {
      var roles = ['Students', 'Teachers', 'Staff'];
      tabsEl.innerHTML = roles.map(function (r) {
        var key = r.slice(0, -1);
        var count = people.filter(function (p) { return p.role === key; }).length;
        return '<button type="button" class="tab-btn ' + (activeTab === r ? 'active' : '') + '" data-tab="' + r + '">' + r + ' (' + count + ')</button>';
      }).join('');
      var btns = tabsEl.querySelectorAll('[data-tab]');
      for (var i = 0; i < btns.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            activeTab = btn.dataset.tab;
            renderTabs(); renderTable();
          });
        })(btns[i]);
      }
    }

    function renderTable() {
      var roleKey = activeTab.slice(0, -1);
      var q = search.trim().toLowerCase();
      var rows = people.filter(function (p) {
        if (p.role !== roleKey) return false;
        if (filterStatus !== 'All' && p.status !== filterStatus) return false;
        if (filterClass !== 'All' && p.cls !== filterClass && p.subject !== filterClass) return false;
        if (q) {
          var hay = (p.name + ' ' + p.loginId + ' ' + p.roll + ' ' + p.cls + ' ' + p.subject).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      tableWrap.innerHTML =
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Login ID</th><th>Name</th>' +
            '<th>' + (roleKey === 'Student' ? 'Class & Section' : 'Subject / Designation') + '</th>' +
            '<th>' + (roleKey === 'Student' ? 'Roll No.' : 'Employee ID') + '</th>' +
            '<th>Status</th><th style="text-align:right">Actions</th>' +
          '</tr></thead>' +
          '<tbody>' +
            (rows.length ? rows.map(function (p) {
              return '<tr>' +
                '<td data-label="Login ID"><strong>' + esc(p.loginId) + '</strong></td>' +
                '<td data-label="Name">' + esc(p.name) + '</td>' +
                '<td data-label="' + (roleKey === 'Student' ? 'Class' : 'Subject') + '">' + (roleKey === 'Student' ? esc(p.cls) + '-' + esc(p.section) : esc(p.subject)) + '</td>' +
                '<td data-label="' + (roleKey === 'Student' ? 'Roll' : 'Emp ID') + '">' + esc(p.roll) + '</td>' +
                '<td data-label="Status"><span class="badge ' + (p.status === 'Active' ? 'badge-success' : 'badge-neutral') + '">' + esc(p.status) + '</span></td>' +
                '<td data-label="Actions"><div class="action-icons">' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-edit="' + p.id + '" title="Edit"><svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-edit"></use></svg></button>' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-reset="' + p.id + '" title="Reset Credentials"><svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-lock"></use></svg></button>' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-toggle="' + p.id + '" title="Toggle Status"><svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-' + (p.status === 'Active' ? 'user-x' : 'user-check') + '"></use></svg></button>' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-del="' + p.id + '" title="Delete"><svg class="icon icon-sm"><use href="' + ROOT + 'assets/icons/icon-placeholder.svg#icon-trash"></use></svg></button>' +
                '</div></td>' +
              '</tr>';
            }).join('') :
              '<tr><td colspan="6"><div class="empty-state"><div class="empty-state-title">No records found</div><div class="empty-state-text">Filter change karein ya naya person add karein.</div></div></td></tr>') +
          '</tbody>' +
        '</table>';

      bindRows();
    }

    function bindRows() {
      var editBtns = tableWrap.querySelectorAll('[data-edit]');
      for (var i = 0; i < editBtns.length; i++) {
        (function (btn) { btn.addEventListener('click', function () { openPersonModal(Number(btn.dataset.edit)); }); })(editBtns[i]);
      }
      var toggleBtns = tableWrap.querySelectorAll('[data-toggle]');
      for (var j = 0; j < toggleBtns.length; j++) {
        (function (btn) { btn.addEventListener('click', function () { toggleStatus(Number(btn.dataset.toggle)); }); })(toggleBtns[j]);
      }
      var delBtns = tableWrap.querySelectorAll('[data-del]');
      for (var k = 0; k < delBtns.length; k++) {
        (function (btn) { btn.addEventListener('click', function () { deletePerson(Number(btn.dataset.del)); }); })(delBtns[k]);
      }
      var resetBtns = tableWrap.querySelectorAll('[data-reset]');
      for (var l = 0; l < resetBtns.length; l++) {
        (function (btn) { btn.addEventListener('click', function () { resetCredentials(Number(btn.dataset.reset)); }); })(resetBtns[l]);
      }
    }

    function openPersonModal(editId) {
      var existing = editId ? people.filter(function (p) { return p.id === editId; })[0] : null;
      var roleDefault = activeTab.slice(0, -1);
      var isStudent = (existing ? existing.role : roleDefault) === 'Student';

      Modal.open({
        title: existing ? 'Edit ' + existing.role : 'Add Student / Teacher / Staff',
        bodyHTML:
          '<div class="form-group"><label class="form-label" for="pmName">Full Name <span class="required">*</span></label>' +
            '<input class="form-input" id="pmName" value="' + esc(existing ? existing.name : '') + '" placeholder="Enter full name"></div>' +
          '<div class="form-group"><label class="form-label" for="pmRole">Role</label>' +
            '<select class="form-select" id="pmRole" ' + (existing ? 'disabled' : '') + '>' +
              '<option ' + ((existing ? existing.role : roleDefault) === 'Student' ? 'selected' : '') + '>Student</option>' +
              '<option ' + ((existing ? existing.role : roleDefault) === 'Teacher' ? 'selected' : '') + '>Teacher</option>' +
              '<option ' + ((existing ? existing.role : roleDefault) === 'Staff' ? 'selected' : '') + '>Staff</option>' +
            '</select></div>' +
          '<div id="pmStudentFields" style="display:' + (isStudent ? 'block' : 'none') + '">' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label" for="pmClass">Class (Nursery – 12) <span class="required">*</span></label>' +
                '<select class="form-select" id="pmClass">' + CLASS_OPTIONS.map(function (c) {
                  return '<option ' + (existing && existing.cls === c ? 'selected' : '') + '>' + esc(c) + '</option>';
                }).join('') + '</select></div>' +
              '<div class="form-group"><label class="form-label" for="pmSection">Section</label>' +
                '<select class="form-select" id="pmSection">' + SECTION_OPTIONS.map(function (s) {
                  return '<option ' + (existing && existing.section === s ? 'selected' : '') + '>' + esc(s) + '</option>';
                }).join('') + '</select></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label" for="pmRoll">Roll Number <span class="required">*</span></label>' +
              '<input class="form-input" id="pmRoll" value="' + esc(existing ? existing.roll : '') + '" placeholder="e.g. 24"></div>' +
          '</div>' +
          '<div id="pmStaffFields" style="display:' + (isStudent ? 'none' : 'block') + '">' +
            '<div class="form-group"><label class="form-label" for="pmSubject">Subject / Designation</label>' +
              '<input class="form-input" id="pmSubject" value="' + esc(existing && existing.subject && existing.subject !== '—' ? existing.subject : '') + '" placeholder="e.g. Mathematics / Office Staff"></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label" for="pmPhone">Phone (optional)</label>' +
            '<input class="form-input" id="pmPhone" value="' + esc(existing ? existing.phone : '') + '" placeholder="+91 XXXXX XXXXX"></div>',
        confirmText: existing ? 'Save Changes' : 'Save & Provision',
        showCancel: true,
        onConfirm: function (ctx) {
          var bodyEl = ctx.bodyEl;
          var name = bodyEl.querySelector('#pmName').value.trim();
          var role = bodyEl.querySelector('#pmRole').value;
          var phone = bodyEl.querySelector('#pmPhone').value.trim();
          var cls = bodyEl.querySelector('#pmClass').value;
          var section = bodyEl.querySelector('#pmSection').value;
          var roll = bodyEl.querySelector('#pmRoll').value.trim();
          var subject = bodyEl.querySelector('#pmSubject').value.trim() || '—';

          if (!name) { Toast.error('Full Name required'); return false; }
          if (role === 'Student' && !roll) { Toast.error('Roll Number required'); return false; }

          if (existing) {
            existing.name = name; existing.phone = phone;
            if (role === 'Student') { existing.cls = cls; existing.section = section; existing.roll = roll; }
            else { existing.subject = subject; }
            savePeople(people);
            logAudit('user.updated', existing.loginId, role + ' ' + name + ' updated');
            renderTabs(); renderTable();
            Toast.success(name + ' updated');
          } else {
            var loginId = generateLoginId(role, people);
            var password = generatePassword();
            people.unshift({
              id: Date.now(), loginId: loginId, name: name, role: role,
              cls: role === 'Student' ? cls : '—',
              section: role === 'Student' ? section : '—',
              roll: role === 'Student' ? roll : loginId,
              subject: role === 'Student' ? '—' : subject,
              phone: phone, status: 'Active'
            });
            savePeople(people);
            logAudit('user.provisioned', loginId, role + ' ' + name + ' account created');
            renderTabs(); renderTable();
            setTimeout(function () {
              showCredentialsModal({ name: name, loginId: loginId, password: password, role: role });
            }, 180);
          }
          return true;
        }
      });

      setTimeout(function () {
        var roleSel = document.querySelector('#pmRole');
        if (roleSel) {
          roleSel.addEventListener('change', function () {
            var isStu = roleSel.value === 'Student';
            document.querySelector('#pmStudentFields').style.display = isStu ? 'block' : 'none';
            document.querySelector('#pmStaffFields').style.display = isStu ? 'none' : 'block';
          });
        }
      }, 20);
    }

    function toggleStatus(id) {
      var p = people.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      p.status = p.status === 'Active' ? 'Inactive' : 'Active';
      savePeople(people);
      logAudit(p.status === 'Active' ? 'user.activated' : 'user.deactivated', p.loginId, p.name + ' marked ' + p.status);
      renderTable();
      Toast.info(p.name + ' is now ' + p.status);
    }

    function deletePerson(id) {
      var p = people.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      Modal.confirm({
        title: 'Delete ' + p.name + '?',
        message: 'Ye ' + p.role + ' record permanently remove ho jayega (demo store se).',
        confirmText: 'Delete', danger: true,
        onConfirm: function () {
          people = people.filter(function (x) { return x.id !== id; });
          savePeople(people);
          logAudit('user.deleted', p.loginId, p.role + ' ' + p.name + ' removed');
          renderTabs(); renderTable();
          Toast.success(p.name + ' deleted');
        }
      });
    }

    function resetCredentials(id) {
      var p = people.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var password = generatePassword();
      logAudit('user.credentials_reset', p.loginId, p.name + ' temp password regenerated');
      showCredentialsModal({ name: p.name, loginId: p.loginId, password: password, role: p.role });
    }

    root.querySelector('#addPersonBtn').addEventListener('click', function () { openPersonModal(null); });
    root.querySelector('#peopleSearch').addEventListener('input', function (e) { search = e.target.value; renderTable(); });
    root.querySelector('#filterClass').addEventListener('change', function (e) { filterClass = e.target.value; renderTable(); });
    root.querySelector('#filterStatus').addEventListener('change', function (e) { filterStatus = e.target.value; renderTable(); });

    renderTabs();
    renderTable();
  }

  global.AdminManagement = { mount: mount };
})(window);