import type { UserRole } from "../types/auth";

export function defaultRouteForRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "professor") return "/professor";
  return "/student";
}

