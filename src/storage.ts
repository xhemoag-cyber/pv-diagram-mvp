import type { Project } from "./model";
import { STORAGE_KEY } from "./model";

export function loadProject(): Project | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Project;
  } catch {
    return null;
  }
}

export function saveProject(p: Project) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function clearProject() {
  localStorage.removeItem(STORAGE_KEY);
}
