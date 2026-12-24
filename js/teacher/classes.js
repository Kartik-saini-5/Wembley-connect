(function (global) {
  var ROOT = '../../';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mount(root) {
    if (!root) return;
    var teacher = global.TeacherStore ? TeacherStore.getTeacher() : { classes: [] };
    var classes = teacher.classes || [];
    var selectedClassId = classes[0] ? classes[0].id : '';
    var notices = global.TeacherStore ? TeacherStore.loadNotices() : [];

    function render() {
      var clsObj = classes.filter(function (c) { return c.id === selectedClassId; })[0] || classes[0];
      var classNotices = notices.filter(function (n) { return n.classId === selectedClassId; });

      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Class Management</h1><p class="page-subtitle">Assigned classes, student lists & Class Notice Board 1</p></div>' +
        '</div>' +

        '<div class="teacher-actions-grid">' +
          classes.map(function (c) {
            return '<a class="teacher-action-card" href="#" data-select-class="' + esc(c.id) + '">' +
              '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-users') + '"></use></svg></div>' +
              '<div class="teacher-action-title">' + esc(c.cls) + '-' + esc(c.section) + ' · ' + esc(c.subject) + '</div>' +
              '<div class="teacher-action-sub">' + c.students.length + ' students · ' + esc(c.room) + '</div>' +
            '</a>';
          }).join('') +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-header">' +
            '<div class="card-title">' + (clsObj ? esc(clsObj.cls) + '-' + esc(clsObj.section) + ' Student List' : 'Student List') + '</div>' +
            '<a class="btn btn-outline btn-sm" href="attendance.html?class=' + encodeURIComponent(selectedClassId) + '">Mark Attendance</a>' +
          '</div>' +
          '<div class="table-wrap" data-mobile-cards="true" style="box-shadow:none"><table class="data-table">' +
            '<thead><tr><th>Roll No.</th><th>Student Name</th><th>Class</th><th style="text-align:right">Action</th></tr></thead><tbody>' +
            (clsObj && clsObj.students.length ? clsObj.students.map(function (st) {
              return '<tr>' +
                '<td data-label="Roll"><strong>' + esc(st.roll) + '</strong></td>' +
                '<td data-label="Name">' + esc(st.name) + '</td>' +
                '<td data-label="Class">' + esc(clsObj.cls) + '-' + esc(clsObj.section) + '</td>' +
                '<td data-label="Action"><div class="action-icons"><button type="button" class="btn btn-outline btn-sm" data-view-student="' + esc(st.roll) + '">View</button></div></td>' +
              '</tr>';
            }).join('') : '<tr><td colspan="4"><div class="empty-state"><div class="empty-state-text">No students.</div></div></td></tr>') +
          '</tbody></table></div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header">' +
            '<div class="card-title">Class Notice Board 1 — ' + (clsObj ? esc(clsObj.cls) + '-' + esc(clsObj.section) : '') + '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="cnTitle">Notice Title <span class="required">*</span></label>' +
            '<input class="form-input" id="cnTitle" placeholder="e.g. Mathematics Test on Friday">' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="cnBody">Message <span class="required">*</span></label>' +
            '<textarea class="form-textarea" id="cnBody" placeholder="Write class-specific notice..."></textarea>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-block" id="publishClassNoticeBtn">Publish Class Notice</button>' +
          '<hr class="divider">' +
          '<div id="classNoticeList">' +
            (classNotices.length ? classNotices.map(function (n) {
              return '<div class="notice-board-item">' +
                '<div class="notice-board-title">' + esc(n.title) + '</div>' +
                '<div class="notice-board-meta">Published ' + esc(n.date) + ' · ' + esc(n.teacher || 'Teacher') + '</div>' +
                '<div class="notice-board-meta mt-1">' + esc(n.body) + '</div>' +
              '</div>';
            }).join('') : '<div class="empty-state"><div class="empty-state-text">Is class ke liye koi notice nahi.</div></div>') +
          '</div>' +
        '</div>';

      var selectCards = root.querySelectorAll('[data-select-class]');
      for (var i = 0; i < selectCards.length; i++) {
        (function (a) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            selectedClassId = a.getAttribute('data-select-class');
            render();
          });
        })(selectCards[i]);
      }

      var viewBtns = root.querySelectorAll('[data-view-student]');
      for (var j = 0; j < viewBtns.length; j++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var roll = btn.getAttribute('data-view-student');
            var st = clsObj.students.filter(function (x) { return x.roll === roll; })[0];
            if (!st) return;
            Modal.open({
              title: 'Student Details',
              bodyHTML:
                '<div class="receipt-paper">' +
                  '<div class="receipt-row"><span>Name</span><strong>' + esc(st.name) + '</strong></div>' +
                  '<div class="receipt-row"><span>Roll No.</span><strong>' + esc(st.roll) + '</strong></div>' +
                  '<div class="receipt-row"><span>Class</span><strong>' + esc(clsObj.cls) + '-' + esc(clsObj.section) + '</strong></div>' +
                  '<div class="receipt-row"><span>Subject</span><strong>' + esc(clsObj.subject) + '</strong></div>' +
                '</div>',
              showCancel: false,
              confirmText: 'Close'
            });
          });
        })(viewBtns[j]);
      }

      var pubBtn = root.querySelector('#publishClassNoticeBtn');
      if (pubBtn) {
        pubBtn.addEventListener('click', function () {
          var title = root.querySelector('#cnTitle').value.trim();
          var body = root.querySelector('#cnBody').value.trim();
          if (!title || !body) {
            if (global.Toast) global.Toast.error('Notice Title aur Message dono required hain');
            return;
          }
          notices.unshift({
            id: Date.now(),
            classId: selectedClassId,
            title: title,
            body: body,
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            teacher: teacher.name || 'Teacher'
          });
          if (global.TeacherStore) TeacherStore.saveNotices(notices);
          if (global.Toast) global.Toast.success('Class Notice published');
          render();
        });
      }
    }

    render();
  }

  global.TeacherClasses = { mount: mount };
})(window);