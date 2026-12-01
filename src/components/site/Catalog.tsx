import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { CATEGORIES, FILAMENTS, PRODUCTS, type Category, type Product } from "@/lib/products";
import { brl, orderMessage, whatsappLink } from "@/lib/whatsapp";
import { ProductArt } from "./ProductArt";
import { Reveal, TextReveal } from "./Reveal";
import { WhatsIcon } from "./icons";

export function Catalog() {
  const [filter, setFilter] = useState<Category | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const list = filter ? PRODUCTS.filter((p) => p.category === filter) : PRODUCTS;
  return (
    <section id="produtos" className="bg-offwhite py-20 text-petroleo-950 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7"><p className="eyebrow text-petroleo-700">Catálogo</p><h2 className="display-lg mt-3"><TextReveal text="Peças em destaque" /></h2></div>
          <p className="text-petroleo-700/75 lg:col-span-5">Toque numa peça para ver cores e detalhes. Preços por unidade, já com frete grátis dentro da cidade.</p>
        </div>
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filtrar por categoria">
          {[null, ...CATEGORIES].map((c) => (
            <button key={c ?? "todas"} onClick={() => setFilter(c)} aria-pressed={filter === c} className={`shrink-0 rounded-full border px-4 py-2 font-mono text-xs tracking-wide transition-colors duration-200 ${filter === c ? "border-ouro-500 bg-ouro-500 text-petroleo-950" : "border-petroleo-700/30 text-petroleo-900 hover:border-petroleo-700"}`}>{c ?? "Todas"}</button>
          ))}
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {list.map((p, i) => (
            <li key={`${filter}-${p.id}`}>
              <Reveal delay={(i % 4) * 60}>
                <article className="group relative overflow-hidden rounded-[var(--radius)] border border-petroleo-900/10 bg-white transition-colors duration-300 hover:border-ouro-500">
                  <button onClick={() => setSelected(p)} className="block w-full text-left" aria-label={`Ver ${p.name}`}>
                    <div className="aspect-[4/5]"><ProductArt shape={p.shape} name={p.name} color={FILAMENTS[p.colors[0] ?? "Branco"] ?? "#fff"} /></div>
                    <div className="p-3 sm:p-4">
                      <p className="eyebrow text-[10px] text-petroleo-700">{p.category}</p>
                      <h3 className="mt-1.5 font-display text-base font-bold leading-tight text-petroleo-950 sm:text-lg">{p.name}</h3>
                      <p className="mt-2 text-xs text-petroleo-700/70">Frete grátis na cidade</p>
                      <p className="mt-3 font-display text-lg font-extrabold text-petroleo-700">{brl(p.price)}</p>
                    </div>
                  </button>
                  <QuickAdd product={p} />
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

function QuickAdd({ product }: { product: Product }) {
  const { add } = useCart();
  return (
    <button onClick={() => { add(product, product.colors[0] ?? "Branco", 1); toast.success(`${product.name} entrou no pedido`); }} className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-ouro-500 text-xl text-petroleo-950 transition-transform duration-200 hover:scale-105 sm:right-4 sm:bottom-4" aria-label={`Adicionar ${product.name} ao pedido`}>+</button>
  );
}

function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { add, setOpen } = useCart();
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const p = product;
  const c = color && p?.colors.includes(color) ? color : (p?.colors[0] ?? "Branco");
  return (
    <Dialog open={!!p} onOpenChange={(o) => { if (!o) { onClose(); setColor(null); setQty(1); } }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
        {p && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius)]"><ProductArt shape={p.shape} name={p.name} color={FILAMENTS[c] ?? "#fff"} /></div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {p.colors.map((k) => <button key={k} onClick={() => setColor(k)} aria-label={`Ver em ${k}`} className={`aspect-square overflow-hidden rounded-md border-2 ${k === c ? "border-petroleo-700" : "border-transparent"}`}><ProductArt shape={p.shape} name="" color={FILAMENTS[k] ?? "#fff"} /></button>)}
              </div>
            </div>
            <div>
              <p className="eyebrow text-ouro-500">{p.category}</p>
              <DialogTitle className="mt-2 font-display text-3xl font-extrabold tracking-tight text-fundo-claro">{p.name}</DialogTitle>
              <p className="mt-2 font-display text-2xl font-bold text-ouro-300">{brl(p.price)}</p>
              <DialogDescription className="mt-4 text-muted-foreground">{p.description}</DialogDescription>
              <ul className="mt-4 space-y-1 text-sm">{p.features.map((f) => <li key={f}>— {f}</li>)}</ul>
              <table className="mt-5 w-full border-y border-border text-sm"><tbody>
                {[["Material", p.material], ["Prazo", p.lead], ["Pagamento", "Pix ou cartão"]].map(([k, v]) => <tr key={k} className="border-b border-border last:border-0"><th className="py-2 text-left font-mono text-xs font-normal text-muted-foreground">{k}</th><td className="py-2 text-right">{v}</td></tr>)}
              </tbody></table>
              <fieldset className="mt-5"><legend className="eyebrow text-muted-foreground">Cor: {c}</legend>
                <div className="mt-2 flex gap-2">{p.colors.map((k) => <button key={k} onClick={() => setColor(k)} aria-pressed={k === c} aria-label={k} className={`size-8 rounded-full border border-aco-400 ${k === c ? "ring-2 ring-petroleo-700 ring-offset-2" : ""}`} style={{ background: FILAMENTS[k] }} />)}</div>
              </fieldset>
              <div className="mt-5 flex items-center gap-3">
                <Stepper value={qty} onChange={setQty} />
                <button onClick={() => { add(p, c, qty); onClose(); setOpen(true); }} className="flex-1 rounded-full bg-petroleo-700 px-5 py-3 font-semibold text-fundo-claro hover:bg-petroleo-900">Adicionar ao pedido</button>
              </div>
              <a href={whatsappLink(orderMessage([{ name: p.name, color: c, qty, price: p.price }]))} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-full border border-ouro-500 px-5 py-3 font-semibold text-ouro-300 hover:bg-ouro-500 hover:text-petroleo-950"><WhatsIcon /> Pedir só esta peça pelo WhatsApp</a>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Stepper({ value, onChange, dark = false }: { value: number; onChange: (n: number) => void; dark?: boolean }) {
  const b = `grid size-10 place-items-center text-lg ${dark ? "text-fundo-claro" : "text-azul-claro"}`;
  return (
    <div className={`inline-flex items-center rounded-full border ${dark ? "border-aco-400/50" : "border-aco-400"}`}>
      <button type="button" className={b} onClick={() => onChange(Math.max(1, value - 1))} aria-label="Diminuir">−</button>
      <span className="w-8 text-center font-mono tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} onClick={() => onChange(value + 1)} aria-label="Aumentar">+</button>
    </div>
  );
}

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, total } = useCart();
  const msg = orderMessage(items.map((i) => ({ name: i.product.name, color: i.color, qty: i.qty, price: i.product.price })));
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetTitle className="font-display text-2xl font-extrabold text-fundo-claro">Seu pedido</SheetTitle>
        <SheetDescription>Nada é cobrado aqui. O pedido vai pronto para o nosso WhatsApp.</SheetDescription>
        {items.length === 0 ? <p className="mt-10 text-muted-foreground">Seu pedido está vazio. Toque no "+" de uma peça para começar.</p> : (
          <ul className="mt-6 flex-1 space-y-4 overflow-y-auto">
            {items.map((i, k) => (
              <li key={`${i.product.id}-${i.color}`} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-b border-border pb-4">
                <div className="size-16 overflow-hidden rounded-md"><ProductArt shape={i.product.shape} name="" color={FILAMENTS[i.color] ?? "#fff"} /></div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{i.product.name}</p>
                  <p className="text-xs text-muted-foreground">{i.color} · {brl(i.product.price)}</p>
                  <div className="mt-2 flex items-center justify-between"><Stepper value={i.qty} onChange={(n) => setQty(k, n)} /><button onClick={() => remove(k)} className="text-xs text-muted-foreground underline">Remover</button></div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <div className="mt-auto border-t border-border pt-4">
            <div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span>{brl(total)}</span></div>
            <a href={whatsappLink(msg)} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-petroleo-700 px-5 py-3.5 font-semibold text-fundo-claro"><WhatsIcon /> Enviar pedido pelo WhatsApp</a>
            <button onClick={() => { void navigator.clipboard.writeText(msg); toast.success("Mensagem copiada"); }} className="mt-2 w-full rounded-full border border-aco-400 px-5 py-3 text-sm font-semibold">Copiar mensagem</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
