// Scroll effect: each section fades and slides up when it first scrolls into view.
// If the browser has no IntersectionObserver, or the reader asks for less motion,
// every section is shown straight away.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sections = document.querySelectorAll('main > section.question, footer');

  if (reduce || !('IntersectionObserver' in window)) {
    return;
  }

  root.classList.add('js-reveal');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

  sections.forEach(function (section) {
    observer.observe(section);
  });
})();
