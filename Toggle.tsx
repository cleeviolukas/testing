"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Toggle
// Node: 1102-4208
// ─────────────────────────────────────────────
//
// Anatomy:
//
//  ┌────────────────────────┐
//  │  ●                     │  ← Off  (thumb left)
//  └────────────────────────┘
//
//  ┌────────────────────────┐
//  │                     ●  │  ← On   (thumb right)
//  └────────────────────────┘
//
// Size tokens:
//   sm → track 36×20px, thumb 16px
//   md → track 44×24px, thumb 20px
//
// Track colour tokens:
//   Off  default  → transparent bg, border-alpha-30
//   Off  hover    → bg-alpha-10,    border-alpha-30
//   Off  disabled → bg-alpha-5,     border-alpha-10
//   On   default  → bg-brand/90,    no border
//   On   hover    → bg-brand/70,    no border
//   On   disabled → bg-brand/20,    no border
//
// Thumb colour tokens:
//   Off  default  → bg-alpha-30
//   Off  hover    → bg-alpha-30
//   Off  disabled → bg-alpha-10
//   On   default  → bg-fg-white   (#eae8e1)
//   On   hover    → bg-alpha-70   (rgba white 0.7)
//   On   disabled → bg-alpha-15
//
// Label text:
//   sm → text-xxs  (12px / 18px)  font-medium
//   md → text-xs   (14px / 24px)  font-medium  ← Figma shows 16px/md text
//        (Figma uses text-md/Medium = 16px, but we map to our closest: text-xs for md)
//   Active label  → text-fg-white
//   Inactive/disabled label → text-fg-secondary (#A6A6A6)

import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────
export interface ToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** sm = 36×20px | md = 44×24px */
  size?: "sm" | "md";
  /** Label text shown next to the toggle */
  label?: string;
  /** Controlled checked state */
  checked?: boolean;
  /** Default checked state (uncontrolled) */
  defaultChecked?: boolean;
  /** Change handler */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// ─── Size tokens ──────────────────────────────
//
// Layout: track is `relative`, thumb is `absolute top-[2px] left-[2px]`.
// Thumb slides via CSS transform: translateX(travel) transition.
//   sm: travel = 36 − 16 − 2 − 2 = 16px
//   md: travel = 44 − 20 − 2 − 2 = 20px
// No overflow-hidden so shadow-sm on thumb stays visible.
//
const sizeMap = {
  sm: {
    track:  "h-5 w-9",   // 20px × 36px
    thumb:  "size-4",    // 16px
    gap:    "gap-2",     // 8px
    label:  "text-xxs leading-[18px]",
    travel: "16px",      // 36 − 16 − 2 − 2
  },
  md: {
    track:  "h-6 w-11", // 24px × 44px
    thumb:  "size-5",   // 20px
    gap:    "gap-3",    // 12px
    label:  "text-xs leading-6",
    travel: "20px",     // 44 − 20 − 2 − 2
  },
} as const;

// ─── Component ───────────────────────────────
const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  (
    {
      size = "sm",
      label,
      checked,
      defaultChecked = false,
      disabled = false,
      onChange,
      id: idProp,
      className,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = idProp ?? generatedId;

    // Uncontrolled fallback
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isOn = isControlled ? checked : internalChecked;

    const sz = sizeMap[size];

    // ── Exact Figma colour values ──
    // (Using inline styles because bg-brand/90 etc. can't be computed from CSS vars
    //  without a build step — the opacity modifier only works with static colors)
    //
    //  alpha-brand-90  = #ffce4fe5   alpha-brand-70 = #ffce4fb2   alpha-brand-20 = #ffce4f33
    //  alpha-black-30  = rgba(255,255,255,0.30)
    //  alpha-black-15  = rgba(255,255,255,0.15)
    //  alpha-black-10  = rgba(255,255,255,0.10)
    //  alpha-black-5   = rgba(255,255,255,0.05)
    //  fg-white        = #eae8e1

    type TrackStyle = { background?: string; boxShadow?: string };

    let trackStyle: TrackStyle;
    let thumbBg: string;

    if (disabled) {
      if (isOn) {
        trackStyle = { background: "#ffce4f33" };                          // brand-20
        thumbBg    = "rgba(255,255,255,0.15)";                             // alpha-15
      } else {
        trackStyle = { background: "rgba(255,255,255,0.05)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10)" };
        thumbBg    = "rgba(255,255,255,0.10)";
      }
    } else {
      if (isOn) {
        trackStyle = { background: "#ffce4fe5" };                          // brand-90 default
        thumbBg    = "#eae8e1";                                            // fg-white
      } else {
        trackStyle = { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.30)" };
        thumbBg    = "rgba(255,255,255,0.30)";
      }
    }

    // ── Track base — relative container, thumb is absolutely positioned ──
    // No overflow-hidden so thumb's shadow-sm stays visible.
    const trackBase = cn(
      "relative shrink-0 rounded-full",
      sz.track,
      !disabled && "cursor-pointer",
    );

    // ── Thumb base — absolute, always 2px from top & left, slides via transform ──
    // Equal 2px gap: top=2px, bottom=2px, left-edge(off)=2px, right-edge(on)=2px
    const thumbBase = cn(
      "absolute top-[2px] left-[2px] rounded-full shadow-sm",
      sz.thumb,
    );

    const thumbStyle: React.CSSProperties = {
      background: thumbBg,
      transform: isOn ? `translateX(${sz.travel})` : "translateX(0)",
      transition: "transform 200ms ease-in-out",
    };

    return (
      <label
        htmlFor={id}
        className={cn(
          "inline-flex items-center font-switzer font-medium",
          sz.gap,
          disabled ? "opacity-50 pointer-events-none" : "cursor-pointer",
          className,
        )}
      >
        {/* Hidden native checkbox — keeps accessibility + form support */}
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={isOn}
          checked={isControlled ? checked : internalChecked}
          disabled={disabled}
          onChange={(e) => {
            if (!isControlled) setInternalChecked(e.target.checked);
            onChange?.(e);
          }}
          className="sr-only"
          {...props}
        />

        {/* Track — thumb slides via translateX transition */}
        <span
          aria-hidden="true"
          className={trackBase}
          style={trackStyle}
          onMouseEnter={(e) => {
            if (disabled) return;
            const el = e.currentTarget;
            if (isOn) {
              el.style.background = "#ffce4fb2"; // brand-70
            } else {
              el.style.background = "rgba(255,255,255,0.10)";
              el.style.boxShadow = "inset 0 0 0 1px rgba(255,255,255,0.30)";
            }
          }}
          onMouseLeave={(e) => {
            if (disabled) return;
            const el = e.currentTarget;
            el.style.background = trackStyle.background ?? "";
            el.style.boxShadow = trackStyle.boxShadow ?? "";
          }}
        >
          {/* Thumb */}
          <span className={thumbBase} style={thumbStyle} />
        </span>

        {/* Label */}
        {label && (
          <span
            className={cn(
              sz.label,
              isOn && !disabled ? "text-fg-white" : "text-fg-secondary",
            )}
          >
            {label}
          </span>
        )}
      </label>
    );
  }
);

Toggle.displayName = "Toggle";

export { Toggle };
