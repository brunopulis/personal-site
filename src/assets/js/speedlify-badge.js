const badge = document.querySelector('speedlify2-score');

if (badge) {
  const load = () => import('/static/speedlify2-score.js');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        load();
      },
      {rootMargin: '200px'}
    );
    observer.observe(badge);
  } else {
    load();
  }
}
