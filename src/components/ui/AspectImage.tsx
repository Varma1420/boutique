import { useState, type CSSProperties } from 'react';

export type AspectRatio = '16/9' | '3/2' | '2/3' | '9/16' | '4/5' | '1/1' | 'auto';

export interface AspectImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  ratio?: AspectRatio;
  fit?: 'cover' | 'contain';
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}

/**
 * Proportion-safe image frame designed to prevent stretching, distortion, or unintended cropping
 * of luxury silk saree and boutique photography.
 */
export function AspectImage({
  src,
  alt,
  width,
  height,
  ratio = 'auto',
  fit = 'cover',
  objectPosition = 'center center',
  loading = 'lazy',
  className,
}: AspectImageProps) {
  const [loaded, setLoaded] = useState(false);

  const frameStyle: CSSProperties =
    ratio !== 'auto'
      ? { aspectRatio: ratio }
      : width && height
        ? { aspectRatio: `${width} / ${height}` }
        : {};

  return (
    <div
      className={['aotms-aspect-frame', className].filter(Boolean).join(' ')}
      style={frameStyle}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className="aotms-aspect-frame__img"
        style={{
          objectFit: fit,
          objectPosition,
          opacity: loaded ? 1 : 0,
        }}
      />
    </div>
  );
}
