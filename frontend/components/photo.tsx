import Image from "next/image";

/** Fills its positioned parent. Shows a plain panel when there is no photo. */
export function Photo({
  src,
  alt,
  sizes,
  preload = false,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  preload?: boolean;
}) {
  if (!src) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-asphalt p-4 text-center font-sign font-bold text-white">
        {alt}
      </div>
    );
  }
  // Crop towards the top, so tall photos of statues and towers keep their heads.
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className="bg-mist object-cover object-[50%_15%]"
    />
  );
}
