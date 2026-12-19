export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="3"
        fill="#14171A"
        stroke="#2A3036"
        strokeWidth="1"
      />
      <path
        d="M 21 10 C 19.4 8.4 17.25 7.5 15 7.5 C 10.31 7.5 6.5 11.31 6.5 16 C 6.5 20.69 10.31 24.5 15 24.5 C 17.25 24.5 19.4 23.6 21 22"
        stroke="#F1EFE9"
        strokeWidth="2.4"
        strokeLinecap="square"
        fill="none"
      />
      <polyline
        points="13.8,13.6 18,19.8 25,11.8"
        stroke="#D6A456"
        strokeWidth="2.3"
        strokeLinecap="square"
        strokeLinejoin="miter"
        fill="none"
      />
    </svg>
  );
}
