"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Branch, RoleName } from "@/lib/database/types";
import {
  branches,
  getRoleName,
  users,
} from "@/lib/database/mock-data";
import {
  ensureBranchAccess,
  findSessionUserByEmail,
  getAccessibleBranchesForUser,
  SESSION_STORAGE_KEY,
  SessionUser,
  toSessionUser,
} from "@/lib/auth/session";
import { canAccessModule, DashboardModule } from "@/lib/auth/access";

interface SessionState {
  user: SessionUser | null;
  activeBranchId: string;
}

interface SessionContextValue {
  ready: boolean;
  user: SessionUser | null;
  role: RoleName | null;
  activeBranch: Branch | null;
  activeBranchId: string;
  accessibleBranches: Branch[];
  loginWithEmail: (email: string) => { success: boolean; message: string };
  signupAsManager: (payload: {
    fullName: string;
    email: string;
    phone: string;
    branchId: string;
  }) => { success: boolean; message: string };
  loginAsDemoUser: (userId: string) => void;
  logout: () => void;
  setActiveBranchId: (branchId: string) => void;
  canAccess: (module: DashboardModule) => boolean;
}

const SessionContext = createContext<SessionContextValue | null>(null);

const DEFAULT_BRANCH_ID = branches[0]?.id ?? "branch_kathmandu";

function parseStoredState(raw: string | null): SessionState | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    if (!parsed.user || !parsed.activeBranchId) {
      return null;
    }

    return {
      user: parsed.user,
      activeBranchId: parsed.activeBranchId,
    };
  } catch {
    return null;
  }
}

function toSerializableState(state: SessionState) {
  return JSON.stringify(state);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [activeBranchId, setActiveBranchIdState] = useState(DEFAULT_BRANCH_ID);

  useEffect(() => {
    const parsed = parseStoredState(localStorage.getItem(SESSION_STORAGE_KEY));
    if (parsed?.user) {
      setUser(parsed.user);
      setActiveBranchIdState(parsed.activeBranchId);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!user) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }

    localStorage.setItem(
      SESSION_STORAGE_KEY,
      toSerializableState({ user, activeBranchId }),
    );
  }, [ready, user, activeBranchId]);

  const accessibleBranches = useMemo(() => {
    if (!user) {
      return [];
    }

    return getAccessibleBranchesForUser(user);
  }, [user]);

  const activeBranch = useMemo(
    () => branches.find((branch) => branch.id === activeBranchId) ?? null,
    [activeBranchId],
  );

  const setActiveBranchId = (branchId: string) => {
    if (!user) {
      setActiveBranchIdState(DEFAULT_BRANCH_ID);
      return;
    }

    const safeBranch = ensureBranchAccess(user, branchId);
    setActiveBranchIdState(safeBranch);
  };

  const loginWithEmail = (email: string) => {
    const found = findSessionUserByEmail(email);

    if (!found) {
      return {
        success: false,
        message: "No account found with this email. Try a demo account.",
      };
    }

    setUser(found);
    setActiveBranchIdState(found.branchId);

    return {
      success: true,
      message: "Login successful. Redirecting to dashboard...",
    };
  };

  const signupAsManager: SessionContextValue["signupAsManager"] = (payload) => {
    const existing = users.find(
      (entry) => entry.email.toLowerCase() === payload.email.trim().toLowerCase(),
    );

    if (existing) {
      return {
        success: false,
        message: "Email already exists. Please login instead.",
      };
    }

    const signupUser: SessionUser = {
      id: `signup_${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email.trim().toLowerCase(),
      role: "Manager",
      branchId: payload.branchId,
    };

    setUser(signupUser);
    setActiveBranchIdState(payload.branchId);

    return {
      success: true,
      message: "Trial account created. Welcome to RestaurantOS Nepal.",
    };
  };

  const loginAsDemoUser = (userId: string) => {
    const found = users.find((entry) => entry.id === userId);
    if (!found) {
      return;
    }

    const session = toSessionUser(found.id);
    setUser(session);
    setActiveBranchIdState(session.branchId);
  };

  const logout = () => {
    setUser(null);
    setActiveBranchIdState(DEFAULT_BRANCH_ID);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  };

  const canAccess = (module: DashboardModule) => {
    if (!user) {
      return false;
    }

    return canAccessModule(user.role, module);
  };

  const value: SessionContextValue = {
    ready,
    user,
    role: user ? user.role : null,
    activeBranch,
    activeBranchId,
    accessibleBranches,
    loginWithEmail,
    signupAsManager,
    loginAsDemoUser,
    logout,
    setActiveBranchId,
    canAccess,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }

  return context;
}

export function getDemoUserAccounts() {
  return users.map((user) => ({
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: getRoleName(user.role_id),
  }));
}
