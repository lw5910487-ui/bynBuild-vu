import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import {
  students,
  teachers,
  attendance,
  rolePasswords,
  sessions,
  type Role,
} from "../db/schema";
import { hashPassword, verifyPassword, newSessionToken } from "./lib/passwords";

const t = { router: createRouter, public: publicQuery };

const authenticated = publicQuery.use(({ ctx, next }) => {
  if (!ctx.role) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { ...ctx, role: ctx.role as Role } });
});

const principalOnly = authenticated.use(({ ctx, next }) => {
  if (ctx.role !== "principal")
    throw new TRPCError({ code: "FORBIDDEN", message: "صلاحية المديرة فقط" });
  return next({ ctx });
});

function genderOfRole(role: Role): "male" | "female" | null {
  if (role === "teacher_male") return "male";
  if (role === "teacher_female") return "female";
  return null;
}

const roleSchema = z.enum(["principal", "teacher_male", "teacher_female"]);
const genderSchema = z.enum(["male", "female"]);
const statusSchema = z.enum(["present", "absent", "late"]);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const toDate = (s: string) => new Date(s + "T00:00:00");

export const authRouter = t.router({
  login: t.public
    .input(z.object({ role: roleSchema, password: z.string().min(1).max(100) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const row = await db
        .select()
        .from(rolePasswords)
        .where(eq(rolePasswords.role, input.role))
        .limit(1);
      if (row.length === 0 || !verifyPassword(input.password, row[0].passwordHash)) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "كلمة المرور غير صحيحة",
        });
      }
      const token = newSessionToken();
      const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);
      await db.insert(sessions).values({ token, role: input.role, expiresAt });
      return { token, role: input.role };
    }),

  logout: authenticated.mutation(async ({ ctx }) => {
    if (ctx.sessionToken) {
      await getDb().delete(sessions).where(eq(sessions.token, ctx.sessionToken));
    }
    return { ok: true };
  }),

  me: authenticated.query(({ ctx }) => ({ role: ctx.role })),
});

export const studentsRouter = t.router({
  list: authenticated
    .input(z.object({ gender: genderSchema.optional() }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const roleGender = genderOfRole(ctx.role);
      const gender = roleGender ?? input?.gender;
      if (gender) {
        return db.select().from(students).where(eq(students.gender, gender)).orderBy(students.name);
      }
      return db.select().from(students).orderBy(students.name);
    }),

  create: principalOnly
    .input(
      z.object({
        name: z.string().min(2).max(255),
        grade: z.string().min(1).max(100),
        gender: genderSchema,
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.insert(students).values(input);
      return { ok: true };
    }),

  update: principalOnly
    .input(
      z.object({
        id: z.number().int().positive(),
        name: z.string().min(2).max(255),
        grade: z.string().min(1).max(100),
        gender: genderSchema,
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(students).set(data).where(eq(students.id, id));
      return { ok: true };
    }),

  remove: principalOnly
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      await getDb().delete(students).where(eq(students.id, input.id));
      return { ok: true };
    }),
});

export const teachersRouter = t.router({
  list: principalOnly.query(async () => {
    return getDb().select().from(teachers).orderBy(teachers.name);
  }),

  create: principalOnly
    .input(
      z.object({
        name: z.string().min(2).max(255),
        gender: genderSchema,
        subject: z.string().min(1).max(150),
      }),
    )
    .mutation(async ({ input }) => {
      await getDb().insert(teachers).values(input);
      return { ok: true };
    }),

  update: principalOnly
    .input(
      z.object({
        id: z.number().int().positive(),
        name: z.string().min(2).max(255),
        gender: genderSchema,
        subject: z.string().min(1).max(150),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(teachers).set(data).where(eq(teachers.id, id));
      return { ok: true };
    }),

  remove: principalOnly
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      await getDb().delete(teachers).where(eq(teachers.id, input.id));
      return { ok: true };
    }),
});

export const attendanceRouter = t.router({
  mark: authenticated
    .input(
      z.object({
        studentId: z.number().int().positive(),
        date: dateSchema,
        status: statusSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const student = await db
        .select()
        .from(students)
        .where(eq(students.id, input.studentId))
        .limit(1);
      if (student.length === 0)
        throw new TRPCError({ code: "NOT_FOUND", message: "الطالب غير موجود" });
      const roleGender = genderOfRole(ctx.role);
      if (roleGender && student[0].gender !== roleGender) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "لا يمكنك تسجيل حضور طلاب القسم الآخر",
        });
      }
      const existing = await db
        .select()
        .from(attendance)
        .where(
          and(eq(attendance.studentId, input.studentId), eq(attendance.date, toDate(input.date))),
        )
        .limit(1);
      if (existing.length > 0) {
        await db
          .update(attendance)
          .set({ status: input.status, recordedBy: ctx.role })
          .where(eq(attendance.id, existing[0].id));
      } else {
        await db.insert(attendance).values({
          studentId: input.studentId,
          date: toDate(input.date),
          status: input.status,
          recordedBy: ctx.role,
        });
      }
      return { ok: true };
    }),

  forDate: authenticated
    .input(z.object({ date: dateSchema }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const roleGender = genderOfRole(ctx.role);
      const rows = await db
        .select({
          id: attendance.id,
          studentId: attendance.studentId,
          studentName: students.name,
          studentGrade: students.grade,
          gender: students.gender,
          status: attendance.status,
        })
        .from(attendance)
        .innerJoin(students, eq(attendance.studentId, students.id))
        .where(eq(attendance.date, toDate(input.date)))
        .orderBy(desc(attendance.createdAt));
      return roleGender ? rows.filter((r) => r.gender === roleGender) : rows;
    }),

  summary: authenticated
    .input(z.object({ from: dateSchema, to: dateSchema }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const roleGender = genderOfRole(ctx.role);
      const genderCond = roleGender ? eq(students.gender, roleGender) : undefined;
      const base = db
        .select({
          studentId: students.id,
          studentName: students.name,
          studentGrade: students.grade,
          gender: students.gender,
          present: sql<number>`coalesce(sum(${attendance.status} = 'present'), 0)`,
          absent: sql<number>`coalesce(sum(${attendance.status} = 'absent'), 0)`,
          late: sql<number>`coalesce(sum(${attendance.status} = 'late'), 0)`,
        })
        .from(students)
        .leftJoin(
          attendance,
          and(
            eq(attendance.studentId, students.id),
            gte(attendance.date, toDate(input.from)),
            lte(attendance.date, toDate(input.to)),
          ),
        )
        .groupBy(students.id, students.name, students.grade, students.gender);
      const rows = genderCond
        ? await base.where(genderCond).orderBy(students.name)
        : await base.orderBy(students.name);
      return rows;
    }),
});

export const adminRouter = t.router({
  stats: principalOnly.query(async () => {
    const db = getDb();
    const [maleStudents, femaleStudents, teachersCount] = await Promise.all([
      db.select({ n: sql<number>`count(*)` }).from(students).where(eq(students.gender, "male")),
      db.select({ n: sql<number>`count(*)` }).from(students).where(eq(students.gender, "female")),
      db.select({ n: sql<number>`count(*)` }).from(teachers),
    ]);
    return {
      maleStudents: Number(maleStudents[0]?.n ?? 0),
      femaleStudents: Number(femaleStudents[0]?.n ?? 0),
      teachers: Number(teachersCount[0]?.n ?? 0),
    };
  }),

  changePassword: principalOnly
    .input(z.object({ role: roleSchema, newPassword: z.string().min(3).max(100) }))
    .mutation(async ({ input }) => {
      await getDb()
        .update(rolePasswords)
        .set({ passwordHash: hashPassword(input.newPassword) })
        .where(eq(rolePasswords.role, input.role));
      return { ok: true };
    }),

  clearSessions: principalOnly.mutation(async () => {
    await getDb().delete(sessions);
    return { ok: true };
  }),
});
