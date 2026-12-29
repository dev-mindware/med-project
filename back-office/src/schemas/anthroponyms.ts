import { z } from "zod";

export const anthroponymSchema = z.object({
  name: z.string().trim().min(1, "Campo obrigatório"),
  gender: z.string().trim().optional(),
  etymology: z.string().trim().optional(),
  meaning: z.string().trim().optional(),
  surname: z.string().trim().optional(),
  surnameMeaning: z.string().trim().optional(),
  historicalFigure: z.string().trim().optional(),
  historicalFigurePseudonym: z.string().trim().optional(),
  historicalFigureDomain: z.string().trim().optional(),
  birthDate: z.string().trim().optional(),
  deathDate: z.string().trim().optional(),
  biography: z.string().trim().optional(),
  isVocabulary: z.boolean().optional(),
  isVocabularyEP: z.boolean().optional(),
  isForeignism: z.boolean().optional(),
});

export type AnthroponymFormData = z.infer<typeof anthroponymSchema>;




