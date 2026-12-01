import { useState } from "react";
import { Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { FILAMENTS } from "@/lib/products";
import { CITY, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/whatsapp";
import { Stepper } from "./Catalog";
import { Reveal, TextReveal } from "./Reveal";
import { Facet, FacetArrow, WhatsIcon } from "./icons";

const KINDS = ["Chaveiro ou placa", "Miniatura", "Lembrancinha", "Peça de reposição", "Outra ideia"];
const MAX_COLORS = 4;

export function CustomOrder() {
  const [kind, setKind] = useState<string | null>(null);
  const [idea, setIdea] = useState("");
  const [link, setLink] = useState("");
  const [size, setSize] = useState(10);
  const [colors, setColors] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const toggle = (c: string) => setColors((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : cur.length < MAX_COLORS ? [...cur, c] : cur));
  const msg = [
    `Olá, Sonelab3D! Quero uma peça sob encomenda.`, "",
    `Tipo: ${kind ?? "a definir"}`, `Ideia: ${idea || "vou explicar na conversa"}`, link && `Modelo: ${link}`,
    `Tamanho aproximado: ${size} cm`, `Cores: ${colors.join(", ") || "a definir"}`, `Quantidade: ${qty}`,
    date && `Preciso até: ${date.split("-").reverse().join("/")}`, name && `Meu nome: ${name}`,
  ].filter(Boolean).join("\n");
  const step = "font-mono text-xs text-ouro-300";
  const field = "w-full rounded-[var(--radius)] border border-aco-400/40 bg-petroleo-950 px-4 py-3 text-fundo-claro placeholder:text-aco-400 focus:border-azul-claro focus:outline-hidden";
  return (
    <section id="sob-encomenda" className="bg-petroleo-900 py-20 text-fundo-claro lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow text-azul-claro">Sob encomenda</p>
        <h2 className="display-lg mt-3 max-w-3xl"><TextReveal text="Não achou? A gente imprime a sua ideia." /></h2>
        <div className="mt-6 flex flex-wrap gap-2">{["Chaveiro com nome", "Miniatura de personagem", "Lembrancinha de festa", "Brinde personalizado", "Peça de reposição", "Placa de porta"].map((c) => <span key={c} className="rounded-full border border-aco-400/40 px-3 py-1.5 font-mono text-xs text-azul-claro">{c}</span>)}</div>
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <form className="space-y-10 lg:col-span-7" onSubmit={(e) => e.preventDefault()}>
            <fieldset><legend className="mb-4"><span className={step}>01</span> <span className="ml-2 font-display text-xl font-bold">O que você quer</span></legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{KINDS.map((k) => <button type="button" key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`rounded-[var(--radius)] border p-4 text-left text-sm font-semibold transition-colors duration-200 ${kind === k ? "border-azul-claro bg-azul-claro text-petroleo-900" : "border-aco-400/40 hover:border-azul-claro"}`}>{k}</button>)}</div>
            </fieldset>
            <fieldset className="space-y-3"><legend className="mb-4"><span className={step}>02</span> <span className="ml-2 font-display text-xl font-bold">Conta a ideia</span></legend>
              <label className="sr-only" htmlFor="ideia">Sua ideia</label>
              <textarea id="ideia" rows={4} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Ex.: chaveiro com o nome Ana, letras em rosa e base branca" className={field} />
              <label className="sr-only" htmlFor="link">Link do modelo</label>
              <input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link do modelo ou foto de referência (opcional)" className={field} />
            </fieldset>
            <fieldset><legend className="mb-4"><span className={step}>03</span> <span className="ml-2 font-display text-xl font-bold">Tamanho aproximado</span></legend>
              <p className="font-display text-5xl font-extrabold tabular-nums">{size}<span className="ml-1 text-xl text-azul-claro">cm</span></p>
              <Slider className="mt-5" min={0} max={40} step={1} value={[size]} onValueChange={(v) => setSize(v[0] ?? 0)} aria-label="Tamanho em centímetros" />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-aco-400">{[0, 10, 20, 30, 40].map((n) => <span key={n}>{n}</span>)}</div>
            </fieldset>
            <fieldset><legend className="mb-4"><span className={step}>04</span> <span className="ml-2 font-display text-xl font-bold">Cores</span> <span className="ml-2 font-mono text-xs text-aco-400">até {MAX_COLORS} · {colors.length} escolhidas</span></legend>
              <div className="grid max-w-lg grid-cols-4 gap-x-3 gap-y-3 sm:grid-cols-6">{Object.entries(FILAMENTS).map(([n, hex]) => { const on = colors.includes(n); const off = !on && colors.length >= MAX_COLORS; return (
                <button type="button" key={n} onClick={() => toggle(n)} disabled={off} aria-pressed={on} title={n} aria-label={n} className={`group flex min-w-0 flex-col items-center gap-1 rounded-lg border px-1 py-2 text-xs leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-claro ${on ? "border-azul-claro bg-petroleo-950/70" : "border-transparent hover:border-aco-400/40 hover:bg-petroleo-950/40"} ${off ? "cursor-not-allowed" : ""}`}>
                  <span className={`relative grid size-10 place-items-center rounded-full border border-aco-400/60 shadow-sm ${on ? "ring-2 ring-azul-claro ring-offset-2 ring-offset-petroleo-900" : ""} ${off ? "opacity-35" : ""}`} style={{ background: hex }}>
                    {on && <span className="grid size-5 place-items-center rounded-full bg-petroleo-950/80 text-fundo-claro"><Check size={12} aria-hidden="true" /></span>}
                  </span>
                  <span className={`w-full truncate text-center font-medium text-fundo-claro ${on ? "font-bold" : ""}`}>{n}</span>
                </button>); })}</div>
            </fieldset>
            <fieldset><legend className="mb-4"><span className={step}>05</span> <span className="ml-2 font-display text-xl font-bold">Quantidade e prazo</span></legend>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stepper value={qty} onChange={setQty} dark />
                <label className="block"><span className="sr-only">Data limite</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${field} [color-scheme:dark]`} /></label>
                <label className="block"><span className="sr-only">Seu nome</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome (opcional)" className={field} /></label>
              </div>
            </fieldset>
          </form>
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-[var(--radius)] border border-aco-400/30 bg-card p-6 text-fundo-claro">
              <div className="flex items-center justify-between border-b border-dashed border-aco-400 pb-4"><p className="font-display text-xl font-extrabold">Ficha de impressão</p><span className="font-mono text-[10px] text-muted-foreground">AO VIVO</span></div>
              <dl className="divide-y divide-border text-sm">
                {[["Tipo", kind ?? "—"], ["Ideia", idea || "—"], ["Tamanho", `${size} cm`], ["Quantidade", String(qty)], ...(date ? [["Prazo", date.split("-").reverse().join("/")]] : []), ...(name ? [["Nome", name]] : [])].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-3"><dt className="font-mono text-xs text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></div>
                ))}
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-3"><dt className="font-mono text-xs text-muted-foreground">Cores</dt><dd className="flex flex-wrap gap-2">{colors.length ? colors.map((c) => <span key={c} className="inline-flex items-center gap-1.5 text-xs"><span className="size-4 rounded-full border border-aco-400" style={{ background: FILAMENTS[c] }} />{c}</span>) : "—"}</dd></div>
              </dl>
              <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-ouro-500 px-5 py-3.5 font-semibold text-petroleo-950 hover:bg-ouro-300"><WhatsIcon /> Enviar ficha pelo WhatsApp</a>
              <p className="mt-3 text-center text-xs text-muted-foreground">Nada é cobrado agora. A gente responde com preço e prazo.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Iso({ i }: { i: number }) {
  const tops = ["#B8D3E2", "#8DA3B2", "#B8D3E2", "#B8A277"];
  return (
    <svg viewBox="0 0 120 90" className="h-24 w-auto" aria-hidden="true">
      <path d="M60 10 100 32 60 54 20 32z" fill={tops[i] ?? "#B8D3E2"} />
      <path d="M20 32v26l40 22V54z" fill="#214A5D" />
      <path d="M100 32v26L60 80V54z" fill="#1A2F41" />
      {i === 0 && <rect x="48" y="20" width="24" height="16" rx="3" fill="#1A2F41" transform="skewY(10)" />}
      {i === 1 && <circle cx="60" cy="30" r="8" fill="#214A5D" />}
      {i === 2 && [0, 1, 2].map((k) => <path key={k} d={`M44 ${34 - k * 6} 60 ${26 - k * 6} 76 ${34 - k * 6}`} stroke="#1A2F41" strokeWidth="2" fill="none" />)}
      {i === 3 && <path d="M50 30h20v-8H50z" fill="#1A2F41" />}
    </svg>
  );
}

export function HowTo() {
  const steps = [["Escolha", "Veja as peças ou monte a ficha da sua ideia."], ["Mande no WhatsApp", "A mensagem já vai pronta. A gente confirma preço e prazo."], ["Imprimimos", "Sua peça sai camada por camada, a partir de 2 dias."], ["Chega na sua mão", `Entrega grátis em ${CITY} ou retirada combinada.`]];
  return (
    <section id="como-pedir" className="bg-offwhite py-20 text-petroleo-950 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow text-petroleo-700">Como pedir</p>
        <h2 className="display-lg mt-3"><TextReveal text="Do WhatsApp pra sua mão." /></h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius)] border border-petroleo-900/10 bg-petroleo-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="bg-white p-6"><Reveal delay={i * 60}>
              <Iso i={i} /><p className="mt-4 font-mono text-xs text-petroleo-700/70">0{i + 1}</p>
              <h3 className="mt-1 font-display text-xl font-bold text-petroleo-950">{t}</h3><p className="mt-2 text-sm text-petroleo-700/75">{d}</p>
            </Reveal></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Info() {
  const cards = [["Prazo", "Produção em 2 dias ou mais, conforme tamanho e fila. Peças grandes levam mais tempo."], ["Pagamento", "Pix ou cartão. Combinamos tudo pelo WhatsApp antes de imprimir."], ["Entrega", `Frete grátis dentro de ${CITY}. Para outras cidades, consulte.`], ["Material", "PLA e PETG, plásticos de impressão leves, firmes e com acabamento fosco."], ["Várias cores", "Até 4 cores na mesma peça, trocadas camada por camada."], ["Cuidados", "PLA amolece no calor: não deixe a peça dentro de carro quente ou no sol forte."]];
  return (
    <section id="informacoes" className="bg-petroleo-900 py-20 text-fundo-claro lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4"><p className="eyebrow text-azul-claro">Informações</p><h2 className="display-lg mt-3"><TextReveal text="Tudo que você precisa saber." /></h2></div>
        <div className="grid gap-px overflow-hidden rounded-[var(--radius)] border border-aco-400/25 bg-aco-400/25 sm:grid-cols-2 lg:col-span-8">
          {cards.map(([t, d], i) => <div key={t} className="bg-petroleo-900 p-6"><Reveal delay={(i % 2) * 60}><h3 className="flex items-center gap-2 font-display text-lg font-bold"><Facet className="text-azul-claro" />{t}</h3><p className="mt-2 text-sm text-azul-claro">{d}</p></Reveal></div>)}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const qa = [["Quanto tempo demora?", "A partir de 2 dias para peças pequenas. Peças maiores ou em muitas cores podem levar mais. Sempre confirmamos o prazo antes."], ["Vocês imprimem um modelo que eu achei na internet?", "Sim. Mande o link ou a foto no WhatsApp e a gente avalia se dá para imprimir e quanto fica."], ["Posso escolher as cores?", "Pode. Cada peça tem cores sugeridas e, sob encomenda, você escolhe até 4 da nossa cartela."], ["Como pago?", "Pix ou cartão. O pagamento é combinado pelo WhatsApp depois que confirmamos o pedido."], ["Entregam fora da cidade?", `Dentro de ${CITY} o frete é grátis. Para outras cidades, enviamos pelos Correios ou transportadora; consulte o valor.`], ["As peças são resistentes?", "São firmes para uso do dia a dia. Só evite calor forte, como carro fechado no sol."], ["Fazem quantidade para festa ou empresa?", "Fazemos. Lembrancinhas e brindes em quantidade têm preço especial; peça um orçamento."], ["Dá para fazer personagem de desenho?", "Fazemos peças originais e criações suas. Personagens de marcas registradas dependem de autorização."]];
  return (
    <section id="perguntas" className="bg-petroleo-950 py-20 text-fundo-claro lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow text-ouro-300">Perguntas</p><h2 className="display-lg mt-3"><TextReveal text="Antes de pedir." /></h2>
          <a href={whatsappLink("Olá, Sonelab3D! Tenho uma dúvida:")} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ouro-500 px-5 py-3 font-semibold text-petroleo-950"><WhatsIcon /> Tirar uma dúvida no WhatsApp</a>
        </div>
        <Accordion type="single" collapsible className="lg:col-span-8">
          {qa.map(([q, a]) => <AccordionItem key={q} value={q ?? ""} className="border-aco-400/40"><AccordionTrigger className="py-5 text-left font-display text-lg font-bold text-fundo-claro">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}
        </Accordion>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-petroleo-950 pb-10 pt-16 text-azul-claro">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3"><img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width={72} height={72} loading="lazy" className="size-18 rounded-full" /><p className="font-display text-2xl font-extrabold text-fundo-claro">Sonelab<span className="text-ouro-300">3D</span></p></div>
          <p className="mt-4 max-w-sm text-sm">Imprimindo ideias em realidade, camada por camada, em {CITY}.</p>
        </div>
        <nav className="md:col-span-3" aria-label="Rodapé"><p className="eyebrow text-aco-400">Navegar</p>
          <ul className="mt-3 space-y-2 text-sm">{[["produtos", "Produtos"], ["sob-encomenda", "Sob encomenda"], ["como-pedir", "Como pedir"], ["perguntas", "Perguntas"]].map(([id, l]) => <li key={id}><a href={`#${id}`} className="inline-flex items-center gap-2 hover:text-fundo-claro"><FacetArrow className="size-3" />{l}</a></li>)}</ul>
        </nav>
        <div className="md:col-span-4"><p className="eyebrow text-aco-400">Contato</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href={whatsappLink("Olá, Sonelab3D!")} target="_blank" rel="noreferrer" className="hover:text-fundo-claro">WhatsApp {WHATSAPP_DISPLAY}</a></li>
            <li><a href="https://instagram.com/sonelab3d" target="_blank" rel="noreferrer" className="hover:text-fundo-claro">Instagram @sonelab3d</a></li>
            <li>{CITY}</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-7xl border-t border-aco-400/20 px-4 pt-6 font-mono text-[11px] text-aco-400 sm:px-6">© {new Date().getFullYear()} Sonelab3D · Preços e prazos sujeitos a confirmação</p>
    </footer>
  );
}

export function FloatingWhats() {
  return (
    <a href={whatsappLink("Olá, Sonelab3D! Vim pelo site.")} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full border border-aco-400/40 bg-petroleo-700 text-fundo-claro shadow-lg transition-transform duration-200 hover:scale-105 sm:right-6 sm:bottom-6">
      <WhatsIcon className="size-6" />
    </a>
  );
}
