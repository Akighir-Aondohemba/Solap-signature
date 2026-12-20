/**
 * Marks [data-reveal] elements with data-shown once they scroll into view (see index.css).
 * Watches the DOM so elements on pages opened later by the router are picked up too.
 * Does nothing unless the inline script in index.html turned motion on.
 */
export function initReveal() {
  const root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  window.__reveal = true;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute('data-shown', '');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  const scan = (node) => {
    if (!(node instanceof Element)) return;
    if (node.matches('[data-reveal]:not([data-shown])')) io.observe(node);
    node.querySelectorAll('[data-reveal]:not([data-shown])').forEach((el) => io.observe(el));
  };

  scan(document.body);
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach(scan))).observe(document.body, {
    childList: true,
    subtree: true,
  });
}
