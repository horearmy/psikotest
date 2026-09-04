import { z } from "zod";

export const PauliResultMetadataSchema = z.object({
  periods: z.array(z.number().nullable()).length(20),
  wrongPerInterval: z.array(z.number().nullable()).length(20).optional(),
  correctedPerInterval: z.array(z.number().nullable()).length(20).optional(),
  metrics: z.record(z.string(), z.unknown()).optional(),
  patterns: z.array(z.unknown()).optional(),
});

export function validatePauliMetadata(data: unknown) {
  return PauliResultMetadataSchema.safeParse(data);
}
