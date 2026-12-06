import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Crown, GraduationCap, Sparkles, LogOut } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { clearSession, getSession, ROLE_INFO, type Role } from "@/lib/auth";
import PrincipalPanel from "@/components/PrincipalPanel";
import TeacherPanel from "@/components/TeacherPanel";

const ICONS: Record<Role, typeof Crown> = {
  principal: Crown,
  teacher_male: GraduationCap,
  teacher_female: Sparkles,
};

export default function Dashboard() {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const session = getSession();
  const info = ROLE_INFO[role as Role];

  // حماية الواجهة: لا يمكن فتح لوحة غير مطابقة لصلاحية الجلسة
  useEffect(() => {
    if (!session) {
      navigate("/", { replace: true });
      return;
    }
    if (session.role !== role) {
      navigate(`/dashboard/${session.role}`, { replace: true });
    }
  }, [session, role, navigate]);

  const logout = trpc.auth.logout.useMutation({
    onSettled: () => {
      clearSession();
      navigate("/", { replace: true });
    },
  });

  if (!info || !session || session.role !== role) return null;

  const Icon = ICONS[role as Role];

  return (
    <div className={`svip-shell ${info.theme}`}>
      <header className="sticky top-0 z-10 backdrop-blur-md border-b"
        style={{
          background: "color-mix(in srgb, var(--bg) 80%, transparent)",
          borderColor: "color-mix(in srgb, var(--accent) 20%, transparent)",
        }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl"
              style={{ background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "var(--accent-ink)" }}>
              <Icon className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display font-black leading-tight" style={{ color: "var(--ink)" }}>
                مدرستي VIP
              </p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>بوابة {info.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="svip-chip hidden sm:inline-flex"
              style={{ background: "color-mix(in srgb, var(--accent) 14%, transparent)", color: "var(--accent)" }}>
              {info.subtitle}
            </span>
            <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="svip-btn svip-btn-danger !min-h-10 px-4 text-sm"
              aria-label="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{logout.isPending ? "..." : "خروج"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {role === "principal" ? (
          <PrincipalPanel />
        ) : (
          <TeacherPanel role={role as "teacher_male" | "teacher_female"} />
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-4 pb-8 text-center text-xs" style={{ color: "var(--muted)" }}>
        <Link to="/" className="underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 rounded">
          العودة للشاشة الرئيسية
        </Link>
      </footer>
    </div>
  );
}
