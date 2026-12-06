import { Link } from "react-router";
import { Crown, GraduationCap, Sparkles, Users, ArrowLeft } from "lucide-react";
import { ROLE_INFO, type Role } from "@/lib/auth";

const cards: { role: Role; icon: typeof Crown; tagline: string }[] = [
  {
    role: "principal",
    icon: Crown,
    tagline: "إدارة شاملة: الطلاب، المعلمون، الحضور، التقارير والإعدادات",
  },
  {
    role: "teacher_male",
    icon: GraduationCap,
    tagline: "تسجيل حضور الطلاب وغيابهم والاطلاع على التقارير",
  },
  {
    role: "teacher_female",
    icon: Sparkles,
    tagline: "تسجيل حضور الطالبات وغيابهن وتأخرهن والتقارير",
  },
];

export default function Home() {
  return (
    <div className="svip-shell theme-principal flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl text-center">
        <div className="rise flex items-center justify-center gap-2 mb-3">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#8a6d1d] shadow-lg shadow-[#d4af37]/30">
            <Crown className="w-7 h-7 text-[#1c1607]" />
          </span>
        </div>
        <h1 className="rise rise-1 font-display text-4xl md:text-6xl font-black gold-title mb-2">
          مدرستي VIP
        </h1>
        <p className="rise rise-1 text-[#a8a29e] text-lg mb-1">
          نظام إدارة مدرسي متكامل وآمن
        </p>
        <p className="rise rise-2 text-[#78716c] text-sm mb-10">
          اختر نوع الدخول للمتابعة — كل حساب له واجهته وصلاحياته الخاصة
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {cards.map(({ role, icon: Icon, tagline }, i) => {
            const info = ROLE_INFO[role];
            return (
              <Link
                key={role}
                to={`/login/${role}`}
                className={`svip-card rise rise-${i + 1} group p-6 flex flex-col items-center gap-3 text-center transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d4af37]/50`}
              >
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#d4af37]/25 to-[#d4af37]/10 border border-[#d4af37]/40 text-[#d4af37]">
                  <Icon className="w-7 h-7" />
                </span>
                <span className="font-display text-xl font-black text-[#f5f0e8]">
                  بوابة {info.title}
                </span>
                <span className="text-sm text-[#a8a29e] leading-relaxed">{tagline}</span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#d4af37] mt-1">
                  دخول
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="rise rise-3 mt-10 inline-flex items-center gap-2 text-[#78716c] text-xs">
          <Users className="w-4 h-4" />
          الصلاحيات محمية من الخادم — لا يمكن لأي حساب تجاوز نطاق صلاحياته
        </div>
      </div>
    </div>
  );
}
