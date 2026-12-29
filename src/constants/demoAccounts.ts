import { UserRole } from "../types";

export interface DemoAccountCredentials {
  email: string;
  password: string;
}

export function getDemoCredentials(
  role: UserRole,
): DemoAccountCredentials | null {
  const email =
    role === "admin"
      ? process.env.EXPO_PUBLIC_DEMO_ADMIN_EMAIL
      : process.env.EXPO_PUBLIC_DEMO_USER_EMAIL;

  const password =
    role === "admin"
      ? process.env.EXPO_PUBLIC_DEMO_ADMIN_PASSWORD
      : process.env.EXPO_PUBLIC_DEMO_USER_PASSWORD;

  const cleanEmail = email?.trim() ?? "";
  const cleanPassword = password?.trim() ?? "";

  if (!cleanEmail || !cleanPassword) {
    return null;
  }

  return {
    email: cleanEmail,
    password: cleanPassword,
  };
}
