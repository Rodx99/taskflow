export type Priority = "Low" | "Medium" | "High";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: string;
  priority: Priority;
  isCompleted: boolean;
  dueDate: string | null;
  createdAt: string;
}

export interface UpsertTaskInput {
  title: string;
  description: string | null;
  category: string;
  priority: Priority;
  isCompleted: boolean;
  dueDate: string | null;
}

export interface TasksApi {
  list(): Promise<Task[]>;
  create(input: UpsertTaskInput): Promise<Task>;
  update(id: number, input: UpsertTaskInput): Promise<void>;
  toggle(id: number): Promise<Task>;
  remove(id: number): Promise<void>;
}
