"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Dropdown
// Node: 17438-79452  /  Item node: 16681-94909
// ─────────────────────────────────────────────
//
// Anatomy:
//
//  ┌──────────────────────────────┬───┐
//  │  [icon?]  Label              │ ∨ │  ← Trigger
//  └──────────────────────────────┴───┘
//        ↓ 4px gap
//  ┌──────────────────────────────────┐
//  │  Item                            │  ← Menu (backdrop-blur)
//  │  Item (hover)                    │
//  │  Item (selected)                 │
//  └──────────────────────────────────┘
//
// Sizes:
//   sm → trigger h-6  (24px), item h-6,  text-xxs
//   md → trigger h-8  (32px), item h-8,  text-xs   (default)
//   lg → trigger h-10 (40px), item h-10, text-sm
//
// Trigger states:
//   Default  → border rgba(255,255,255,0.15)
//   Hover    → + bg rgba(255,255,255,0.10)
//   Open     → hover style (bg + border), chevron rotated 180°
//
// Menu:
//   bg rgba(58,58,58,0.75) + backdrop-blur-[16px]
//   border #474747, rounded-[8px], p-1, gap-0.5
//   positioned 4px below trigger, full width of trigger
//
// Item — type=default:
//   Default  → transparent, text rgba(255,255,255,0.70)
//   Hover    → bg rgba(255,255,255,0.10) + inset-border rgba(255,255,255,0.10)
//   Selected → hover style + checkmark / radio / checkbox indicator
//   Optional leading: token (TokenWrapper) or icon
//   Optional trailing: check | radio | checkbox
//
// Item — type=wallet:
//   WalletIcon badge  → bg/border rgba(255,255,255,0.10), rounded-[4px], h-5 px-1.5 py-1
//                        contains wallet icon + chain number "1"
//   Label             → flex-1 truncate
//   Address section   → ~48px, address text "#a6a6a6" semibold uppercase + copy icon
//   Balance section   → ~64px, amount white + TokenWrapper image
//   Optional trailing: check | radio | checkbox
//
// TokenWrapper:
//   bg rgba(21,20,20,0.5), border rgba(255,255,255,0.20), rounded-[4px], p-[2px]
//   contains token image (24×24 at md/lg, 16×16 at sm)

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────

export interface DropdownOption {
  value: string;
  label: string;
  /** Item layout variant */
  type?: "default" | "wallet";
  /** Leading token image (shown in TokenWrapper) — type=default */
  token?: ReactNode;
  /** Leading generic icon node — type=default (used when token is absent) */
  icon?: ReactNode;
  /** Trailing selection indicator style. Defaults to "check" */
  selectionType?: "check" | "radio" | "checkbox";
  // ── Wallet-type fields ──
  /** Wallet chain badge label (e.g. "1") — type=wallet */
  chain?: string;
  /** Truncated wallet address (e.g. "..cZ27") — type=wallet */
  address?: string;
  /** Balance amount string (e.g. "321.4") — type=wallet */
  balance?: string;
  /** Token image shown next to balance — type=wallet */
  balanceToken?: ReactNode;
}

export interface DropdownProps {
  /** sm=24px | md=32px | lg=40px */
  size?: "sm" | "md" | "lg";
  /** Placeholder shown when nothing is selected */
  placeholder?: string;
  /** Options list */
  options?: DropdownOption[];
  /** Controlled value */
  value?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Leading icon in trigger (e.g. token image) */
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

// ─── Size tokens ──────────────────────────────
const sizeMap = {
  sm: {
    trigger: "h-6",
    item:    "h-6 px-1.5 py-0",
    text:    "text-xxs leading-[18px]",
    chevron: "size-4",
    pl:      "pl-2",
    pr:      "pr-1",
    tokenImg: "size-4",   // 16px token image inside TokenWrapper
    iconSize: "size-4",
  },
  md: {
    trigger: "h-8",
    item:    "h-8 pl-1.5 pr-2 py-0",
    text:    "text-xs leading-[18px]",
    chevron: "size-5",
    pl:      "pl-3",
    pr:      "pr-1.5",
    tokenImg: "size-6",   // 24px
    iconSize: "size-5",
  },
  lg: {
    trigger: "h-10",
    item:    "h-10 pl-2 pr-2.5 py-0",
    text:    "text-sm leading-[22px]",
    chevron: "size-5",
    pl:      "pl-3",
    pr:      "pr-1.5",
    tokenImg: "size-6",
    iconSize: "size-5",
  },
} as const;

// ─── Checkmark SVG ────────────────────────────
const IconCheck = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" fill="none" className={cn("shrink-0", className)}>
    <path d="M2 6L4.5 8.5L10 3" stroke="#ffce4f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Chevron SVG ──────────────────────────────
const IconChevron = ({ open, className }: { open: boolean; className?: string }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    className={cn("shrink-0 transition-transform duration-200", open && "rotate-180", className)}
  >
    <path d="M4 6L8 10L12 6" stroke="white" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Copy icon SVG ────────────────────────────
const IconCopy = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" fill="none" className={cn("shrink-0", className)}>
    <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.2" />
    <path d="M2 8V2h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Wallet icon SVG ──────────────────────────
const IconWallet = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" fill="none" className={cn("shrink-0", className)}>
    <rect x="1" y="3" width="10" height="7" rx="1.5" stroke="white" strokeOpacity="0.7" strokeWidth="1.2" />
    <path d="M1 5.5h10" stroke="white" strokeOpacity="0.7" strokeWidth="1.2" />
    <circle cx="8.5" cy="8" r="0.75" fill="white" fillOpacity="0.7" />
  </svg>
);

// ─── TokenWrapper ─────────────────────────────
// bg rgba(21,20,20,0.5), border rgba(255,255,255,0.20), rounded-[4px], p-[2px]
const TokenWrapper = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span
    className={cn("shrink-0 flex items-center justify-center rounded-[4px] p-[2px]", className)}
    style={{
      background: "rgba(21,20,20,0.5)",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.20)",
    }}
  >
    {children}
  </span>
);

// ─── WalletIcon badge ─────────────────────────
// bg rgba(255,255,255,0.10), border same, rounded-[4px], h-5, px-1.5 py-1
const WalletBadge = ({ chain = "1" }: { chain?: string }) => (
  <span
    className="shrink-0 flex items-center gap-1 rounded-[4px] h-5 px-1.5"
    style={{
      background: "rgba(255,255,255,0.10)",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10)",
    }}
  >
    <IconWallet className="size-3" />
    <span className="text-xxs leading-none font-semibold" style={{ color: "rgba(255,255,255,0.70)" }}>
      {chain}
    </span>
  </span>
);

// ─── Radio dot (sm 12px) used as item trailing indicator ──
const RadioDot = ({ selected }: { selected: boolean }) => (
  <span
    className="shrink-0 relative size-3 rounded-full flex items-center justify-center"
    style={
      selected
        ? { background: "#ffce4f" }
        : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.20)" }
    }
  >
    {selected && (
      <span
        className="rounded-full"
        style={{ width: "37.5%", height: "37.5%", background: "#2f2f2f", flexShrink: 0 }}
      />
    )}
  </span>
);

// ─── Checkbox box (sm 12px) used as item trailing indicator ──
const CheckboxBox = ({ selected }: { selected: boolean }) => (
  <span
    className="shrink-0 relative size-3 rounded-[3px] flex items-center justify-center"
    style={
      selected
        ? { background: "#ffce4f" }
        : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.20)" }
    }
  >
    {selected && (
      <svg viewBox="0 0 10 10" fill="none" className="absolute inset-0 w-full h-full p-[15%]">
        <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </span>
);

// ─── Component ───────────────────────────────
const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  (
    {
      size = "md",
      placeholder = "Dropdown",
      options = [],
      value,
      onChange,
      icon,
      disabled = false,
      className,
    },
    ref
  ) => {
    const [open, setOpen] = useState(false);
    const [hovered, setHovered] = useState(false);
    const wrapRef = useRef<HTMLDivElement>(null);
    const sz = sizeMap[size];

    const selected = options.find((o) => o.value === value);

    // Close on outside click
    useEffect(() => {
      if (!open) return;
      const handler = (e: MouseEvent) => {
        if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, [open]);

    // Trigger style: hover or open → filled bg
    const triggerActive = open || hovered;

    const triggerStyle: React.CSSProperties = triggerActive
      ? { background: "rgba(255,255,255,0.10)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)" }
      : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)" };

    return (
      <div
        ref={(node) => {
          wrapRef.current = node!;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("relative inline-block", className)}
      >
        {/* ── Trigger ── */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen((v) => !v)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={cn(
            "flex w-full items-center gap-2 rounded-[6px] font-switzer font-medium",
            sz.trigger, sz.pl, sz.pr,
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
          )}
          style={triggerStyle}
        >
          {/* Leading icon */}
          {(selected?.token || selected?.icon || icon) && (
            <span className="shrink-0 flex items-center">
              {selected?.token
                ? <TokenWrapper><span className={sz.tokenImg}>{selected.token}</span></TokenWrapper>
                : (selected?.icon ?? icon)
              }
            </span>
          )}

          {/* Label */}
          <span
            className={cn("flex-1 min-w-0 truncate text-left", sz.text)}
            style={{ color: selected ? "white" : "rgba(255,255,255,0.50)" }}
          >
            {selected?.label ?? placeholder}
          </span>

          {/* Chevron */}
          <span className={cn(
            "shrink-0 flex items-center justify-center rounded-[6px]",
            sz.chevron,
          )}>
            <IconChevron open={open} className="w-full h-full" />
          </span>
        </button>

        {/* ── Menu ── */}
        {open && (
          <div
            className="absolute left-0 right-0 z-50 flex flex-col gap-0.5 overflow-hidden rounded-[8px] border p-1"
            style={{
              top: "calc(100% + 4px)",
              background: "rgba(58,58,58,0.75)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderColor: "#474747",
              boxShadow: [
                "0px 5px 11px 0px rgba(0,0,0,0.34)",
                "0px 20px 20px 0px rgba(0,0,0,0.30)",
                "0px 45px 27px 0px rgba(0,0,0,0.18)",
                "0px 80px 32px 0px rgba(0,0,0,0.05)",
                "0px 125px 35px 0px rgba(0,0,0,0.01)",
              ].join(", "),
            }}
          >
            {options.map((option) => (
              <DropdownItem
                key={option.value}
                option={option}
                size={size}
                selected={option.value === value}
                onClick={() => {
                  onChange?.(option.value);
                  setOpen(false);
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);

Dropdown.displayName = "Dropdown";

// ─── DropdownItem (internal) ──────────────────
interface DropdownItemProps {
  option: DropdownOption;
  size: "sm" | "md" | "lg";
  selected: boolean;
  onClick: () => void;
}

const DropdownItem = ({ option, size, selected, onClick }: DropdownItemProps) => {
  const [hovered, setHovered] = useState(false);
  const sz = sizeMap[size];
  const type = option.type ?? "default";
  const selType = option.selectionType ?? "check";

  const itemStyle: React.CSSProperties =
    selected || hovered
      ? {
          background: "rgba(255,255,255,0.10)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10)",
        }
      : {};

  // ── Trailing selection indicator ──
  const TrailingIndicator = () => {
    if (!selected) return null;
    if (selType === "radio") return <RadioDot selected={selected} />;
    if (selType === "checkbox") return <CheckboxBox selected={selected} />;
    return <IconCheck className="size-3" />;
  };

  if (type === "wallet") {
    return (
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "flex w-full items-center gap-2 rounded-[6px] text-left font-switzer font-medium cursor-pointer",
          sz.item, sz.text,
        )}
        style={itemStyle}
      >
        {/* Wallet badge */}
        <WalletBadge chain={option.chain} />

        {/* Label */}
        <span
          className="flex-1 min-w-0 truncate"
          style={{ color: selected ? "white" : "rgba(255,255,255,0.70)" }}
        >
          {option.label}
        </span>

        {/* Address section — ~48px wide */}
        {option.address && (
          <span className="shrink-0 flex items-center gap-1" style={{ width: 48, color: "#a6a6a6" }}>
            <span
              className="truncate text-xxs font-semibold uppercase tracking-wide"
            >
              {option.address}
            </span>
            <IconCopy className="size-3 flex-shrink-0" />
          </span>
        )}

        {/* Balance section — ~64px wide */}
        {(option.balance || option.balanceToken) && (
          <span className="shrink-0 flex items-center gap-1 justify-end" style={{ width: 64 }}>
            {option.balance && (
              <span className="text-xxs font-medium" style={{ color: "white" }}>
                {option.balance}
              </span>
            )}
            {option.balanceToken && (
              <TokenWrapper>
                <span className="size-4 flex items-center justify-center">{option.balanceToken}</span>
              </TokenWrapper>
            )}
          </span>
        )}

        {/* Trailing selection indicator */}
        <TrailingIndicator />
      </button>
    );
  }

  // ── type=default ──
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "flex w-full items-center gap-2 rounded-[6px] text-left font-switzer font-medium cursor-pointer",
        sz.item, sz.text,
      )}
      style={itemStyle}
    >
      {/* Leading token (in TokenWrapper) */}
      {option.token && (
        <TokenWrapper>
          <span className={cn(sz.tokenImg, "flex items-center justify-center")}>{option.token}</span>
        </TokenWrapper>
      )}

      {/* Leading icon (plain, when no token) */}
      {!option.token && option.icon && (
        <span className={cn("shrink-0 flex items-center justify-center", sz.iconSize)}>
          {option.icon}
        </span>
      )}

      {/* Label */}
      <span
        className="flex-1 min-w-0 truncate"
        style={{ color: selected ? "white" : "rgba(255,255,255,0.70)" }}
      >
        {option.label}
      </span>

      {/* Trailing selection indicator */}
      <TrailingIndicator />
    </button>
  );
};

export { Dropdown };
