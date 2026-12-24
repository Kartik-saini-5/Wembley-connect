(function (global) {
  var ROOT = '../../';
  var STORE_KEY = 'wc_admin_finance_v1';
  var AUDIT_KEY = 'wc_admin_audit_v1';

  var DEFAULT_DATA = {
    exams: [
      { id: 1, name: 'Mid-Term Examination 2025', cls: 'Class 10', dates: '22 Dec – 31 Dec 2025', status: 'Published' },
      { id: 2, name: 'Unit Test 2', cls: 'Class 9', dates: '18 Dec – 20 Dec 2025', status: 'Draft' },
      { id: 3, name: 'Pre-Board 2026', cls: 'Class 12', dates: '10 Jan – 20 Jan 2026', status: 'Scheduled' }
    ],
    results: [
      { id: 1, student: 'Student Name', cls: 'Class 10-A', subject: 'Mathematics', marks: 92, max: 100, grade: 'A+', remarks: 'Excellent' },
      { id: 2, student: 'Ananya Verma', cls: 'Class 10-A', subject: 'Science', marks: 88, max: 100, grade: 'A', remarks: 'Good' },
      { id: 3, student: 'Kabir Singh', cls: 'Class 9-B', subject: 'English', marks: 79, max: 100, grade: 'B+', remarks: 'Needs improvement' }
    ],
    fees: [
      { id: 1, student: 'Student Name', cls: 'Class 10-A', type: 'Term 1', amount: 5000, due: '10 Apr 2025', status: 'Paid', receipt: 'WAC-RCPT-1001' },
      { id: 2, student: 'Ananya Verma', cls: 'Class 5-B', type: 'Term 3', amount: 2500, due: '15 Jan 2026', status: 'Pending', receipt: '—' },
      { id: 3, student: 'Kabir Singh', cls: 'Class 12 (Science)-A', type: 'Term 2', amount: 6000, due: '10 Sep 2025', status: 'Overdue', receipt: '—' }
    ]
  };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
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
  function calcGrade(marks, max) {
    var pct = max > 0 ? (marks / max) * 100 : 0;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
  }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

  function mount(root) {
    if (!root) return;
    var data = load();
    var activeTab = 'Examinations';
    var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

    function render() {
      var collected = data.fees.filter(function (f) { return f.status === 'Paid'; }).reduce(function (s, f) { return s + Number(f.amount); }, 0) + 415000;
      var pending = data.fees.filter(function (f) { return f.status !== 'Paid'; }).reduce(function (s, f) { return s + Number(f.amount); }, 0) + 80000;
      var receipts = data.fees.filter(function (f) { return f.status === 'Paid'; }).length + 310;

      root.innerHTML =
        '<div class="admin-page-head">' +
          '<div><h1 class="page-title">Finance & Exams</h1><p class="page-subtitle">Examination management, results and fee records</p></div>' +
          '<div class="flex gap-2 flex-wrap">' +
            '<button type="button" class="btn btn-primary" id="createExamBtn">+ Create Exam</button>' +
            '<button type="button" class="btn btn-outline" id="addFeeBtn">+ Add Fee Record</button>' +
          '</div>' +
        '</div>' +

        '<section class="kpi-grid stagger">' +
          '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon green"><svg class="icon"><use href="' + icon('icon-finance') + '"></use></svg></div><span class="kpi-delta">Collected</span></div><div class="kpi-value">' + inr(collected) + '</div><div class="kpi-label">Fee Collection (2025–26)</div></div>' +
          '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon orange"><svg class="icon"><use href="' + icon('icon-clock') + '"></use></svg></div><span class="kpi-delta warn">Pending</span></div><div class="kpi-value">' + inr(pending) + '</div><div class="kpi-label">Pending / Overdue Fees</div></div>' +
          '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon"><svg class="icon"><use href="' + icon('icon-receipt') + '"></use></svg></div><span class="kpi-delta">Issued</span></div><div class="kpi-value">' + receipts + '</div><div class="kpi-label">Receipts Generated</div></div>' +
          '<div class="kpi-card"><div class="kpi-top"><div class="kpi-icon blue"><svg class="icon"><use href="' + icon('icon-exam') + '"></use></svg></div><span class="kpi-delta">Active</span></div><div class="kpi-value">' + data.exams.length + '</div><div class="kpi-label">Examinations Configured</div></div>' +
        '</section>' +

        '<div class="tabs">' +
          ['Examinations', 'Results', 'Fee Management'].map(function (t) {
            return '<button type="button" class="tab-btn ' + (activeTab === t ? 'active' : '') + '" data-tab="' + t + '">' + t + '</button>';
          }).join('') +
        '</div>' +
        '<div id="finTabBody"></div>';

      var tabs = root.querySelectorAll('[data-tab]');
      for (var i = 0; i < tabs.length; i++) {
        (function (btn) { btn.addEventListener('click', function () { activeTab = btn.dataset.tab; render(); }); })(tabs[i]);
      }

      root.querySelector('#createExamBtn').addEventListener('click', openCreateExam);
      root.querySelector('#addFeeBtn').addEventListener('click', openAddFee);

      renderTabBody(root.querySelector('#finTabBody'));
    }

    function renderTabBody(body) {
      if (activeTab === 'Examinations') {
        body.innerHTML =
          '<div class="table-wrap" data-mobile-cards="true"><table class="data-table">' +
            '<thead><tr><th>Exam</th><th>Class</th><th>Dates</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.exams.map(function (e) {
              return '<tr>' +
                '<td data-label="Exam"><strong>' + esc(e.name) + '</strong></td>' +
                '<td data-label="Class">' + esc(e.cls) + '</td>' +
                '<td data-label="Dates">' + esc(e.dates) + '</td>' +
                '<td data-label="Status"><span class="badge ' + (e.status === 'Published' ? 'badge-success' : e.status === 'Scheduled' ? 'badge-warning' : 'badge-neutral') + '">' + esc(e.status) + '</span></td>' +
                '<td data-label="Actions"><div class="action-icons">' +
                  '<button type="button" class="btn btn-outline btn-sm" data-toggle-exam="' + e.id + '">' + (e.status === 'Published' ? 'Unpublish' : 'Publish') + '</button>' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-del-exam="' + e.id + '" title="Delete"><svg class="icon icon-sm"><use href="' + icon('icon-trash') + '"></use></svg></button>' +
                '</div></td>' +
              '</tr>';
            }).join('') +
          '</tbody></table></div>';

        var tBtns = body.querySelectorAll('[data-toggle-exam]');
        for (var i = 0; i < tBtns.length; i++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              var e = data.exams.filter(function (x) { return x.id === Number(btn.dataset.toggleExam); })[0];
              if (!e) return;
              e.status = e.status === 'Published' ? 'Draft' : 'Published';
              logAudit(e.status === 'Published' ? 'result.published' : 'result.unpublished', e.name, e.cls + ' exam status: ' + e.status);
              save(data);
              Toast.success(e.name + ' ' + e.status);
              render();
            });
          })(tBtns[i]);
        }
        var dBtns = body.querySelectorAll('[data-del-exam]');
        for (var j = 0; j < dBtns.length; j++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              var id = Number(btn.dataset.delExam);
              Modal.confirm({
                title: 'Delete examination?', message: 'Exam list se hat jayega.', danger: true,
                onConfirm: function () {
                  data.exams = data.exams.filter(function (x) { return x.id !== id; });
                  logAudit('exam.deleted', String(id), 'Exam removed');
                  save(data); render();
                  Toast.success('Exam deleted');
                }
              });
            });
          })(dBtns[j]);
        }
      }

      if (activeTab === 'Results') {
        body.innerHTML =
          '<div class="table-wrap" data-mobile-cards="true"><table class="data-table">' +
            '<thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Marks</th><th>Grade</th><th>Remarks</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.results.map(function (r) {
              return '<tr>' +
                '<td data-label="Student"><strong>' + esc(r.student) + '</strong></td>' +
                '<td data-label="Class">' + esc(r.cls) + '</td>' +
                '<td data-label="Subject">' + esc(r.subject) + '</td>' +
                '<td data-label="Marks">' + r.marks + ' / ' + r.max + '</td>' +
                '<td data-label="Grade"><span class="badge ' + (['A+', 'A'].indexOf(r.grade) !== -1 ? 'badge-success' : r.grade === 'B+' ? 'badge-warning' : 'badge-neutral') + '">' + esc(r.grade) + '</span></td>' +
                '<td data-label="Remarks">' + esc(r.remarks || '—') + '</td>' +
                '<td data-label="Actions"><div class="action-icons">' +
                  '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-edit-result="' + r.id + '" title="Edit Marks"><svg class="icon icon-sm"><use href="' + icon('icon-edit') + '"></use></svg></button>' +
                '</div></td>' +
              '</tr>';
            }).join('') +
          '</tbody></table></div>' +
          '<p class="text-xs text-muted mt-3">Marks edit karne par grade automatically calculate hota hai.</p>';

        var eBtns = body.querySelectorAll('[data-edit-result]');
        for (var k = 0; k < eBtns.length; k++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              var r = data.results.filter(function (x) { return x.id === Number(btn.dataset.editResult); })[0];
              if (!r) return;
              Modal.open({
                title: 'Edit Marks — ' + r.student,
                bodyHTML:
                  '<div class="form-row">' +
                    '<div class="form-group"><label class="form-label">Marks Obtained</label><input class="form-input" id="rmMarks" type="number" min="0" value="' + r.marks + '"></div>' +
                    '<div class="form-group"><label class="form-label">Max Marks</label><input class="form-input" id="rmMax" type="number" min="1" value="' + r.max + '"></div>' +
                  '</div>' +
                  '<div class="form-group"><label class="form-label">Remarks</label><input class="form-input" id="rmRemarks" value="' + esc(r.remarks || '') + '"></div>',
                confirmText: 'Save Marks',
                onConfirm: function (ctx) {
                  var b = ctx.bodyEl;
                  var marks = Number(b.querySelector('#rmMarks').value);
                  var max = Number(b.querySelector('#rmMax').value);
                  if (isNaN(marks) || marks < 0 || max <= 0 || marks > max) { Toast.error('Valid marks (0 ≤ marks ≤ max) enter karein'); return false; }
                  r.marks = marks; r.max = max; r.grade = calcGrade(marks, max);
                  r.remarks = b.querySelector('#rmRemarks').value.trim() || '—';
                  logAudit('result.updated', r.student, r.subject + ': ' + marks + '/' + max + ' (' + r.grade + ')');
                  save(data); render();
                  Toast.success('Marks updated & grade recalculated');
                  return true;
                }
              });
            });
          })(eBtns[k]);
        }
      }

      if (activeTab === 'Fee Management') {
        body.innerHTML =
          '<div class="table-wrap" data-mobile-cards="true"><table class="data-table">' +
            '<thead><tr><th>Student</th><th>Class</th><th>Fee Type</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Receipt</th><th style="text-align:right">Actions</th></tr></thead><tbody>' +
            data.fees.map(function (f) {
              return '<tr>' +
                '<td data-label="Student"><strong>' + esc(f.student) + '</strong></td>' +
                '<td data-label="Class">' + esc(f.cls) + '</td>' +
                '<td data-label="Type">' + esc(f.type) + '</td>' +
                '<td data-label="Amount">' + inr(f.amount) + '</td>' +
                '<td data-label="Due">' + esc(f.due) + '</td>' +
                '<td data-label="Status"><span class="badge ' + (f.status === 'Paid' ? 'badge-success' : f.status === 'Overdue' ? 'badge-danger' : 'badge-warning') + '">' + esc(f.status) + '</span></td>' +
                '<td data-label="Receipt">' + (f.receipt !== '—' ? '<button type="button" class="attachment-chip" data-receipt="' + f.id + '"><svg class="icon icon-sm"><use href="' + icon('icon-download') + '"></use></svg>' + esc(f.receipt) + '</button>' : '<span class="text-muted">—</span>') + '</td>' +
                '<td data-label="Actions"><div class="action-icons">' +
                  (f.status !== 'Paid' ? '<button type="button" class="btn btn-outline btn-sm" data-pay-fee="' + f.id + '">Mark Paid</button>' : '<button type="button" class="btn btn-ghost btn-sm" data-receipt="' + f.id + '">Receipt</button>') +
                '</div></td>' +
              '</tr>';
            }).join('') +
          '</tbody></table></div>';

        var pBtns = body.querySelectorAll('[data-pay-fee]');
        for (var m = 0; m < pBtns.length; m++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              var f = data.fees.filter(function (x) { return x.id === Number(btn.dataset.payFee); })[0];
              if (!f) return;
              Modal.confirm({
                title: 'Mark Paid — ' + f.student,
                message: f.type + ' fee ' + inr(f.amount) + ' ko Paid mark karein aur receipt generate karein?',
                confirmText: 'Confirm Payment',
                onConfirm: function () {
                  f.status = 'Paid';
                  f.receipt = 'WAC-RCPT-' + Math.floor(1000 + Math.random() * 9000);
                  logAudit('fee.paid', f.student, f.type + ' ' + inr(f.amount) + ' paid · ' + f.receipt);
                  save(data); render();
                  Toast.success('Payment recorded · ' + f.receipt);
                }
              });
            });
          })(pBtns[m]);
        }

        var rBtns = body.querySelectorAll('[data-receipt]');
        for (var n = 0; n < rBtns.length; n++) {
          (function (btn) {
            btn.addEventListener('click', function () {
              var f = data.fees.filter(function (x) { return x.id === Number(btn.dataset.receipt); })[0];
              if (!f) return;
              Modal.open({
                title: 'Fee Receipt — ' + f.receipt,
                bodyHTML:
                  '<div class="receipt-paper">' +
                    '<div class="receipt-head"><div><div class="receipt-school">Wembley Academy, Khatauli</div>' +
                      '<div class="text-xs text-muted">Nursery to Class 12 · Session 2025–26</div></div><span class="badge badge-success">PAID</span></div>' +
                    '<div class="receipt-row"><span>Student</span><strong>' + esc(f.student) + '</strong></div>' +
                    '<div class="receipt-row"><span>Class</span><strong>' + esc(f.cls) + '</strong></div>' +
                    '<div class="receipt-row"><span>Fee Type</span><strong>' + esc(f.type) + '</strong></div>' +
                    '<div class="receipt-row"><span>Due Date</span><strong>' + esc(f.due) + '</strong></div>' +
                    '<div class="receipt-row"><span>Receipt No.</span><strong>' + esc(f.receipt) + '</strong></div>' +
                    '<div class="receipt-row"><span>Amount Paid</span><strong style="font-size:16px">' + inr(f.amount) + '</strong></div>' +
                  '</div>',
                confirmText: 'Print Receipt', cancelText: 'Close',
                onConfirm: function () { window.print(); return false; }
              });
            });
          })(rBtns[n]);
        }
      }
    }

    function openCreateExam() {
      Modal.open({
        title: 'Create Examination',
        bodyHTML:
          '<div class="form-group"><label class="form-label">Exam Name</label><input class="form-input" id="exName" placeholder="e.g. Half-Yearly Exam 2026"></div>' +
          '<div class="form-group"><label class="form-label">Class</label><select class="form-select" id="exCls">' +
            ['Nursery', 'LKG', 'UKG', 'Class 1', 'Class 5', 'Class 8', 'Class 9', 'Class 10', 'Class 11 (Science)', 'Class 12 (Science)', 'Class 12 (Commerce)']
              .map(function (c) { return '<option>' + c + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="form-group"><label class="form-label">Dates</label><input class="form-input" id="exDates" placeholder="e.g. 10 Feb – 20 Feb 2026"></div>',
        confirmText: 'Create',
        onConfirm: function (ctx) {
          var b = ctx.bodyEl;
          var name = b.querySelector('#exName').value.trim();
          var dates = b.querySelector('#exDates').value.trim();
          if (!name || !dates) { Toast.error('Exam name and dates required'); return false; }
          data.exams.unshift({ id: Date.now(), name: name, cls: b.querySelector('#exCls').value, dates: dates, status: 'Draft' });
          logAudit('exam.created', name, 'Draft exam created for ' + data.exams[0].cls);
          save(data);
          activeTab = 'Examinations';
          render();
          Toast.success('Exam created (Draft)');
          return true;
        }
      });
    }

    function openAddFee() {
      Modal.open({
        title: 'Add Fee Record',
        bodyHTML:
          '<div class="form-group"><label class="form-label">Student Name</label><input class="form-input" id="feStudent" placeholder="e.g. Student Name"></div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label">Class</label><input class="form-input" id="feCls" value="Class 10-A"></div>' +
            '<div class="form-group"><label class="form-label">Fee Type</label><input class="form-input" id="feType" value="Term 3"></div>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label">Amount (₹)</label><input class="form-input" id="feAmt" type="number" min="1" value="2500"></div>' +
            '<div class="form-group"><label class="form-label">Due Date</label><input class="form-input" id="feDue" value="15 Jan 2026"></div>' +
          '</div>',
        confirmText: 'Add Record',
        onConfirm: function (ctx) {
          var b = ctx.bodyEl;
          var student = b.querySelector('#feStudent').value.trim();
          var amt = Number(b.querySelector('#feAmt').value);
          if (!student || !amt || amt <= 0) { Toast.error('Student and valid amount required'); return false; }
          data.fees.unshift({
            id: Date.now(), student: student,
            cls: b.querySelector('#feCls').value.trim() || 'Class 10-A',
            type: b.querySelector('#feType').value.trim() || 'Fee',
            amount: amt, due: b.querySelector('#feDue').value.trim() || '15 Jan 2026',
            status: 'Pending', receipt: '—'
          });
          logAudit('fee.created', student, data.fees[0].type + ' ' + inr(amt) + ' added');
          save(data);
          activeTab = 'Fee Management';
          render();
          Toast.success('Fee record added');
          return true;
        }
      });
    }

    render();
  }

  global.AdminFinanceExams = { mount: mount };
})(window);