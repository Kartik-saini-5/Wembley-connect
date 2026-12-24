(function (global) {
  var ROOT = '../../';
  var STORE_KEY = 'wc_teacher_attendance_v1';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function saveHistory(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 60))); } catch (e) {}
  }

  function computeSummary(records) {
    var s = { present: 0, absent: 0, late: 0, half_day: 0 };
    records.forEach(function (r) { if (s[r.status] != null) s[r.status]++; });
    return s;
  }

  function mount(root) {
    if (!root) return;
    var teacher = global.TeacherStore ? TeacherStore.getTeacher() : { classes: [] };
    var classes = teacher.classes || [];
    var params = new URLSearchParams(window.location.search);
    var initialClass = params.get('class') || (classes[0] ? classes[0].id : '');
    var selectedClassId = initialClass;
    var selectedDate = todayStr();
    var records = [];
    var history = loadHistory();

    function loadRoster() {
      var cls = classes.filter(function (c) { return c.id === selectedClassId; })[0] || classes[0];
      records = cls ? cls.students.map(function (st) {
        return { roll: st.roll, name: st.name, status: 'present' };
      }) : [];
    }

    loadRoster();

    function render() {
      var clsObj = classes.filter(function (c) { return c.id === selectedClassId; })[0] || classes[0];
      var summary = computeSummary(records);

      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Mark Attendance</h1><p class="page-subtitle">Select an assigned class, mark students & submit</p></div>' +
        '</div>' +

        '<div class="stepper">' +
          '<div class="step completed"><span class="step-num">1</span> Class & Date</div>' +
          '<div class="step-line"></div>' +
          '<div class="step active"><span class="step-num">2</span> Mark Students</div>' +
          '<div class="step-line"></div>' +
          '<div class="step"><span class="step-num">3</span> Review & Submit</div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="form-row">' +
            '<div class="form-group" style="margin-bottom:0">' +
              '<label class="form-label" for="attClass">Assigned Class</label>' +
              '<select class="form-select" id="attClass">' +
                classes.map(function (c) {
                  return '<option value="' + esc(c.id) + '" ' + (c.id === selectedClassId ? 'selected' : '') + '>' +
                    esc(c.cls) + '-' + esc(c.section) + ' · ' + esc(c.subject) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0">' +
              '<label class="form-label" for="attDate">Date</label>' +
              '<input class="form-input" id="attDate" type="date" value="' + selectedDate + '">' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="section-title">' +
          '<span>' + (clsObj ? esc(clsObj.cls) + '-' + esc(clsObj.section) + ' Roster (' + records.length + ')' : 'Roster') + '</span>' +
          '<span class="text-xs text-muted">' + esc(selectedDate) + '</span>' +
        '</div>' +

        '<div id="rosterList">' +
          records.map(function (r, idx) {
            return '<div class="roster-item">' +
              '<div><div class="roster-item-name">' + esc(r.name) + '</div><div class="roster-item-roll">Roll No. ' + esc(r.roll) + '</div></div>' +
              '<div class="attendance-toggle" data-row="' + idx + '">' +
                '<button type="button" data-status="present" class="' + (r.status === 'present' ? 'selected' : '') + '">Present</button>' +
                '<button type="button" data-status="absent" class="' + (r.status === 'absent' ? 'selected' : '') + '">Absent</button>' +
                '<button type="button" data-status="late" class="' + (r.status === 'late' ? 'selected' : '') + '">Late</button>' +
                '<button type="button" data-status="half_day" class="' + (r.status === 'half_day' ? 'selected' : '') + '">Half</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="attendance-summary-bar">' +
          '<div class="text-sm text-muted">Total: <strong>' + records.length + '</strong> · Present: <strong style="color:#15803D">' + summary.present + '</strong> · Absent: <strong style="color:#B91C1C">' + summary.absent + '</strong> · Late: <strong style="color:#D97706">' + summary.late + '</strong> · Half: <strong style="color:#1D4ED8">' + summary.half_day + '</strong></div>' +
          '<div class="flex gap-2">' +
            '<button type="button" class="btn btn-outline btn-sm" id="markAllPresentBtn">All Present</button>' +
            '<button type="button" class="btn btn-primary" id="submitAttBtn">Review & Submit</button>' +
          '</div>' +
        '</div>' +

        '<div class="card mt-4">' +
          '<div class="card-header"><div class="card-title">Recent Submitted Attendance</div><span class="text-xs text-muted">' + history.length + ' records</span></div>' +
          (history.length ? history.slice(0, 6).map(function (h) {
            var sm = h.summary || {};
            return '<div class="list-item">' +
              '<div class="list-item-icon"><svg class="icon"><use href="' + icon('icon-attendance') + '"></use></svg></div>' +
              '<div class="list-item-content">' +
                '<div class="list-item-title">' + esc(h.classLabel) + ' · ' + esc(h.date) + '</div>' +
                '<div class="list-item-subtitle">P:' + (sm.present || 0) + ' A:' + (sm.absent || 0) + ' L:' + (sm.late || 0) + ' H:' + (sm.half_day || 0) + ' · ' + esc(h.submittedAt) + '</div>' +
              '</div>' +
              '<span class="badge badge-success">Submitted</span>' +
            '</div>';
          }).join('') : '<div class="empty-state"><div class="empty-state-text">Koi attendance submit nahi hui abhi.</div></div>') +
        '</div>';

      bind();
    }

    function bind() {
      var classSel = root.querySelector('#attClass');
      if (classSel) {
        classSel.addEventListener('change', function () {
          selectedClassId = classSel.value;
          loadRoster();
          render();
        });
      }

      var dateInput = root.querySelector('#attDate');
      if (dateInput) {
        dateInput.addEventListener('change', function () {
          selectedDate = dateInput.value || todayStr();
          var diffDays = Math.abs((new Date(todayStr()) - new Date(selectedDate)) / (1000 * 60 * 60 * 24));
          if (diffDays > 3 && global.Toast) {
            global.Toast.warning('Attendance edit window 3 din ki hai — admin approval required.');
          }
        });
      }

      var rowToggles = root.querySelectorAll('.attendance-toggle');
      for (var i = 0; i < rowToggles.length; i++) {
        (function (group) {
          var rowIdx = Number(group.getAttribute('data-row'));
          var btns = group.querySelectorAll('button');
          for (var j = 0; j < btns.length; j++) {
            (function (btn) {
              btn.addEventListener('click', function () {
                var st = btn.getAttribute('data-status');
                records[rowIdx].status = st;
                render();
              });
            })(btns[j]);
          }
        })(rowToggles[i]);
      }

      var allPresent = root.querySelector('#markAllPresentBtn');
      if (allPresent) {
        allPresent.addEventListener('click', function () {
          records.forEach(function (r) { r.status = 'present'; });
          render();
          if (global.Toast) global.Toast.info('All students marked Present');
        });
      }

      var submitBtn = root.querySelector('#submitAttBtn');
      if (submitBtn) {
        submitBtn.addEventListener('click', function () {
          var clsObj = classes.filter(function (c) { return c.id === selectedClassId; })[0] || classes[0];
          var summary = computeSummary(records);
          Modal.open({
            title: 'Review & Submit Attendance',
            bodyHTML:
              '<div class="receipt-paper">' +
                '<div class="receipt-head"><div><div class="receipt-school">' + esc(clsObj ? clsObj.cls + '-' + clsObj.section + ' · ' + clsObj.subject : 'Class') + '</div>' +
                  '<div class="text-xs text-muted">Date: ' + esc(selectedDate) + '</div></div><span class="badge badge-primary">REVIEW</span></div>' +
                '<div class="receipt-row"><span>Total Students</span><strong>' + records.length + '</strong></div>' +
                '<div class="receipt-row"><span>Present</span><strong class="text-success">' + summary.present + '</strong></div>' +
                '<div class="receipt-row"><span>Absent</span><strong class="text-danger">' + summary.absent + '</strong></div>' +
                '<div class="receipt-row"><span>Late</span><strong class="text-warning">' + summary.late + '</strong></div>' +
                '<div class="receipt-row"><span>Half Day</span><strong>' + summary.half_day + '</strong></div>' +
              '</div>' +
              '<p class="text-xs text-muted mt-2">Submit karne ke baad audit history me record ho jayegi.</p>',
            confirmText: 'Submit Attendance',
            cancelText: 'Back',
            onConfirm: function () {
              history.unshift({
                id: Date.now(),
                classId: selectedClassId,
                classLabel: clsObj ? clsObj.cls + '-' + clsObj.section : selectedClassId,
                date: selectedDate,
                summary: summary,
                records: records.slice(),
                submittedAt: new Date().toLocaleString('en-IN')
              });
              saveHistory(history);
              if (global.Toast) global.Toast.success('Attendance submitted securely');
              render();
              return true;
            }
          });
        });
      }
    }

    render();
  }

  global.TeacherAttendance = { mount: mount };
})(window);