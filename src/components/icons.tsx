import type { SVGProps } from "react";

export const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M3 15h18" />
    <path d="M3 9h18" />
    <path d="M8 3L4 9" />
    <path d="M16 3L20 9" />
    <path d="M12 21V3" />
  </svg>
);
