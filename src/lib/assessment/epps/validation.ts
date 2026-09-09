import { z } from "zod";

export const EPPSAnswerSchema = z.enum(["A", "B"]);
export const EPPSAnswersSchema = z.record(z.coerce.number().int().min(1).max(225), EPPSAnswerSchema);

export function validateEPPSAnswers(answers: Record<number, string>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (Object.keys(answers).length !== 225) errors.push(`Harus 225 jawaban, dapat ${Object.keys(answers).length}`);
  for (let i = 1; i <= 225; i++) {
    const v = answers[i];
    if (v !== "A" && v !== "B") errors.push(`Item ${i} harus A/B, dapat ${v}`);
  }
  return { valid: errors.length === 0, errors };
}
