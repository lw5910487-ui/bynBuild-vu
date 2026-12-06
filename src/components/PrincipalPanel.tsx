import { useState } from "react";
import {
  LayoutDashboard, Users, UserSquare2, CalendarCheck2, BarChart3, Settings2, Sparkles,
  Plus, Pencil, Trash2, Check, X, KeyRound, ShieldCheck,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { todayStr, STATUS_LABEL } from "@/lib/auth";

const TABS = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "students", label: "الطلاب", icon: Users },
  { id: "teachers", label: "المعلمون", icon: UserSquare2 },
  { id: "attendance", label: "الحضور", icon: CalendarCheck2 },
  { id: "reports", label: "التقارير", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", icon: Settings2 },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function PrincipalPanel() {
  const [tab, setTab] = useState<TabId>("overview");
  return (
    <div className="rise">
      <nav className="flex gap-2 overflow-x-auto pb-3 mb-5 -mx-4 px-4" aria-label="أقسام لوحة المديرة">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="svip-btn whitespace-nowrap !min-h-10 px-4 text-sm"
            style={
              tab === id
                ? { background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "var(--accent-ink)" }
                : { background: "transparent", color: "var(--muted)", border: "1.5px solid color-mix(in srgb, var(--accent) 25%, transparent)" }
            }
            aria-pressed={tab === id}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </nav>
      {tab === "overview" && <Overview />}
      {tab === "students" && <StudentsAdmin />}
      {tab === "teachers" && <TeachersAdmin />}
      {tab === "attendance" && <AttendanceToday />}
      {tab === "reports" && <Reports />}
      {tab === "settings" && <SettingsTab />}
    </div>
  );
}

/* ── نظرة عامة ── */
function Overview() {
  const stats = trpc.admin.stats.useQuery();
  const s = stats.data;
  const cards = [
    { label: "الطلاب", value: s?.maleStudents ?? "—", icon: Users },
    { label: "الطالبات", value: s?.femaleStudents ?? "—", icon: Sparkles },
    { label: "أعضاء الهيئة التعليمية", value: s?.teachers ?? "—", icon: UserSquare2 },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ label, value, icon: Icon }, i) => (
        <div key={label} className={`svip-card rise rise-${i + 1} p-6 flex items-center gap-4`}>
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl shrink-0"
            style={{ background: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent)" }}>
            <Icon className="w-6 h-6" />
          </span>
          <div>
            <p className="text-3xl font-black font-display" style={{ color: "var(--ink)" }}>{value}</p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
/* ── إدارة الطلاب ── */
function StudentsAdmin() {
  const utils = trpc.useUtils();
  const list = trpc.students.list.useQuery();
  const [form, setForm] = useState({ name: "", grade: "", gender: "male" as "male" | "female" });
  const [editing, setEditing] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ name: "", grade: "", gender: "male" as "male" | "female" });

  const invalidate = () => utils.students.list.invalidate();
  const create = trpc.students.create.useMutation({ onSuccess: () => { invalidate(); setForm({ name: "", grade: "", gender: "male" }); } });
  const update = trpc.students.update.useMutation({ onSuccess: () => { invalidate(); setEditing(null); } });
  const remove = trpc.students.remove.useMutation({ onSuccess: invalidate });

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr] items-start">
      <form
        className="svip-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.name.trim() && form.grade.trim()) create.mutate(form);
        }}
      >
        <h2 className="font-display font-black mb-4 flex items-center gap-2" style={{ color: "var(--ink)" }}>
          <Plus className="w-5 h-5" style={{ color: "var(--accent)" }} /> إضافة طالب / طالبة
        </h2>
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>الاسم</label>
        <input className="svip-input mb-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>الصف</label>
        <input className="svip-input mb-3" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} required />
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>القسم</label>
        <select className="svip-input mb-4" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })}>
          <option value="male">طلاب (بنين)</option>
          <option value="female">طالبات (بنات)</option>
        </select>
        {create.error && <p className="text-sm font-bold mb-3" style={{ color: "#dc2626" }}>{create.error.message}</p>}
        <button type="submit" disabled={create.isPending} className="svip-btn svip-btn-primary w-full">
          {create.isPending ? "جارٍ الحفظ..." : "إضافة"}
        </button>
      </form>

      <div className="svip-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: "var(--muted)", borderBottom: "1px solid color-mix(in srgb, var(--accent) 18%, transparent)" }}>
              <th className="text-right p-3 font-bold">الاسم</th>
              <th className="text-right p-3 font-bold">الصف</th>
              <th className="text-right p-3 font-bold">القسم</th>
              <th className="p-3 font-bold">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {(list.data ?? []).map((st) => (
              <tr key={st.id} style={{ borderBottom: "1px solid color-mix(in srgb, var(--accent) 10%, transparent)" }}>
                {editing === st.id ? (
                  <>
                    <td className="p-2"><input className="svip-input !min-h-9" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></td>
                    <td className="p-2"><input className="svip-input !min-h-9" value={editForm.grade} onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })} /></td>
                    <td className="p-2">
                      <select className="svip-input !min-h-9" value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as "male" | "female" })}>
                        <option value="male">بنين</option>
                        <option value="female">بنات</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <div className="flex justify-center gap-1">
                        <button className="svip-btn !min-h-9 !px-3 chip-present" aria-label="حفظ"
                          onClick={() => update.mutate({ id: st.id, ...editForm })} disabled={update.isPending}>
                          <Check className="w-4 h-4" />
                        </button>
                        <button className="svip-btn !min-h-9 !px-3 svip-btn-ghost" aria-label="إلغاء" onClick={() => setEditing(null)}>
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-3 font-bold" style={{ color: "var(--ink)" }}>{st.name}</td>
                    <td className="p-3" style={{ color: "var(--muted)" }}>{st.grade}</td>
                    <td className="p-3" style={{ color: "var(--muted)" }}>{st.gender === "male" ? "بنين" : "بنات"}</td>
                    <td className="p-3">
                      <div className="flex justify-center gap-1">
                        <button className="svip-btn !min-h-9 !px-3 svip-btn-ghost" aria-label="تعديل"
                          onClick={() => { setEditing(st.id); setEditForm({ name: st.name, grade: st.grade, gender: st.gender }); }}>
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button className="svip-btn !min-h-9 !px-3 svip-btn-danger" aria-label="حذف"
                          onClick={() => { if (window.confirm(`حذف ${st.name} نهائياً؟`)) remove.mutate({ id: st.id }); }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {(list.data ?? []).length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center" style={{ color: "var(--muted)" }}>لا يوجد طلاب بعد — أضف أول طالب من النموذج</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── إدارة المعلمين ── */
function TeachersAdmin() {
  const utils = trpc.useUtils();
  const list = trpc.teachers.list.useQuery();
  const [form, setForm] = useState({ name: "", gender: "male" as "male" | "female", subject: "" });
  const create = trpc.teachers.create.useMutation({ onSuccess: () => { utils.teachers.list.invalidate(); setForm({ name: "", gender: "male", subject: "" }); } });
  const remove = trpc.teachers.remove.useMutation({ onSuccess: () => utils.teachers.list.invalidate() });

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr] items-start">
      <form className="svip-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.name.trim() && form.subject.trim()) create.mutate(form);
        }}>
        <h2 className="font-display font-black mb-4 flex items-center gap-2" style={{ color: "var(--ink)" }}>
          <Plus className="w-5 h-5" style={{ color: "var(--accent)" }} /> إضافة معلم / معلمة
        </h2>
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>الاسم</label>
        <input className="svip-input mb-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>المادة</label>
        <input className="svip-input mb-3" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
        <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>القسم</label>
        <select className="svip-input mb-4" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })}>
          <option value="male">معلم (بنين)</option>
          <option value="female">معلمة (بنات)</option>
        </select>
        <button type="submit" disabled={create.isPending} className="svip-btn svip-btn-primary w-full">
          {create.isPending ? "جارٍ الحفظ..." : "إضافة"}
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {(list.data ?? []).map((t) => (
          <div key={t.id} className="svip-card p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-bold" style={{ color: "var(--ink)" }}>{t.name}</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                {t.subject} · {t.gender === "male" ? "قسم البنين" : "قسم البنات"}
              </p>
            </div>
            <button className="svip-btn !min-h-9 !px-3 svip-btn-danger" aria-label="حذف"
              onClick={() => { if (window.confirm(`حذف ${t.name}؟`)) remove.mutate({ id: t.id }); }}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {(list.data ?? []).length === 0 && (
          <p className="svip-card p-8 text-center sm:col-span-2" style={{ color: "var(--muted)" }}>لا يوجد معلمون بعد</p>
        )}
      </div>
    </div>
  );
}

/* ── حضور اليوم ── */
function AttendanceToday() {
  const [date, setDate] = useState(todayStr());
  const list = trpc.attendance.forDate.useQuery({ date });
  const counts = { present: 0, absent: 0, late: 0 };
  for (const r of list.data ?? []) counts[r.status as keyof typeof counts]++;
  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr] items-start">
      <div className="svip-card p-5">
        <h2 className="font-display font-black mb-4" style={{ color: "var(--ink)" }}>سجل الحضور</h2>
        <input type="date" className="svip-input mb-4" value={date} onChange={(e) => setDate(e.target.value)} />
        <div className="space-y-2 text-sm">
          {(["present", "absent", "late"] as const).map((s) => (
            <div key={s} className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{ background: "color-mix(in srgb, var(--accent) 8%, transparent)" }}>
              <span className="svip-chip" data-status={s}
                style={{
                  background:
                    s === "present" ? "rgba(34,197,94,.15)" : s === "absent" ? "rgba(239,68,68,.15)" : "rgba(234,179,8,.15)",
                  color: s === "present" ? "#16a34a" : s === "absent" ? "#dc2626" : "#ca8a04",
                }}>
                {STATUS_LABEL[s]}
              </span>
              <b style={{ color: "var(--ink)" }}>{counts[s]}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="svip-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: "var(--muted)", borderBottom: "1px solid color-mix(in srgb, var(--accent) 18%, transparent)" }}>
              <th className="text-right p-3 font-bold">الطالب</th>
              <th className="text-right p-3 font-bold">الصف</th>
              <th className="text-right p-3 font-bold">القسم</th>
              <th className="text-right p-3 font-bold">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {(list.data ?? []).map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid color-mix(in srgb, var(--accent) 10%, transparent)" }}>
                <td className="p-3 font-bold" style={{ color: "var(--ink)" }}>{r.studentName}</td>
                <td className="p-3" style={{ color: "var(--muted)" }}>{r.studentGrade}</td>
                <td className="p-3" style={{ color: "var(--muted)" }}>{r.gender === "male" ? "بنين" : "بنات"}</td>
                <td className="p-3"><span className={`svip-chip chip-${r.status}`}>{STATUS_LABEL[r.status]}</span></td>
              </tr>
            ))}
            {(list.data ?? []).length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center" style={{ color: "var(--muted)" }}>لا توجد سجلات لهذا اليوم</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── التقارير ── */
function Reports() {
  const now = new Date();
  const firstOfMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(todayStr());
  const report = trpc.attendance.summary.useQuery({ from, to });

  return (
    <div>
      <div className="svip-card p-5 mb-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>من تاريخ</label>
          <input type="date" className="svip-input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1" style={{ color: "var(--ink)" }}>إلى تاريخ</label>
          <input type="date" className="svip-input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>
      <div className="svip-card overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr style={{ color: "var(--muted)", borderBottom: "1px solid color-mix(in srgb, var(--accent) 18%, transparent)" }}>
              <th className="text-right p-3 font-bold">الطالب</th>
              <th className="text-right p-3 font-bold">الصف</th>
              <th className="p-3 font-bold">حاضر</th>
              <th className="p-3 font-bold">غائب</th>
              <th className="p-3 font-bold">متأخر</th>
            </tr>
          </thead>
          <tbody>
            {(report.data ?? []).map((r) => (
              <tr key={r.studentId} style={{ borderBottom: "1px solid color-mix(in srgb, var(--accent) 10%, transparent)" }}>
                <td className="p-3 font-bold" style={{ color: "var(--ink)" }}>{r.studentName}</td>
                <td className="p-3" style={{ color: "var(--muted)" }}>{r.studentGrade}</td>
                <td className="p-3 text-center font-black" style={{ color: "#16a34a" }}>{Number(r.present)}</td>
                <td className="p-3 text-center font-black" style={{ color: "#dc2626" }}>{Number(r.absent)}</td>
                <td className="p-3 text-center font-black" style={{ color: "#ca8a04" }}>{Number(r.late)}</td>
              </tr>
            ))}
            {(report.data ?? []).length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center" style={{ color: "var(--muted)" }}>لا توجد بيانات في هذه الفترة</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── الإعدادات ── */
function SettingsTab() {
  const roles = [
    { role: "principal" as const, label: "كلمة مرور المديرة" },
    { role: "teacher_male" as const, label: "كلمة مرور المعلمين" },
    { role: "teacher_female" as const, label: "كلمة مرور المعلمات" },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-2 items-start">
      {roles.map(({ role, label }) => (
        <PasswordCard key={role} role={role} label={label} />
      ))}
      <div className="svip-card p-5 lg:col-span-2 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
        <div>
          <p className="font-bold mb-1" style={{ color: "var(--ink)" }}>التحكم الكامل بالنظام</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            هذه الصلاحية متاحة لحساب المديرة فقط، ولا يمكن لأي حساب آخر تعديل كلمات المرور أو
            إدارة الحسابات. جميع كلمات المرور مخزنة بشكل مشفر (Scrypt) ولا تظهر بصيغتها النصية في أي مكان.
          </p>
        </div>
      </div>
    </div>
  );
}

function PasswordCard({ role, label }: { role: "principal" | "teacher_male" | "teacher_female"; label: string }) {
  const [pw, setPw] = useState("");
  const [done, setDone] = useState(false);
  const change = trpc.admin.changePassword.useMutation({
    onSuccess: () => {
      setPw("");
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    },
  });
  return (
    <form className="svip-card p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (pw.trim().length >= 3) change.mutate({ role, newPassword: pw });
      }}>
      <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: "var(--ink)" }}>
        <KeyRound className="w-5 h-5" style={{ color: "var(--accent)" }} /> {label}
      </h3>
      <input
        type="password"
        className="svip-input mb-3"
        placeholder="كلمة مرور جديدة"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        autoComplete="new-password"
        required
      />
      {change.error && <p className="text-sm font-bold mb-2" style={{ color: "#dc2626" }}>{change.error.message}</p>}
      {done && <p className="text-sm font-bold mb-2" style={{ color: "#16a34a" }}>تم تحديث كلمة المرور بنجاح</p>}
      <button type="submit" disabled={change.isPending} className="svip-btn svip-btn-primary w-full">
        {change.isPending ? "جارٍ الحفظ..." : "تحديث"}
      </button>
    </form>
  );
}
