import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const stroke = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

export const CheckIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const ToolIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3l-2.4 2.4-2.6-.7-.7-2.6z" />
  </svg>
);

export const CardIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="M3 9.5h18M7 15h4" />
  </svg>
);

export const ClockIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const StarIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" />
  </svg>
);

/** Flechas en círculo: equipo usado que vuelve a circular ("Segunda mano"). */
export const CycleIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M19 12a7 7 0 0 1-12 4.9M5 12a7 7 0 0 1 12-4.9" />
    <path d="M17 3.5v3.6h-3.6M7 20.5v-3.6h3.6" />
  </svg>
);

export const SearchIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);

export const CartIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M3.5 4.5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.1a1.5 1.5 0 0 0 1.5-1.1l1.6-6.3H6.6" />
    <circle cx="9.5" cy="19.5" r="1.4" />
    <circle cx="17" cy="19.5" r="1.4" />
  </svg>
);

export const MenuIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const PinIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
);

export const PhoneIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M8.3 3.8H6.1a1.6 1.6 0 0 0-1.6 1.7c.4 7.7 6.3 13.6 14 14a1.6 1.6 0 0 0 1.7-1.6v-2.2a1 1 0 0 0-.7-.9l-3.1-1a1 1 0 0 0-1 .3l-1.5 1.6a12 12 0 0 1-5.7-5.7l1.6-1.5a1 1 0 0 0 .3-1l-1-3.1a1 1 0 0 0-.8-.6z" />
  </svg>
);

export const PlusIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7" />
  </svg>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

export const ChevronRightIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ArrowUpIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const FilterIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);

export const TagIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.3 6.3a1.4 1.4 0 0 1-2 0z" />
    <circle cx="8" cy="8" r="1.4" />
  </svg>
);

export const ShieldIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M12 3.5l7 2.8v5.3c0 4.3-3 7.6-7 8.9-4-1.3-7-4.6-7-8.9V6.3z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </svg>
);

export const StoreIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M4 9.5l1.5-5h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-4.5h4V20" />
  </svg>
);

export const AlertIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.8v5M12 16.3v.1" />
  </svg>
);

/** Logo de WhatsApp (relleno): solo en el botón flotante y en botones que abren el chat. */
export const WhatsAppIcon = (props: IconProps) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
    focusable={false}
    {...props}
  >
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35zM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z" />
  </svg>
);

export const HomeIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <path d="M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
  </svg>
);

/** Glifo genérico de Instagram (cámara en cuadro redondeado), solo junto a la palabra "Instagram". */
export const InstagramIcon = (props: IconProps) => (
  <svg {...stroke} {...props}>
    <rect x="4" y="4" width="16" height="16" rx="4.5" />
    <circle cx="12" cy="12" r="3.6" />
    <circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" />
  </svg>
);
