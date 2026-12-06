import { createRouter, publicQuery } from "./middleware";
import {
  authRouter,
  studentsRouter,
  teachersRouter,
  attendanceRouter,
  adminRouter,
} from "./school";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  students: studentsRouter,
  teachers: teachersRouter,
  attendance: attendanceRouter,
  admin: adminRouter,

  // TODO: add feature routers here, e.g.
  // todo: createRouter({
  //   list: publicQuery.query(() => findTodos()),
  // }),
});

export type AppRouter = typeof appRouter;
