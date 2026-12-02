import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { CITY, whatsappLink } from "@/lib/whatsapp";
import { PrinterSim } from "./PrinterSim";
import { BagIcon, Facet, FacetArrow, WhatsIcon } from "./icons";
import { TextReveal } from "./Reveal";

const NAV = [["produtos", "Produtos"], ["sob-encomenda", "Sob encomenda"], ["como-pedir", "Como pedir"], ["informacoes", "Informações"], ["perguntas", "Perguntas"]] as const;

export function Header() {
  const { count, setOpen } = useCart();
  const [active, setActive] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id === "inicio" ? null : e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["inicio", ...NAV.map((n) => n[0])].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <>
      <div className="border-b border-aco-400/15 bg-petroleo-950 text-azul-claro">
        <div className="mx-auto flex max-w-7xl justify-center px-4 py-2 font-mono text-[11px] tracking-wider sm:justify-between sm:px-6">
          <span>Frete grátis em {CITY}</span>
          <span className="hidden sm:inline">Produção em 2 dias ou mais</span>
          <span className="hidden sm:inline">Pague no Pix ou cartão</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-aco-400/25 bg-petroleo-900/95 text-fundo-claro backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 sm:px-6">
          <a href="#inicio" className="flex shrink-0 items-center gap-2.5" aria-label="Sonelab3D, voltar ao início">
            <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width={44} height={44} className="size-11 rounded-full" />
            <span className="font-display text-lg font-extrabold tracking-tight">Sonelab<span className="text-ouro-300">3D</span></span>
          </a>
          <nav className="ml-6 hidden flex-1 gap-1 lg:flex" aria-label="Principal">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} className={`rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${active === id ? "bg-fundo-claro/10 text-fundo-claro" : "text-azul-claro hover:text-fundo-claro"}`}>{label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href={whatsappLink("Olá, Sonelab3D! Vim pelo site e queria tirar uma dúvida.")} target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-full border border-aco-400/50 px-4 py-2 text-sm font-semibold hover:border-fundo-claro sm:inline-flex"><WhatsIcon /> WhatsApp</a>
            <button onClick={() => setOpen(true)} className="relative grid size-10 place-items-center rounded-full border border-aco-400/50 hover:border-fundo-claro" aria-label={`Abrir seu pedido, ${count} ${count === 1 ? "item" : "itens"}`}>
              <BagIcon />
              {count > 0 && <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-azul-claro font-mono text-[10px] font-bold text-petroleo-900">{count}</span>}
            </button>
            <button onClick={() => setMenu((m) => !m)} className="grid size-10 place-items-center rounded-full border border-aco-400/50 lg:hidden" aria-expanded={menu} aria-label="Menu">
              <span className="block h-0.5 w-4 bg-current shadow-[0_5px_0_currentColor,0_-5px_0_currentColor]" />
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-aco-400/25 px-4 pb-4 lg:hidden" aria-label="Menu do celular">
            {NAV.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)} className="block border-b border-aco-400/15 py-3 text-azul-claro">{label}</a>)}
          </nav>
        )}
      </header>
    </>
  );
}

export function Hero() {
  return (
    <section id="inicio" className="bg-petroleo-900 text-fundo-claro">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
        <div className="min-w-0 lg:col-span-6 lg:pt-6">
          <p className="eyebrow flex items-center gap-2 text-azul-claro"><Facet className="text-azul-claro" /> Impressão 3D colorida · {CITY}</p>
          <h1 className="display-xl mt-6">
            <TextReveal text="Imprimindo ideias em" />
            {" "}
            <TextReveal text="realidade," className="text-ouro-300" delay={165} />
            {" "}
            <TextReveal text="camada por camada." delay={220} />
          </h1>
          <p className="mt-6 max-w-lg text-lg text-azul-claro">Chaveiros, articulados, presentes e peças sob medida, impressos aqui em PLA e PETG. Você escolhe, manda no WhatsApp e a gente começa a imprimir.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#produtos" className="inline-flex items-center gap-2 rounded-full bg-ouro-500 px-6 py-3.5 font-semibold text-petroleo-950 transition-transform duration-300 hover:-translate-y-0.5">Ver produtos <FacetArrow /></a>
            <a href="#sob-encomenda" className="inline-flex items-center gap-2 rounded-full border border-aco-400/60 px-6 py-3.5 font-semibold hover:border-fundo-claro">Pedir peça personalizada</a>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-aco-400/25 bg-aco-400/25 sm:grid-cols-4">
            {[["Produção", "2 dias ou mais"], ["Pagamento", "Pix ou cartão"], ["Frete", "Grátis na cidade"], ["Feito em", CITY]].map(([k, v]) => (
              <div key={k} className="bg-petroleo-950 px-4 py-3"><dt className="eyebrow text-aco-400">{k}</dt><dd className="mt-1 text-sm font-semibold">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="min-w-0 lg:col-span-6"><PrinterSim /></div>
      </div>
    </section>
  );
}
