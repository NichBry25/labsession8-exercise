import { z } from "zod";
import { PRIORITY_VALUES } from "@/lib/types";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().max(1000, "Description must be 1000 characters or fewer").optional(),
);

const optionalDueDate = z.preprocess((value) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  if (typeof value === "string") {
    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? value : parsedDate;
  }
  return value;
}, z.date({ message: "Please provide a valid due date" }).optional());

export const createTodoSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title must be 120 characters or fewer"),
  description: optionalText,
  priority: z.enum(PRIORITY_VALUES).optional().default("MEDIUM"),
  dueDate: optionalDueDate,
});

export const updateTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer")
    .optional(),
  description: optionalText,
  priority: z.enum(PRIORITY_VALUES).optional(),
  dueDate: optionalDueDate,
  completed: z.boolean().optional(),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
