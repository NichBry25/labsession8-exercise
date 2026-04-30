import { redirect } from "next/navigation";

import { DashboardClient } from "@/components/todos/dashboard-client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PRIORITY_VALUES, type PriorityValue } from "@/lib/types";

function toPriorityValue(value: string): PriorityValue {
  if (PRIORITY_VALUES.includes(value as PriorityValue)) {
    return value as PriorityValue;
  }
  return "MEDIUM";
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const todos = await prisma.todo.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardClient
      initialTodos={todos.map((todo) => ({
        ...todo,
        priority: toPriorityValue(todo.priority),
        dueDate: todo.dueDate ? todo.dueDate.toISOString() : null,
        createdAt: todo.createdAt.toISOString(),
        updatedAt: todo.updatedAt.toISOString(),
      }))}
      userName={session.user.name}
    />
  );
}
