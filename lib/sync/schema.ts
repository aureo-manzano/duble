// Schemas zod do catálogo arcads extraído do flight RSC de app.arcads.ai/agent/try.
import { z } from "zod";

export const TemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  pitch: z.string(),
  steps: z.array(z.string()).min(1),
  isNew: z.boolean().optional().default(false),
  videoUrl: z.string().min(1),
  posterUrl: z.string().min(1),
  // Medido no HTML: ratio vem como number (0.5625); union cobre o formato string também.
  ratio: z.union([z.number(), z.string()]).optional(),
  format: z.string().optional(),
  length: z.union([z.number(), z.string()]).optional(),
});

export const CategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  templates: z.array(TemplateSchema),
});

export const CategoriesSchema = z.array(CategorySchema);

export type ArcadsTemplate = z.infer<typeof TemplateSchema>;
export type ArcadsCategory = z.infer<typeof CategorySchema>;