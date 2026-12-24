(function (global) {
  var ROOT = '../../';
  var AUDIT_KEY = 'wc_admin_audit_v1';

  var DEFAULT_AUDIT = [
    { ts: '16 Dec 2025 · 10:15 AM', actor: 'Admin', action: 'result.published', entity: 'Mid-Term 2025', details: 'Class 10 results published' },
    { ts: '16 Dec 2025 · 09:40 AM', actor: 'Admin', action: 'user.provisioned', entity: 'STU-2025-0024', details: 'New student account created' },
    { ts: '16 Dec 2025 · 09:20 AM', actor: 'Admin', action: 'substitution.assigned', entity: 'SUB #12', details: 'Class 10-A Period 2 → Mrs. Gupta' },
    { ts: '15 Dec 2025 · 04:05 PM', actor: 'Accounts', action: 'fee.paid', entity: 'STU-2025-0024', details: 'Term 2 receipt marked Paid' }
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function getAudit() {
    try {
      var raw = localStorage.getItem(AUDIT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try { localStorage.setItem(AUDIT_KEY, JSON.stringify(DEFAULT_AUDIT)); } catch (e) {}
    return DEFAULT_AUDIT.slice();
  }

  function getSummary() {
    var people = [];
    try { people = JSON.parse(localStorage.getItem('wc_admin_people_v1') || '[]'); } catch (e) {}
    var finance = null, ops = null;
    try { finance = JSON.parse(localStorage.getItem('wc_admin_finance_v1') || 'null'); } catch (e) {}
    try { ops = JSON.parse(localStorage.getItem('wc_admin_ops_v1') || 'null'); } catch (e) {}

    return {
      students: (people.filter(function (p) { return p.role === 'Student'; }).length) || 640,
      teachers: (people.filter(function (p) { return p.role === 'Teacher'; }).length) || 42,
      activeStaff: (people.filter(function (p) { return p.status === 'Active'; }).length) || 38,
      exams: (finance && finance.exams ? finance.exams.length : 3),
      collected: (finance && finance.fees ? finance.fees.filter(function (f) { return f.status === 'Paid'; }).reduce(function (s, f) { return s + Number(f.amount); }, 0) : 10000),
      pending: (finance && finance.fees ? finance.fees.filter(function (f) { return f.status !== 'Paid'; }).reduce(function (s, f) { return s + Number(f.amount); }, 0) : 2500),
      concerns: (ops && ops.concerns ? ops.concerns.length : 2),
      substitutions: (ops && ops.substitutions ? ops.substitutions.length : 2)
    };
  }

  function mount(root) {
    if (!root) return;
    var search = '';
    var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

    root.innerHTML =
      '<div class="card mb-4">' +
        '<div class="card-header"><div class="card-title"><svg class="icon"><use href="' + icon('icon-reports') + '"></use></svg>Reports</div><span class="text-xs text-muted">Generated live from current school data</span></div>' +
        '<div class="report-grid">' +
          '<div class="card report-card" style="box-shadow:none"><div class="report-icon"><svg class="icon"><use href="' + icon('icon-attendance') + '"></use></svg></div><div class="report-title">Attendance Report</div><div class="report-text">Class-wise and monthly attendance summary.</div><button type="button" class="btn btn-outline btn-sm mt-2" data-report="attendance">Generate</button></div>' +
          '<div class="card report-card" style="box-shadow:none"><div class="report-icon"><svg class="icon"><use href="' + icon('icon-finance') + '"></use></svg></div><div class="report-title">Fee Collection Report</div><div class="report-text">Collected, pending and overdue fee records.</div><button type="button" class="btn btn-outline btn-sm mt-2" data-report="fees">Generate</button></div>' +
          '<div class="card report-card" style="box-shadow:none"><div class="report-icon"><svg class="icon"><use href="' + icon('icon-exam') + '"></use></svg></div><div class="report-title">Academic Performance</div><div class="report-text">Exam results, grades and subject averages.</div><button type="button" class="btn btn-outline btn-sm mt-2" data-report="academics">Generate</button></div>' +
          '<div class="card report-card" style="box-shadow:none"><div class="report-icon"><svg class="icon"><use href="' + icon('icon-staff') + '"></use></svg></div><div class="report-title">Staff & Operations Report</div><div class="report-text">Staff attendance, substitutions and concerns.</div><button type="button" class="btn btn-outline btn-sm mt-2" data-report="staff">Generate</button></div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-header"><div class="card-title">Audit Logs</div><span class="badge badge-primary">Append-only</span></div>' +
        '<div class="toolbar"><div class="search-wrap"><svg class="icon"><use href="' + icon('icon-search') + '"></use></svg><input class="form-input" id="auditSearch" placeholder="Filter audit logs by action, actor or entity..."></div></div>' +
        '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none" id="auditTableWrap"></div>' +
      '</div>';

    function renderAudit() {
      var q = search.trim().toLowerCase();
      var logs = getAudit().filter(function (a) {
        if (!q) return true;
        return (a.actor + ' ' + a.action + ' ' + a.entity + ' ' + a.details).toLowerCase().indexOf(q) !== -1;
      });
      var wrap = root.querySelector('#auditTableWrap');
      wrap.innerHTML =
        '<table class="data-table">' +
          '<thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead><tbody>' +
          (logs.length ? logs.map(function (l) {
            return '<tr>' +
              '<td data-label="Timestamp">' + esc(l.ts) + '</td>' +
              '<td data-label="Actor">' + esc(l.actor) + '</td>' +
              '<td data-label="Action"><span class="badge badge-primary">' + esc(l.action) + '</span></td>' +
              '<td data-label="Entity"><strong>' + esc(l.entity) + '</strong></td>' +
              '<td data-label="Details">' + esc(l.details) + '</td>' +
            '</tr>';
          }).join('') : '<tr><td colspan="5"><div class="empty-state"><div class="empty-state-title">No matching logs</div></div></td></tr>') +
        '</tbody></table>';
    }

    root.querySelector('#auditSearch').addEventListener('input', function (e) {
      search = e.target.value; renderAudit();
    });

    var reportBtns = root.querySelectorAll('[data-report]');
    for (var i = 0; i < reportBtns.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var type = btn.dataset.report;
          var s = getSummary();
          var title = 'Report';
          var rows = '';
          if (type === 'attendance') {
            title = 'Attendance Report — Dec 2025';
            rows =
              '<div class="receipt-row"><span>School</span><strong>Wembley Academy, Khatauli</strong></div>' +
              '<div class="receipt-row"><span>Classes Covered</span><strong>Nursery to Class 12</strong></div>' +
              '<div class="receipt-row"><span>Overall Average Attendance</span><strong>94%</strong></div>' +
              '<div class="receipt-row"><span>Present Today</span><strong>94%</strong></div>' +
              '<div class="receipt-row"><span>Absent Today</span><strong>4%</strong></div>' +
              '<div class="receipt-row"><span>Late / Leave</span><strong>2%</strong></div>';
          } else if (type === 'fees') {
            title = 'Fee Collection Report — 2025–26';
            rows =
              '<div class="receipt-row"><span>Collected (Demo + Live)</span><strong>₹' + (415000 + s.collected).toLocaleString('en-IN') + '</strong></div>' +
              '<div class="receipt-row"><span>Pending / Overdue</span><strong>₹' + (80000 + s.pending).toLocaleString('en-IN') + '</strong></div>' +
              '<div class="receipt-row"><span>Total Receipts Issued</span><strong>' + (310 + (s.collected > 0 ? 2 : 0)) + '</strong></div>';
          } else if (type === 'academics') {
            title = 'Academic Performance Report';
            rows =
              '<div class="receipt-row"><span>Active Exams Configured</span><strong>' + s.exams + '</strong></div>' +
              '<div class="receipt-row"><span>Students Enrolled</span><strong>' + s.students + '</strong></div>' +
              '<div class="receipt-row"><span>Result Publish Status</span><strong>Mid-Term 2025 Published</strong></div>';
          } else {
            title = 'Staff & Operations Report';
            rows =
              '<div class="receipt-row"><span>Total Teachers / Staff</span><strong>' + s.teachers + '</strong></div>' +
              '<div class="receipt-row"><span>Active Staff Records</span><strong>' + s.activeStaff + '</strong></div>' +
              '<div class="receipt-row"><span>Substitution Requests</span><strong>' + s.substitutions + '</strong></div>' +
              '<div class="receipt-row"><span>Student Concerns Logged</span><strong>' + s.concerns + '</strong></div>';
          }

          Modal.open({
            title: title,
            bodyHTML:
              '<div class="receipt-paper">' +
                '<div class="receipt-head"><div><div class="receipt-school">Wembley Connect — Admin Report</div>' +
                  '<div class="text-xs text-muted">Generated ' + new Date().toLocaleString('en-IN') + '</div></div>' +
                  '<span class="badge badge-primary">READY</span></div>' +
                rows +
                '<p class="text-xs text-muted mt-3">Phase 5 me ye report Supabase live data + CSV/PDF export ke saath aayegi.</p>' +
              '</div>',
            confirmText: 'Print / Save PDF', cancelText: 'Close',
            onConfirm: function () { window.print(); return false; }
          });
          Toast.info(title + ' generated');
        });
      })(reportBtns[i]);
    }

    renderAudit();
  }

  global.AdminReports = { mount: mount };
})(window);