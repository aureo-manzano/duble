// Registro das fontes do agregador multi-fonte (S12).
import { arcads } from "./arcads";
import { makeHtmlVideoSource } from "./html-video";
import type { Source } from "./types";

// Fontes medidas no recon (S12b). Só Arcads habilitada por padrão (prova forte).
// Demais ficam no registry para ativar quando o adapter dedicado for validado.
const creatify = { ...makeHtmlVideoSource({ id: "creatify", name: "Creatify", urls: ["https://creatify.ai/"], category: "UGC" }), enabled: false };
const icon = { ...makeHtmlVideoSource({ id: "icon", name: "Icon", urls: ["https://www.icon.com/"], category: "UGC" }), enabled: false };
const makeugc = { ...makeHtmlVideoSource({ id: "makeugc", name: "MakeUGC", urls: ["https://www.makeugc.ai/"], category: "UGC" }), enabled: false };
const adcreative = { ...makeHtmlVideoSource({ id: "adcreative", name: "AdCreative", urls: ["https://www.adcreative.ai/"], category: "UGC" }), enabled: false };

export const SOURCES: Source[] = [arcads, creatify, icon, makeugc, adcreative];

export function enabledSources(): Source[] {
  return SOURCES.filter((s) => s.enabled);
}
