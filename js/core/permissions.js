(function(global) {
  'use strict';
  var SESSION_KEY = 'wembley:session';
  var AUTH_KEY = 'wc_attendance_authority_v1';
  
  var AUTH_CLASSES = [
    { id: '10-A', label: 'Class 10-A' },
    { id: '9-B', label: 'Class 9-B' },
    { id: '8-A', label: 'Class 8-A' },
    { id: '12-A', label: 'Class 12 (Science)-A' }
  ];
  
  var AUTH_TEACHERS = [
    { id: 'TCH-0012', name: 'Mr. Verma', subject: 'Mathematics' },
    { id: 'TCH-0018', name: 'Mrs. Sharma', subject: 'English' },
    { id: 'TCH-0020', name: 'Dr. Gupta', subject: 'Science' },
    { id: 'TCH-0021', name: 'Ms. Khan', subject: 'Computer Science' }
  ];
  
  var DEFAULT_AUTHORITY = {
    'TCH-0012': ['10-A', '9-B'],
    'TCH-0018': ['10-A'],
    'TCH-0020': ['12-A'],
    'TCH-0021': ['9-B']
  };
  
  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  
  function redirect(path) { window.location.replace(path); }
  
  function loginPathFor(portal) {
    if (portal === 'admin') return '../auth/admin-login.html';
    if (portal === 'student') return '../auth/student-login.html';
    return '../auth/teacher-login.html';
  }
  
  function homePathFor(role) {
    if (role === 'admin') return '../admin/dashboard.html';
    if (role === 'teacher') return '../teacher/dashboard.html';
    return '../student/dashboard.html';
  }
  
  function loadAuthorityMap() {
    var map = null;
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (raw) map = JSON.parse(raw);
    } catch (e) {}
    if (!map || typeof map !== 'object') {
      map = JSON.parse(JSON.stringify(DEFAULT_AUTHORITY));
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(map)); } catch (e) {}
    }
    return map;
  }
  
  function saveAuthorityMap(map) {
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(map)); } catch (e) {}
  }
  
  global.WCRoleGuard = {
    getSession: getSession,
    
    /**
     * Enforce allowed roles for current page.
     * Admin is ALWAYS allowed on teacher/staff pages (portalForLogin === 'teacher')
     * to prevent redirect loops and to allow Admin to view as any teacher.
     */
    requireRole: function(allowed, portalForLogin) {
      window.__wcGuardChecked = true;
      if (window.location.pathname.indexOf('/pages/auth/') !== -1) return true;
      
      var session = getSession();
      if (!session || !session.role) {
        redirect(loginPathFor(portalForLogin));
        return false;
      }
      
      var role = session.role;
      
      // Admin always permitted inside teacher/staff pages (they get teacher-selector UI)
      if (portalForLogin === 'teacher' && role === 'admin') return true;
      
      if (allowed.indexOf(role) === -1) {
        if (global.Toast) {
          global.Toast.error('Access denied: ' + role + ' cannot open this portal');
        }
        var dest = homePathFor(role);
        setTimeout(function() { redirect(dest); }, 650);
        return false;
      }
      return true;
    },
    
    logout: function(portalForLogin) {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
      redirect(loginPathFor(portalForLogin));
    }
  };
  
  global.WCAttendanceAuthority = {
    ALL_CLASSES: AUTH_CLASSES,
    ALL_TEACHERS: AUTH_TEACHERS,
    getAll: function() { return loadAuthorityMap(); },
    saveAll: function(map) { saveAuthorityMap(map); },
    getTeacherClasses: function(teacherId) {
      var map = loadAuthorityMap();
      var arr = map[teacherId];
      return Array.isArray(arr) ? arr.slice() : [];
    },
    setTeacherClasses: function(teacherId, classIds) {
      var map = loadAuthorityMap();
      map[teacherId] = Array.isArray(classIds) ? classIds.slice() : [];
      saveAuthorityMap(map);
      return map;
    },
    isAuthorized: function(teacherId, classId) {
      var arr = global.WCAttendanceAuthority.getTeacherClasses(teacherId);
      return arr.indexOf(classId) !== -1;
    }
  };
})(window);