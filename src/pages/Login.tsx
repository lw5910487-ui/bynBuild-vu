import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Crown, GraduationCap, Sparkles, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { ROLE_INFO, setSession, type Role } from "@/lib/auth";

const ICONS: Record<Role, typeof Crown> = {
  principal: Crown,
  teacher_male: GraduationCap,
  teacher_female: Sparkles,
};

export default function Login() {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const info = ROLE_INFO[role as Role];
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const login = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      setSession(data.token, data.role);
      navigate(`/dashboard/${data.role}`, { replace: true });
    },
    onError: (e) => setError(e.message || "تعذر تسجيل الدخول"),
  });

  if (!info) {
    return (
      <div className="svip-shell theme-principal flex items-center justify-center p-6">
        <div className="svip-card p-8 text-center">
          <p className="text-[#f5f0e8] font-bold mb-4">نوع الدخول غير معروف</p>
          <Link to="/" className="svip-btn svip-btn-primary">
            <ArrowRight className="w-4 h-4" /> العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const Icon = ICONS[role as Role];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    login.mutate({ role: role as Role, password });
  };

  return (
    <div className={`svip-shell ${info.theme} flex flex-col items-center justify-center px-4 py-12`}>
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="rise inline-flex items-center gap-1 text-sm font-bold mb-6 opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-4 rounded-lg px-2 py-1"
          style={{ color: "var(--muted)" }}
        >
          <ArrowRight className="w-4 h-4" /> رجوع
        </Link>

        <form onSubmit={submit} className="svip-card rise rise-1 p-8">
          <div className="flex flex-col items-center gap-3 mb-8">
            <span
              className="inline-flex items-center justify-center w-16 h-16 rounded-3xl"
              style={{
                background: `linear-gradient(135deg, var(--accent), var(--accent2))`,
                color: "var(--accent-ink)",
              }}
            >
              <Icon className="w-8 h-8" />
            </span>
            <h1 className="font-display text-3xl font-black" style={{ color: "var(--ink)" }}>
              بوابة {info.title}
            </h1>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {info.subtitle} — أدخل كلمة المرور للمتابعة
            </p>
          </div>

          <label className="block mb-2 text-sm font-bold" style={{ color: "var(--ink)" }}>
            كلمة المرور
          </label>
          <div className="relative mb-4">
            <Lock
              className="w-5 h-5 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none"
              style={{ color: "var(--muted)" }}
            />
            <input
              type={show ? "text" : "password"}
              inputMode="numeric"
              autoComplete="off"
              className="svip-input pl-12 pr-11"
              style={{ color: "var(--ink)" }}
              placeholder="••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="كلمة المرور"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute top-1/2 -translate-y-1/2 left-3 p-1 rounded-md focus-visible:outline-none focus-visible:ring-2"
              style={{ color: "var(--muted)" }}
              aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            >
              {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {error && (
            <p className="mb-4 text-sm font-bold text-center rounded-xl px-4 py-2"
              style={{ background: "rgba(239,68,68,.12)", color: "#dc2626" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={login.isPending || password.length === 0}
            className="svip-btn svip-btn-primary w-full text-lg"
          >
            {login.isPending ? "جارٍ التحقق..." : "تسجيل الدخول"}
          </button>

          <p className="mt-5 text-center text-xs" style={{ color: "var(--muted)" }}>
            كلمة المرور محمية ومشفرة — لا تظهر داخل التطبيق
          </p>
        </form>
      </div>
    </div>
  );
}
