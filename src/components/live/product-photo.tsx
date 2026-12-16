import Image from "next/image";
import type { CatalogProduct } from "@/lib/catalog-data";
import { EngraveOverlay, type EngraveDesign } from "@/components/engrave-preview";

/** Photo principale d'un produit avec la gravure superposée. */
export function ProductPhoto({ product, design, maxH = "60svh" }: { product: CatalogProduct; design: EngraveDesign; maxH?: string }) {
  const img = product.images.find((i) => i.zone) ?? product.images[0];
  return (
    <div className="flex justify-center rounded-md" style={{ background: img.bg }}>
      <div className="relative w-fit">
        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} priority sizes="(min-width: 768px) 40vw, 100vw" className="block h-auto w-auto" style={{ maxHeight: maxH }} />
        {img.zone && <EngraveOverlay zone={img.zone} design={design} />}
      </div>
    </div>
  );
}
