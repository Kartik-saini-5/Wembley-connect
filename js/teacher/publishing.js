(function (global) {
  var ROOT = '../../';
  var STORE_KEY = 'wc_teacher_publishing_v1';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadPublished() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      { id: 1, cls: 'Class 10', section: 'A', subject: 'Mathematics', type: 'Homework', title: 'Exercise 5.2 Q9–Q15', description: 'Complete in notebook with steps.', dueDate: '17 Dec 2025', attachment: 'Algebra_WS.pdf', date: '16 Dec 2025' },
      { id: 2, cls: 'Class 9', section: 'B', subject: 'Mathematics', type: 'Classwork', title: 'Linear Equations examples', description: 'Solved examples 1–6 in class.', dueDate: '', attachment: '', date: '15 Dec 2025' }
    ];
  }

  function savePublished(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 50))); } catch (e) {}
  }

  function mount(root) {
    if (!root) return;
    var teacher = global.TeacherStore ? TeacherStore.getTeacher() : { classes: [] };
    var classes = teacher.classes || [];
    var published = loadPublished();
    var selectedType = 'Classwork';
    var attachmentName = '';

    function render() {
      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">Academic Publishing</h1><p class="page-subtitle">Publish classwork, homework or study material for assigned classes</p></div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="form-row-3">' +
            '<div class="form-group">' +
              '<label class="form-label" for="pubClass">Class</label>' +
              '<select class="form-select" id="pubClass">' +
                classes.map(function (c) {
                  return '<option value="' + esc(c.cls) + '|' + esc(c.section) + '|' + esc(c.subject) + '">' +
                    esc(c.cls) + '-' + esc(c.section) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label">Subject</label>' +
              '<input class="form-input" id="pubSubject" value="' + esc(teacher.subject || 'Mathematics') + '" readonly>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="pubDue">Due Date (Homework)</label>' +
              '<input class="form-input" id="pubDue" type="date">' +
            '</div>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label">Entry Type</label>' +
            '<div class="type-pills">' +
              ['Classwork', 'Homework', 'Study Material'].map(function (t) {
                return '<button type="button" class="type-pill ' + (selectedType === t ? 'active' : '') + '" data-type="' + t + '">' + t + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label" for="pubTitle">Title <span class="required">*</span></label>' +
            '<input class="form-input" id="pubTitle" placeholder="e.g. Chapter 5 — Algebra Exercise 5.2">' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label" for="pubDesc">Description <span class="required">*</span></label>' +
            '<textarea class="form-textarea" id="pubDesc" placeholder="Write instructions or details..."></textarea>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label">Attachment (PDF, DOCX, JPG, PNG)</label>' +
            '<div class="upload-zone" id="uploadZone">' +
              '<svg class="icon"><use href="' + icon('icon-upload') + '"></use></svg>' +
              '<div id="uploadLabel">' + (attachmentName ? 'Selected: ' + esc(attachmentName) : 'Click to attach file (UI preview)') + '</div>' +
              '<input type="file" id="pubFile" accept=".pdf,.docx,.jpg,.jpeg,.png" style="display:none">' +
            '</div>' +
          '</div>' +

          '<button type="button" class="btn btn-primary btn-block" id="publishEntryBtn">Publish to Students</button>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><div class="card-title">Recently Published</div><span class="text-xs text-muted">' + published.length + ' entries</span></div>' +
          (published.length ? published.map(function (p) {
            return '<div class="notice-board-item">' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                '<span class="badge badge-primary">' + esc(p.cls) + '-' + esc(p.section) + '</span>' +
                '<span class="badge badge-accent">' + esc(p.type) + '</span>' +
                '<span class="text-xs text-muted">' + esc(p.date) + '</span>' +
              '</div>' +
              '<div class="notice-board-title mt-2">' + esc(p.title) + '</div>' +
              '<div class="notice-board-meta">' + esc(p.description) + '</div>' +
              (p.dueDate ? '<div class="text-xs text-muted mt-1">Due: ' + esc(p.dueDate) + '</div>' : '') +
              (p.attachment ? '<div class="chat-attachment-chip mt-2"><svg class="icon icon-sm"><use href="' + icon('icon-download') + '"></use></svg>' + esc(p.attachment) + '</div>' : '') +
            '</div>';
          }).join('') : '<div class="empty-state"><div class="empty-state-text">Koi entry publish nahi hui.</div></div>') +
        '</div>';

      bind();
    }

    function bind() {
      var typeBtns = root.querySelectorAll('[data-type]');
      for (var i = 0; i < typeBtns.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            selectedType = btn.getAttribute('data-type');
            render();
          });
        })(typeBtns[i]);
      }

      var uploadZone = root.querySelector('#uploadZone');
      var fileInput = root.querySelector('#pubFile');
      if (uploadZone && fileInput) {
        uploadZone.addEventListener('click', function () { fileInput.click(); });
        fileInput.addEventListener('change', function () {
          if (fileInput.files && fileInput.files[0]) {
            attachmentName = fileInput.files[0].name;
            root.querySelector('#uploadLabel').textContent = 'Selected: ' + attachmentName;
          }
        });
      }

      var pubBtn = root.querySelector('#publishEntryBtn');
      if (pubBtn) {
        pubBtn.addEventListener('click', function () {
          var classSel = root.querySelector('#pubClass');
          var title = root.querySelector('#pubTitle').value.trim();
          var desc = root.querySelector('#pubDesc').value.trim();
          var due = root.querySelector('#pubDue').value;
          if (!title || !desc) {
            if (global.Toast) global.Toast.error('Title aur Description required hain');
            return;
          }
          var parts = (classSel ? classSel.value : '').split('|');
          var cls = parts[0] || 'Class 10';
          var section = parts[1] || 'A';
          var subject = parts[2] || 'Mathematics';

          published.unshift({
            id: Date.now(),
            cls: cls,
            section: section,
            subject: subject,
            type: selectedType,
            title: title,
            description: desc,
            dueDate: due ? new Date(due).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
            attachment: attachmentName || '',
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          });
          savePublished(published);
          attachmentName = '';
          if (global.Toast) global.Toast.success(selectedType + ' published to ' + cls + '-' + section);
          render();
        });
      }
    }

    render();
  }

  global.TeacherPublishing = { mount: mount };
})(window);