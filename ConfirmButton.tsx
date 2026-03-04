import {
  type ButtonHTMLAttributes,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Confirm Button
// Node: 16756-5357
// ─────────────────────────────────────────────
//
// Anatomy:
//
//   Mobile (slide):
//   ┌──────────────────────────────────────────┐
//   │ [▶▶]  · · · SWIPE TO START DCA · · ·    │
//   └──────────────────────────────────────────┘
//
//   Mobile (complete):
//   ┌──────────────────────────────────────────┐
//   │          ✓  BOUGHT / SOLD               │
//   └──────────────────────────────────────────┘
//
//   Desktop (default):
//   ┌──────────────────────────────────────────┐
//   │   CONFIRM BUY  [ ◎ 1.00 ]               │
//   └──────────────────────────────────────────┘
//
//   Quick (default):
//   ┌──────────────┐
//   │ ◎  1.00      │
//   └──────────────┘
//
// Behavior:
//   Mobile  → Slide thumb to right edge to confirm. On release → complete state.
//   Desktop → Click to confirm. Shows complete state for ~3s, then resets.
//   Quick   → Same as desktop, compact.
//
// Token mapping (from Figma variables):
//   Buy  → alpha-success-40 (#3ed69e66) border
//          rgba(0,255,163,0.25)         gradient start
//          alpha-success-5  (#3ed69e0d) base bg
//          fg-success-primary (#3ed69e) check icon
//   Sell → alpha-error-40   (#ff4b6066) border
//          rgba(255,102,120,0.25)       gradient start
//          alpha-error-5    (#ff4b600d) base bg
//          fg-error-primary (#ff4b60)   check icon
//   Inner elements (thumb, complete button, badge) → alpha-black-10 bg + border
//
// Effect: "Blur + Shadow"
//   backdrop-blur(32px) + 5-layer drop shadow

// ─── Shared blur + shadow style ─────────────

const blurShadowStyle = {
  backdropFilter: "blur(32px)",
  WebkitBackdropFilter: "blur(32px)",
  boxShadow: [
    "0px 5px 11px 0px rgba(0,0,0,0.34)",
    "0px 20px 20px 0px rgba(0,0,0,0.30)",
    "0px 45px 27px 0px rgba(0,0,0,0.18)",
    "0px 80px 32px 0px rgba(0,0,0,0.05)",
    "0px 125px 35px 0px rgba(0,0,0,0.01)",
  ].join(", "),
} as const;

// ─── Inline SVGs ────────────────────────────

function IconChevronDoubleRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-6 shrink-0", className)}
    >
      <path
        d="M6 17L11 12L6 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 17L18 12L13 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-6 shrink-0", className)}
    >
      <path
        d="M20 6L9 17L4 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Types ──────────────────────────────────

export interface ConfirmButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Buy (green) or Sell (red) action */
  type?: "buy" | "sell";
  /** Mobile = slide-to-confirm, Desktop = click, Quick = compact click */
  use?: "mobile" | "desktop" | "quick";
  /** Label text (mobile: "Swipe to start DCA", desktop: "Confirm buy") */
  label?: string;
  /** Complete-state label (e.g. "Bought", "Sold") */
  completeLabel?: string;
  /** Badge content rendered to the right of label (desktop/quick) */
  badge?: React.ReactNode;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Fires when confirm action completes (slide reaches end / click) */
  onConfirm?: () => void;
  /** Duration in ms to show complete state before resetting (desktop/quick). Default 3000 */
  completeDuration?: number;
  /** Threshold percentage (0-1) the thumb must travel to trigger confirm. Default 0.85 */
  slideThreshold?: number;
}

// ─── Color maps ─────────────────────────────
// Derived directly from Figma variable definitions

const colorMap = {
  buy: {
    // Outer container
    border: "border-[#3ed69e66]", // alpha-success-40
    bg: "#3ed69e0d", // alpha-success-5
    gradientStart: "rgba(0,255,163,0.25)", // from Figma gradient fill
    // Text
    text: "text-[#ffffffe5]", // alpha-black-90
    // Complete check icon
    iconCheck: "text-[#3ed69e]", // fg-success-primary
    // Slide fill
    slideProgress: "rgba(0,255,163,0.25)",
  },
  sell: {
    border: "border-[#ff4b6066]", // alpha-error-40
    bg: "#ff4b600d", // alpha-error-5
    gradientStart: "rgba(255,102,120,0.25)", // from Figma gradient fill
    text: "text-[#ffffffe5]", // alpha-black-90
    iconCheck: "text-[#ff4b60]", // fg-error-primary
    slideProgress: "rgba(255,102,120,0.25)",
  },
} as const;

// Inner button/thumb uses alpha-black-10 for both bg and border (from Figma)
const INNER_BG = "rgba(255,255,255,0.1)"; // alpha-black-10
const INNER_BORDER = "rgba(255,255,255,0.1)"; // alpha-black-10

function getGradient(c: (typeof colorMap)["buy"], hover = false): string {
  const end = hover ? c.gradientStart : "rgba(0,0,0,0)";
  return `linear-gradient(90deg, ${c.gradientStart} 0%, ${end} 100%), linear-gradient(90deg, ${c.bg} 0%, ${c.bg} 100%)`;
}

// ─── Component ──────────────────────────────

const ConfirmButton = forwardRef<HTMLButtonElement, ConfirmButtonProps>(
  (
    {
      className,
      type = "buy",
      use = "mobile",
      label,
      completeLabel,
      badge,
      disabled = false,
      onConfirm,
      completeDuration = 3000,
      slideThreshold = 0.85,
      ...props
    },
    ref
  ) => {
    const [isComplete, setIsComplete] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [slideX, setSlideX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const trackRef = useRef<HTMLDivElement>(null);
    const resetTimerRef = useRef<ReturnType<typeof setTimeout>>();

    const colors = colorMap[type];

    // Default labels
    const defaultLabel =
      use === "mobile"
        ? "Swipe to start DCA"
        : use === "quick"
          ? "1.00"
          : type === "buy"
            ? "Confirm buy"
            : "Confirm sell";

    const resolvedLabel = label ?? defaultLabel;
    const resolvedCompleteLabel =
      completeLabel ?? (type === "buy" ? "Bought" : "Sold");

    // ── Complete / Reset logic ────────────────

    const triggerComplete = useCallback(() => {
      setIsComplete(true);
      onConfirm?.();

      if (use !== "mobile") {
        resetTimerRef.current = setTimeout(() => {
          setIsComplete(false);
        }, completeDuration);
      }
    }, [onConfirm, use, completeDuration]);

    useEffect(() => {
      return () => {
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      };
    }, []);

    // ── Mobile Slide Handlers ─────────────────

    const getMaxSlide = useCallback(() => {
      if (!trackRef.current) return 0;
      const trackWidth = trackRef.current.offsetWidth;
      const thumbSize = 32;
      return trackWidth - thumbSize;
    }, []);

    const handleTouchStart = useCallback(
      (e: React.TouchEvent) => {
        if (disabled || isComplete || use !== "mobile") return;
        setIsDragging(true);
        e.preventDefault();
      },
      [disabled, isComplete, use]
    );

    const handleTouchMove = useCallback(
      (e: React.TouchEvent) => {
        if (!isDragging || !trackRef.current) return;
        const touch = e.touches[0];
        const trackRect = trackRef.current.getBoundingClientRect();
        const relativeX = touch.clientX - trackRect.left - 16;
        const max = getMaxSlide();
        const clamped = Math.max(0, Math.min(relativeX, max));
        setSlideX(clamped);
      },
      [isDragging, getMaxSlide]
    );

    const handleTouchEnd = useCallback(() => {
      if (!isDragging) return;
      setIsDragging(false);

      const max = getMaxSlide();
      if (max > 0 && slideX / max >= slideThreshold) {
        setSlideX(max);
        triggerComplete();
      } else {
        setSlideX(0);
      }
    }, [isDragging, slideX, getMaxSlide, slideThreshold, triggerComplete]);

    // Mouse drag fallback for dev/testing
    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        if (disabled || isComplete || use !== "mobile") return;
        setIsDragging(true);
        e.preventDefault();
      },
      [disabled, isComplete, use]
    );

    useEffect(() => {
      if (!isDragging || use !== "mobile") return;

      const handleMouseMove = (e: MouseEvent) => {
        if (!trackRef.current) return;
        const trackRect = trackRef.current.getBoundingClientRect();
        const relativeX = e.clientX - trackRect.left - 16;
        const max = getMaxSlide();
        const clamped = Math.max(0, Math.min(relativeX, max));
        setSlideX(clamped);
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        const max = getMaxSlide();
        if (max > 0 && slideX / max >= slideThreshold) {
          setSlideX(max);
          triggerComplete();
        } else {
          setSlideX(0);
        }
      };

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }, [isDragging, use, slideX, getMaxSlide, slideThreshold, triggerComplete]);

    // ── Desktop Click Handler ─────────────────

    const handleClick = useCallback(() => {
      if (disabled || isComplete || use === "mobile") return;
      triggerComplete();
    }, [disabled, isComplete, use, triggerComplete]);

    // ── Disabled state ───────────────────────

    if (disabled) {
      return (
        <button
          ref={ref}
          disabled
          className={cn(
            "inline-flex items-center overflow-hidden rounded-sm border border-alpha-10 bg-alpha-5",
            "disabled:pointer-events-none",
            use === "mobile" && "h-10 w-full p-1",
            use === "desktop" && "h-8 w-full p-0.5",
            use === "quick" && "h-8 gap-1 px-2 py-0.5",
            className
          )}
          {...props}
        >
          {use === "mobile" && (
            <span className="flex-1 text-center font-switzer text-xxs font-medium uppercase text-alpha-40">
              {resolvedLabel}
            </span>
          )}
          {use === "desktop" && (
            <span className="flex flex-1 items-center justify-center gap-1 px-2">
              <span className="font-switzer text-xs font-medium uppercase text-alpha-40">
                {resolvedLabel}
              </span>
              {badge && <span>{badge}</span>}
            </span>
          )}
          {use === "quick" && (
            <>
              {badge}
              <span className="font-switzer text-tiny font-medium uppercase tracking-wide text-alpha-50">
                {resolvedLabel}
              </span>
            </>
          )}
        </button>
      );
    }

    // ── Complete state ───────────────────────

    if (isComplete) {
      return (
        <button
          ref={ref}
          className={cn(
            "inline-flex items-center overflow-hidden rounded-sm border",
            colors.border,
            use === "mobile" && "h-10 w-full p-1",
            use === "desktop" && "h-8 w-full p-1",
            use === "quick" && "h-8 w-[57px] p-1",
            className
          )}
          style={{
            backgroundImage: getGradient(colors),
            ...blurShadowStyle,
          }}
          {...props}
        >
          <span
            className="flex h-full flex-1 items-center justify-center gap-2 rounded-sm overflow-hidden px-4"
            style={{
              background: INNER_BG,
              border: `1px solid ${INNER_BORDER}`,
            }}
          >
            <IconCheck className={colors.iconCheck} />
            {use !== "quick" && (
              <span className="font-switzer text-xxs font-semibold uppercase text-fg-white">
                {resolvedCompleteLabel}
              </span>
            )}
          </span>
        </button>
      );
    }

    // ── Mobile: Slide to confirm ─────────────

    if (use === "mobile") {
      const max = getMaxSlide();
      const progress = max > 0 ? slideX / max : 0;

      return (
        <div
          ref={trackRef}
          className={cn(
            "relative inline-flex h-10 w-full items-center overflow-hidden rounded-sm border p-1",
            colors.border,
            className
          )}
          style={{
            backgroundImage: getGradient(colors),
            ...blurShadowStyle,
          }}
        >
          {/* Slide progress fill */}
          {progress > 0 && (
            <div
              className="pointer-events-none absolute inset-y-0 left-0"
              style={{
                width: `${progress * 100}%`,
                background: colors.slideProgress,
              }}
            />
          )}

          {/* Center label */}
          <span
            className={cn(
              "pointer-events-none absolute inset-0 flex items-center justify-center",
              "font-switzer text-xxs font-medium uppercase",
              colors.text
            )}
            style={{ opacity: 1 - progress * 1.5 }}
          >
            {resolvedLabel}
          </span>

          {/* Thumb */}
          <div
            className={cn(
              "relative z-10 flex size-8 shrink-0 cursor-grab items-center justify-center",
              "rounded-sm select-none",
              "text-[#ffffffcc]", // alpha-black-80
              isDragging && "cursor-grabbing"
            )}
            style={{
              background: INNER_BG,
              border: `1px solid ${INNER_BORDER}`,
              transform: `translateX(${slideX}px)`,
              transition: isDragging ? "none" : "transform 300ms ease-out",
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
          >
            <IconChevronDoubleRight className="size-6" />
          </div>
        </div>
      );
    }

    // ── Desktop: Click to confirm ────────────

    if (use === "desktop") {
      return (
        <button
          ref={ref}
          className={cn(
            "inline-flex h-8 w-full items-center overflow-hidden rounded-sm border p-0.5",
            "transition-all duration-150",
            colors.border,
            className
          )}
          style={{
            backgroundImage: getGradient(colors, isHovered),
            ...blurShadowStyle,
          }}
          onClick={handleClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          {...props}
        >
          <span className="flex flex-1 items-center justify-center gap-1 px-2">
            <span
              className={cn(
                "font-switzer text-xs font-medium uppercase",
                colors.text
              )}
            >
              {resolvedLabel}
            </span>
            {badge && <span>{badge}</span>}
          </span>
        </button>
      );
    }

    // ── Quick: Compact click ─────────────────

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex h-8 items-center gap-1 overflow-hidden rounded-sm border px-2 py-0.5",
          "transition-all duration-150",
          colors.border,
          className
        )}
        style={{
          backgroundImage: getGradient(colors, isHovered),
          ...blurShadowStyle,
        }}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        {badge}
        <span className="font-switzer text-tiny font-medium uppercase tracking-wide text-alpha-100">
          {resolvedLabel}
        </span>
      </button>
    );
  }
);

ConfirmButton.displayName = "ConfirmButton";

export { ConfirmButton };
