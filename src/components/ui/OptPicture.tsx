import { getOptimizedImage } from "@/lib/optimizedImage";

interface OptPictureProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
}

export default function OptPicture({
  src,
  alt,
  width,
  height,
  sizes = "(max-width: 767px) 100vw, 760px",
  className,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}: OptPictureProps) {
  const opt = getOptimizedImage(src);
  if (!opt) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        className={className}
      />
    );
  }
  return (
    <picture className="contents">
      {opt.avif && <source type="image/avif" srcSet={opt.avif} sizes={sizes} />}
      <source type="image/webp" srcSet={opt.webp} sizes={sizes} />
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        className={className}
      />
    </picture>
  );
}
