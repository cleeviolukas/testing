"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Input
// Node: 16589-172635
// ─────────────────────────────────────────────
//
// Floating label anatomy (Filled state):
//
//  ┌─╴LABEL╶──────────────────────┐   ← top border is split into 3 parts:
//  │  Value                    [x]│     left corner | gap with label text | right fill
//  └───────────────────────────────┘
//
// The label "cuts" the top border by rendering:
//   border-b border-l border-r on the input wrapper (no border-t)
//   + an absolutely-positioned header row that draws border-t on left and right
//     with a transparent gap in the middle where the label sits.
//
// Token mapping:
//   border-input       = var(--color-border-input)        #474747  default border
//   border-input-hover = var(--color-border-input-hover)  #808080  hover / focus
//   error.border       = var(--color-fg-error-secondary)  #FF6678  error border
//   error.DEFAULT      = var(--color-fg-error)            #FF4B60  error text
//   fg-white           = #FFFFFF                          value text
//   alpha-50           = rgba(255,255,255,0.50)           placeholder / label text
//   brand              = #FFCE4F                          focus ring
//   alpha-dark-50      = rgba(21,20,20,0.50)              token image bg
//   alpha-20           = rgba(255,255,255,0.20)           token image border
//   bg-secondary       = #1A1A1A                          chain bg
//   radius-sm          = 6px                              rounded-sm
//   text-xxs           = 12px / leading-[18px]
//   text-xs            = 14px / leading-[18px]
//   text-tiny          = 10px / leading-[12px] / tracking-wide / uppercase

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Size tokens ──────────────────────────────
const sizeMap = {
  sm: { wrapper: "h-6",  text: "text-xxs", px: "pl-2 pr-0.5",   gap: "gap-1.5", labelPl: "pl-2" },
  md: { wrapper: "h-8",  text: "text-xxs", px: "pl-3 pr-1.5",   gap: "gap-1.5", labelPl: "pl-3" },
  lg: { wrapper: "h-10", text: "text-xs",  px: "pl-3 pr-2",     gap: "gap-1.5", labelPl: "pl-3" },
} as const;

// ─── Types ────────────────────────────────────
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Floating label text (shown inside when empty, floats to top when filled/focused) */
  label?: string;
  /** sm=24px | md=32px | lg=40px */
  size?: "sm" | "md" | "lg";
  /** Error state — error.border + error text */
  error?: boolean;
  /** Leading icon element */
  leadingIcon?: ReactNode;
  /** Leading icon-button element (small square button) */
  leadingButton?: ReactNode;
  /** Leading token image src */
  leadingToken?: string;
  /** Trailing icon element */
  trailingIcon?: ReactNode;
  /** Trailing icon-button element */
  trailingButton?: ReactNode;
  /** Trailing badge label text */
  trailingLabel?: string;
  /** Trailing token: { src, value } */
  trailingToken?: { src: string; value: string };
}

// ─── Component ───────────────────────────────
const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      size = "md",
      error = false,
      disabled = false,
      leadingIcon,
      leadingButton,
      leadingToken,
      trailingIcon,
      trailingButton,
      trailingLabel,
      trailingToken,
      className,
      value,
      defaultValue,
      onChange,
      onFocus,
      onBlur,
      id: idProp,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = idProp ?? generatedId;

    // Track whether label should be floating
    const [focused, setFocused] = useState(false);
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");

    const isControlled  = value !== undefined;
    const currentValue  = isControlled ? value : internalValue;
    const hasValue      = String(currentValue ?? "").length > 0;
    const isFloating    = focused || hasValue;

    const sz = sizeMap[size];

    // ── Border colour token ──
    // Uses Tailwind token classes mapped from tokens.css via tailwind.tokens.ts
    const borderColor = error
      ? "border-error-border"
      : focused
      ? "border-border-input-hover"
      : "border-border-input";

    // ── Text colour ──
    const textColor = error ? "text-error" : "text-fg-white";

    return (
      <div className={cn("relative w-full", disabled && "opacity-50 pointer-events-none", className)}>

        {/* ── Input wrapper ── */}
        <div
          className={cn(
            "relative flex items-center rounded-sm transition-colors duration-150",
            sz.wrapper,
            sz.gap,
            sz.px,
            // When floating label is active: remove top border (it's drawn by the header overlay)
            isFloating
              ? cn("border-b border-l border-r", borderColor)
              : cn("border", borderColor),
            // Hover — only apply when not error and not focused
            !error && !focused && "hover:border-border-input-hover",
          )}
        >
          {/* Leading token */}
          {leadingToken && (
            <span className="inline-flex items-center justify-center rounded-xs border border-alpha-20 p-px shrink-0 bg-alpha-dark-50">
              <img src={leadingToken} alt="" className="size-5 rounded-xxs object-cover" />
            </span>
          )}

          {/* Leading button */}
          {leadingButton && (
            <span className="inline-flex items-center justify-center rounded-sm bg-alpha-10 p-1 shrink-0 size-5">
              {leadingButton}
            </span>
          )}

          {/* Leading icon */}
          {leadingIcon && (
            <span className="shrink-0 size-4 inline-flex items-center justify-center text-alpha-50">
              {leadingIcon}
            </span>
          )}

          {/* Native input */}
          <input
            ref={ref}
            id={id}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onChange={(e) => {
              if (!isControlled) setInternalValue(e.target.value);
              onChange?.(e);
            }}
            onFocus={(e) => { setFocused(true); onFocus?.(e); }}
            onBlur={(e)  => { setFocused(false); onBlur?.(e);  }}
            placeholder={label && !isFloating ? undefined : (!label ? props.placeholder : undefined)}
            className={cn(
              "flex-1 min-w-0 bg-transparent outline-none font-switzer font-medium",
              "placeholder:text-alpha-50",
              sz.text,
              textColor,
              label && !isFloating && "text-alpha-50",
            )}
            {...props}
          />

          {/* Trailing token */}
          {trailingToken && (
            <span className="inline-flex items-center gap-[3px] shrink-0">
              <span className="inline-flex items-center justify-center rounded-xs border border-alpha-20 p-px shrink-0 bg-alpha-dark-50">
                <img src={trailingToken.src} alt="" className="size-5 rounded-xxs object-cover" />
              </span>
              <span className="text-xxs text-alpha-50 font-switzer uppercase tracking-tight">
                {trailingToken.value}
              </span>
            </span>
          )}

          {/* Trailing icon */}
          {trailingIcon && (
            <span className="shrink-0 size-4 inline-flex items-center justify-center text-alpha-50">
              {trailingIcon}
            </span>
          )}

          {/* Trailing button */}
          {trailingButton && (
            <span className="inline-flex items-center justify-center rounded-sm p-1 shrink-0 size-5">
              {trailingButton}
            </span>
          )}

          {/* Trailing label badge */}
          {trailingLabel && (
            <span className="inline-flex items-center rounded-full border border-brand bg-brand/10 px-1.5 py-0.5 shrink-0">
              <span className="font-switzer font-medium text-tiny text-brand">
                {trailingLabel}
              </span>
            </span>
          )}

          {/* ── Floating label header overlay (Filled/Focused state) ── */}
          {label && isFloating && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[-6px] left-[-1px] right-[-1px] flex items-end"
            >
              {/* Left corner — border-t + border-l */}
              <div className={cn("h-[6px] w-2 shrink-0 rounded-tl-sm border-t border-l", borderColor)} />

              {/* Label gap — transparent, no border */}
              <div className="shrink-0 flex items-center gap-0.5 px-0.5">
                <span className={cn(
                  "font-switzer font-normal text-tiny whitespace-nowrap",
                  error ? "text-error-border" : "text-alpha-50",
                )}>
                  {label}
                </span>
              </div>

              {/* Right fill — border-t + border-r */}
              <div className={cn("flex-1 h-[6px] min-w-0 rounded-tr-sm border-t border-r", borderColor)} />
            </div>
          )}

          {/* ── Placeholder label (unfilled, not focused) ── */}
          {label && !isFloating && (
            <label
              htmlFor={id}
              className={cn("absolute inset-0 flex items-center cursor-text pointer-events-none", sz.labelPl)}
            >
              <span className={cn("font-switzer font-medium text-alpha-50", sz.text)}>
                {label}
              </span>
            </label>
          )}
        </div>
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
