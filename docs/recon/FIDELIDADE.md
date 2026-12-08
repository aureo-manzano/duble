# SPEC DE FIDELIDADE — réplica Arcads (referência rígida, medida ao vivo 2026-12-08)

Fonte de verdade dos tokens: valores computados em app.arcads.ai/agent/try. NÃO improvise cores/fontes/tamanhos.
Copy 100% em pt-BR (traduzir os textos reais, manter estrutura e ordem). Asset de card = public/templates/<slug>.jpg + .mp4 (78 reais baixados). Fontes reais em public/fonts (Redaction=serif heading; Sohne 300/500=display; Inter=UI).

## Tokens exatos
- Page bg: #0a0a0a. Texto: #fff. Muted: #a0a0b4. Borda: #1e1e24 (cards: rgba(255,255,255,.10); painel: #2a2a30).
- Acento magenta: #c43bc1. Glow CTA: 0 6px 18px -10px #c43bc1. Translúcidos: rgba(16,16,19,.6/.8), rgba(22,22,26,.6), preto/35.
- Fontes: heading serif = "Redaction" (só 400 italic); display = "Sohne" (300/500); UI/body = Inter; body fallback Roboto. H1 usa display 52/56.16, ls -1.3, gradiente vertical branco 40%→branco/55, bg-clip-text, text-transparent (mobile 34/1.1).
- Raios: painel 10.8; botões brancos 8.4; "Use template" 4.8; pill 9999; card 12.

## Layout
- Sidebar fixa 300px, bg #16161a, marca "dublê". Grupos (h com "Ver tudo ↗"): Pesquisa[Anúncios de concorrentes, Achar conteúdo viral, Analisar meus anúncios, Meus melhores], Criar[Vídeo, Imagem, Estúdio de Animação (New), Motion], Editar[Remover fundo, Aumentar resolução, Adicionar legendas, Estender vídeo], Escalar[Traduzir, Texto sobreposto, Reaproveitar p/ Facebook, Gerar variações]. Bloco MODELS: chips Seedance 2.5, Sora, Veo 3, Kling, Nano Banana, ElevenLabs.
- Topbar: "Agendar demo", "Entrar" (muted), "Começar grátis" (acento, glow).
- Container central max-w 1240, px 32, centrado. HERO coluna 672 centrada, pt 62.
- H1 centrado 2 linhas. Sub muted. PAINEL analisador w 766 bg #16161a border #2a2a30 r10.8 pad 12/16 gap8: [toggle Claude(ativo)|ChatGPT + "Crie anúncios de alta performance no Claude" + botão branco "Adicionar ao Claude ↗"] sobre [globo + input placeholder "suamarca.com.br" + botão branco "Analisar meu site →"].
- Seções por categoria. Header row flex justify-between: H2 serif italic 56/84 branco + pill direita "Ver tudo ↗" (h40 r9999 bg rgba(16,16,19,.6) border #1e1e24 pad 0/20). Cards, e "Ver mais" no fim da faixa.

## Card (TemplateCard) — pixel
- tile w~193px, aspect 0.5625/1 (9:16). Moldura rounded-xl (12) overflow hidden bg-muted; <img> e <video loop muted playsinline> object-cover; ring inset branco/10; hover: scale 1.035 + -translate-y-1 + shadow-2xl.
- Selo "New" topo-esq: bg preto/35, r6, text-xs branco, backdrop-blur.
- Legenda queimada (texto do preview) sobre o vídeo, caixa alta, contorno.
- Overlay "Use template" (só hover): barra h32 r4.8 border branco/25 bg preto/35 backdrop-blur, texto 12/500 branco/90, pl-3 pr-2.5.
- Abaixo do vídeo: título 14/500 branco; duração 12/400 muted.

## Copy pt-BR (ordem exata)
- H1: "Crie e escale anúncios vencedores com IA." Sub: "Escale seu ângulo vencedor em formatos que estão em alta."
- Categorias: UGC / Rosto falando / Podcast / Entrevista de rua.
- What's new (8): Kling 4.0 "30 segundos. Mesmo rosto, mesmo produto, em cada frame."; ElevenLabs v4 "Locuções que atuam. Em 90+ idiomas."; Carrosséis de TikTok "O formato que está explodindo no TikTok. Mark monta o seu."; Anúncios cantados "Seu produto, cantado. Mark escreve, escala e corta."; GPT Image 2.5 "Mude uma coisa. O resto fica idêntico, pixel a pixel."; Estúdio de Animação "Seu produto estrelando anime, massinha ou 3D."; Mark acha criadores "Diga seu nicho. Receba criadores verificados, e-mails e abordagem."; Ator+ "Sem pele de plástico. Sem voz de robô. Atores críveis."
- Footer: grupos Recursos/Indústrias/Ferramentas grátis/Explorar + Copyright © 2026 dublê.ai | Guias & Suporte | Termos | Privacidade | Verificar conteúdo IA.
- Banner de cookies fixo: texto LGPD + "Ver os 7 parceiros / Gerenciar preferências / Aceitar e fechar".

## Catálogo (fonte)
.refs/api/catalog.json — 78 templates (slug, name→pt, pitch, beats[], isNew, dur, poster, video). Nomes em pt-BR (ex.: One Person Skit→"Esquete solo", Bed Talk→"Depoimento na cama", GRWM/Day Vlog→"Vlog do dia"). Duração do preview. previews em public/templates/.
