import z from "zod";

export const statusEnum = z.enum([
  "TODO",
  "IN_PROGRESS",
  "DONE",
  "CRITICAL",
  "HIGH_PRIORTY",
]);

export const cardSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(100),
  content: z.string().min(1),
  status: statusEnum.default("IN_PROGRESS"),
  assignedtoId: z.uuid().nullable().optional(),
  boardId: z.uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createCardSchema = z.object({
  title: z
    .string()
    .min(1, { message: "Title is required" })
    .max(100, { message: "Title must be less than 100 characters" }),
  content: z.string().min(1, { message: "Content is required" }),
  label: z
    .string()
    .min(1, { message: "Label is required" })
    .max(50, { message: "Label must be less than 50 characters" }),
  assignedtoId: z.uuid().nullable().optional(),
  status: statusEnum.default("IN_PROGRESS"),
});

export const boardContextSchema = z.object({
  boardId: z.uuid("Invalid board reference"),
});

export const cardDeleteSchema = z.object({
  cardId: z.uuid("Invalid card reference"),
});

export const updateCardSchema = createCardSchema.partial();

export type createCardSchemaType = z.infer<typeof createCardSchema>;
export type boardContextSchemaType = z.infer<typeof boardContextSchema>;
export type cardDeleteSchemaType = z.infer<typeof cardDeleteSchema>;
export type updateCardSchemaType = z.infer<typeof updateCardSchema>;
export type cardSchemaType = z.infer<typeof cardSchema>;
