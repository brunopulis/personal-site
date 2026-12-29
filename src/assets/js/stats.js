/* assets/js/stats.js
 *
 * Progressive enhancement for the stats page: start horizontally scrollable
 * charts on the most recent data. Without JS, the same content is reachable
 * by scrolling or through the tables in <details>.
 */

const scrollToLatest = () => {
  document.querySelectorAll('[data-stats-scroll-end]').forEach(el => {
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scrollToLatest, {once: true});
} else {
  scrollToLatest();
}
