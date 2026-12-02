import type { ImgHTMLAttributes } from 'react';

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string };

/** Only the demonstration photographs have generated size variants. */
export function ResponsiveImage({
  src, sizes = '(min-width: 1024px) 50vw, 100vw',
  loading = 'lazy', decoding = 'async', ...props
}: PhotoProps) {
  const hasVariants = src.includes('/images/demo/') && src.endsWith('.webp');
  const variant = (width: number) => src
    .replace('/images/demo/', '/images/demo/responsive/')
    .replace(/\.webp$/, `-${width}.webp`);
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
