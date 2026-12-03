import type { ImgHTMLAttributes } from 'react';

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string };

/** Project photographs and illustrative material textures have optimized variants. */
export function ResponsiveImage({
  src, sizes = '(min-width: 1024px) 50vw, 100vw',
  loading = 'lazy', decoding = 'async', ...props
}: PhotoProps) {
  const hasVariants = /\/images\/(?:demo|projects)\//.test(src) && /\.(?:webp|jpg)$/.test(src);
  const variant = (width: number) => src
    .replace(/\/images\/(demo|projects)\//, '/images/$1/responsive/')
    .replace(/\.(?:webp|jpg)$/, `-${width}.webp`);
  return (
    <img
      width={1024}
      height={1024}
      {...props}
      src={hasVariants ? variant(1024) : src}
      srcSet={hasVariants ? [480, 768, 1024].map(w => `${variant(w)} ${w}w`).join(', ') : undefined}
      sizes={hasVariants ? sizes : undefined}
      loading={loading}
      decoding={decoding}
    />
  );
}
