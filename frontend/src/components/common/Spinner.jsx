export const Spinner = ({ size = 'md', label }) => {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-10 w-10 border-[3px]',
  };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-[#E2D9E8] border-t-[#76647F] dark:border-[#304248] dark:border-t-[#78AFA3]`}
      />
      {label && <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">{label}</p>}
    </div>
  );
};
