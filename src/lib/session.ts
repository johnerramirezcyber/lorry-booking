import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  userId: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || "change-me-to-a-random-string-at-least-32-chars",
  cookieName: "lorry-booking-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function getAuthenticatedUser(): Promise<SessionData | null> {
  const session = await getSession();
  if (!session.userId) return null;
  return session as unknown as SessionData;
}

export async function requireAuth(): Promise<SessionData> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}
