"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Checkboxes
// Node: 1097-63638
// ─────────────────────────────────────────────
//
// Anatomy:
//
//  ┌──┐        ┌──┐        ┌──┐
//  │  │  off   │✓ │ on     │− │ indeterminate
//  └──┘        └──┘        └──┘
//
// Sizes:
//   xs → 8px   (no label support — icon only)
//   sm → 12px
//   md → 16px  (default)
//   lg → 20px
//
// States: default, hover, disabled
//
// Colour tokens:
//   Unchecked default  → border rgba(255,255,255,0.20), no bg
//   Unchecked hover    → border rgba(255,255,255,0.20), bg rgba(255,255,255,0.10)
//   Checked / indet.   → bg #ffce4f (brand), no border
//   Disabled           → opacity-50 on wrapper
//
// Border radius: 4px (checkbox) — rounded-[4px]
//
// Label:
//   sm → text-xxs / 12px  font-medium
//   md → text-xs  / 14px  font-medium
//   lg → text-sm  / 14px  font-medium  (Figma uses 16px but we map to closest)

import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────
export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** xs=8px | sm=12px | md=16px | lg=20px */
  size?: "xs" | "sm" | "md" | "lg";
  /** Label text */
  label?: string;
  /** Indeterminate (−) state — overrides checked visually */
  indeterminate?: boolean;
  /** Controlled checked */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// ─── Size map ─────────────────────────────────
const sizeMap = {
  xs: { box: "size-2",    radius: "rounded-[2px]", gap: "gap-1",   label: "text-xxs leading-[12px]" },
  sm: { box: "size-3",    radius: "rounded-[3px]", gap: "gap-1.5", label: "text-xxs leading-[18px]" },
  md: { box: "size-4",    radius: "rounded-[4px]", gap: "gap-2",   label: "text-xs  leading-[18px]" },
  lg: { box: "size-5",    radius: "rounded-[4px]", gap: "gap-2",   label: "text-sm  leading-6"      },
} as const;

// ─── SVG icons (inline, scaled to fill parent) ───────────────
// Checkmark — white/dark stroke on brand bg
const IconCheck = () => (
  <svg viewBox="0 0 10 10" fill="none" className="absolute inset-0 w-full h-full p-[15%]">
    <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Minus — indeterminate
const IconMinus = () => (
  <svg viewBox="0 0 10 10" fill="none" className="absolute inset-0 w-full h-full p-[20%]">
    <path d="M1.5 5H8.5" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ─── Component ───────────────────────────────
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size = "md",
      label,
      indeterminate = false,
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

    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isOn = isControlled ? !!checked : internalChecked;

    const [hovered, setHovered] = useState(false);
    const sz = sizeMap[size];

    // ── Box visual state ──────────────────────
    // filled = checked OR indeterminate
    const filled = isOn || indeterminate;

    const boxStyle: React.CSSProperties = filled
      ? { background: "#ffce4f" }
      : hovered && !disabled
        ? {
            background: "rgba(255,255,255,0.10)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.20)",
          }
        : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.20)" };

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
        {/* Hidden native input */}
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={isControlled ? checked : internalChecked}
          disabled={disabled}
          onChange={(e) => {
            if (!isControlled) setInternalChecked(e.target.checked);
            onChange?.(e);
          }}
          className="sr-only"
          {...props}
        />

        {/* Visual box */}
        <span
          aria-hidden="true"
          className={cn("relative shrink-0 flex items-center justify-center", sz.box, sz.radius)}
          style={boxStyle}
          onMouseEnter={() => !disabled && setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {indeterminate ? (
            <IconMinus />
          ) : isOn ? (
            <IconCheck />
          ) : null}
        </span>

        {/* Label */}
        {label && (
          <span
            className={cn(
              sz.label,
              isOn || indeterminate
                ? "text-fg-white"
                : "text-fg-secondary",
            )}
          >
            {label}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
export { Checkbox };
