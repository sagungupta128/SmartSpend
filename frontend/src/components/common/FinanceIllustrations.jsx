export const DashboardAccentVisual = ({ className = 'h-16 w-16' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="14"
      y="24"
      width="92"
      height="72"
      rx="18"
      className="fill-[#E2D9E8]/70 stroke-[#B3A3BC] dark:fill-[#1C2B30] dark:stroke-[#304248]"
      strokeWidth="2"
    />
    <path
      d="M28 74L48 56L66 66L92 40"
      className="stroke-[#76647F] dark:stroke-[#78AFA3]"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="92" cy="40" r="6" className="fill-[#76647F] dark:fill-[#C5A477]" />
    <rect
      x="28"
      y="36"
      width="26"
      height="8"
      rx="4"
      className="fill-[#B3A3BC]/65 dark:fill-[#397C78]/60"
    />
  </svg>
);

export const NotFoundIllustration = ({ className = 'h-56 w-72' }) => (
  <svg
    viewBox="0 0 320 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Illustration showing a compass and detached ledger card for a missing route"
  >
    <ellipse
      cx="160"
      cy="192"
      rx="116"
      ry="14"
      className="fill-[#E2D9E8]/75 dark:fill-[#1C2B30]"
    />
    <rect
      x="54"
      y="42"
      width="172"
      height="118"
      rx="18"
      className="fill-white stroke-[#E3DDE7] dark:fill-[#1C2B30] dark:stroke-[#304248]"
      strokeWidth="2.5"
    />
    <rect
      x="76"
      y="64"
      width="68"
      height="10"
      rx="5"
      className="fill-[#E2D9E8] dark:fill-[#304248]"
    />
    <rect
      x="76"
      y="84"
      width="112"
      height="8"
      rx="4"
      className="fill-[#F2EFF4] dark:fill-[#101B20]"
    />
    <path
      d="M78 134C96 114 116 140 136 116C156 92 174 126 198 100"
      className="stroke-[#76647F] dark:stroke-[#78AFA3]"
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray="6 6"
    />
    <g>
      <circle
        cx="228"
        cy="126"
        r="44"
        className="fill-[#E2D9E8] stroke-[#76647F] dark:fill-[#101B20] dark:stroke-[#C5A477]"
        strokeWidth="3"
      />
      <circle
        cx="228"
        cy="126"
        r="32"
        className="fill-white/75 stroke-[#B3A3BC] dark:fill-[#1C2B30] dark:stroke-[#397C78]"
        strokeWidth="1.5"
      />
      <path
        d="M242 112L233 131L214 140L223 121L242 112Z"
        className="fill-[#76647F] dark:fill-[#C5A477]"
      />
      <circle cx="228" cy="126" r="4" className="fill-white dark:fill-[#101B20]" />
    </g>
  </svg>
);
