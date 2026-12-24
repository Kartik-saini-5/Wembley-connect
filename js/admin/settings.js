(function (global) {
  var STORE_KEY = 'wc_admin_settings_v1';
  var AUDIT_KEY = 'wc_admin_audit_v1';

  var DEFAULT_SETTINGS = {
    schoolName: 'Wembley Academy',
    academicYear: '2025–2026',
    address: 'Khatauli, Muzaffarnagar, Uttar Pradesh',
    attendanceWindow: 3,
    staffConnect: true,
    offlineCache: true,
    noticeAttachments: true,
    auditLogging: true
  };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var merged = {};
        Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
          merged[k] = parsed[k] !== undefined ? parsed[k] : DEFAULT_SETTINGS[k];
        });
        return merged;
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  }
  function save(settings) { try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) {} }
  function logAudit(action, entity, details) {
    try {
      var list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      list.unshift({ ts: new Date().toLocaleString('en-IN'), actor: 'Admin', action: action, entity: entity, details: details });
      localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (e) {}
  }

  function mount(root) {
    if (!root) return;
    var settings = load();

    function render() {
      root.innerHTML =
        '<div class="card mb-4">' +
          '<div class="card-header"><div class="card-title">Application Settings</div><span class="badge badge-success">Secure Config</span></div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label" for="setSchoolName">School Name</label><input class="form-input" id="setSchoolName" value="' + esc(settings.schoolName) + '"></div>' +
            '<div class="form-group"><label class="form-label" for="setYear">Academic Year</label><input class="form-input" id="setYear" value="' + esc(settings.academicYear) + '"></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label" for="setAddress">School Address</label><input class="form-input" id="setAddress" value="' + esc(settings.address) + '"></div>' +
          '<div class="form-row">' +
            '<div class="form-group"><label class="form-label" for="setWindow">Attendance Edit Window (days)</label><input class="form-input" id="setWindow" type="number" min="1" max="30" value="' + esc(settings.attendanceWindow) + '"><span class="form-help">Teachers can modify attendance within this many days.</span></div>' +
            '<div class="form-group"><label class="form-label" for="setClassRange">Active Classes</label><input class="form-input" id="setClassRange" value="Nursery to Class 12" readonly><span class="form-help">Managed dynamically from Academic Management.</span></div>' +
          '</div>' +
          '<div class="form-group"><label class="form-label">Feature Toggles</label>' +
            '<label class="flex items-center gap-2 text-sm mb-2"><input type="checkbox" id="setStaffConnect" ' + (settings.staffConnect ? 'checked' : '') + '>Enable Staff Connect realtime chat</label>' +
            '<label class="flex items-center gap-2 text-sm mb-2"><input type="checkbox" id="setOffline" ' + (settings.offlineCache ? 'checked' : '') + '>Enable offline read-only cache (PWA)</label>' +
            '<label class="flex items-center gap-2 text-sm mb-2"><input type="checkbox" id="setNoticeAtt" ' + (settings.noticeAttachments ? 'checked' : '') + '>Enable notice & homework attachments</label>' +
            '<label class="flex items-center gap-2 text-sm"><input type="checkbox" id="setAudit" ' + (settings.auditLogging ? 'checked' : '') + '>Enable append-only audit logging</label>' +
          '</div>' +
          '<div class="flex gap-2 flex-wrap">' +
            '<button type="button" class="btn btn-primary" id="saveSettingsBtn">Save Settings</button>' +
            '<button type="button" class="btn btn-outline" id="resetSettingsBtn">Reset Defaults</button>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><div class="card-title">Platform Readiness</div><span class="badge badge-primary">Wembley Connect</span></div>' +
          '<div class="grid grid-3">' +
            '<div class="stat-card"><div class="stat-value">PWA</div><div class="stat-label">Installable Android Web App</div></div>' +
            '<div class="stat-card"><div class="stat-value">RLS</div><div class="stat-label">Row Level Security Ready</div></div>' +
            '<div class="stat-card"><div class="stat-value">TWA</div><div class="stat-label">Google Play Ready</div></div>' +
          '</div>' +
        '</div>';

      root.querySelector('#saveSettingsBtn').addEventListener('click', function () {
        var schoolName = root.querySelector('#setSchoolName').value.trim();
        var academicYear = root.querySelector('#setYear').value.trim();
        var address = root.querySelector('#setAddress').value.trim();
        var win = Number(root.querySelector('#setWindow').value);

        if (!schoolName || !academicYear || !address) { Toast.error('School Name, Academic Year and Address required'); return; }
        if (isNaN(win) || win < 1 || win > 30) { Toast.error('Attendance edit window 1–30 days ke beech rakhein'); return; }

        settings = {
          schoolName: schoolName, academicYear: academicYear, address: address, attendanceWindow: win,
          staffConnect: root.querySelector('#setStaffConnect').checked,
          offlineCache: root.querySelector('#setOffline').checked,
          noticeAttachments: root.querySelector('#setNoticeAtt').checked,
          auditLogging: root.querySelector('#setAudit').checked
        };
        save(settings);
        logAudit('settings.updated', 'app_settings', 'Session ' + academicYear + ' · Window ' + win + ' days');
        Toast.success('Application settings saved');
      });

      root.querySelector('#resetSettingsBtn').addEventListener('click', function () {
        Modal.confirm({
          title: 'Reset settings to defaults?',
          message: 'Saari custom settings default Wembley Academy values par reset ho jayengi.',
          danger: true, confirmText: 'Reset',
          onConfirm: function () {
            settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
            save(settings);
            logAudit('settings.reset', 'app_settings', 'Settings reset to defaults');
            render();
            Toast.info('Settings reset to defaults');
          }
        });
      });
    }

    render();
  }

  global.AdminSettings = { mount: mount };
})(window);