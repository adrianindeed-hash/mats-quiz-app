(function () {
  try {
    var saved = window.localStorage.getItem('ats-sword:theme:v1');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (saved === 'radar') {
      document.documentElement.classList.add('dark', 'radar');
      if (meta) meta.setAttribute('content', '#061019');
    } else if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      if (meta) meta.setAttribute('content', '#14171c');
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
})();
