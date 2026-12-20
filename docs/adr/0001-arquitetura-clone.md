# ADR 0001 — Clone local do Arcads (Orkestrion)
Status: Aceita (2026-12-08)
Contexto: dono pediu clonar app.arcads.ai/agent/try, completo e melhor, em pt-BR, rodando em localhost, projeto do zero.
Decisão: Next 15 App Router + TS + Tailwind; Postgres local; pipeline de vídeo simulado; atores brasileiros sintéticos; copy pt-BR. Auth = cookie de workspace demo. Sem integrações pagas nesta fase.
Consequências: roda sem chaves; geração não produz vídeo real (usa placeholder público). Trocar simulação por ElevenLabs/Sync depois sem mudar UI.
