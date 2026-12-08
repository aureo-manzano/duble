export type CategoriaTemplate =
  | "UGC"
  | "Falando pra câmera"
  | "Podcast"
  | "Entrevista de rua";

export type Template = {
  slug: string;
  nome: string;
  categoria: CategoriaTemplate;
  quandoUsar: string;
  beats: string[];
  novo?: boolean;
  dur: number;
  poster: string;
  video: string;
};

export type Ator = {
  id: string;
  nome: string;
  regiao: "SP" | "RJ" | "MG" | "BA" | "PE" | "RS" | "CE" | "AM";
  idade: number;
  genero: "F" | "M";
  tom_pele: "clara" | "media" | "parda" | "negra";
  angulo: string;
  img: string;
  premium?: boolean;
};

export type VideoStatus =
  | "queued"
  | "validating"
  | "scripting"
  | "tts"
  | "aligning"
  | "lipsync"
  | "composing"
  | "encoding"
  | "uploading"
  | "ready"
  | "failed";

export type Video = {
  id: string;
  workspace_id: string;
  status: VideoStatus;
  progresso: number;
  formatos: string[];
  duracoes: number[];
  url?: string;
  created_at: string;
};

export type Product = {
  id: string;
  nome: string;
  categoria: string;
  beneficios: string[];
};

export type SwipeItem = {
  id: string;
  workspace_id: string;
  titulo: string;
  fonte: string;
  url?: string;
};

export type Failure = {
  id: string;
  workspace_id: string;
  etapa: string;
  mensagem: string;
  created_at: string;
};
