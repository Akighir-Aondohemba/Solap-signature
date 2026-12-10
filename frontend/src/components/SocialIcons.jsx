import { useState } from 'react';
import { SOCIAL_LABELS, isPlaceholderUrl, socialLinks } from '../data/site.js';
import { trackEvent } from '../utils/tracking.js';

/** Simple brand glyphs (24×24, currentColor). */
const PATHS = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.3" /></>,
  facebook: <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3z" />,
  x: <path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.3L5.6 21h-3l7.1-8.1L2.3 3h6.2l4.3 5.7L17.8 3zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5z" />,
  linkedin: <path d="M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3zM9 9h2.9v1.7h.1c.4-.8 1.4-1.9 3-1.9 3.2 0 3.8 2.1 3.8 4.8V21h-3v-6.3c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9z" />,
  youtube: <path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12a31 31 0 0 0 .4 3.8 3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM10 15.1V8.9l5.2 3.1L10 15.1z" />,
  tiktok: <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z" />,
  whatsapp: <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.8.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6z" />,
  link: <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
};

export function SocialIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/** Row of the company's social profiles (placeholders appear only on the preview site). */
export function SocialLinks({ dark = false, className = '' }) {
  const links = socialLinks();
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Solap on social media">
      {links.map(([key, url]) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={`${SOCIAL_LABELS[key]}${isPlaceholderUrl(url) ? ' (placeholder link)' : ''}`}
            title={isPlaceholderUrl(url) ? `${SOCIAL_LABELS[key]}: placeholder, set the real link` : SOCIAL_LABELS[key]}
            onClick={() => trackEvent('social_click', { network: key })}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              dark ? 'bg-white/10 text-white hover:bg-gold hover:text-ink' : 'bg-ink/5 text-ink hover:bg-gold hover:text-ink'
            }`}
          >
            <SocialIcon name={key} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Share a property or article on WhatsApp, Facebook, X, LinkedIn, or copy the link. */
export function ShareButtons({ url, title, className = '' }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const targets = [
    ['whatsapp', 'WhatsApp', `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`],
    ['facebook', 'Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['x', 'X', `https://x.com/intent/post?url=${u}&text=${t}`],
    ['linkedin', 'LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
    trackEvent('share', { method: 'copy', content: title });
  };
  return (
    <div className={className}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">Share</p>
      <div className="flex flex-wrap gap-2">
        {targets.map(([key, label, href]) => (
          <a key={key} href={href} target="_blank" rel="noopener" aria-label={`Share on ${label}`}
            onClick={() => trackEvent('share', { method: key, content: title })}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/5 text-ink transition hover:bg-gold">
            <SocialIcon name={key} />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label="Copy link"
          className="flex h-10 items-center gap-2 rounded-full bg-ink/5 px-3 text-sm font-medium text-ink transition hover:bg-gold">
          <SocialIcon name="link" /> {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
    </div>
  );
}
