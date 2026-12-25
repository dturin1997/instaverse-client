import type { Session } from "./types";
import decode from "jwt-decode";

export function readSession(): Session | null {
  try {
    const { result, token } = JSON.parse(
      localStorage.getItem("profile") ?? "null",
    );
    const { exp, id, username } = decode<{
      exp: number;
      id: string;
      username: string;
    }>(token);
    if (!(exp * 1000 > Date.now()) || !username || id !== result._id)
      return null;
    return { token, username, id, expires: exp * 1000 };
  } catch {
    return null;
  }
}
