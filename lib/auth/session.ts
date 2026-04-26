import { Branch, RoleName } from "@/lib/database/types";
import { branches, getRoleName, users } from "@/lib/database/mock-data";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: RoleName;
  branchId: string;
}

export const SESSION_STORAGE_KEY = "restaurantos-nepal-session";

export function toSessionUser(userId: string): SessionUser {
  const fallback = users[0];
  const user = users.find((entry) => entry.id === userId) ?? fallback;

  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: getRoleName(user.role_id),
    branchId: user.branch_id,
  };
}

export function findSessionUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const user = users.find((entry) => entry.email.toLowerCase() === normalized);

  if (!user) {
    return null;
  }

  return toSessionUser(user.id);
}

export function getDefaultSessionUser() {
  return toSessionUser("user_manager_ktm");
}

export function getAccessibleBranchesForUser(user: SessionUser): Branch[] {
  if (user.role === "Admin") {
    return branches;
  }

  return branches.filter((branch) => branch.id === user.branchId);
}

export function ensureBranchAccess(user: SessionUser, requestedBranchId: string) {
  const accessible = getAccessibleBranchesForUser(user);
  const valid = accessible.some((branch) => branch.id === requestedBranchId);

  if (valid) {
    return requestedBranchId;
  }

  return accessible[0]?.id ?? user.branchId;
}
