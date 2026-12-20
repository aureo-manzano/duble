// COPY — dicionário único de strings da marca Orkestrion (pt-BR).
// Fonte única de copy: páginas e componentes importam daqui; nada de string hardcoded.
export const COPY = {
  brand: "Orkestrion",
  tagline: "Anúncios UGC com atores de IA, prontos em minutos.",
  hero: {
    h1: "Crie e escale anúncios vencedores com IA.",
    sub: "Escolha um template, troque o ator e o roteiro, publique no TikTok, Reels e Shorts. Sem câmera, sem estúdio, sem espera.",
  },
  nav: { video: "Vídeo", image: "Imagem", edit: "Editar", scale: "Escalar" },
  cta: { primary: "Começar grátis", secondary: "Ver templates", analyze: "Analisar meu site" },
  value: {
    title: "Por que o Orkestrion?",
    items: [
      {
        t: "Pronto em minutos, não em semanas",
        d: "Uma gravação leva dias entre agenda, estúdio e edição. Aqui você escolhe o template, troca o ator e publica no mesmo dia.",
      },
      {
        t: "Custo por criativo muito abaixo de agência",
        d: "Agência cobra por rodada de gravação. Cada vídeo aqui consome apenas créditos — o criativo sai por uma fração do preço.",
      },
      {
        t: "Variações ilimitadas por produto, ator e idioma",
        d: "Teste o mesmo roteiro com outros atores, produtos e idiomas sem gravar nada de novo. Cada variação é um clique.",
      },
    ],
  },
  templatesIntro: "Modelos de anúncio prontos — só trocar o produto, o ator e o roteiro.",
  plansIntro: "Créditos por vídeo. Sem assinatura obrigatória.",
  footerBlurb: "Orkestrion — criativos UGC em pt-BR. Feito no Brasil.",
  emptyState: {
    title: "Nenhum template com esses filtros.",
    body: "Tente outra combinação ou volte para o catálogo completo.",
  },
} as const;

export type Copy = typeof COPY;