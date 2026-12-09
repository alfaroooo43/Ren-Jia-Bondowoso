"use client";

import Image from "next/image";
import { Flame } from "lucide-react";
import { catalogItems, type MenuItem } from "@/data/menuData";

export default function MenuProductImage({ item, className, sizes }: {
  item: MenuItem;
  className: string;
  sizes: string;
}) {
  if (!item.components?.length) {
    return <Image src={item.image} alt={item.name} fill sizes={sizes} className={`object-cover ${className}`} />;
  }

  const contents = item.components.map((component) => catalogItems.find((entry) => entry.id === component.id));
  return (
    <div className={`absolute inset-0 flex overflow-hidden ${className}`}>
      {contents.map((component, index) => component ? (
        <div key={component.id} className="relative min-w-0 flex-1">
          <Image
            src={component.image}
            alt={`${component.name} dalam ${item.name}`}
            fill
            sizes={sizes}
            className="object-cover"
          />
          {component.accent === "chili" && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#9a4328]/95 px-2 py-1 text-[9px] font-bold text-white"><Flame size={10} /> Pedas</span>}
          {item.id === "bundle-duet-ayam" && <span className={`absolute bottom-2 ${index === 0 ? "left-2" : "right-2"} rounded-full bg-maroon/90 px-2 py-1 text-[8px] font-extrabold tracking-wide text-white`}>{index === 0 ? "ORIGINAL" : "PEDAS"}</span>}
        </div>
      ) : null)}
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 z-[1] w-px -translate-x-1/2 bg-gold shadow-[0_0_4px_rgba(212,175,55,.8)]" />
    </div>
  );
}
