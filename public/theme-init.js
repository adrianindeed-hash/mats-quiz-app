(function () {
  try {
    if (window.localStorage.getItem('ats-sword:theme:v1') === 'dark') {
      document.documentElement.classList.add('dark');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#14171c');
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
})();
