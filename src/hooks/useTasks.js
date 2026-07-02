import { useCallback, useEffect, useState } from "react";
import {
  createTask,
  deleteCompletedTasks,
  deleteTask,
  fetchTasks,
  updateTask,
} from "../lib/tasks";

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addTask = useCallback(async (text) => {
    setError(null);
    try {
      const task = await createTask(text);
      setTasks((prev) => [task, ...prev]);
      return task;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add task");
      throw err;
    }
  }, []);

  const toggleTask = useCallback(async (id) => {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;

    setError(null);
    const optimistic = { ...current, done: !current.done };
    setTasks((prev) => prev.map((t) => (t.id === id ? optimistic : t)));

    try {
      const updated = await updateTask(id, { done: optimistic.done });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? current : t)));
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  }, [tasks]);

  const removeTask = useCallback(async (id) => {
    setError(null);
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await deleteTask(id);
    } catch (err) {
      setTasks(snapshot);
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  }, [tasks]);

  const editTask = useCallback(async (id, text) => {
    setError(null);
    try {
      const updated = await updateTask(id, { text });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to edit task");
      throw err;
    }
  }, []);

  const clearCompleted = useCallback(async () => {
    setError(null);
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => !t.done));

    try {
      await deleteCompletedTasks();
    } catch (err) {
      setTasks(snapshot);
      setError(err instanceof Error ? err.message : "Failed to clear completed tasks");
    }
  }, [tasks]);

  return {
    tasks,
    loading,
    error,
    reload,
    addTask,
    toggleTask,
    removeTask,
    editTask,
    clearCompleted,
  };
}
