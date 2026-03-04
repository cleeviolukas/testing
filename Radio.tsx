"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Radio
// Node: 1097-63638 (frame: _base checkbox/radio)
// ─────────────────────────────────────────────
//
// Anatomy:
//
//  ○  off        ◉  on (yellow ring + dark inner dot)
//
// Sizes:
//   xs → 8px
//   sm → 12px
//   md → 16px  (default)
//   lg → 20px
//
// Colour tokens:
//   Unchecked default  → border rgba(255,255,255,0.20)
//   Unchecked hover    → border rgba(255,255,255,0.20), bg rgba(255,255,255,0.10)
//   Checked            → bg #ffce4f, inner dot #2f2f2f (31.25% inset)
//   Disabled           → opacity-50
//
// Used inside a RadioGroup — native radio input for a11y + form support.

import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────
export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** xs=8px | sm=12px | md=16px | lg=20px */
  size?: "xs" | "sm" | "md" | "lg";
  /** Label text */
  label?: string;
  /** Controlled checked */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// ─── Size map ─────────────────────────────────
const sizeMap = {
  xs: { box: "size-2",  gap: "gap-1",   label: "text-xxs leading-[12px]" },
  sm: { box: "size-3",  gap: "gap-1.5", label: "text-xxs leading-[18px]" },
  md: { box: "size-4",  gap: "gap-2",   label: "text-xs  leading-[18px]" },
  lg: { box: "size-5",  gap: "gap-2",   label: "text-sm  leading-6"      },
} as const;

// ─── Component ───────────────────────────────
const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      size = "md",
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

    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isOn = isControlled ? !!checked : internalChecked;

    const [hovered, setHovered] = useState(false);
    const sz = sizeMap[size];

    // ── Visual state ──────────────────────────
    const boxStyle: React.CSSProperties = isOn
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
          type="radio"
          checked={isControlled ? checked : internalChecked}
          disabled={disabled}
          onChange={(e) => {
            if (!isControlled) setInternalChecked(e.target.checked);
            onChange?.(e);
          }}
          className="sr-only"
          {...props}
        />

        {/* Visual circle */}
        <span
          aria-hidden="true"
          className={cn("relative shrink-0 rounded-full flex items-center justify-center", sz.box)}
          style={boxStyle}
          onMouseEnter={() => !disabled && setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Inner dot when checked — 31.25% inset of the circle */}
          {isOn && (
            <span
              className="absolute rounded-full"
              style={{
                inset: "31.25%",
                background: "#2f2f2f",
              }}
            />
          )}
        </span>

        {/* Label */}
        {label && (
          <span
            className={cn(
              sz.label,
              isOn ? "text-fg-white" : "text-fg-secondary",
            )}
          >
            {label}
          </span>
        )}
      </label>
    );
  }
);

Radio.displayName = "Radio";
export { Radio };
