export { ACCOUNT_LOGIN_PATH, ACCOUNT_PATH, ACCOUNT_REGISTER_PATH, ACCOUNT_RESET_PATH } from "@/features/auth/constants";

export const ACCOUNT_ORDERS_PATH = "/compte/commandes";
export const ACCOUNT_PROFILE_PATH = "/compte/informations";

export const PASSWORD_MIN_LENGTH = 8;
export const ACCOUNT_ORDERS_LIMIT = 50;
export const CLAIM_MAX_AGE_MS = 60 * 60 * 1000;

export const REGISTER_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

export const RESET_CODE_LENGTH = 6;
export const RESET_CODE_TTL_MS = 15 * 60 * 1000;
export const RESET_ADMIN_CODE_TTL_MS = 30 * 60 * 1000;
export const RESET_MAX_ATTEMPTS = 5;
export const RESET_REQUEST_PENDING_MS = 24 * 60 * 60 * 1000;
export const RESET_REQUEST_RATE_LIMIT = { limit: 3, windowMs: 15 * 60 * 1000 } as const;
export const RESET_VERIFY_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 } as const;
export const CLAIM_RATE_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 } as const;

export const ACCOUNT_NAV = [
  { label: "Vue d'ensemble", href: "/compte" },
  { label: "Mes commandes", href: "/compte/commandes" },
  { label: "Mes informations", href: "/compte/informations" },
] as const;
