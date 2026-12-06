export type Role = "principal" | "teacher_male" | "teacher_female";

export const ROLE_INFO: Record<
  Role,
  { title: string; subtitle: string; theme: string }
> = {
  principal: {
    title: "المديرة",
    subtitle: "التحكم الكامل بالنظام",
    theme: "theme-principal",
  },
  teacher_male: {
    title: "المعلمون",
    subtitle: "قسم الطلاب",
    theme: "theme-teacher_male",
  },
  teacher_female: {
    title: "المعلمات",
    subtitle: "قسم الطالبات",
    theme: "theme-teacher_female",
  },
};

export function getSession(): { token: string; role: Role } | null {
  const token = sessionStorage.getItem("svip_token");
  const role = sessionStorage.getItem("svip_role") as Role | null;
  if (!token || !role) return null;
  return { token, role };
}

export function setSession(token: string, role: Role) {
  sessionStorage.setItem("svip_token", token);
  sessionStorage.setItem("svip_role", role);
}

export function clearSession() {
  sessionStorage.removeItem("svip_token");
  sessionStorage.removeItem("svip_role");
}

export function todayStr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const STATUS_LABEL: Record<string, string> = {
  present: "حاضر",
  absent: "غائب",
  late: "متأخر",
};
