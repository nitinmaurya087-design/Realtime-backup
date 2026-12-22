export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="REALTIME Logo"
    >
      <rect width="40" height="40" rx="10" fill="#151D26" stroke="#263341" strokeWidth="1.5" />
      <path
        d="M9 21H13.5L16.5 13L21.5 27L24.5 18L26.5 21H31"
        stroke="#25D366"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
