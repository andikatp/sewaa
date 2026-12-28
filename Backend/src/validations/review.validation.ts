import z from "zod";

export const createReviewSchema = z.object({
  comment: z.string().trim().min(1).max(1000),
  rating: z.coerce.number().int().min(1).max(5),
});

export const replyReviewSchema = z.object({
  tenantReply: z.string().trim().min(1).max(1000),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ReplyReviewInput = z.infer<typeof replyReviewSchema>;
