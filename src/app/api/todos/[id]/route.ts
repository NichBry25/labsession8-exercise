import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { internalServerError } from "@/lib/api";
import { updateTodoSchema } from "@/lib/validations/todo";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "You must be logged in." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateTodoSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Please fix the highlighted fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const existingTodo = await prisma.todo.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existingTodo) {
      return Response.json({ error: "Todo not found." }, { status: 404 });
    }

    if (existingTodo.userId !== session.user.id) {
      return Response.json({ error: "You are not allowed to edit this todo." }, { status: 403 });
    }

    const todo = await prisma.todo.update({
      where: { id },
      data: parsed.data,
    });

    return Response.json({ todo });
  } catch (error) {
    console.error("Update todo error:", error);
    return internalServerError();
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "You must be logged in." }, { status: 401 });
    }

    const { id } = await context.params;

    const existingTodo = await prisma.todo.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existingTodo) {
      return Response.json({ error: "Todo not found." }, { status: 404 });
    }

    if (existingTodo.userId !== session.user.id) {
      return Response.json({ error: "You are not allowed to delete this todo." }, { status: 403 });
    }

    await prisma.todo.delete({ where: { id } });

    return Response.json({ message: "Todo deleted successfully." });
  } catch (error) {
    console.error("Delete todo error:", error);
    return internalServerError();
  }
}
