import { supabase } from "./supabase";

/** @typedef {{ id: string, text: string, done: boolean, createdAt: number }} Task */

/**
 * @param {{ id: string, text: string, done: boolean, created_at: string }} row
 * @returns {Task}
 */
function rowToTask(row) {
  return {
    id: row.id,
    text: row.text,
    done: row.done,
    createdAt: new Date(row.created_at).getTime(),
  };
}

/** @returns {Promise<Task[]>} */
export async function fetchTasks() {
  const { data, error } = await supabase
    .from("tasks")
    .select("id, text, done, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(rowToTask);
}

/** @returns {Promise<Task>} */
export async function createTask(text) {
  const { data, error } = await supabase
    .from("tasks")
    .insert({ text, done: false })
    .select("id, text, done, created_at")
    .single();

  if (error) throw error;
  return rowToTask(data);
}

/** @returns {Promise<Task>} */
export async function updateTask(id, updates) {
  const payload = {};
  if ("text" in updates) payload.text = updates.text;
  if ("done" in updates) payload.done = updates.done;

  const { data, error } = await supabase
    .from("tasks")
    .update(payload)
    .eq("id", id)
    .select("id, text, done, created_at")
    .single();

  if (error) throw error;
  return rowToTask(data);
}

/** @returns {Promise<void>} */
export async function deleteTask(id) {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

/** @returns {Promise<void>} */
export async function deleteCompletedTasks() {
  const { error } = await supabase.from("tasks").delete().eq("done", true);
  if (error) throw error;
}
