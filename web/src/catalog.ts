// zoo.py validates the originals. Type-check its generated dataset/gallery.js
// against this contract as well, including fields added by catalog.py.
export type Language = "en" | "zh";
export type Track = "claude-code" | "native" | "text-to-image" | "archive" | "community";
export type Route = "luna" | "pending" | "known" | "unknown";

interface Prompt {
  collection: "pelican" | "playground";
  title: string;
  title_zh: string;
  language: Language;
  text: string;
  extension: "svg" | "html" | null;
  medium?: "image";
  max_bytes?: number;
}

interface ArchiveFile {
  file: string;
  bytes: number;
  sha256: string;
}

export interface Usage {
  source?: string;
  scope?: "agent" | "partial-agent" | "image-agent-only" | "image";
  agent_model?: string;
  requests?: number;
  peak_request_input_tokens?: number | null;
  input_tokens?: number | null;
  cached_input_tokens?: number | null;
  output_tokens?: number | null;
  reasoning_tokens?: number | null;
  total_tokens?: number | null;
  unreconciled?: true;
  off_peak?: { input_tokens: number; cached_input_tokens: number; output_tokens: number };
  cost_usd?: number | null;
}

type Estimate = {
  model: string;
  as_of: string;
  source: string;
  usd: number;
} & (
  | { route_model: string; route_usd: number }
  | { route_model?: never; route_usd?: never }
);

interface Run {
  protocol?: "v1";
  started_at?: string;
  duration_ms?: number;
  model?: {
    id: string;
    resolved_id?: string | null;
    developer?: string | null;
    provider?: string | null;
    route?: string | null;
    reasoning_effort?: string | null;
  };
  agent?: { name: string; version?: string; publisher?: string; version_source?: string };
  routing?: { effective_id: string; evidence: "provider-log" | "modeltrace" | "owner-review"; note?: string };
  routing_review_pending?: true;
  usage?: Usage;
  batch?: { id: string; attempt: number; planned: number };
  context?: {
    session?: "fresh" | "continued" | "unknown";
    tools?: string[];
    instructions?: string;
    human_edits?: boolean;
  };
  settings?: {
    seed: number | null;
    temperature: number | null;
    max_output_tokens: number | null;
    timeout_ms: number;
  };
  image?: {
    profile: "native" | "controlled";
    architecture: "diffusion" | "other" | "unknown";
    width: number;
    height: number;
    negative_prompt: string;
    revised_prompt?: string | null;
    checkpoint?: string | null;
    sampler?: string | null;
    steps?: number | null;
    guidance?: number | null;
  };
}

interface RecordInfo {
  schema_version: 1;
  id: string;
  accession?: number;
  title: string;
  title_en?: string;
  credit: string;
  license: string;
  source_url?: string;
  prompt_id: string;
  prompt?: string;
  track: Track;
  reason?: string;
  notes?: string;
  run?: Run;
  path: string;
  collection: Prompt["collection"] | "custom";
  task: string;
  task_zh: string;
  utc: string | null;
  api_estimate: Estimate | null;
}

export type Entry = RecordInfo & (
  | { status: "completed" | "invalid"; artifact: ArchiveFile; preview?: ArchiveFile }
  | { status: "linked"; source_url: string; artifact?: never; preview?: never }
  | { status: "failed" | "timeout" | "refused"; reason: string; artifact?: never; preview?: never }
);

export type Player =
  | { kind: "frame"; width: number; height: number }
  | { kind: "image" | "video" };

interface Catalog {
  entries: readonly Entry[];
  prompts: Record<string, Prompt>;
  players: Record<string, Player>;
  downloadSuffix?: ".bin";
}

declare global {
  interface Window {
    ZOO: Catalog;
  }
}

export const { entries, prompts, downloadSuffix = "" } = window.ZOO;
export const players = new Map(Object.entries(window.ZOO.players));
export const site = "https://richyyyyyyyyy.github.io/PelicanZoo/";
export const offline = location.protocol === "file:";
export const published = location.href.startsWith(site);

export function isZoo(row: Entry) {
  return row.id === "pelicanzoo" && row.source_url === site;
}

export function agentName(agent: Run["agent"]) {
  return agent && [agent.name, agent.version].filter(Boolean).join(" ");
}

export function medium(row: Entry) {
  return row.artifact?.file.slice("original.".length).toUpperCase();
}

export function route(row: Entry): Route {
  if (row.run?.routing?.effective_id === "gpt-5.6-luna") return "luna";
  if (row.run?.routing_review_pending) return "pending";
  return row.run?.routing ? "known" : "unknown";
}

export function previewPath(row: Entry) {
  if (isZoo(row)) return "web/park.svg";
  if (row.preview) return row.path + "/" + row.preview.file;
}
