export type UserPlan = "free" | "pro" | "agency";

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  plan: UserPlan;
  credits: number;
  rendersUsed: number;
  isDemoMode: boolean;
}

export const CREDIT_COSTS = {
  transcribe: 2,
  direct: 3,
  broll: 5,
  tts: 3,
} as const;

export const DEMO_LICENSE_CODES: Record<
  string,
  { plan: UserPlan; credits: number; label: string }
> = {
  "FLOW-PRO-2026-DEMO": {
    plan: "pro",
    credits: 300,
    label: "FlowMotion Lifetime Access (Rp 99.000 — 99 Gaya Video)",
  },
  "FLOW-LIFETIME-99K": {
    plan: "pro",
    credits: 300,
    label: "FlowMotion Lifetime Access (Rp 99.000)",
  },
  "FLOW-PRO-LAUNCH-001": {
    plan: "pro",
    credits: 300,
    label: "FlowMotion Lifetime Access (Rp 99.000)",
  },
};

export const DEFAULT_DEMO_ACCOUNT: UserAccount = {
  id: "demo-creator-01",
  email: "creator@flowmotion.id",
  fullName: "Kreator FlowMotion",
  plan: "free",
  credits: 25,
  rendersUsed: 0,
  isDemoMode: true,
};

const STORAGE_KEY = "flowmotion_account_v1";

export function loadLocalAccount(): UserAccount {
  if (typeof window === "undefined") return DEFAULT_DEMO_ACCOUNT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DEMO_ACCOUNT;
    const parsed = JSON.parse(raw) as Partial<UserAccount>;
    return {
      ...DEFAULT_DEMO_ACCOUNT,
      ...parsed,
    };
  } catch {
    return DEFAULT_DEMO_ACCOUNT;
  }
}

export function saveLocalAccount(account: UserAccount): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  } catch {
    // ignore storage quota error
  }
}
