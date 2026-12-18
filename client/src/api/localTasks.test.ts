import { describe, expect, it } from "vitest";
import type { UpsertTaskInput } from "../types";
import { createLocalTasksApi, DEMO_STORAGE_KEY, type KeyValueStore } from "./localTasks";

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

const NOW = new Date("2026-12-18T15:00:00.000Z");
const clock = () => NOW;

const input: UpsertTaskInput = {
  title: "Deploy the demo",
  description: "Publish it on GitHub Pages.",
  category: "DevOps",
  priority: "High",
  isCompleted: false,
  dueDate: "2026-12-20T00:00:00.000Z",
};

describe("local tasks api (demo mode)", () => {
  it("starts with the same sample tasks as the API, in the API's order", async () => {
    const api = createLocalTasksApi(memoryStore(), clock);

    const tasks = await api.list();

    expect(tasks.map((t) => t.title)).toEqual([
      "Connect the React frontend",
      "Write the README",
      "Design the database schema",
      "Build the Tasks REST API",
    ]);
    expect(tasks[0]).toMatchObject({ id: 3, category: "Frontend", priority: "Medium", isCompleted: false });
  });

  it("creates a task with the next id and the current time, and keeps it after a reload", async () => {
    const store = memoryStore();
    const api = createLocalTasksApi(store, clock);

    const created = await api.create(input);
    const reloaded = await createLocalTasksApi(store, clock).list();

    expect(created).toEqual({ ...input, id: 5, createdAt: NOW.toISOString() });
    expect(reloaded).toContainEqual(created);
  });

  it("toggles a task and returns it updated", async () => {
    const store = memoryStore();
    const api = createLocalTasksApi(store, clock);

    const toggled = await api.toggle(3);
    const reloaded = await createLocalTasksApi(store, clock).list();

    expect(toggled).toMatchObject({ id: 3, isCompleted: true });
    expect(reloaded.find((t) => t.id === 3)?.isCompleted).toBe(true);
  });

  it("updates every field but keeps the id and the creation date", async () => {
    const store = memoryStore();
    const api = createLocalTasksApi(store, clock);
    const [before] = await api.list();

    await api.update(before.id, input);
    const after = (await createLocalTasksApi(store, clock).list()).find((t) => t.id === before.id);

    expect(after).toEqual({ ...input, id: before.id, createdAt: before.createdAt });
  });

  it("removes a task and keeps it removed after a reload", async () => {
    const store = memoryStore();

    await createLocalTasksApi(store, clock).remove(4);
    const reloaded = await createLocalTasksApi(store, clock).list();

    expect(reloaded.map((t) => t.id)).not.toContain(4);
    expect(reloaded).toHaveLength(3);
  });

  it.each([
    ["toggle", (api: ReturnType<typeof createLocalTasksApi>) => api.toggle(99)],
    ["update", (api: ReturnType<typeof createLocalTasksApi>) => api.update(99, input)],
    ["remove", (api: ReturnType<typeof createLocalTasksApi>) => api.remove(99)],
  ])("%s of a task that does not exist fails like a 404", async (_name, action) => {
    await expect(action(createLocalTasksApi(memoryStore(), clock))).rejects.toThrow(/404/);
  });

  it.each([
    ["an empty title", { ...input, title: "   " }],
    ["a title over 120 characters", { ...input, title: "x".repeat(121) }],
    ["an empty category", { ...input, category: "" }],
    ["a category over 40 characters", { ...input, category: "x".repeat(41) }],
    ["a description over 500 characters", { ...input, description: "x".repeat(501) }],
  ])("rejects %s like the API's 400", async (_name, bad) => {
    const api = createLocalTasksApi(memoryStore(), clock);

    await expect(api.create(bad)).rejects.toThrow(/400/);
    await expect(api.update(3, bad)).rejects.toThrow(/400/);
  });

  it.each([
    ["not JSON", "{oops"],
    ["not a list", '{"id":1}'],
  ])("falls back to the sample tasks when the saved data is %s", async (_name, saved) => {
    const api = createLocalTasksApi(memoryStore({ [DEMO_STORAGE_KEY]: saved }), clock);

    expect(await api.list()).toHaveLength(4);
  });

  it("ignores saved entries that are not tasks", async () => {
    const saved = JSON.stringify([
      { id: "x" },
      { ...input, id: 8, priority: "constructor", createdAt: NOW.toISOString() },
      { ...input, id: 7, createdAt: NOW.toISOString() },
    ]);
    const api = createLocalTasksApi(memoryStore({ [DEMO_STORAGE_KEY]: saved }), clock);

    expect((await api.list()).map((t) => t.id)).toEqual([7]);
  });

  it("keeps working in memory when the browser blocks storage", async () => {
    const blocked: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    const api = createLocalTasksApi(blocked, clock);

    await api.create(input);

    expect(await api.list()).toHaveLength(5);
    expect(await createLocalTasksApi(null, clock).list()).toHaveLength(4);
  });
});
