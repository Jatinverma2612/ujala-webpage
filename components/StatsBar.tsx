import { Box, Store, ThumbsUp, Users } from "lucide-react";

const STATS = [
  {
    value: "25+",
    label: "Years of Experience",
    Icon: Users,
  },
  {
    value: "500+",
    label: "Authorised Dealers",
    Icon: Store,
  },
  {
    value: "1M+",
    label: "Pumps in Operation",
    Icon: Box,
  },
  {
    value: "99%",
    label: "Customer Satisfaction",
    Icon: ThumbsUp,
  },
];

export default function StatsBar() {
  return (
    <section
      aria-label="Key Statistics"
      className="relative z-20 w-full bg-[#04162B] lg:-mt-[92px] lg:bg-gradient-to-r lg:from-[#031428]/88 lg:via-[#061E3B]/84 lg:to-[#031326]/90 lg:backdrop-blur-md lg:backdrop-saturate-150 lg:border-t lg:border-white/20 lg:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] text-white"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-white/20">
          {STATS.map(({ value, label, Icon }) => (
            <div
              key={label}
              className="flex flex-col items-center justify-center py-1 px-4 text-center"
            >
              <div className="flex items-center gap-3">
                <Icon
                  className="h-7 w-7 text-white/85 shrink-0"
                  strokeWidth={1.5}
                />
                <span className="text-[26px] sm:text-[28px] font-bold leading-none tracking-tight text-white">
                  {value}
                </span>
              </div>
              <p className="mt-2 text-[13px] font-normal text-slate-100/90">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
