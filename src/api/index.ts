import type { Page, Credentials, Profile, Draft, StoryData } from "../types";
import { readSession } from "../session";

import { apiBase } from "./base";

const base = apiBase(
  window.location.origin,
  import.meta.env.VITE_API_URL,
  import.meta.env.REACT_APP_BASE_URL,
);

async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  const protectedRoute = path.startsWith("/stories") && method !== "GET";
  if (protectedRoute) headers.Authorization = "Bearer " + readSession()?.token;
  const response = await fetch(base + path, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (response.status === 401 && protectedRoute)
    window.dispatchEvent(new Event("session-expired"));
  if (!response.ok || !data)
    throw new Error(
      data?.message || "Unable to complete request. Please try again.",
    );
  return data;
}
export const authenticate = (register: boolean, values: Credentials) =>
  request<Profile>(register ? "/user/signup" : "/user/login", "POST", values);
export const fetchStories = (signal: AbortSignal, cursor?: string) =>
  request<Page>(
    "/stories?limit=12" +
      (cursor ? "&before=" + encodeURIComponent(cursor) : ""),
    "GET",
    undefined,
    signal,
  );
export const saveStory = (id: string | undefined, data: Draft) =>
  id
    ? request<StoryData>("/stories/" + id, "PATCH", data)
    : request<StoryData>("/stories", "POST", data);
export const deleteStory = (id: string) =>
  request<void>("/stories/" + id, "DELETE");
export const likeStory = (id: string) =>
  request<StoryData>("/stories/" + id + "/likeStory", "PATCH");
