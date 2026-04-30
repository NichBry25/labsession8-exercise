import { ZodError } from "zod";

export function formatZodErrors(error: ZodError) {
  return error.flatten().fieldErrors;
}

export function internalServerError() {
  return Response.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
