import { useState } from "react";
import { CalendarCheck2, Users, BarChart3, Check, X, Clock3 } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { todayStr } from "@/lib/auth";

const TABS = [
  { id: "mark", label: "تسجيل الحضور", icon: CalendarCheck2 },
  { id: "students", label: "الطلاب", icon: Users },
  { id: "reports", label: "التقارير", icon: BarChart3 },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function TeacherPanel({ role }: { role: "teacher_male" | "teacher_female" }) {
  const [tab, setTab] = useState<TabId>("mark");
  const sectionLabel = role === "teacher_male" ? "قسم البنين" : "قسم البنات";
  return (
    <div className="rise">
      <p className="mb-4 text-sm font-bold" style={{ color: "var(--muted)" }}>
        أهلاً بك في {sectionLabel} — يمكنك تسجيل الحضور والاطلاع على التقارير فقط
      </p>
      <nav className="flex gap-2 overflow-x-auto pb-3 mb-5 -mx-4 px-4" aria-label="أقسام اللوحة">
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
      {tab === "mark" && <MarkAttendance />}
      {tab === "students" && <StudentsView />}
      {tab === "reports" && <ReportsView />}
    </div>
  );
}

function MarkAttendance() {
  const utils = trpc.useUtils();
  const [date, setDate] = useState(todayStr());
  const students = trpc.students.list.useQuery();
  const records = trpc.attendance.forDate.useQuery({ date });

  const mark = trpc.attendance.mark.useMutation({
    onSuccess: () => {
      utils.attendance.forDate.invalidate({ date });
      utils.attendance.summary.invalidate();
    },
  });

  const statusOf = (id: number) => records.data?.find((r) => r.studentId === id)?.status;

  return (
    <div>
      <div className="svip-card p-4 mb-4 flex flex-wrap items-center gap-4">
        <label className="text-sm font-bold" style={{ color: "var(--ink)" }}>تاريخ اليوم:</label>
        <input type="date" className="svip-input !w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
        <span className="text-xs" style={{ color: "var(--muted)" }}>
          اضغط على الحالة لكل طالب — يُحفظ التسجيل فوراً
        </span>
      </div>

      {mark.error && (
        <p className="mb-4 text-sm font-bold rounded-xl px-4 py-2" style={{ background: "rgba(239,68,68,.12)", color: "#dc2626" }}>
          {mark.error.message}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {(students.data ?? []).map((st, i) => {
          const current = statusOf(st.id);
          return (
            <div key={st.id} className={`svip-card rise p-4 flex items-center justify-between gap-3`} style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}>
              <div>
                <p className="font-bold" style={{ color: "var(--ink)" }}>{st.name}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{st.grade}</p>
              </div>
              <div className="flex gap-1.5" role="group" aria-label={`حالة حضور ${st.name}`}>
                <StatusBtn
                  active={current === "present"}
                  kind="present"
                  icon={<Check className="w-4 h-4" />}
                  label="حاضر"
                  onClick={() => mark.mutate({ studentId: st.id, date, status: "present" })}
                />
                <StatusBtn
                  active={current === "absent"}
                  kind="absent"
                  icon={<X className="w-4 h-4" />}
                  label="غائب"
                  onClick={() => mark.mutate({ studentId: st.id, date, status: "absent" })}
                />
                <StatusBtn
                  active={current === "late"}
                  kind="late"
                  icon={<Clock3 className="w-4 h-4" />}
                  label="متأخر"
                  onClick={() => mark.mutate({ studentId: st.id, date, status: "late" })}
                />
              </div>
            </div>
          );
        })}
        {(students.data ?? []).length === 0 && (
          <p className="svip-card p-8 text-center sm:col-span-2" style={{ color: "var(--muted)" }}>
            لا يوجد طلاب في قسمك بعد
          </p>
        )}
      </div>
    </div>
  );
}

function StatusBtn({
  active, kind, icon, label, onClick,
}: {
  active: boolean;
  kind: "present" | "absent" | "late";
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  const colors: Record<string, string> = {
    present: "#16a34a",
    absent: "#dc2626",
    late: "#ca8a04",
  };
  const c = colors[kind];
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2"
      style={
        active
          ? { background: c, color: "#fff", boxShadow: `0 4px 12px -4px ${c}` }
          : { background: "color-mix(in srgb, var(--accent) 8%, transparent)", color: "var(--muted)", border: "1.5px solid color-mix(in srgb, var(--accent) 20%, transparent)" }
      }
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function StudentsView() {
  const students = trpc.students.list.useQuery();
  return (
    <div className="svip-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ color: "var(--muted)", borderBottom: "1px solid color-mix(in srgb, var(--accent) 18%, transparent)" }}>
            <th className="text-right p-3 font-bold">الاسم</th>
            <th className="text-right p-3 font-bold">الصف</th>
          </tr>
        </thead>
        <tbody>
          {(students.data ?? []).map((st) => (
            <tr key={st.id} style={{ borderBottom: "1px solid color-mix(in srgb, var(--accent) 10%, transparent)" }}>
              <td className="p-3 font-bold" style={{ color: "var(--ink)" }}>{st.name}</td>
              <td className="p-3" style={{ color: "var(--muted)" }}>{st.grade}</td>
            </tr>
          ))}
          {(students.data ?? []).length === 0 && (
            <tr><td colSpan={2} className="p-8 text-center" style={{ color: "var(--muted)" }}>لا يوجد طلاب</td></tr>
          )}
        </tbody>
      </table>
      <p className="p-3 text-xs" style={{ color: "var(--muted)" }}>عرض فقط — إضافة وتعديل الطلاب من صلاحية المديرة.</p>
    </div>
  );
}

function ReportsView() {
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
        <table className="w-full text-sm min-w-[520px]">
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
