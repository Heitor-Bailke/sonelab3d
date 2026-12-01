import { createFileRoute } from "@tanstack/react-router";
import { CartProvider } from "@/lib/cart";
import { CartDrawer, Catalog } from "@/components/site/Catalog";
import { CustomOrder, Faq, FloatingWhats, Footer, HowTo, Info } from "@/components/site/Sections";
import { Header, Hero } from "@/components/site/Top";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sonelab3D · Impressão 3D colorida em Colatina - ES" },
      { name: "description", content: "Chaveiros, articulados, presentes e peças sob medida em impressão 3D. Peça direto pelo WhatsApp." },
      { property: "og:title", content: "Sonelab3D · Impressão 3D colorida" },
      { property: "og:description", content: "Imprimindo ideias em realidade, camada por camada. Peça direto pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Hero />
        <Catalog />
        <CustomOrder />
        <HowTo />
        <Info />
        <Faq />
      </main>
      <Footer />
      <FloatingWhats />
      <CartDrawer />
    </CartProvider>
  );
}
