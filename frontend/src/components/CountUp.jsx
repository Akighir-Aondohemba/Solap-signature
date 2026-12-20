import { useEffect, useRef, useState } from 'react';

/**
 * Counts the number inside a value such as 11, "₦8.5M" or "24 months" up from zero when it
 * scrolls into view. Renders the final value on the server and when motion is off; if the
 * element is already on screen at load it is left as is, so it never flickers.
 */
export default function CountUp({ value, duration = 1200 }) {
  const text = String(value);
  const ref = useRef(null);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);
    const el = ref.current;
    const m = text.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!m || !el || !document.documentElement.classList.contains('motion')) return undefined;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return undefined;

    const [, prefix, num, suffix] = m;
    const target = parseFloat(num);
    const decimals = (num.split('.')[1] || '').length;
    const show = (n) => setDisplay(`${prefix}${n.toFixed(decimals)}${suffix}`);
    show(0);

    let frame;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - start) / duration);
          show(target * (1 - (1 - k) ** 3));
          if (k < 1) frame = requestAnimationFrame(tick);
          else setDisplay(text);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text, duration]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">{display}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}
