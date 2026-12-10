import { useEffect, useState } from 'react';

/**
 * Sticky in-page menu for long pages. `items` = [[id, label], …]; only ids present on the page are shown.
 * Highlights the section currently in view.
 */
export default function SectionNav({ items, label = 'On this page' }) {
  const [present, setPresent] = useState(items.map(([id]) => id));
  const [active, setActive] = useState(items[0]?.[0]);

  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter(Boolean);
    setPresent(els.map((el) => el.id));
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-140px 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const shown = items.filter(([id]) => present.includes(id));
  if (shown.length < 2) return null;

  return (
    <nav aria-label={label} className="sticky top-16 z-30 -mx-4 border-b border-ink/10 bg-cream/95 px-4 backdrop-blur sm:-mx-6 sm:px-6 lg:top-20 lg:mx-0 lg:rounded-xl lg:border lg:px-2">
      <ul className="flex gap-1 overflow-x-auto py-2 text-sm font-medium [scrollbar-width:none]">
        {shown.map(([id, text]) => (
          <li key={id} className="flex-none">
            <a href={`#${id}`} aria-current={active === id ? 'location' : undefined}
              className={`block rounded-full px-4 py-2 transition ${active === id ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white hover:text-ink'}`}>
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
