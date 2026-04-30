export type PriorityValue = "LOW" | "MEDIUM" | "HIGH";
export const PRIORITY_VALUES: PriorityValue[] = ["LOW", "MEDIUM", "HIGH"];

export type TodoApiItem = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: PriorityValue;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TodoFieldErrors = {
  title?: string[];
  description?: string[];
  priority?: string[];
  dueDate?: string[];
};
