import { demoUsers } from "@/lib/data";
import type { Country, Permission, Role, User } from "@/lib/types";

const rolePermissions: Record<Role, Permission[]> = {
  admin: [
    "restaurants:read",
    "orders:read",
    "cart:write",
    "orders:checkout",
    "orders:cancel",
    "payment:update",
  ],
  manager: ["restaurants:read", "orders:read", "cart:write", "orders:checkout", "orders:cancel"],
  member: ["restaurants:read", "orders:read", "cart:write"],
};

export class AccessError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 403) {
    super(message);
    this.name = "AccessError";
    this.statusCode = statusCode;
  }
}

export class ValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = statusCode;
  }
}

export function resolveActor(actorId: string | null | undefined): User {
  if (!actorId) {
    throw new ValidationError("actorId is required.");
  }

  const actor = demoUsers.find((user) => user.id === actorId);
  if (!actor) {
    throw new ValidationError(`Unknown actor: ${actorId}.`, 404);
  }

  return actor;
}

export function getPermissions(role: Role) {
  return rolePermissions[role];
}

export function assertPermission(actor: User, permission: Permission) {
  if (!rolePermissions[actor.role].includes(permission)) {
    throw new AccessError(`${actor.name} cannot perform ${permission}.`);
  }
}

export function assertCountryAccess(actor: User, country: Country) {
  if (actor.role !== "admin" && actor.country !== country) {
    throw new AccessError(`${actor.name} cannot access ${country} data.`);
  }
}

export function getCountryScope(actor: User): Country[] | "ALL" {
  return actor.role === "admin" ? "ALL" : actor.country ? [actor.country] : [];
}
