import Link from "next/link";

type Coluna = { titulo: string; links: string[] };

const COLUNAS: Coluna[] = [
  {
    titulo: "Recursos",
    links: ["Rastrear concorrentes", "Encontrar viral", "Analisar anúncios", "Meus vencedores"],
  },
  {
    titulo: "Indústrias",
    links: ["E-commerce", "Saúde e beleza", "Educação", "Imobiliárias"],
  },
  {
    titulo: "Ferramentas grátis",
    links: ["Remover fundo", "Aumentar resolução", "Adicionar legendas", "Estender vídeo"],
  },
  {
    titulo: "Explorar",
    links: ["Templates", "Atores", "Swipe file", "Blog"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface px-6 py-10">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 md:grid-cols-4">
        {COLUNAS.map((c) => (
          <div key={c.titulo}>
            <p className="pb-3 text-sm font-semibold text-text">{c.titulo}</p>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l}>
                  <Link href="#" className="text-sm text-muted hover:text-text">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-line pt-6 text-sm text-muted">
        © 2026 Orkestrion. Feito no Brasil.
      </p>
    </footer>
  );
}
