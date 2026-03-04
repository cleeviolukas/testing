import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Badge
// Node: 16546-42464
// ─────────────────────────────────────────────
//
// Token mapping:
//   brand        = var(--color-brand)          #FFCE4F
//   alpha-10     = rgba(255,255,255,0.10)       secondary bg/border
//   alpha-dark-50= rgba(21,20,20,0.50)          token image bg
//   alpha-20     = rgba(255,255,255,0.20)       token image border
//   fg-secondary = #A6A6A6                      secondary text (alpha-70)
//   gray-300     = #2F2F2F                      blur badge bg base
//   text-tiny    = 10px / leading-[12px] / tracking-wide / uppercase
//   radius-sm    = 6px
//   radius-xs    = 4px
//   radius-full  = 9999px

const badgeVariants = cva(
  [
    "inline-flex items-center font-switzer font-semibold uppercase tracking-wide",
    "text-tiny",
    "transition-colors duration-150",
  ],
  {
    variants: {
      /**
       * type – visual style
       *
       * primary   → brand/10 bg + brand border, brand text
       * secondary → alpha-10 bg + alpha-10 border, alpha-70 text
       * blur      → blurred dark bg + alpha-10 border, alpha-70 text
       */
      type: {
        primary: [
          "bg-brand/10 border border-brand text-brand",
          "hover:bg-brand/20",
        ],
        secondary: [
          "bg-alpha-10 border border-alpha-10 text-alpha-70",
          "hover:bg-alpha-15",
        ],
        blur: [
          "bg-gray-300/85 border border-alpha-10 text-alpha-70",
          "backdrop-blur-[4px] shadow-blur",
          "hover:bg-gray-400/85",
        ],
      },

      /**
       * size – gap token (height is set per-variant via compoundVariants)
       */
      size: {
        sm: "gap-1",
        md: "gap-1",
        lg: "gap-1",
      },

      /**
       * variant – content shape
       *
       * default  → text only, pill shape
       * token    → token image + text, radius-sm
       * wallet   → emoji/icon + text, radius-sm
       * chain    → chain logo + text, pill
       * label    → row of emoji labels, radius-xs
       * category → row of bookmark icons, radius-xs
       */
      variant: {
        default:  "rounded-full",
        token:    "rounded-sm",
        wallet:   "rounded-sm",
        chain:    "rounded-full",
        label:    "rounded-xs",
        category: "rounded-xs",
      },
    },
    compoundVariants: [
      // Default — text only, tighter padding
      { variant: "default", size: "sm", class: "px-2 py-[3px]" },
      { variant: "default", size: "md", class: "px-3 py-[4px]" },
      { variant: "default", size: "lg", class: "px-3 py-[6px]" },
      // Token / Wallet — icon + text
      { variant: "token",   size: "sm", class: "pl-1 pr-2 py-[2px]" },
      { variant: "token",   size: "md", class: "pl-1 pr-2 py-[2px]" },
      { variant: "token",   size: "lg", class: "pl-1.5 pr-2 py-[6px]" },
      { variant: "wallet",  size: "sm", class: "pl-1 pr-2 py-[2px]" },
      { variant: "wallet",  size: "md", class: "pl-1 pr-2 py-[2px]" },
      { variant: "wallet",  size: "lg", class: "pl-1.5 pr-2 py-[6px]" },
      // Chain — icon + text, pill
      { variant: "chain",   size: "sm", class: "pl-1 pr-2 py-[2px]" },
      { variant: "chain",   size: "md", class: "pl-1 pr-2 py-[2px]" },
      { variant: "chain",   size: "lg", class: "pl-1.5 pr-3 py-[6px]" },
      // Label / Category
      { variant: "label",    size: "sm", class: "px-1.5 py-[2px] gap-0.5" },
      { variant: "label",    size: "md", class: "px-2   py-[2px] gap-0.5" },
      { variant: "label",    size: "lg", class: "px-2   py-[6px] gap-0.5" },
      { variant: "category", size: "sm", class: "px-1.5 py-[2px] gap-0.5" },
      { variant: "category", size: "md", class: "px-2   py-[2px] gap-0.5" },
      { variant: "category", size: "lg", class: "px-2   py-[6px] gap-0.5" },
    ],
    defaultVariants: {
      type: "primary",
      size: "md",
      variant: "default",
    },
  }
);

// ─── Token icon wrapper ───────────────────────
function TokenWrapper({
  src,
  size,
}: {
  src: string;
  size: "sm" | "md" | "lg";
}) {
  const imgSize = size === "sm" ? "size-[16px]" : size === "md" ? "size-[20px]" : "size-[24px]";
  return (
    <span className="inline-flex items-center justify-center rounded-xs border border-alpha-20 bg-alpha-dark-50 p-px shrink-0">
      <img
        src={src}
        alt=""
        className={cn("rounded-xxs object-cover", imgSize)}
      />
    </span>
  );
}

// ─── Wallet icon wrapper ──────────────────────
function WalletWrapper({
  icon,
  size,
  type,
}: {
  icon: React.ReactNode;
  size: "sm" | "md" | "lg";
  type: "primary" | "secondary" | "blur";
}) {
  const boxSize = size === "sm" ? "size-[12px]" : size === "md" ? "size-[14px]" : "size-[16px]";
  const bgClass = type === "primary"
    ? "bg-brand/20 border-brand/20"
    : "bg-alpha-10 border-alpha-10";
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-xs border shrink-0 text-tiny",
        bgClass,
        boxSize
      )}
    >
      {icon}
    </span>
  );
}

// ─── Chain icon wrapper ───────────────────────
function ChainWrapper({
  src,
  size,
}: {
  src: string;
  size: "sm" | "md" | "lg";
}) {
  const imgSize = size === "sm" ? "size-[14px]" : size === "md" ? "size-[18px]" : "size-[24px]";
  return (
    <span className="inline-flex items-center justify-center rounded-full border border-alpha-20 bg-bg-secondary p-px shrink-0">
      <img src={src} alt="" className={cn("rounded-full object-cover", imgSize)} />
    </span>
  );
}

// ─── Types ───────────────────────────────────
export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  className?: string;

  /** Text label — used in default / token / wallet / chain variants */
  children?: React.ReactNode;

  /**
   * variant=token  → URL of the token image
   * variant=chain  → URL of the chain logo
   * variant=wallet → icon element (emoji or ReactNode)
   * variant=label  → array of emoji/ReactNode (up to ~3)
   * variant=category → array of ReactNode icons (up to ~3)
   */
  icon?: string | React.ReactNode;

  /** For label/category: additional icon slots */
  icons?: React.ReactNode[];
}

// ─── Component ───────────────────────────────
export function Badge({
  className,
  type = "primary",
  size = "md",
  variant = "default",
  children,
  icon,
  icons,
}: BadgeProps) {
  const resolvedType = type ?? "primary";
  const resolvedSize = size ?? "md";

  return (
    <span
      className={cn(
        badgeVariants({ type, size, variant }),
        className
      )}
    >
      {/* Token: image + label */}
      {variant === "token" && icon && typeof icon === "string" && (
        <TokenWrapper src={icon} size={resolvedSize as "sm" | "md" | "lg"} />
      )}

      {/* Wallet: emoji/icon + label */}
      {variant === "wallet" && icon && (
        <WalletWrapper
          icon={icon}
          size={resolvedSize as "sm" | "md" | "lg"}
          type={resolvedType as "primary" | "secondary" | "blur"}
        />
      )}

      {/* Chain: logo + label */}
      {variant === "chain" && icon && typeof icon === "string" && (
        <ChainWrapper src={icon} size={resolvedSize as "sm" | "md" | "lg"} />
      )}

      {/* Label / Category: row of icons, no text */}
      {(variant === "label" || variant === "category") &&
        icons?.map((ic, i) => (
          <span key={i} className="shrink-0 size-[14px] inline-flex items-center justify-center overflow-hidden">
            {ic}
          </span>
        ))}

      {/* Text — all variants except label/category */}
      {variant !== "label" && variant !== "category" && children && (
        <span>{children}</span>
      )}
    </span>
  );
}

export { badgeVariants };
