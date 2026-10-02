/**
 * Shim para `next/image` · renderiza <img> nativo com mapping de props.
 * Vite resolve `next/image` para este arquivo via alias (vite.config.ts).
 */

import { forwardRef, type ImgHTMLAttributes } from 'react';

export interface NextImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height' | 'loading'> {
  src: string | { src: string };
  alt: string;
  width?: number | string;
  height?: number | string;
  fill?: boolean;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  quality?: number;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  sizes?: string;
  unoptimized?: boolean;
}

const NextImage = forwardRef<HTMLImageElement, NextImageProps>(function NextImage(
  { src, alt, width, height, fill, priority, loading, style, quality: _q, placeholder: _p, blurDataURL: _b, sizes, unoptimized: _u, ...rest },
  ref,
) {
  void _q; void _p; void _b; void _u;

  const resolvedSrc = typeof src === 'string' ? src : src.src;

  if (fill) {
    return (
      <img
        ref={ref}
        src={resolvedSrc}
        alt={alt}
        sizes={sizes}
        loading={priority ? 'eager' : loading ?? 'lazy'}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          ...style,
        }}
        {...rest}
      />
    );
  }

  return (
    <img
      ref={ref}
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority ? 'eager' : loading ?? 'lazy'}
      style={style}
      {...rest}
    />
  );
});

export default NextImage;
