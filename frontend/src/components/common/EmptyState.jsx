export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E3DDE7] bg-white/50 px-6 py-12 text-center dark:border-[#304248] dark:bg-[#1C2B30]/40">
    {Icon && (
      <div className="mb-3 rounded-xl bg-[#E2D9E8] p-3 text-[#76647F] dark:bg-[#304248] dark:text-[#78AFA3]">
        <Icon className="h-6 w-6" />
      </div>
    )}
    <h4 className="text-base font-semibold text-[#332B39] dark:text-[#F2EDE4]">{title}</h4>
    <p className="mt-1 max-w-sm text-sm text-[#766E79] dark:text-[#A9B8B6]">
      {description}
    </p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
