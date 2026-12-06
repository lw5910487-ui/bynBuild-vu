import { getDb } from "../api/queries/connection";
import { rolePasswords, students, teachers } from "./schema";
import { hashPassword } from "../api/lib/passwords";

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  const existing = await db.select().from(rolePasswords);
  if (existing.length === 0) {
    await db.insert(rolePasswords).values([
      { role: "principal", passwordHash: hashPassword("341") },
      { role: "teacher_male", passwordHash: hashPassword("471") },
      { role: "teacher_female", passwordHash: hashPassword("331") },
    ]);
    console.log("Default role passwords created (hashed).");
  }

  const studentCount = await db.select().from(students);
  if (studentCount.length === 0) {
    await db.insert(students).values([
      { name: "أحمد العتيبي", grade: "الصف الثالث", gender: "male" },
      { name: "محمد الشمري", grade: "الصف الثالث", gender: "male" },
      { name: "خالد الدوسري", grade: "الصف الرابع", gender: "male" },
      { name: "عبدالله القحطاني", grade: "الصف الرابع", gender: "male" },
      { name: "سارة الأحمد", grade: "الصف الثالث", gender: "female" },
      { name: "نورة السالم", grade: "الصف الثالث", gender: "female" },
      { name: "ريم الحربي", grade: "الصف الخامس", gender: "female" },
      { name: "لمى العنزي", grade: "الصف الخامس", gender: "female" },
    ]);
    console.log("Sample students inserted.");
  }

  const teacherCount = await db.select().from(teachers);
  if (teacherCount.length === 0) {
    await db.insert(teachers).values([
      { name: "أ. خالد المطيري", gender: "male", subject: "رياضيات" },
      { name: "أ. سعد الغامدي", gender: "male", subject: "علوم" },
      { name: "أ. هند الزهراني", gender: "female", subject: "لغتي" },
      { name: "أ. أمل الشهري", gender: "female", subject: "اجتماعيات" },
    ]);
    console.log("Sample teachers inserted.");
  }

  console.log("Done.");
  process.exit(0);
}

seed();
