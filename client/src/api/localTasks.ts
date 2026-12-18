import type { Priority, Task, TasksApi, UpsertTaskInput } from "../types";

/** Where the demo keeps its tasks in the browser. */
export const DEMO_STORAGE_KEY = "taskflow-demo-tasks";

/** The part of `localStorage` the demo needs, so tests can pass their own. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Same sample tasks the API seeds in `server/Data/TaskFlowContext.cs`. */
const SAMPLE_TASKS: readonly Task[] = [
  {
    id: 1,
    title: "Design the database schema",
    description: "Define entities, relationships and constraints for TaskFlow.",
    category: "Planning",
    priority: "High",
    isCompleted: true,
    dueDate: null,
    createdAt: "2026-09-01T09:00:00Z",
  },
  {
    id: 2,
    title: "Build the Tasks REST API",
    description: "CRUD endpoints with ASP.NET Core and EF Core.",
    category: "Backend",
    priority: "High",
    isCompleted: true,
    dueDate: null,
    createdAt: "2026-09-03T09:00:00Z",
  },
  {
    id: 3,
    title: "Connect the React frontend",
    description: "Fetch tasks from the API and render the board.",
    category: "Frontend",
    priority: "Medium",
    isCompleted: false,
    dueDate: "2026-09-20T00:00:00Z",
    createdAt: "2026-09-05T09:00:00Z",
  },
  {
    id: 4,
    title: "Write the README",
    description: "Document setup steps and add screenshots.",
    category: "Docs",
    priority: "Low",
    isCompleted: false,
    dueDate: null,
    createdAt: "2026-09-06T09:00:00Z",
  },
];

/** The API's validation limits, from `server/DTOs/TaskDtos.cs`. */
const MAX_LENGTH = { title: 120, category: 40, description: 500 } as const;

const PRIORITY_RANK: Record<Priority, number> = { Low: 0, Medium: 1, High: 2 };

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    Number.isInteger(t.id) &&
    typeof t.title === "string" &&
    (t.description === null || typeof t.description === "string") &&
    typeof t.category === "string" &&
    typeof t.priority === "string" &&
    Object.hasOwn(PRIORITY_RANK, t.priority) &&
    typeof t.isCompleted === "boolean" &&
    (t.dueDate === null || typeof t.dueDate === "string") &&
    typeof t.createdAt === "string"
  );
}

function readSaved(store: KeyValueStore | null): Task[] {
  try {
    const raw = store?.getItem(DEMO_STORAGE_KEY) ?? null;
    if (raw === null) return [...SAMPLE_TASKS];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [...SAMPLE_TASKS];
  } catch {
    return [...SAMPLE_TASKS];
  }
}

/** Pending first, then higher priority, then the closest due date, like `GET /api/tasks`. */
function apiOrder(a: Task, b: Task): number {
  if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
  const byPriority = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
  if (byPriority !== 0) return byPriority;
  if (a.dueDate !== b.dueDate) {
    if (a.dueDate === null) return -1;
    if (b.dueDate === null) return 1;
    return a.dueDate < b.dueDate ? -1 : 1;
  }
  return a.id - b.id;
}

function validate(input: UpsertTaskInput): void {
  const problems = [
    !input.title.trim() && "title is required",
    input.title.length > MAX_LENGTH.title && `title is over ${MAX_LENGTH.title} characters`,
    !input.category.trim() && "category is required",
    input.category.length > MAX_LENGTH.category && `category is over ${MAX_LENGTH.category} characters`,
    (input.description?.length ?? 0) > MAX_LENGTH.description &&
      `description is over ${MAX_LENGTH.description} characters`,
  ].filter(Boolean);
  if (problems.length > 0) {
    throw new Error(`Request to /tasks failed with status 400: ${problems.join(", ")}`);
  }
}

/**
 * The same operations as the REST client, kept in the browser instead of the API.
 * GitHub Pages only serves static files, so the live demo uses this.
 */
export function createLocalTasksApi(store: KeyValueStore | null, now: () => Date = () => new Date()): TasksApi {
  let tasks = readSaved(store);

  function save(next: Task[]): void {
    tasks = next;
    try {
      store?.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The browser blocked storage (private mode or full): the demo keeps working until a reload.
    }
  }

  function find(id: number): Task {
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error(`Request to /tasks/${id} failed with status 404`);
    return task;
  }

  return {
    list: async () => [...tasks].sort(apiOrder),
    create: async (input) => {
      validate(input);
      const task: Task = {
        ...input,
        id: Math.max(0, ...tasks.map((t) => t.id)) + 1,
        createdAt: now().toISOString(),
      };
      save([...tasks, task]);
      return task;
    },
    update: async (id, input) => {
      validate(input);
      const { createdAt } = find(id);
      save(tasks.map((t) => (t.id === id ? { ...input, id, createdAt } : t)));
    },
    toggle: async (id) => {
      const current = find(id);
      const toggled = { ...current, isCompleted: !current.isCompleted };
      save(tasks.map((t) => (t.id === id ? toggled : t)));
      return toggled;
    },
    remove: async (id) => {
      find(id);
      save(tasks.filter((t) => t.id !== id));
    },
  };
}
