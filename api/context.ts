import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import { getDb } from "./queries/connection";
import { sessions, type Role } from "../db/schema";
import { eq, gt, and } from "drizzle-orm";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  role: Role | null;
  sessionToken: string | null;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const auth = opts.req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  let role: Role | null = null;

  if (token) {
    const db = getDb();
    const rows = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
      .limit(1);
    if (rows.length > 0) role = rows[0].role;
  }

  return { req: opts.req, resHeaders: opts.resHeaders, role, sessionToken: token };
}
