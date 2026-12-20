const PASSOS = [
  {
    titulo: "Abra Claude ou ChatGPT",
    texto:
      "Funciona nos dois. O Orkestrion instala como servidor MCP, então a IA cria os anúncios por você, direto na conversa.",
  },
  {
    titulo: "Adicione o servidor MCP",
    texto:
      "Cole a URL do MCP nas configurações de conectores do Claude (Settings → Connectors → Add MCP server) ou do ChatGPT (Settings → Apps e connectors).",
  },
  {
    titulo: "Peça um anúncio",
    texto:
      "Descreva seu produto e o site. A IA analisa, escolhe o template e entrega o anúncio pronto para revisar.",
  },
  {
    titulo: "Gere e publique",
    texto:
      "Confirme o roteiro, escolha o ator e o formato, e o Orkestrion produz seu vídeo na fila — em até minutos.",
  },
];

export default function PluginPage() {
  return (
    <div className="mx-auto w-full max-w-container px-4 py-10 sm:px-8">
      <h1 className="font-heading text-[34px] text-text md:text-[42px]">
        Plugin para Claude e ChatGPT
      </h1>
      <p className="mt-2 max-w-[640px] text-sm text-muted">
        Instale o Orkestrion como servidor MCP e crie anúncios vencedores sem sair da
        conversa. A IA acessa os templates, os atores e a fila de geração por conta própria.
      </p>

      {/* Bloco de código do endpoint MCP */}
      <div className="mt-8 rounded-panel border border-panel bg-surface p-4">
        <p className="mb-2 text-xs text-muted">Endpoint MCP</p>
        <pre className="overflow-x-auto text-sm leading-relaxed text-text">
          <code>{`{
  "mcpServers": {
    "orkestrion": {
      "url": "https://app.orkestrion.com/mcp"
    }
  }
}`}</code>
        </pre>
      </div>

      {/* Passos numerados */}
      <ol className="mt-10 space-y-6">
        {PASSOS.map((p, i) => (
          <li key={p.titulo} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
              {i + 1}
            </span>
            <div>
              <p className="text-base font-medium text-text">{p.titulo}</p>
              <p className="mt-1 max-w-[560px] text-sm text-muted">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Exemplo de uso */}
      <div className="mt-12 rounded-panel border border-panel bg-surface p-4">
        <p className="mb-2 text-xs text-muted">Exemplo de pedido</p>
        <p className="text-base text-text">
          “Crie anúncios para meusite.com.br”
        </p>
        <p className="mt-2 text-sm text-muted">
          A IA analisa o site, sugere ângulos, monta o roteiro com os templates em alta e
          devolve os vídeos na sua biblioteca.
        </p>
      </div>
    </div>
  );
}