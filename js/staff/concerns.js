(function (global) {
  var ROOT = '../../';
  var OPS_KEY = 'wc_admin_ops_v1';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function loadOps() {
    try {
      var raw = localStorage.getItem(OPS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      staffAttendance: { present: 40, absent: 2, leave: 1 },
      substitutions: [],
      concerns: [
        { id: 1, category: 'Behaviour', cls: 'Class 9-B', student: 'Roll 11', date: '16 Dec 2025', priority: 'High', status: 'Open', description: 'Classroom disruption during Period 3; guardian meeting recommended.', assigned: 'Not assigned', resolution: '' },
        { id: 2, category: 'Academic', cls: 'Class 10-A', student: 'Roll 24', date: '16 Dec 2025', priority: 'Medium', status: 'In Progress', description: 'Repeated difficulty in Mathematics after school hours.', assigned: 'Principal Office', resolution: '' }
      ],
      notices: []
    };
  }
  function saveOps(d) { try { localStorage.setItem(OPS_KEY, JSON.stringify(d)); } catch (e) {} }

  function mount(root) {
    if (!root) return;
    var ops = loadOps();
    if (!Array.isArray(ops.concerns)) ops.concerns = [];

    function render() {
      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Student Concerns</h1><p class="page-subtitle">Restricted reporting for classroom issues</p></div>' +
          '<span class="private-badge"><svg class="icon icon-sm"><use href="' + icon('icon-shield') + '"></use></svg>Restricted</span>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Report a Student Concern</div></div>' +
          '<div class="form-row-3">' +
            '<div class="form-group"><label class="form-label" for="conClass">Class</label><select class="form-select" id="conClass"><option>Class 10-A</option><option>Class 9-B</option><option>Class 8-A</option><option>Class 12 (Science)-A</option></select></div>' +
            '<div class="form-group"><label class="form-label" for="conRoll">Student Roll / Initials</label><input class="form-input" id="conRoll" placeholder="e.g. Roll 24"></div>' +
            '<div class="form-group"><label class="form-label" for="conDate">Date</label><input class="form-input" id="conDate" type="date"></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label" for="conCategory">Category</label><select class="form-select" id="conCategory"><option>Academic</option><option>Behaviour</option><option>Attendance</option><option>Health</option><option>Other</option></select></div>' +
            '<div class="form-group"><label class="form-label" for="conPriority">Priority</label><select class="form-select" id="conPriority"><option>Low</option><option selected>Medium</option><option>High</option></select></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label" for="conDesc">Description <span class="required">*</span></label><textarea class="form-textarea" id="conDesc" placeholder="Describe the concern factually..."></textarea></div>' +
          '<button type="button" class="btn btn-primary btn-block" id="submitConcernBtn">Submit Concern</button>' +
          '<p class="text-xs text-muted mt-2">Sensitive concerns are never posted in the general staff group.</p>' +
        '</div>' +

        '<div class="section-title">Recent Concerns</div>' +
        (ops.concerns.length ? ops.concerns.map(function (c) {
          return '<article class="card concern-card priority-' + String(c.priority || 'Medium').toLowerCase() + '">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="badge badge-primary">' + esc(c.category) + '</span>' +
              '<span class="badge ' + (c.priority === 'High' ? 'badge-danger' : c.priority === 'Medium' ? 'badge-warning' : 'badge-info') + '">' + esc(c.priority) + ' Priority</span>' +
            '</div>' +
            '<div class="text-sm font-semibold mt-2">' + esc(c.cls) + ' · ' + esc(c.student) + '</div>' +
            '<p class="text-sm text-muted mt-1">' + esc(c.description) + '</p>' +
            '<div class="entry-meta"><span>Status: ' + esc(c.status) + '</span><span>Assigned: ' + esc(c.assigned || 'Not assigned') + '</span><span>' + esc(c.date) + '</span></div>' +
          '</article>';
        }).join('') : '<div class="empty-state"><div class="empty-state-text">No concerns logged.</div></div>');

      var btn = root.querySelector('#submitConcernBtn');
      if (btn) {
        btn.addEventListener('click', function () {
          var cls = root.querySelector('#conClass').value;
          var roll = root.querySelector('#conRoll').value.trim();
          var date = root.querySelector('#conDate').value;
          var cat = root.querySelector('#conCategory').value;
          var priority = root.querySelector('#conPriority').value;
          var desc = root.querySelector('#conDesc').value.trim();

          if (!roll || !desc) {
            if (global.Toast) global.Toast.error('Student roll aur Description required hain');
            return;
          }
          ops.concerns.unshift({
            id: Date.now(),
            category: cat,
            cls: cls,
            student: roll,
            date: date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            priority: priority,
            status: 'Open',
            description: desc,
            assigned: 'Not assigned',
            resolution: ''
          });
          saveOps(ops);
          if (global.Toast) global.Toast.success('Student concern submitted securely');
          render();
        });
      }
    }

    render();
  }

  global.StaffConcerns = { mount: mount };
})(window);