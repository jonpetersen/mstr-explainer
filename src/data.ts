import raw from "@/data/figures.json";
import { modelState } from "@/lib/figures.js";

export type Figure = {
  label: string; value: number; unit: string; as_of: string; kind: string;
  source_label: string; source_url: string; quote?: string; limit: string; inputs?: string[];
};
export type Row = { date: string; value: number; kind: string; source_url: string; source_label: string; definition?: string; note?: string };

export const F = raw.figures as Record<string, Figure>;
export const holdings = raw.timeline_holdings as Row[];
export const mnavRows = raw.timeline_mnav as Row[];
export const definitions = raw.definitions as Record<string, { label: string; text: string; source_url: string }>;
export const state = modelState(F);
