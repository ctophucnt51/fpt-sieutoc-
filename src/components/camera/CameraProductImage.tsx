export type CameraImageId = "iq-4s" | "play-4" | "bullet-5" | "dome-5i" | "bullet-5i" | "dome-iq-4w";

interface CameraProductImageProps {
  model: CameraImageId;
  alt: string;
}

export default function CameraProductImage({ model, alt }: CameraProductImageProps) {
  return (
    <img
      src={`/images/camera-ai/camera-${model}-product.webp`}
      alt={alt}
      width={640}
      height={640}
      loading="lazy"
      decoding="async"
      className="absolute inset-0 h-full w-full object-contain p-3 sm:p-4"
    />
  );
}
