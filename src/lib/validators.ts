import { z } from "zod";

export const startAuditSchema = z.object({
  url: z.string().url("Must be a valid URL (include http/https)"),
  niche: z.string().min(2, "Brand niche must be at least 2 characters string"),
});

export type StartAuditInput = z.infer<typeof startAuditSchema>;
