import { z } from 'zod';

/**
 * Zod schema validating the create-decision form at the UI trust boundary
 * (Constitution IV). The domain re-validates via its smart constructor; this
 * gives immediate, user-friendly feedback.
 */
export const adrFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  scope: z.string().trim().min(1, 'Scope is required'),
  context: z.string(),
  decision: z.string(),
});

export type AdrFormValues = z.infer<typeof adrFormSchema>;
