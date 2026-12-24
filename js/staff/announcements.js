(function(global) {
  var ROOT = '../../';
  var icon = function(n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  
  global.StaffAnnouncements = {
    renderHTML: function(list) {
      return '<div class="mb-3">' +
        '<button type="button" class="btn btn-primary btn-sm" id="newAnnBtn">+ New Staff Announcement</button>' +
        '</div>' +
        (list && list.length ? list.map(function(a) {
          return '<div class="notice-board-item">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="badge badge-primary">' + esc(a.type || 'Notice') + '</span>' +
            '<span class="text-xs text-muted">' + esc(a.date || '') + ' · ' + esc(a.author || 'Admin') + '</span>' +
            '</div>' +
            '<div class="notice-board-title mt-2">' + esc(a.title) + '</div>' +
            '<div class="notice-board-meta">' + esc(a.body) + '</div>' +
            '</div>';
        }).join('') : '<div class="empty-state"><div class="empty-state-text">No announcements.</div></div>');
    },
    bind: function(root, onUpdate) {
      var btn = root.querySelector('#newAnnBtn');
      if (!btn) return;
      btn.addEventListener('click', function() {
        Modal.open({
          title: 'New Staff Announcement',
          bodyHTML: '<div class="form-group"><label class="form-label" for="annTitle">Title <span class="required">*</span></label><input class="form-input" id="annTitle" placeholder="e.g. Staff Meeting Tomorrow"></div>' +
            '<div class="form-group"><label class="form-label" for="annType">Type</label><select class="form-select" id="annType"><option>Meeting</option><option>Timetable</option><option>General</option><option>Urgent</option></select></div>' +
            '<div class="form-group"><label class="form-label" for="annBody">Message <span class="required">*</span></label><textarea class="form-textarea" id="annBody" placeholder="Write announcement details..."></textarea></div>',
          confirmText: 'Publish Announcement',
          onConfirm: function(ctx) {
            var b = ctx.bodyEl;
            var title = b.querySelector('#annTitle').value.trim();
            var body = b.querySelector('#annBody').value.trim();
            if (!title || !body) { if (global.Toast) global.Toast.error('Title and message required'); return false; }
            var list = global.StaffRealtime.loadAnnouncements();
            list.unshift({
              id: Date.now(),
              title: title,
              body: body,
              type: b.querySelector('#annType').value,
              date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
              author: 'Staff'
            });
            global.StaffRealtime.saveAnnouncements(list);
            if (global.Toast) global.Toast.success('Staff announcement published');
            if (typeof onUpdate === 'function') onUpdate();
            return true;
          }
        });
      });
    }
  };
})(window);