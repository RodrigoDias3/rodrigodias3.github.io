import { photos, type PhotoId } from "@/content/site";
import { largest, srcSet } from "@/lib/asset";
import s from "./photo.module.css";

/** A photograph as it was taken. It settles into its frame while it scrolls into view. */
export function Photo({ id, sizes, className }: { id: PhotoId; sizes: string; className?: string }) {
  const p = photos[id];
  return (
    <div className={`${s.photo} ${className ?? ""}`} data-snow="">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export with its own srcset */}
      <img src={largest(p.src, p.widths)} srcSet={srcSet(p.src, p.widths)} sizes={sizes} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" />
    </div>
  );
}
