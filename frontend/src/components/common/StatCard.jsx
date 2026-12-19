export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColorClass,
  delayMs = 0,
}) => (
  <div
    style={delayMs ? { animationDelay: `${delayMs}ms` } : undefined}
    className="card animate-fade-up flex items-start justify-between hover:-translate-y-0.5 hover:border-[#B3A3BC] dark:hover:border-[#78AFA3]"
  >
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#766E79] dark:text-[#A9B8B6]">
        {title}
      </p>
      <div className="num-tabular mt-2 text-2xl font-bold tracking-tight text-[#332B39] dark:text-[#F2EDE4]">
        {value}
      </div>
      {subtitle && (
        <p className="mt-1.5 text-xs text-[#766E79] dark:text-[#A9B8B6]">{subtitle}</p>
      )}
    </div>
    {Icon && (
      <div className={`shrink-0 rounded-xl p-2.5 ${iconColorClass}`}>
        <Icon className="h-5 w-5" />
      </div>
    )}
  </div>
);
