import z from "zod";

// Board Schemas

export const createBoardSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" }),
  createdById: z.uuid(),
});

export const updateBoardSchema = createBoardSchema.partial();

export const deleteBoardSchema = z.object({
  boardId: z.uuid("Invalid board reference"),
});

export type createBoardSchemaType = z.infer<typeof createBoardSchema>;
export type updateBoardSchemaType = z.infer<typeof updateBoardSchema>;
export type deleteBoardSchemaType = z.infer<typeof deleteBoardSchema>;
