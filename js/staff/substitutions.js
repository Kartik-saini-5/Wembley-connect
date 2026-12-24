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
      substitutions: [
        { id: 1, cls: 'Class 9-B', section: 'B', period: 'Period 4', subject: 'Mathematics', teacher: 'Mr. Verma', date: '16 Dec 2025', reason: 'Medical appointment', status: 'Pending', substitute: '—' },
        { id: 2, cls: 'Class 10-A', section: 'A', period: 'Period 2', subject: 'English', teacher: 'Mrs. Sharma', date: '16 Dec 2025', reason: 'Official duty', status: 'Assigned', substitute: 'Mrs. Gupta' }
      ],
      concerns: [],
      notices: []
    };
  }
  function saveOps(d) { try { localStorage.setItem(OPS_KEY, JSON.stringify(d)); } catch (e) {} }

  function mount(root) {
    if (!root) return;
    var ops = loadOps();
    if (!Array.isArray(ops.substitutions)) ops.substitutions = [];

    function render() {
      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Period Substitutions</h1><p class="page-subtitle">Request, review and track substitute assignments</p></div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Request Substitution</div></div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label" for="subTeacher">Regular Teacher</label><input class="form-input" id="subTeacher" value="Mr. Verma"></div>' +
            '<div class="form-group"><label class="form-label" for="subClass">Class</label><select class="form-select" id="subClass"><option>Class 10-A</option><option>Class 9-B</option><option>Class 8-A</option><option>Class 12 (Science)-A</option></select></div>' +
          '</div>' +
          '<div class="form-row-3">' +
            '<div class="form-group"><label class="form-label" for="subSubject">Subject</label><select class="form-select" id="subSubject"><option>Mathematics</option><option>English</option><option>Science</option></select></div>' +
            '<div class="form-group"><label class="form-label" for="subPeriod">Period</label><select class="form-select" id="subPeriod"><option>Period 1</option><option>Period 2</option><option selected>Period 3</option><option>Period 4</option><option>Period 5</option></select></div>' +
            '<div class="form-group"><label class="form-label" for="subDate">Date</label><input class="form-input" id="subDate" type="date"></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label" for="subReason">Reason <span class="required">*</span></label><input class="form-input" id="subReason" placeholder="e.g. Medical appointment"></div>' +
          '<button type="button" class="btn btn-primary btn-block" id="submitSubBtn">Submit Request</button>' +
        '</div>' +

        '<div class="section-title">Requests</div>' +
        (ops.substitutions.length ? ops.substitutions.map(function (s) {
          return '<article class="card sub-card">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="badge badge-primary">' + esc(s.cls) + ' · ' + esc(s.period) + '</span>' +
              '<span class="badge ' + (s.status === 'Assigned' ? 'badge-success' : s.status === 'Completed' ? 'badge-info' : s.status === 'Cancelled' ? 'badge-neutral' : 'badge-warning') + '">' + esc(s.status) + '</span>' +
            '</div>' +
            '<div class="sub-grid">' +
              '<div><div class="sub-label">Regular Teacher</div><div class="sub-value">' + esc(s.teacher) + '</div></div>' +
              '<div><div class="sub-label">Subject</div><div class="sub-value">' + esc(s.subject) + '</div></div>' +
              '<div><div class="sub-label">Date</div><div class="sub-value">' + esc(s.date) + '</div></div>' +
              '<div><div class="sub-label">Reason</div><div class="sub-value">' + esc(s.reason) + '</div></div>' +
              '<div><div class="sub-label">Substitute</div><div class="sub-value">' + esc(s.substitute) + '</div></div>' +
            '</div>' +
            '<div class="timeline-row">' +
              '<span class="tl-dot done"></span> Requested <span>→</span>' +
              '<span class="tl-dot ' + (s.status !== 'Pending' ? 'done' : 'active') + '"></span> Admin Review <span>→</span>' +
              '<span class="tl-dot ' + (s.status === 'Assigned' || s.status === 'Completed' ? 'done' : '') + '"></span> Assigned <span>→</span>' +
              '<span class="tl-dot ' + (s.status === 'Completed' ? 'done' : '') + '"></span> Completed' +
            '</div>' +
          '</article>';
        }).join('') : '<div class="empty-state"><div class="empty-state-text">No substitution requests.</div></div>');

      var btn = root.querySelector('#submitSubBtn');
      if (btn) {
        btn.addEventListener('click', function () {
          var teacher = root.querySelector('#subTeacher').value.trim();
          var cls = root.querySelector('#subClass').value;
          var subject = root.querySelector('#subSubject').value;
          var period = root.querySelector('#subPeriod').value;
          var date = root.querySelector('#subDate').value;
          var reason = root.querySelector('#subReason').value.trim();

          if (!teacher || !reason) {
            if (global.Toast) global.Toast.error('Teacher name aur Reason required hain');
            return;
          }
          ops.substitutions.unshift({
            id: Date.now(),
            cls: cls,
            section: cls.split('-')[1] || 'A',
            period: period,
            subject: subject,
            teacher: teacher,
            date: date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            reason: reason,
            status: 'Pending',
            substitute: '—'
          });
          saveOps(ops);
          if (global.Toast) global.Toast.success('Substitution request submitted');
          render();
        });
      }
    }

    render();
  }

  global.StaffSubstitutions = { mount: mount };
})(window);