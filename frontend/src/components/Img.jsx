import { assetUrl, isStockImage } from '../data/site.js';

/**
 * Image with responsive WebP sources for the bundled stock photos (480/720/960/1600 px),
 * falling back to the original file. Other images (uploads, SVG samples) render as a plain <img>.
 * `sizes` tells the browser how wide the image is shown, e.g. "(min-width: 1024px) 33vw, 100vw".
 */
export default function Img({ src, sizes = '100vw', alt = '', ...rest }) {
  const url = assetUrl(src);
  if (!isStockImage(src) || !/\.jpe?g$/i.test(src)) return <img src={url} alt={alt} {...rest} />;
  const base = url.replace(/\.jpe?g$/i, '');
  return (
    <picture>
      <source type="image/webp" sizes={sizes} srcSet={`${base}-480.webp 480w, ${base}-720.webp 720w, ${base}-960.webp 960w, ${base}-1600.webp 1600w`} />
      <img src={url} alt={alt} {...rest} />
    </picture>
  );
}
