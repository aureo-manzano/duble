// Tradução pt-BR do catálogo Arcads: mapa slug → {nome, quandoUsar, beats} dos
// templates que vieram em inglês do upstream. Aplicada na emissão do sync
// (scripts/sync-all.ts) para sobreviver ao próximo `pnpm run sync:arcads`.
// Templates já em pt-BR no arquivo gerado não estão no mapa (mantêm o que são).
export const TEMPLATES_PTBR: Record<string, { nome: string; quandoUsar: string; beats: string[] }> = {
  "reaction-compilation": {
    nome: "Compilação de reações",
    quandoUsar: "Três pessoas testam e reagem.",
    beats: [
      "Três criadores testam o produto, cada um na câmera",
      "Frases curtas de primeira reação, rápidas e honestas",
      "Fecha com um veredito e o produto erguido",
    ],
  },
  "one-person-skit": {
    nome: "Esquete solo",
    quandoUsar: "Má habituação de sono resolvida com adesivo bucal.",
    beats: [
      "Um cara interpreta dois amigos na cozinha",
      "Um tem hálito terrível, o outro zoa ele",
      "O adesivo bucal aparece como solução",
    ],
  },
  "app-vlog": {
    nome: "Vlog casual",
    quandoUsar: "O app FitCheck que monta looks com roupa que você já tem.",
    beats: [
      "Nunca fica nada bonito no guarda-roupa",
      "Um app monta looks com o que ela já tem",
      "Ela parou de comprar roupa nova",
    ],
  },
  "uni-day-vlog": {
    nome: "Vlog do dia",
    quandoUsar: "Um dia na vida dela na faculdade.",
    beats: [
      "Ela acorda e arruma a cama",
      "Mostra o creme que usa toda manhã",
      "Café, look e caminhada até a faculdade",
    ],
  },
  "silent-clothing-try-on": {
    nome: "Try-on dançando",
    quandoUsar: "Try-on casual no quarto, dançando com o look.",
    beats: [
      "Quarto pequeno à noite com luz de abajur",
      "Dançando no ritmo, frente e depois costas",
      "Celular apoiado, um plano corpo inteiro",
    ],
  },
  "front-back-haul": {
    nome: "Try-on frente e verso",
    quandoUsar: "Um try-on caseiro e conversa-fiada que vende o look.",
    beats: [
      "Plano corpo inteiro com celular fixo numa câmera só",
      "Ela aponta os detalhes de que gostou",
      "Criadora falando com microfone na mão, sem música",
    ],
  },
  "craving-fix": {
    nome: "Fim da vontade",
    quandoUsar: "Cortar carboidrato não segura a compulsão.",
    beats: [
      "Ela questiona o conselho de \"cortar carboidrato\"",
      "Diz que o vilão real era o desejo por comida",
      "Mostra o sachê que toma antes das refeições",
    ],
  },
  "cat-hair-fix": {
    nome: "Fim do pelo de gato",
    quandoUsar: "O truque do pelo de gato que todo tutor precisa.",
    beats: [
      "Ela ama o gatinho, mas odeia o pelo espalhado",
      "Com alguns golpes, o pelo sai do arranhador",
      "\"Se você tem gato, precisa disso\"",
    ],
  },
  "tier-list-b-roll": {
    nome: "Tier list com B-roll",
    quandoUsar: "Cinco máscaras de dormir, uma vencedora clara.",
    beats: [
      "Uma garota ranqueia máscaras de dormir no quarto",
      "Cada uma recebe uma review rápida e honesta",
      "O produto principal fica no tier S",
    ],
  },
  "quick-reviews": {
    nome: "Reviews relâmpago",
    quandoUsar: "Três reviews rápidos e depois a demo completa.",
    beats: [
      "Três criadores dão uma reação de 2 segundos cada",
      "Um quarto explica o problema e revela o produto",
      "B-roll em close mostra como ela usa",
    ],
  },
  "bed-talk": {
    nome: "Depoimento na cama",
    quandoUsar: "Um casal discute o ronco dele.",
    beats: [
      "Um casal se levanta na cama",
      "Ela zoa o ronco dele e mostra a gravação",
      "Cola o adesivo e os dois dormem em silêncio",
    ],
  },
  "korean-skincare": {
    nome: "Skincare coreano",
    quandoUsar: "Review rápido de skincare com demo.",
    beats: [
      "Sentada à mesa com luz natural",
      "Mostra a linha completa de skincare num toque",
      "Corte fixo na mesa com um corte no banheiro",
    ],
  },
  "flame-reveal": {
    nome: "Revelação em chamas",
    quandoUsar: "A transição viral do perfume em chamas.",
    beats: [
      "Look aconchegante de casa",
      "Uma borrifada, uma bola de fogo",
      "Revelação glamorosa completa",
    ],
  },
  "gym-vlog": {
    nome: "Vlog de academia",
    quandoUsar: "Show de whey protein e depois um dia de glúteos.",
    beats: [
      "Pose no espelho da academia e depois shake na cozinha",
      "Narração com cortes rápidos entre lugares",
      "Tour do dia de glúteos na academia",
    ],
  },
  "massage-gun": {
    nome: "Massageador",
    quandoUsar: "Testando um massageador de luz vermelha depois do dia de pernas.",
    beats: [
      "Garota da academia sentada no tapete após dia de pernas",
      "Testa um massageador de luz vermelha",
      "Diz que é divertido e espera resultados",
    ],
  },
  "hiking-water-bottle": {
    nome: "Garrafa de trilha",
    quandoUsar: "A garrafa que mantém a água gelada em trilhas longas.",
    beats: [
      "Abre na cozinha cedo e enche a garrafa de gelo",
      "Bebe na trilha e sobe a montanha",
      "Despedida de volta na cozinha, nove cortes rápidos",
    ],
  },
  "haul-time": {
    nome: "Show de compras",
    quandoUsar: "Haul e try-on rápido.",
    beats: [
      "Ela mostra o pacote no quarto",
      "Corta pra ela vestindo o vestido preto novo",
      "Gira para mostrar o caimento e o cinto dourado",
    ],
  },
  "sleep-supplement": {
    nome: "Suplemento de sono",
    quandoUsar: "A bebida que resolveu o sono dela.",
    beats: [
      "Sai do banheiro no meio de uma confissão",
      "Dissolve o pó no copo, bebe a mistura azul e cai na cama",
      "Cinco cortes rápidos, como post de criadora",
    ],
  },
  "tier-list-overlay": {
    nome: "Tier list com overlay",
    quandoUsar: "Ranking de proteins, rápido e honesto.",
    beats: [
      "Tier list em ritmo acelerado",
      "Quatro proteins com defeitos",
      "Um S tier claro",
    ],
  },
  "earbuds": {
    nome: "Fone de ouvido",
    quandoUsar: "O fone que ele usa no trajeto diário.",
    beats: [
      "Abre no hall de entrada, mostra o estojo e encaixa um",
      "Pega o trem e anda pela cidade com ele",
      "Despedida na porta de casa, nove cortes rápidos",
    ],
  },
  "subscription-cleanup-app": {
    nome: "App de assinaturas",
    quandoUsar: "Um vlog sobre cancelar assinaturas esquecidas.",
    beats: [
      "Rua, casa e cafeteria",
      "Narração em voz calma",
      "Cortes rápidos estilo vlog na mão",
    ],
  },
  "campus-cold-brew": {
    nome: "Cold brew do campus",
    quandoUsar: "A bebida dele antes da aula da manhã.",
    beats: [
      "Abre na cozinha, mostra a lata e abre",
      "Bebe junto à janela e sai de casa com ela",
      "Nove cortes rápidos, como post de criador",
    ],
  },
  "posture-corrector-sale": {
    nome: "Promoção do corretor postural",
    quandoUsar: "O corretor postural mais vendido, em promoção.",
    beats: [
      "Ela levanta a sacola: a promoção começou",
      "Usa o corretor postural na mesa de trabalho",
      "Mostra o desconto e aponta pro link",
    ],
  },
  "silk-pillowcase-sale": {
    nome: "Promoção da fronha de seda",
    quandoUsar: "Última chance da queima de estoque.",
    beats: [
      "Criadora anuncia promoção deitada na cama",
      "Mostra a fronha de seda de perto",
      "Lembra que acaba amanhã",
    ],
  },
  "black-friday-sale": {
    nome: "Black Friday",
    quandoUsar: "A única compra desta Black Friday.",
    beats: [
      "Criadora se filma em casa e no carro",
      "Explica o cocoa do sono e seus benefícios",
      "Cortes rápidos, vários lugares",
    ],
  },
  "meeting-recap-app": {
    nome: "App de resumo de reuniões",
    quandoUsar: "Uma palavra sobre o app que ata as atas das reuniões dela.",
    beats: [
      "Fala com a câmera na mão num coworking movimentado",
      "Insere um take curto do app na tela dela",
      "Volta pra ela fechar a ideia, três takes no total",
    ],
  },
  "smart-bottle": {
    nome: "Garrafa inteligente",
    quandoUsar: "Uma conversa de sofá que vira demo rápido de garrafa inteligente.",
    beats: [
      "Sofá em casa com luz de abajur quente",
      "Falha rápida e autozoeira, a garrafa acende, ela bebe e reseta",
      "Selfie na mão com três takes rápidos na mesa",
    ],
  },
  "invoice-app": {
    nome: "App de faturas",
    quandoUsar: "Uma palavra sobre o app que cobra as faturas atrasadas dela.",
    beats: [
      "Fala com a câmera na mão na mesa de trabalho",
      "Insere um take curto do app na tela dela",
      "Volta pra ela fechar a ideia, três takes no total",
    ],
  },
  "spf-stick": {
    nome: "Protetor solar em bastão",
    quandoUsar: "Lembrete de protetor solar em dia nublado, filmado na quadra antes do jogo.",
    beats: [
      "Banco de quadra de tênis em dia nublado claro",
      "Rápido, caloroso e meio mandona, gesticulando",
      "Celular apoiado e selfie, seis cortes secos",
    ],
  },
  "ingrid-fabric-shaver-ugc": {
    nome: "Removedor de bolinhas",
    quandoUsar: "O removedor de bolinhas que salvou os suéteres velhos dela.",
    beats: [
      "No chão do quarto de sótão claro",
      "Mostra a manga com bolinhas pra lente e depois a solução",
      "Seis takes, cortes secos, como post de criadora",
    ],
  },
  "dry-shampoo": {
    nome: "Dry shampoo",
    quandoUsar: "A salvação do cabelo murcho quando não dá tempo de lavar.",
    beats: [
      "No vestiário da academia, depois da aula",
      "Mostra o cabelo murcho e depois a solução",
      "Seis takes, cortes secos, como post de criadora",
    ],
  },
  "sneaker-cleaner": {
    nome: "Limpeza de tênis",
    quandoUsar: "Como ele mantém tênis brancos limpos, em três passos.",
    beats: [
      "Abre com o resultado e a pergunta que todos fazem",
      "Mostra os três passos num tênis branco sujo",
      "Um take longo falando e depois quatro takes rápidos",
    ],
  },
  "voiceover-timeline": {
    nome: "Timeline com narração",
    quandoUsar: "O que o adesivo bucal faz enquanto você dorme.",
    beats: [
      "Ela cola os lábios antes de dormir",
      "Takes em 3D mostram a respiração durante a noite",
      "Acorda descansada e vem a oferta",
    ],
  },
  "press-on-nails": {
    nome: "Unhas postiças",
    quandoUsar: "Uma conversa de sofá que vira demo de unha postiça.",
    beats: [
      "Enrolada no sofá falando de pular a manicure",
      "Tira uma unha da bandeja e aplica",
      "Mostra as unhas prontas, erguendo a caixa perto do rosto",
    ],
  },
  "camping-water-bottle": {
    nome: "Garrafa de camping",
    quandoUsar: "Saindo da tenda, o gelo de ontem ainda congelado.",
    beats: [
      "Sai da tenda num camping de pinheiros ao amanhecer",
      "Caminha até a câmera e pega a garrafa",
      "Mostra o gelo dentro, a garrafa em quadro o take inteiro",
    ],
  },
  "outfit-try-on": {
    nome: "Try-on de look",
    quandoUsar: "Um try-on mudo no quarto dele, só o som do ambiente.",
    beats: [
      "Mostra a camiseta e a calça bem perto da lente",
      "Cobre a lente e as peças aparecem quando ela afasta",
      "Cortes rápidos mostrando o look, sem falar",
    ],
  },
  "doctor-myth-buster": {
    nome: "Mito quebrado pelo médico",
    quandoUsar: "Um especialista quebra um mito em 18 segundos.",
    beats: [
      "Celular fixo na mesa com punch-ins",
      "B-roll rápido reforça a explicação dele",
      "Cinco takes com cortes secos",
    ],
  },
  "cooking-rant": {
    nome: "Cozinhando",
    quandoUsar: "Uma recomendação rápida de app financeiro enquanto cozinha.",
    beats: [
      "Cozinha de apartamento pequeno à noite",
      "Mexeu na panela enquanto cita o app que usou",
      "Take baixo com celular apoiado, cortes secos",
    ],
  },
  "flight-delay": {
    nome: "Atraso de voo",
    quandoUsar: "Você pode ter direito à indenização da companhia aérea.",
    beats: [
      "Diz que a companhia pode te dever indenização",
      "Faz três perguntas rápidas de sim ou não",
      "Três sims podem render até 600 euros",
    ],
  },
  "street-walk-yap": {
    nome: "Papo na rua",
    quandoUsar: "Um papo caminhando com café na mão.",
    beats: [
      "Rua movimentada da cidade",
      "Conversa relaxed e simpática, como com um amigo",
      "Um take na mão caminhando, sem cortes",
    ],
  },
  "car-yap": {
    nome: "Papo no carro",
    quandoUsar: "Uma conversa de carro animada e persuasiva.",
    beats: [
      "Bancos do carro estacionado com luz natural",
      "Fala enérgica e persuasiva com muitos gestos",
      "Um take selfie de baixo, sem cortes",
    ],
  },
  "closeup-yap": {
    nome: "Papo de close",
    quandoUsar: "Ela fechou uma parceria com marca. Não é real.",
    beats: [
      "Garota na cama bate na câmera",
      "Conta o contrato de influencer com joias",
      "Acrescenta uma revelação no final",
    ],
  },
  "plane-yap-finance-app": {
    nome: "Avião — app financeiro",
    quandoUsar: "Pontos parados no cartão? Ele tem um segredo.",
    beats: [
      "Assento de janela num voo ensolarado",
      "Sussurrando, com ruído de avião ao fundo",
      "Take baixo fechado com cortes secos",
    ],
  },
  storytime: {
    nome: "Storytime",
    quandoUsar: "Ela levou catfish do pai do ex.",
    beats: [
      "Ela bebe café e conta a história pra câmera",
      "O pai do ex deu nela num app de namoro",
      "Ele apareceu com um anel, e o ex não faz ideia",
    ],
  },
  "first-car": {
    nome: "Primeiro carro",
    quandoUsar: "Como ele comprou o primeiro carro sozinho.",
    beats: [
      "Sala de casa, direto pro celular apoiado",
      "Rápido e enérgico, microfone de lapela no queixo",
      "Três cortes rápidos, como post de criador",
    ],
  },
  "restaurant-talk": {
    nome: "Conversa no jantar",
    quandoUsar: "Uma confissão casual de selfie no jantar.",
    beats: [
      "Mesa de restaurante intimista à noite",
      "Humor seco e calmo",
      "Um selfie contínuo na mão, sem cortes",
    ],
  },
  "car-talk": {
    nome: "Conversa no carro",
    quandoUsar: "Uma dica de trabalho direta do banco do carro.",
    beats: [
      "Estacionado ao sol do fim de tarde, cinto afivelado",
      "A dica que ela queria ter ouvido antes",
      "Selfie na mão, corte seco numa frase nova",
    ],
  },
  "stashwell-app": {
    nome: "App de guardar dinheiro",
    quandoUsar: "Ninguém no banco guarda a grana lá.",
    beats: [
      "Sala de pausa do escritório, esperando o café",
      "Fofoca contida e divertida, terminando num sussurro",
      "Um take com celular apoiado na mesa",
    ],
  },
  "sleep-pattern-grwn": {
    nome: "GRWM do padrão de sono",
    quandoUsar: "Ela odeia, mas o médico tinha razão.",
    beats: [
      "No chão do quarto ensolarado de manhã",
      "Storytelling seco e sem energia enquanto se arruma",
      "Celular apoiado com cortes secos entre os passos",
    ],
  },
  "life-insurance": {
    nome: "Pai na garagem",
    quandoUsar: "A história de seguro de vida de um pai na garagem.",
    beats: [
      "Admite que enrolou o seguro de vida por anos",
      "Ligou pra uma seguradora por telefone",
      "Não acredita no preço e diz que devia ter feito antes",
    ],
  },
  "texas-talk": {
    nome: "Conversa no ateliê",
    quandoUsar: "Um veterano no ateliê fazendo um ponto sobre ferramentas.",
    beats: [
      "Apoiado na bancada, celular apoiado na frente",
      "Exibe um martelo velho enquanto fala",
      "Jeito simples do interior, um take contínuo",
    ],
  },
  "table-daylight": {
    nome: "Truque na mesa",
    quandoUsar: "Um truque simples pra lembrar o nome das pessoas.",
    beats: [
      "Mesa em casa com luz clara de tarde",
      "Ensino rápido e confiante, contando nos dedos",
      "Celular fixo, um corte seco rápido",
    ],
  },
  "grandma-advice": {
    nome: "Conselho da avó",
    quandoUsar: "O melhor conselho que a avó já deu.",
    beats: [
      "Selfie numa terraço ensolarado de verão",
      "Entra na voz da avó para dar o conselho",
      "Um take contínuo, dito numa respiração só",
    ],
  },
  "app-car-talk": {
    nome: "App — conversa no carro",
    quandoUsar: "Uma confissão de carro descontraída sobre um app de IA.",
    beats: [
      "Bancos do carro estacionado à luz do dia",
      "Conversa casual, pensando em voz alta, com pausas reais",
      "Um selfie tremido na mão, sem cortes",
    ],
  },
  "freya-brand-deals-tips": {
    nome: "Parceria com marca — dicas",
    quandoUsar: "A dica direta de criadora pra fechar parceria com marca.",
    beats: [
      "Mesa do apartamento, celular apoiado na frente",
      "Entrega rápida e confiante, mãos falando",
      "Ângulo fixo, corte seco entre frases",
    ],
  },
  "healthy-energy": {
    nome: "Energia saudável",
    quandoUsar: "Conselho rápido e confiante sobre energia baixa.",
    beats: [
      "Quarto com luz suave do fim de manhã",
      "Conselho rápido e confiante, direto pra câmera",
      "Um take de celular apoiado na altura dos olhos",
    ],
  },
  "hydration-hack": {
    nome: "Hack de hidratação",
    quandoUsar: "Um talk show com convidada.",
    beats: [
      "Duas mulheres conversam num set de podcast aconchegante",
      "Falam de um problema conhecido",
      "A convidada mostra a solução",
    ],
  },
  "tired-brain": {
    nome: "Cérebro cansado",
    quandoUsar: "Uma frase de podcast sobre por que você não descansa direito.",
    beats: [
      "O convidado compartilha uma frase de impacto",
      "Convidado relaxado e meio safado, anfitrião tranquilo",
      "Duas câmeras fixas cortando entre elas",
    ],
  },
  "down-payment-hack": {
    nome: "Conversa de imóvel",
    quandoUsar: "Um clipe de podcast sobre comprar o primeiro imóvel.",
    beats: [
      "Estúdio de podcast de entrevista high-end",
      "Especialista fala de entrada de imóvel",
      "Cortes de podcast multicâmera",
    ],
  },
  "skeptical-host": {
    nome: "Anfitrião cético",
    quandoUsar: "Perguntas e respostas rápidas de podcast, cortando entre os dois.",
    beats: [
      "O anfitrião joga uma pergunta ousada",
      "O convidado responde enquanto o anfitrião contra-argumenta",
      "Fecha com uma frase de efeito que cala todo mundo",
    ],
  },
  "red-button-date": {
    nome: "Encontro do botão vermelho",
    quandoUsar: "Um clipe de programa de namoro com reviravolta imobiliária.",
    beats: [
      "Sala branca vazia com um botão vermelho entre os dois",
      "Provocação leve de primeiro encontro",
      "Cortes de reality entre planos acima do ombro",
    ],
  },
  "pyjama-podcast": {
    nome: "App de economia",
    quandoUsar: "Duas melhores amigas falam de green flags.",
    beats: [
      "Quarto aconchegante montado como podcast",
      "Provocação rápida e divertida entre duas melhores amigas",
      "Cortes de podcast entre três câmeras",
    ],
  },
  "brow-gel": {
    nome: "Gel de sobrancelha",
    quandoUsar: "Uma influencer de beleza sobre o gel de sobrancelha que finalmente segurou.",
    beats: [
      "Podcast de vídeo, duas câmeras no sofá dela",
      "Cada coisa que ela nomeia corta pra um take rápido de celular",
      "Penteados pra cima, segura até no treino",
    ],
  },
  "pretend-to-work": {
    nome: "Fingir que trabalha",
    quandoUsar: "A confissão de um executivo de tech, no microfone do podcast.",
    beats: [
      "Podcast de vídeo visto de lado, do outro lado da mesa",
      "Cada coisa que ele nomeia corta pra um take rápido de celular",
      "A voz dele corre sem parar, cortado no melhor trecho",
    ],
  },
  "cabin-lights": {
    nome: "Luzes de cabine",
    quandoUsar: "Uma comissária sobre por que as luzes escurecem no pouso.",
    beats: [
      "Podcast de vídeo, duas câmeras no sofá dela",
      "Cada coisa que ela nomeia corta pra um take rápido de celular",
      "O mito, o motivo real e por que os segundos importam",
    ],
  },
  "beef-prices": {
    nome: "Preço da carne",
    quandoUsar: "Um pecuarista do Texas sobre preço da carne, no microfone do podcast.",
    beats: [
      "Podcast de vídeo profissional, anfitrião fora de quadro",
      "Cada coisa que ele nomeia corta pra um take rápido de celular",
      "A voz dele corre sem parar por todos os cortes",
    ],
  },
  "compression-socks": {
    nome: "Meia de compressão",
    quandoUsar: "Uma enfermeira do pronto-socorro sobre as meias que a salvam no turno.",
    beats: [
      "Podcast de vídeo visto de lado, do outro lado da mesa",
      "Cada coisa que ela nomeia corta pra um take rápido de celular",
      "A voz dela corre sem parar, cortado no melhor trecho",
    ],
  },
  "podcast-runner-electrolytes": {
    nome: "Corredora — eletrólitos",
    quandoUsar: "Um ultramaratonista sobre a cãibra que lhe ensinou sobre sal.",
    beats: [
      "Podcast de vídeo visto de lado, do outro lado da mesa",
      "Cada coisa que ele nomeia corta pra um take rápido de celular",
      "Termina com o stick dele pingando na garrafa",
    ],
  },
  "aftercare-balm": {
    nome: "Balm de tatuagem",
    quandoUsar: "Uma tatuadora sobre o balm que ela jura.",
    beats: [
      "Podcast de vídeo visto de lado, do outro lado da mesa",
      "Cada coisa que ela nomeia corta pra um take rápido de celular",
      "A voz dela corre sem parar, cortado no melhor trecho",
    ],
  },
  "carbon-pan": {
    nome: "Frigideira de carbono",
    quandoUsar: "Um chef sobre o que a maioria das cozinhas faz errado.",
    beats: [
      "Podcast de vídeo visto de lado",
      "Corta pra linha movimentada de restaurante, panelas na chama",
      "A voz dele corre sem parar, cortado no melhor trecho",
    ],
  },
  "beatriz-grapefruit": {
    nome: "Beatriz Grapefruit",
    quandoUsar: "A farmacêutica sobre o aviso do toranja que ninguém lê.",
    beats: [
      "Podcast de vídeo, duas câmeras no sofá dela",
      "Cada coisa que ela nomeia corta pra um take rápido de celular",
      "A voz dela corre sem parar, cortado no melhor trecho",
    ],
  },
  "wine-price": {
    nome: "Preço do vinho",
    quandoUsar: "Um sommelier sobre o maior segredo do vinho.",
    beats: [
      "Podcast de vídeo, duas câmeras no sofá dele",
      "Degustação, laboratório e ressonância: cada uma um take rápido",
      "A voz dele corre sem parar, cortado no melhor trecho",
    ],
  },
  "wade-stopping-room": {
    nome: "Caminhão e motel",
    quandoUsar: "Um caminhoneiro sobre o espaço na frente do caminhão dele.",
    beats: [
      "Podcast de vídeo, duas câmeras na mesa do estúdio",
      "Cada coisa que ele nomeia corta pra um take rápido de celular",
      "Sotaque do interior sem pressa, terminando no ponto",
    ],
  },
  "dane-nova-red-light-mask-redo": {
    nome: "Máscara de luz vermelha",
    quandoUsar: "A influencer de bem-estar sobre a única tendência que ela manteve.",
    beats: [
      "Podcast de vídeo, uma câmera nele no sofá",
      "Banho gelado, suplementos, corrida ao amanhecer: cada um num take rápido",
      "Fecha com sua máscara, vestida enquanto ele responde e-mails",
    ],
  },
  "pete-tagly-tracker": {
    nome: "Rastreador de bagagem",
    quandoUsar: "Um manuseador de bagagem sobre por que as malas nunca se perdem.",
    beats: [
      "Podcast de vídeo, uma câmera nele em três quartos de vista",
      "Cada coisa que ele nomeia corta pra um take rápido de celular",
      "Termina com o rastreador dele no bolso da bagagem",
    ],
  },
  "lifeguard-truth": {
    nome: "A verdade do salva-vidas",
    quandoUsar: "Um ex-salva-vidas sobre como é o afogamento de verdade.",
    beats: [
      "Mulher fala num sofá de podcast",
      "Ela explica como é o afogamento de verdade",
      "Takes de celular na praia entram enquanto ela fala",
    ],
  },
  "price-test-interview": {
    nome: "Teste de preço",
    quandoUsar: "Um teste de cheiro de rua.",
    beats: [
      "Entrevistador para três pessoas numa rua",
      "Elas cheiram dois papeletes de perfume e adivinham o mais caro",
      "O barato vence e ele entrega o frasco",
    ],
  },
  "lunch-break": {
    nome: "Hora do almoço",
    quandoUsar: "Uma entrevista de rua que termina no seu app.",
    beats: [
      "Entrevista de rua na frente de uma obra",
      "Perguntam o que ele faz e se gosta",
      "Ele cita o app de um amigo com certa inveja",
    ],
  },
  "skincare-interview": {
    nome: "Entrevista de skincare",
    quandoUsar: "Entrevista de rua sobre o hidratante indispensável dela.",
    beats: [
      "Respostas naturais e não ensaiadas a um entrevistador fora de quadro",
      "Rua movimentada com pessoas passando",
      "Ela tira o hidratante da bolsa e diz por que ama",
    ],
  },
  "best-smile": {
    nome: "Melhor sorriso",
    quandoUsar: "Caçando o melhor sorriso da rua.",
    beats: [
      "Ela passa rindo do celular, com fones",
      "Ele alcança o lado dela e conta",
      "Um take contínuo, o microfone dele em quadro no final",
    ],
  },
  "florist-outfit": {
    nome: "Florista",
    quandoUsar: "Elogiando a jaqueta de uma desconhecida e perguntando o que ela faz.",
    beats: [
      "Avenida movimentada em tarde ensolarada",
      "Filmado do celular do entrevistador, mic em quadro",
      "Cortes secos entre pergunta e resposta",
    ],
  },
  surfer: {
    nome: "Surfista",
    quandoUsar: "Um surfista, prancha sob o braço, no downtown ao meio-dia.",
    beats: [
      "Entrevistador corre atrás dele entre prédios de vidro",
      "Caminha ao lado, enquadrando do peito pra cima, enquanto ele responde",
      "Filmado do celular do entrevistador: só ele é ouvido",
    ],
  },
  "coffee-bride": {
    nome: "Noiva do café",
    quandoUsar: "Uma noiva de vestido, tomando café antes do casamento.",
    beats: [
      "Rua arborizada em manhã clara",
      "Entrevistador caminha ao lado, enquadrando do peito pra cima",
      "Filmado do celular do entrevistador: só ele é ouvido",
    ],
  },
  "sharp-dresser": {
    nome: "Bem vestido",
    quandoUsar: "Parando um homem bem-vestido pra elogiar o estilo.",
    beats: [
      "Rua de paralelepípedos em tarde clara de outono",
      "Troca rápida e natural ali na calçada",
      "Um take contínuo do ponto de vista do entrevistador",
    ],
  },
  driver: {
    nome: "Motorista",
    quandoUsar: "O que você faz da vida? Perguntado pela janela de um motorista.",
    beats: [
      "Estacionamento ensolarado, o carro passando devagar",
      "Entrevistadora caminha ao lado, enquadrando pela janela",
      "Filmado do celular do entrevistador: só ele é ouvido",
    ],
  },
  supercar: {
    nome: "Superesportivo",
    quandoUsar: "O que você faz da vida? Perguntado pela janela de um esportivo.",
    beats: [
      "Rua de luxo ensolarada, o homem no cupê vermelho parado",
      "Filmado do celular do entrevistador: só ele é ouvido",
      "Corte seco e o carro sai",
    ],
  },
  "pumpkin-cart": {
    nome: "Carrinho de abóboras",
    quandoUsar: "Um homem empurrando carrinho cheio de abóboras pela rua.",
    beats: [
      "Subúrbio tranquilo em manhã clara de outono",
      "Entrevistador caminha ao lado, enquadrando do peito pra cima",
      "Filmado do celular do entrevistador: só ele é ouvido",
    ],
  },
  "rate-the-date": {
    nome: "Nota pro encontro",
    quandoUsar: "Pedindo a uma desconhecida pra dar nota ao último encontro, de zero a dez.",
    beats: [
      "Calçadão em manhã nublada",
      "Um take da visão do entrevistador",
      "Só as mãos aparecem: ele é ouvido, nunca visto",
    ],
  },
  "stranger-sample-test": {
    nome: "Teste com desconhecida",
    quandoUsar: "Uma desconhecida é parada, testa e não acredita.",
    beats: [
      "Um entrevistador fora de câmera para uma desconhecida que passava",
      "Ela recebe o produto e testa na hora",
      "Ao ouvir a alegação, ela reage com incredulidade",
    ],
  },
  "sidewalk-try-on": {
    nome: "Try-on na calçada",
    quandoUsar: "A parada de rua em primeira pessoa que termina com \"posso ficar?\".",
    beats: [
      "Um entrevistador fora de câmera para uma desconhecida que passava",
      "Ela recebe o produto e testa na hora",
      "Ela reage e pede pra ficar com ele",
    ],
  },
};