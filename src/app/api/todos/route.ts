import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTodoSchema } from "@/lib/validations/todo";
import { internalServerError } from "@/lib/api";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "You must be logged in." }, { status: 401 });
    }

    const todos = await prisma.todo.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ todos });
  } catch (error) {
    console.error("Fetch todos error:", error);
    return internalServerError();
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "You must be logged in." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createTodoSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const todo = await prisma.todo.create({
      data: {
        userId: session.user.id,
        ...parsed.data,
      },
    });

    return Response.json({ todo }, { status: 201 });
  } catch (error) {
    console.error("Create todo error:", error);
    return internalServerError();
  }
}
