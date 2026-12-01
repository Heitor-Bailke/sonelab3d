// WhatsApp e cidade reais da Sonelab3D.
export const WHATSAPP_NUMBER = "5527997385768";
export const WHATSAPP_DISPLAY = "(27) 99738-5768";
export const CITY = "Colatina - ES";

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export type OrderLine = { name: string; color: string; qty: number; price: number };

export function orderMessage(lines: OrderLine[]): string {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const body = lines.map((l) => `• ${l.qty}x ${l.name} (${l.color}) — ${brl(l.price * l.qty)}`).join("\n");
  return `Olá, Sonelab3D! Quero fazer este pedido:\n\n${body}\n\nTotal: ${brl(total)}\n\nPode confirmar o prazo?`;
}
