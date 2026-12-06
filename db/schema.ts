import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  date,
  timestamp,
  bigint,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

export const roleEnum = mysqlEnum("role", [
  "principal",
  "teacher_male",
  "teacher_female",
]);
export type Role = "principal" | "teacher_male" | "teacher_female";

export const students = mysqlTable("students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  grade: varchar("grade", { length: 100 }).notNull(),
  gender: mysqlEnum("gender", ["male", "female"]).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const teachers = mysqlTable("teachers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  gender: mysqlEnum("gender", ["male", "female"]).notNull(),
  subject: varchar("subject", { length: 150 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const attendanceStatusEnum = mysqlEnum("attendance_status", [
  "present",
  "absent",
  "late",
]);

export const attendance = mysqlTable(
  "attendance",
  {
    id: serial("id").primaryKey(),
    studentId: bigint("student_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    status: attendanceStatusEnum.notNull(),
    recordedBy: roleEnum.notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("att_student_date").on(t.studentId, t.date)],
);

export const rolePasswords = mysqlTable("role_passwords", {
  role: roleEnum.primaryKey(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const sessions = mysqlTable("sessions", {
  token: varchar("token", { length: 128 }).primaryKey(),
  role: roleEnum.notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});
