import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Button
// Node: 3287-427074
// ─────────────────────────────────────────────
//
// Color tokens (defined in tokens.css → tailwind.tokens.ts):
//   brand          = var(--color-brand)          #FFCE4F
//   brand-hover    = var(--color-brand-hover)     #FFD96B
//   brand-active   = var(--color-brand-active)    #F5C235
//   bg-primary     = var(--color-bg-primary)      #101010
//   alpha-5/10/15… = rgba(255,255,255, 0.05/0.10…)
//
// Typography tokens:
//   font-switzer   = var(--font-ui)  'Switzer Variable'
//   text-xxs       = 12px / leading-[18px]
//   text-xs        = 14px / leading-[18px]
//   tracking-wide  = 0.4px  (uppercase labels)

const buttonVariants = cva(
  // Base styles shared by all buttons
  [
    "inline-flex items-center justify-center gap-2",
    "rounded-sm font-switzer font-semibold uppercase tracking-wide",
    "transition-all duration-150 ease-in-out",
    "disabled:pointer-events-none disabled:opacity-40",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
  ],
  {
    variants: {
      /**
       * hierarchy – visual weight of the button
       *
       * primary   → brand fill, dark text (#101010) — main CTA
       * secondary → alpha-10 fill + alpha-10 border, white text
       * tertiary  → alpha-15 border only, white text
       * ghost     → no border, no fill — inline / icon actions
       */
      hierarchy: {
        primary: [
          "bg-brand text-bg-primary",
          "hover:bg-brand-hover",
          "active:bg-brand-active",
        ],
        secondary: [
          "bg-alpha-10 border border-alpha-10 text-fg-white",
          "hover:bg-alpha-15 hover:border-alpha-15",
          "active:bg-alpha-20",
        ],
        tertiary: [
          "bg-transparent border border-alpha-15 text-fg-white",
          "hover:border-alpha-20 hover:bg-alpha-5",
          "active:bg-alpha-10",
        ],
        ghost: [
          "bg-transparent text-fg-white",
          "hover:bg-alpha-5",
          "active:bg-alpha-10",
        ],
      },

      /**
       * size – maps to Figma size tokens
       *
       * xs  → h-5  (20px), text-tiny  (10px), px-3, gap-1
       * sm  → h-6  (24px), text-xxs   (12px), px-4, gap-1.5
       * md  → h-8  (32px), text-xxs   (12px), px-5, gap-2
       * lg  → h-10 (40px), text-xs    (14px), px-6, gap-2
       */
      size: {
        xs: "h-5 px-3 text-tiny  gap-1",
        sm: "h-6 px-4 text-xxs   gap-1.5",
        md: "h-8 px-5 text-xxs   gap-2",
        lg: "h-10 px-6 text-xs   gap-2",
      },

      /** iconOnly – square aspect ratio for icon-only buttons */
      iconOnly: {
        true:  "px-0",
        false: "",
      },
    },
    compoundVariants: [
      // Icon-only square sizes
      { iconOnly: true, size: "xs", class: "w-5" },
      { iconOnly: true, size: "sm", class: "w-6" },
      { iconOnly: true, size: "md", class: "w-8" },
      { iconOnly: true, size: "lg", class: "w-10" },
    ],
    defaultVariants: {
      hierarchy: "primary",
      size: "md",
      iconOnly: false,
    },
  }
);

// ─── Badge (notification dot) ────────────────
function ButtonBadge() {
  return (
    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-tiny font-bold text-bg-primary leading-none" />
  );
}

// ─── Types ───────────────────────────────────
export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Left-side icon element */
  iconLeading?: React.ReactNode;
  /** Right-side icon element */
  iconTrailing?: React.ReactNode;
  /** Show notification badge dot */
  badge?: boolean;
  /** Renders as icon-only (square) button */
  iconOnly?: boolean;
}

// ─── Component ───────────────────────────────
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      hierarchy,
      size,
      iconOnly = false,
      iconLeading,
      iconTrailing,
      badge = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "relative", // needed for badge positioning
          buttonVariants({ hierarchy, size, iconOnly }),
          className
        )}
        {...props}
      >
        {iconLeading && (
          <span className="shrink-0 size-[1em] text-[16px]">{iconLeading}</span>
        )}
        {children}
        {iconTrailing && (
          <span className="shrink-0 size-[1em] text-[16px]">{iconTrailing}</span>
        )}
        {badge && <ButtonBadge />}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
