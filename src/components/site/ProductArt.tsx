import type { Shape } from "@/lib/products";

// Placeholder em SVG até chegarem as fotos reais: forma estilizada + nome em mono.
const paths: Record<Shape, string> = {
  tree: "M50 12 72 46H62L80 74H58v10H42V74H20l18-28H28z",
  bunny: "M38 14c6 0 8 12 8 24h8c0-12 2-24 8-24s6 18 0 28c10 6 14 16 12 26-2 12-14 16-24 16s-22-4-24-16c-2-10 2-20 12-26-6-10-6-28 0-28z",
  cat: "M28 30 32 12l12 12h12l12-12 4 18c6 8 6 22 0 32-6 10-14 14-22 14s-16-4-22-14c-6-10-6-24 0-32z",
  saint: "M50 10a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM36 34h28l8 52H28z",
  box: "M18 40h64v40H18zM18 40l10-12h44l10 12M40 40V80M60 40v40",
  vase: "M38 14h24v6c-4 6 14 18 14 36 0 18-12 28-26 28S24 74 24 56c0-18 18-30 14-36z",
  cube: "M50 14 80 30v36L50 82 20 66V30zM20 30l30 16 30-16M50 46v36",
  key: "M16 38h44v24H16zM60 46h12v8H60zM72 42a8 8 0 1 1 0 16 8 8 0 0 1 0-16z",
  phone: "M30 82h40l-6-10H36zM38 72 58 18h8L48 72z",
  dragon: "M24 80c0-20 8-34 22-38l-4-16 12 10 10-14 2 18c10 6 12 20 8 40zM20 46l18 8-4 12z",
  lamp: "M30 20h40l10 40H20zM44 60h12v16H44zM30 76h40v8H30z",
  headset: "M30 84h40v-6H54V28c0-8-8-12-16-8s-8 12-8 12h8c0-4 4-6 8-4v50H30z",
};

export function ProductArt({ shape, name, color, tone = "dark" }: { shape: Shape; name: string; color: string; tone?: "light" | "dark" }) {
  return (
    <div className={`relative h-full w-full overflow-hidden ${tone === "light" ? "bg-azul-claro" : "bg-petroleo-700"}`}>
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 7px, color-mix(in oklab, var(--petroleo-900) 18%, transparent) 7px 8px)" }} />
      <svg viewBox="0 0 100 100" className="absolute inset-[14%] h-[72%] w-[72%]" aria-hidden="true">
        <path d={paths[shape]} fill={color} stroke="var(--petroleo-900)" strokeWidth="1.6" strokeLinejoin="round" fillRule="evenodd" />
      </svg>
      <span className={`absolute bottom-2 left-2 font-mono text-[10px] uppercase tracking-wider ${tone === "light" ? "text-petroleo-700" : "text-azul-claro"}`}>{name}</span>
    </div>
  );
}
