import bcrypt from "bcrypt";

import { prisma } from "@/lib/db";
import { internalServerError } from "@/lib/api";
import { registerSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existingUser) {
      return Response.json(
        {
          error: "An account with this email already exists.",
          fieldErrors: { email: ["Email is already registered"] },
        },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
      },
      select: { id: true },
    });

    return Response.json({ message: "Registration successful." }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return internalServerError();
  }
}
