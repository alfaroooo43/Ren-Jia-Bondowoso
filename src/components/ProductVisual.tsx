"use client";

import Image from "next/image";
import type { MenuItem } from "@/data/menuData";

export default function ProductVisual({
  product,
  className = "",
  sizes = "(max-width: 430px) 45vw, (max-width: 1023px) 30vw, 25vw",
  priority = false,
  fit = "cover",
}: {
  product: MenuItem;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fit?: "contain" | "cover";
}) {
  const objectFit = fit === "contain" ? "object-contain" : "object-cover";

  return (
    <Image
      src={product.image}
      alt={`${product.name} — ${product.portion}`}
      fill
      sizes={sizes}
      priority={priority}
      className={`${objectFit} ${className}`}
    />
  );
}
