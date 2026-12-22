// Fills the reset-time bars once, when the panel first comes into view.
// Both bars grow at the same speed, so the shorter time simply finishes sooner.
const reset = document.querySelector('[data-reset]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reset && !reducedMotion && 'IntersectionObserver' in window) {
  reset.classList.add('is-waiting');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    reset.classList.replace('is-waiting', 'is-running');
    observer.disconnect();
  }, { threshold: .4 });
  observer.observe(reset);
}
