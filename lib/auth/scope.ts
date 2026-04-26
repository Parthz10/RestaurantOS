import { SessionUser } from "@/lib/auth/session";

export function getScopedBranchId(user: SessionUser | null, activeBranchId: string) {
  if (!user) {
    return activeBranchId;
  }

  return user.role === "Admin" ? activeBranchId : user.branchId;
}
