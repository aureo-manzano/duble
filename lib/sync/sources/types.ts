// Tipos compartilhados do agregador multi-fonte (S12): contrato Source/RawItem
// + estado por fonte persistido em ops/sync/state.<id>.json.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type SourceId = string;

export interface RawItem {
  id: string; // slug/uuid estável do item na fonte
  name: string;
  pitch: string;
  steps: string[];
  isNew: boolean;
  videoUrl: string; // URL assinada absoluta
  posterUrl: string;
  length: string; // "0:23"
  category: string; // nome da categoria na língua da fonte
}

export interface Source {
  id: SourceId;
  name: string; // rótulo p/ UI (ex.: "Arcads")
  enabled: boolean;
  discover(): Promise<string[]>; // URLs de catálogo (1-3)
  extract(url: string): Promise<RawItem[]>; // 1 GET + parse → RawItem[]
  bypass?: "html" | "api" | "curl-imp" | "playwright" | "proxy"; // receita do recon
}

export interface SourceState {
  etag?: string;
  cooldownUntil?: string;
  lastRun?: string;
  lastStats?: unknown;
}

export const sourceStateDir = (id: SourceId): string => path.join("ops", "sync", `state.${id}.json`);

export async function readSourceState(id: SourceId): Promise<SourceState> {
  try {
    return JSON.parse(await readFile(sourceStateDir(id), "utf8")) as SourceState;
  } catch {
    return {};
  }
}

export async function writeSourceState(id: SourceId, s: SourceState): Promise<void> {
  await mkdir(path.dirname(sourceStateDir(id)), { recursive: true });
  await writeFile(sourceStateDir(id), `${JSON.stringify(s, null, 2)}\n`);
}