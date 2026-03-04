"use client";

// ─────────────────────────────────────────────
// Figma source: Bananagun Style Guide → Header navigation
// Node: 8357-171976
// ─────────────────────────────────────────────
//
// Anatomy (Desktop, logged in):
//
//  ┌──────────────────────────────────────────────────────────────────────┐
//  │ ▓▓ BETA  Trade  Trenches  Orders  Discover  Rewards  │ Search... │  [CopyCA] 🔔 ⊞  [wallets | bal ◎]  [avatar ∨] │
//  └──────────────────────────────────────────────────────────────────────┘
//  ▲ 2px gradient top border (green → purple)
//
// States:
//   login=false  → only Logo + nav + Search + LOGIN button (brand yellow)
//   login=true   → + CopyCA + Bell + Layout + WalletBadge + Avatar+chevron
//
// Nav item:
//   Default  → text #eae8e1, no bg
//   Hover    → bg rgba(255,255,255,0.06), text #eae8e1
//   Active   → bg rgba(255,206,79,0.20), text #ffce4f
//
// Search:
//   Default  → border #2f2f2f, bg transparent
//   Focused  → border #474747, bg #1a1a1a
//
// WalletBadge:
//   border #474747, h-6 (24px)
//   Left: wallet icon + wallet numbers "#ffe295"
//   Separator: 1px #474747
//   Right: balance + chain icon (64px)
//
// CopyCA widget:
//   border #474747, rounded-[6px], overflow-hidden
//   Sections: token (icon + name) | settings icon | balance + chain icon

import React, { forwardRef, useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────

export interface HeaderNavItem {
  id: string;
  label: string;
}

export interface HeaderProps {
  /** Currently active nav item id */
  activeNav?: string;
  /** Called when a nav item is clicked */
  onNavChange?: (id: string) => void;
  /** Is the user logged in? */
  loggedIn?: boolean;
  /** CTA button label (shown when not logged in) */
  ctaLabel?: string;
  /** Called when CTA / connect button is clicked */
  onCtaClick?: () => void;
  /** Chain symbol e.g. "SOL", "ETH", "BNB", "BASE" */
  chain?: "SOL" | "ETH" | "BNB" | "BASE" | "Stable";
  /** Balance amount string e.g. "21.22" */
  balance?: string;
  /** Wallet numbers string e.g. "1, 4, 6" */
  wallets?: string;
  /** Notification count (0 = no badge) */
  notifCount?: number;
  /** Avatar image URL */
  avatarUrl?: string;
  /** Currently active token in CopyCA widget */
  copyToken?: string;
  /** Quick-buy amount */
  quickBuyAmount?: string;
  /** Search value */
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  className?: string;
}

// ─── Default nav items ────────────────────────
export const DEFAULT_NAV_ITEMS: HeaderNavItem[] = [
  { id: "trade",    label: "Trade"    },
  { id: "trenches", label: "Trenches" },
  { id: "orders",   label: "Orders"   },
  { id: "discover", label: "Discover" },
  { id: "rewards",  label: "Rewards"  },
];

// ─── Chain icons ──────────────────────────────
// SOL uses the exact asset from Icons/Chains.svg (12×12 native, scaled via className)
const IconChainSOL = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 12 12" fill="none" className={cn("shrink-0", className)}>
    <g clipPath="url(#sol-clip)">
      <path d="M2.62485 7.98178C2.68519 7.92143 2.76817 7.88623 2.85618 7.88623H10.8371C10.9829 7.88623 11.0558 8.06224 10.9527 8.16534L9.37617 9.7419C9.31582 9.80225 9.23284 9.83745 9.14484 9.83745H1.16395C1.01811 9.83745 0.945189 9.66144 1.04828 9.55835L2.62485 7.98178Z" fill="url(#sol-g0)"/>
      <path d="M2.62485 2.09555C2.68771 2.0352 2.77069 2 2.85618 2H10.8371C10.9829 2 11.0558 2.17601 10.9527 2.2791L9.37617 3.85567C9.31582 3.91602 9.23284 3.95122 9.14484 3.95122H1.16395C1.01811 3.95122 0.945189 3.77521 1.04828 3.67211L2.62485 2.09555Z" fill="url(#sol-g1)"/>
      <path d="M9.37617 5.01987C9.31582 4.95952 9.23284 4.92432 9.14484 4.92432H1.16395C1.01811 4.92432 0.945189 5.10033 1.04828 5.20342L2.62485 6.77999C2.68519 6.84033 2.76817 6.87554 2.85618 6.87554H10.8371C10.9829 6.87554 11.0558 6.69952 10.9527 6.59643L9.37617 5.01987Z" fill="url(#sol-g2)"/>
    </g>
    <defs>
      <linearGradient id="sol-g0" x1="10.0747" y1="1.05809" x2="4.55125" y2="11.6376" gradientUnits="userSpaceOnUse">
        <stop stopColor="#00FFA3"/><stop offset="1" stopColor="#DC1FFF"/>
      </linearGradient>
      <linearGradient id="sol-g1" x1="7.65952" y1="-0.2027" x2="2.13611" y2="10.3769" gradientUnits="userSpaceOnUse">
        <stop stopColor="#00FFA3"/><stop offset="1" stopColor="#DC1FFF"/>
      </linearGradient>
      <linearGradient id="sol-g2" x1="8.8594" y1="0.423739" x2="3.33599" y2="11.0033" gradientUnits="userSpaceOnUse">
        <stop stopColor="#00FFA3"/><stop offset="1" stopColor="#DC1FFF"/>
      </linearGradient>
      <clipPath id="sol-clip">
        <rect width="10" height="7.83757" fill="white" transform="translate(1 2)"/>
      </clipPath>
    </defs>
  </svg>
);

const ChainIcon = ({ chain, className }: { chain?: string; className?: string }) => {
  if (chain === "ETH")
    return (
      <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
        <path d="M10 2L4 10.5L10 13.5L16 10.5L10 2Z" fill="#627EEA" opacity=".6"/>
        <path d="M10 13.5L4 10.5L10 18L16 10.5L10 13.5Z" fill="#627EEA"/>
        <path d="M10 2V9L16 10.5L10 2Z" fill="#627EEA" opacity=".2"/>
        <path d="M10 9V13.5L16 10.5L10 9Z" fill="#627EEA" opacity=".6"/>
      </svg>
    );
  if (chain === "BNB")
    return (
      <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
        <circle cx="10" cy="10" r="8" fill="#F3BA2F"/>
        <path d="M7.5 10L10 7.5L12.5 10L10 12.5L7.5 10Z" fill="#1A1A1A"/>
        <path d="M10 5L11.5 6.5L10 8L8.5 6.5L10 5Z" fill="#1A1A1A"/>
        <path d="M10 12L11.5 13.5L10 15L8.5 13.5L10 12Z" fill="#1A1A1A"/>
        <path d="M5 10L6.5 8.5L8 10L6.5 11.5L5 10Z" fill="#1A1A1A"/>
        <path d="M12 10L13.5 8.5L15 10L13.5 11.5L12 10Z" fill="#1A1A1A"/>
      </svg>
    );
  if (chain === "BASE")
    return (
      <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
        <circle cx="10" cy="10" r="8" fill="#0052FF"/>
        <path d="M10 5a5 5 0 1 0 0 10A5 5 0 0 0 10 5zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="white"/>
      </svg>
    );
  if (chain === "Stable")
    return (
      <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
        <circle cx="10" cy="10" r="8" fill="#26A17B"/>
        <path d="M10.5 7h-1v6h1V7zm-3 1.5h7v1H7.5v-1zm0 2h7v1H7.5v-1z" fill="white"/>
      </svg>
    );
  // SOL — use real asset from Icons/Chains.svg
  return <IconChainSOL className={className} />;
};

// ─── Wallet icon ──────────────────────────────
// From Icons/multiple-walelts.svg — 12×12, stroke color overrideable via CSS currentColor
// Default stroke in source is #616161, for header badge we need #ffe295 — achieved via filter or direct override
const IconWallet = ({ className, color = "#ffe295" }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 12 12" fill="none" className={cn("shrink-0", className)}>
    <g clipPath="url(#wallet-clip)">
      <path d="M9.125 7.5H9.12972M9.36111 7.5C9.36111 7.62821 9.2554 7.73214 9.125 7.73214C8.9946 7.73214 8.88889 7.62821 8.88889 7.5C8.88889 7.37179 8.9946 7.26786 9.125 7.26786C9.2554 7.26786 9.36111 7.37179 9.36111 7.5ZM11.25 5.17857V9.82143C11.25 10.3343 10.8272 10.75 10.3056 10.75H3.69444C3.17284 10.75 2.75 10.3343 2.75 9.82143V5.17857C2.75 4.48214 3.17284 4.25 3.69444 4.25L10.3056 4.25C10.8272 4.25 11.25 4.66574 11.25 5.17857Z" stroke={color} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10.25 3.67857C10.25 3.16574 9.82716 2.75 9.30556 2.75L2.69444 2.75C2.17284 2.75 1.75 2.98214 1.75 3.67857V8.32143C1.75 8.83426 2.17284 9.25 2.69444 9.25" stroke={color} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9.25 2.17857C9.25 1.66574 8.82716 1.25 8.30556 1.25L1.69444 1.25C1.17284 1.25 0.75 1.48214 0.75 2.17857V6.82143C0.75 7.33426 1.17284 7.75 1.69444 7.75" stroke={color} strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="wallet-clip">
        <rect width="12" height="12" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

// ─── Bell icon ────────────────────────────────
const IconBell = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
    <path d="M10 2.5a5.5 5.5 0 0 0-5.5 5.5v3L3 13h14l-1.5-2V8A5.5 5.5 0 0 0 10 2.5Z" stroke="rgba(255,255,255,0.6)" strokeWidth="1.3"/>
    <path d="M8.5 13.5a1.5 1.5 0 0 0 3 0" stroke="rgba(255,255,255,0.6)" strokeWidth="1.3"/>
  </svg>
);

// ─── Layout icon ──────────────────────────────
const IconLayout = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
    <rect x="3" y="3" width="6" height="14" rx="1.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3"/>
    <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3"/>
    <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3"/>
  </svg>
);

// ─── Search icon ──────────────────────────────
const IconSearch = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
    <circle cx="9" cy="9" r="5.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4"/>
    <path d="M13 13l3 3" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>
);

// ─── Settings icon ────────────────────────────
const IconSettings = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" className={cn("shrink-0", className)}>
    <circle cx="10" cy="10" r="2.5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3"/>
    <path d="M10 3v1.5M10 15.5V17M3 10h1.5M15.5 10H17M4.93 4.93l1.06 1.06M14 14l1.06 1.06M4.93 15.07l1.06-1.06M14 6l1.06-1.06" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3" strokeLinecap="round"/>
  </svg>
);

// ─── Chevron icon ─────────────────────────────
const IconChevronDown = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" className={cn("shrink-0", className)}>
    <path d="M4 6L8 10L12 6" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ─── SearchBar ────────────────────────────────
//   Default  → border rgba(255,255,255,0.12) [≈ #2f2f2f], bg transparent, text #a6a6a6 placeholder
//   Hover    → border rgba(255,255,255,0.28) [≈ #474747]
//   Focused  → border rgba(255,255,255,0.80), bg transparent, text white + cursor
const SearchBar = ({
  value = "",
  onChange,
}: {
  value?: string;
  onChange?: (v: string) => void;
}) => {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const borderColor = focused
    ? "rgba(255,255,255,0.80)"
    : hovered
      ? "rgba(255,255,255,0.28)"
      : "rgba(255,255,255,0.12)";

  return (
    <div
      className="flex items-center gap-2 px-2 rounded-[6px] shrink-0"
      style={{
        width: 320,
        height: 34,
        border: `1px solid ${borderColor}`,
        background: "transparent",
        transition: "border-color 150ms",
        zIndex: 1,
        position: "relative",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <IconSearch className="size-5" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="SEARCH BY TOKEN OR CA..."
        className="flex-1 min-w-0 bg-transparent outline-none border-0 font-switzer font-medium text-[12px] leading-[18px] uppercase tracking-[0.02em] placeholder:text-[#a6a6a6]"
        style={{ color: focused ? "white" : "#d9d9d9" }}
      />
    </div>
  );
};

// ─── CopyCA widget ────────────────────────────
//   States: default | settings-hover | quick-buy | no-ca
//   From Figma node 15859-21541
const SETTINGS_IMG        = "https://www.figma.com/api/mcp/asset/0cddec4a-ba2c-4a3c-b960-3fd9d54a70b5";
const SETTINGS_HOVER_IMG  = "https://www.figma.com/api/mcp/asset/727af354-2bef-4fac-a81c-8ba072ca8519";
const CLIPBOARD_IMG       = "https://www.figma.com/api/mcp/asset/bb138459-3a59-4950-a03e-5efa806cddf8";

type CopyCaState = "default" | "settings-hover" | "quick-buy" | "no-ca";

// ─── Quick Buy Setup rows ─────────────────────
//   From Figma node 39137-34831 — opened by clicking the settings icon
const QUICK_BUY_ROWS = [
  { label: "Buy amt", value: "1.25" },
  { label: "Buy amt", value: "0.25" },
  { label: "Buy amt", value: "0.75" },
  { label: "Buy amt", value: "0.1"  },
];

// Wallet dropdown items
const WALLET_ITEMS = [
  { name: "Dropdown item", balance: "$142.5" },
  { name: "Meme wallet",   balance: "$142.5" },
  { name: "Test wallet",   balance: "$142.5" },
];

// Preset dropdown items (lightning/speed presets)
const PRESET_ITEMS = [
  { name: "Normal" },
  { name: "Fast"   },
  { name: "Insane" },
];

// Zap icon (inline, from Figma node 2:4943)
const IconZap = ({ className, color = "white" }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)}>
    <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);

// Chevron down icon (small, for dropdowns)
const IconChevronDownSm = ({ open = false }: { open?: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" style={{ width: 12, height: 12, flexShrink: 0, transition: "transform 150ms", transform: open ? "rotate(180deg)" : "none" }}>
    <path d="M4 6L8 10L12 6" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ─── Shared dropdown panel styles ─────────────
const DROPDOWN_PANEL_STYLE: React.CSSProperties = {
  position: "absolute",
  top: "calc(100% + 4px)",
  left: 0,
  minWidth: "100%",
  background: "rgba(58,58,58,0.75)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid #474747",
  borderRadius: 8,
  boxShadow: "0px 5px 11px rgba(0,0,0,0.34), 0px 20px 20px rgba(0,0,0,0.30), 0px 45px 27px rgba(0,0,0,0.18), 0px 80px 32px rgba(0,0,0,0.05)",
  zIndex: 200,
  overflow: "hidden",
};

// ─── WalletDropdown sub-component ─────────────
const WalletDropdown = ({
  selectedIdx = 0,
  onSelect,
}: {
  selectedIdx?: number;
  onSelect?: (i: number) => void;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      {/* Trigger */}
      <div
        className="flex items-center gap-1 cursor-pointer"
        style={{ border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, height: 24, padding: "0 2px 0 4px" }}
        onClick={() => setOpen((v) => !v)}
      >
        {/* wallet badge */}
        <div className="flex items-center gap-[3px] px-1 py-[2px] rounded-[4px]" style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.10)" }}>
          <IconWallet className="size-3" color="white" />
          <span className="font-switzer font-medium text-[10px] uppercase text-white" style={{ letterSpacing: "0.04em", lineHeight: "12px" }}>1</span>
        </div>
        {/* sol + amount */}
        <div className="flex items-center gap-[2px]">
          <IconChainSOL className="size-3" />
          <span className="font-switzer font-medium text-[12px] text-white" style={{ lineHeight: "18px" }}>21.22</span>
        </div>
        <IconChevronDownSm open={open} />
      </div>

      {/* Dropdown panel */}
      {open && (
        <div style={{ ...DROPDOWN_PANEL_STYLE, minWidth: 160 }}>
          {WALLET_ITEMS.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-[6px] cursor-pointer"
              style={{ height: 32, paddingLeft: 6, paddingRight: 8 }}
              onClick={() => { onSelect?.(i); setOpen(false); }}
            >
              {/* Wallet badge */}
              <div className="flex items-center gap-[3px] px-1 py-[2px] rounded-[4px] shrink-0" style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.10)" }}>
                <IconWallet className="size-3" color="white" />
                <span className="font-switzer font-medium text-[10px] uppercase text-white" style={{ letterSpacing: "0.04em", lineHeight: "12px" }}>1</span>
              </div>
              {/* Name */}
              <span className="font-switzer font-medium text-[12px] flex-1" style={{ color: "rgba(255,255,255,0.7)", lineHeight: "18px", whiteSpace: "nowrap" }}>
                {item.name}
              </span>
              {/* Balance */}
              <span className="font-switzer font-medium text-[10px] text-white uppercase shrink-0" style={{ letterSpacing: "0.02em", lineHeight: "12px" }}>
                {item.balance}
              </span>
              {/* Radio */}
              <div
                className="shrink-0 rounded-full flex items-center justify-center"
                style={{
                  width: 8, height: 8, marginLeft: 4,
                  border: i === selectedIdx ? "none" : "1px solid rgba(255,255,255,0.2)",
                  background: i === selectedIdx ? "#ffce4f" : "transparent",
                }}
              >
                {i === selectedIdx && <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#1a1a1a" }} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── PresetDropdown sub-component ─────────────
// Zap color sets per preset: Normal=green/yellow/yellow, Fast=red/orange/yellow, Insane=red/red/red
const PRESET_ZAP_COLORS = [
  ["#00c853", "#ffce4f", "#ffce4f"],
  ["#ff1744", "#ff6d00", "#ffce4f"],
  ["#ff1744", "#ff1744", "#ff1744"],
];

const PresetDropdown = ({
  selectedIdx = 0,
  onSelect,
}: {
  selectedIdx?: number;
  onSelect?: (i: number) => void;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const zapColors = PRESET_ZAP_COLORS[selectedIdx] ?? PRESET_ZAP_COLORS[0];

  return (
    <div ref={ref} className="relative" style={{ flex: "0 0 auto" }}>
      {/* Trigger */}
      <div
        className="flex items-center gap-[2px] cursor-pointer"
        style={{ border: "1px solid rgba(255,255,255,0.15)", borderRadius: 6, height: 24, paddingLeft: 6, paddingRight: 2 }}
        onClick={() => setOpen((v) => !v)}
      >
        <IconZap className="size-[14px]" color={zapColors[0]} />
        <IconZap className="size-[14px]" color={zapColors[1]} />
        <IconZap className="size-[14px]" color={zapColors[2]} />
        <IconChevronDownSm open={open} />
      </div>

      {/* Dropdown panel */}
      {open && (
        <div style={{ ...DROPDOWN_PANEL_STYLE, right: 0, left: "auto", minWidth: 140 }}>
          {PRESET_ITEMS.map((item, i) => {
            const colors = PRESET_ZAP_COLORS[i] ?? PRESET_ZAP_COLORS[0];
            return (
              <div
                key={i}
                className="flex items-center gap-[6px] cursor-pointer"
                style={{ height: 32, paddingLeft: 6, paddingRight: 8 }}
                onClick={() => { onSelect?.(i); setOpen(false); }}
              >
                {/* 3 zap icons */}
                <IconZap className="size-[14px]" color={colors[0]} />
                <IconZap className="size-[14px]" color={colors[1]} />
                <IconZap className="size-[14px]" color={colors[2]} />
                {/* Name */}
                <span className="font-switzer font-medium text-[12px] flex-1" style={{ color: "rgba(255,255,255,0.7)", lineHeight: "18px", whiteSpace: "nowrap" }}>
                  {item.name}
                </span>
                {/* Radio */}
                <div
                  className="shrink-0 rounded-full flex items-center justify-center"
                  style={{
                    width: 8, height: 8, marginLeft: 4,
                    border: i === selectedIdx ? "none" : "1px solid rgba(255,255,255,0.2)",
                    background: i === selectedIdx ? "#ffce4f" : "transparent",
                  }}
                >
                  {i === selectedIdx && <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#1a1a1a" }} />}
                </div>
              </div>
            );
          })}
          {/* EDIT button */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <div
              className="flex items-center justify-center cursor-pointer"
              style={{ height: 32, paddingLeft: 8, paddingRight: 8 }}
              onClick={() => setOpen(false)}
            >
              <span className="font-switzer font-semibold text-[12px] uppercase text-white" style={{ letterSpacing: "0.04em", lineHeight: "18px" }}>
                ✎ EDIT
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── FloatingLabelInput sub-component ─────────
const FloatingLabelInput = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
}) => (
  <div
    className="relative flex items-center shrink-0"
    style={{ width: 90, height: 24 }}
  >
    {/* 3-sided border (bottom + left + right) */}
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        borderBottom: "1px solid #474747",
        borderLeft: "1px solid #474747",
        borderRight: "1px solid #474747",
        borderRadius: 6,
      }}
    />
    {/* InputHeader: top-left corner + label + top-right corner */}
    <div
      className="absolute flex items-end pointer-events-none"
      style={{ top: -6, left: -1, right: -1 }}
    >
      <div style={{ width: 8, height: 6, borderTop: "1px solid #474747", borderLeft: "1px solid #474747", borderTopLeftRadius: 6 }} />
      <span
        className="font-switzer text-[10px] px-[2px]"
        style={{ color: "rgba(255,255,255,0.5)", letterSpacing: "0.04em", lineHeight: "12px", whiteSpace: "nowrap" }}
      >
        {label}
      </span>
      <div style={{ flex: 1, height: 6, borderTop: "1px solid #474747", borderRight: "1px solid #474747", borderTopRightRadius: 6 }} />
    </div>
    {/* Actual input */}
    <input
      type="text"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder="0.0"
      className="w-full bg-transparent outline-none border-0 font-switzer font-medium text-[12px] text-white placeholder:text-[rgba(255,255,255,0.3)]"
      style={{ lineHeight: "18px", paddingLeft: 8, paddingRight: 4, height: "100%" }}
    />
  </div>
);

// Quick Buy Setup modal (Figma node 39137-34831)
const QuickBuySetup = ({
  onClose,
}: {
  onClose?: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState(QUICK_BUY_ROWS.map((r) => r.value));
  const [walletIdxs, setWalletIdxs] = useState([0, 0, 0, 0]);
  const [presetIdxs, setPresetIdxs] = useState([0, 0, 0, 0]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose?.();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute flex flex-col gap-[2px] rounded-[8px]"
      style={{
        top: "calc(100% + 6px)",
        right: 0,
        width: 310,
        background: "rgba(38,38,38,0.92)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.10)",
        boxShadow: "0px 5px 11px rgba(0,0,0,0.34), 0px 20px 20px rgba(0,0,0,0.30), 0px 45px 27px rgba(0,0,0,0.18), 0px 80px 32px rgba(0,0,0,0.05)",
        zIndex: 100,
        overflow: "visible",
      }}
    >
      {/* Header */}
      <div className="flex flex-col gap-3 p-2">
        {/* Title row */}
        <div className="flex items-center gap-[6px]">
          <IconZap className="size-4" />
          <span className="font-switzer font-medium text-[12px] uppercase text-white" style={{ lineHeight: "18px" }}>
            Quick buy setup
          </span>
        </div>

        {/* Input rows */}
        <div className="flex flex-col gap-3">
          {QUICK_BUY_ROWS.map((row, i) => (
            <div key={i} className="flex items-center gap-[4px]">
              {/* Floating-label input */}
              <FloatingLabelInput
                label={row.label}
                value={values[i]}
                onChange={(v) => setValues((prev) => prev.map((x, j) => j === i ? v : x))}
              />

              {/* Wallet dropdown */}
              <WalletDropdown
                selectedIdx={walletIdxs[i]}
                onSelect={(idx) => setWalletIdxs((prev) => prev.map((x, j) => j === i ? idx : x))}
              />

              {/* Preset (lightning) dropdown */}
              <PresetDropdown
                selectedIdx={presetIdxs[i]}
                onSelect={(idx) => setPresetIdxs((prev) => prev.map((x, j) => j === i ? idx : x))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Reset button */}
      <div className="p-1 w-full">
        <button
          className="w-full flex items-center justify-center rounded-[6px] font-switzer font-semibold text-[12px] uppercase text-white cursor-pointer"
          style={{ height: 24, background: "transparent", border: "none", outline: "none", letterSpacing: "0.02em", lineHeight: "18px" }}
          onClick={onClose}
        >
          RESET
        </button>
      </div>
    </div>
  );
};

const CopyCaWidget = ({
  copyToken = "ROBOT",
  quickBuyAmount = "21.2",
  chain,
  tokenImageUrl,
  state = "default",
}: {
  copyToken?: string;
  quickBuyAmount?: string;
  chain?: string;
  tokenImageUrl?: string;
  state?: CopyCaState;
}) => {
  const [hover, setHover] = useState<"settings" | "amount" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const effectiveState: CopyCaState =
    settingsOpen ? "settings-hover"
    : hover === "settings" ? "settings-hover"
    : hover === "amount"   ? "quick-buy"
    : state;

  if (effectiveState === "no-ca") {
    return (
      <div
        className="flex items-center gap-1 rounded-[6px] px-2 py-1 shrink-0"
        style={{ border: "1px solid #474747", height: 24 }}
      >
        <span className="font-switzer font-medium text-[10px] uppercase text-[#d9d9d9]" style={{ letterSpacing: "0.04em", lineHeight: "12px" }}>
          No CA Copied
        </span>
        <img src={CLIPBOARD_IMG} alt="" style={{ width: 16, height: 16 }} />
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <div
        className="flex items-center rounded-[6px] overflow-hidden"
        style={{ border: "1px solid #474747", height: 24 }}
      >
        {/* Token section */}
        <div className="flex items-center gap-1 p-1">
          {tokenImageUrl && (
            <div className="shrink-0 rounded-[4px] overflow-hidden" style={{ width: 16, height: 16 }}>
              <img src={tokenImageUrl} alt="" style={{ width: 16, height: 16, objectFit: "cover" }} />
            </div>
          )}
          <span
            className="font-switzer font-medium text-[10px] uppercase text-[#d9d9d9]"
            style={{ letterSpacing: "0.04em", lineHeight: "12px" }}
          >
            {copyToken}
          </span>
        </div>

        {/* Settings section */}
        <div
          className="flex items-center justify-center self-stretch px-1.5 cursor-pointer transition-colors"
          style={{
            borderLeft: "1px solid #474747",
            borderRight: "1px solid #474747",
            background: effectiveState === "settings-hover" ? "rgba(255,255,255,0.10)" : "transparent",
          }}
          onMouseEnter={() => setHover("settings")}
          onMouseLeave={() => setHover(null)}
          onClick={() => setSettingsOpen((v) => !v)}
        >
          <img
            src={effectiveState === "settings-hover" ? SETTINGS_HOVER_IMG : SETTINGS_IMG}
            alt=""
            style={{ width: 16, height: 16 }}
          />
        </div>

        {/* Amount section */}
        <div
          className="flex items-center gap-[2px] pl-1.5 pr-1 self-stretch cursor-pointer transition-colors"
          style={{
            background: effectiveState === "quick-buy" ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)",
          }}
          onMouseEnter={() => setHover("amount")}
          onMouseLeave={() => setHover(null)}
        >
          <span className="font-switzer font-medium text-[12px] uppercase text-[#d9d9d9]" style={{ lineHeight: "18px" }}>
            {quickBuyAmount}
          </span>
          <IconChainSOL className="size-3" />
        </div>
      </div>

      {/* Quick Buy Setup modal */}
      {settingsOpen && (
        <QuickBuySetup onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  );
};

// ─── Component ───────────────────────────────
const Header = forwardRef<HTMLElement, HeaderProps>(
  (
    {
      activeNav,
      onNavChange,
      loggedIn = false,
      ctaLabel = "Login",
      onCtaClick,
      chain = "SOL",
      balance = "21.22",
      wallets = "1, 4, 6",
      notifCount = 3,
      avatarUrl,
      copyToken = "ROBOT",
      quickBuyAmount = "21.2",
      searchValue = "",
      onSearchChange,
      className,
    },
    ref
  ) => {

    return (
      <header
        ref={ref}
        className={cn("relative w-full bg-[#101010] flex items-center justify-between px-2 pt-[6px] pb-1", className)}
        style={{ height: 50, overflow: "visible" }}
      >
        {/* ── Top gradient border ── */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] pointer-events-none"
          style={{ background: "linear-gradient(90deg, #00FFA3 0%, #DC1FFF 100%)", zIndex: 0 }}
        />

        {/* ── Left: Logo + Nav ── */}
        <div className="flex items-center gap-6 h-full shrink-0" style={{ position: "relative", zIndex: 1 }}>

          {/* Logo — 71×48 SVG includes mascot + BETA badge, scaled to fit header */}
          <div className="relative flex items-center shrink-0" style={{ width: 60, height: 40 }}>
            <img
              src="/Icons/logo.svg"
              alt="Bananagun"
              style={{ width: 60, height: 40, position: "absolute", top: 2, left: 0 }}
            />
          </div>

          {/* Nav links — no border, no stroke, just bg on hover/active */}
          <nav className="flex items-center gap-[2px]">
            {DEFAULT_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavChange?.(item.id)}
                  className={cn(
                    "flex items-center justify-center px-4 py-2 rounded-[6px] font-switzer font-medium transition-colors duration-150 cursor-pointer border-0 outline-none",
                    "text-[14px] leading-[18px]",
                    isActive
                      ? "text-[#ffce4f]"
                      : "text-[#eae8e1] hover:bg-[rgba(255,255,255,0.06)]",
                  )}
                  style={isActive ? { background: "rgba(255,206,79,0.20)" } : { background: "transparent" }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ── Center: Search ── */}
        <SearchBar
          value={searchValue}
          onChange={onSearchChange}
        />

        {/* ── Right ── */}
        <div className="flex items-center gap-1 shrink-0">
          {loggedIn ? (
            <>
              {/* CopyCA widget */}
              <CopyCaWidget
                copyToken={copyToken}
                quickBuyAmount={quickBuyAmount}
                chain={chain}
                tokenImageUrl="https://www.figma.com/api/mcp/asset/bfe3b09b-92a8-405c-b666-3aed6465b298"
              />

              {/* Separator area: Bell + Layout */}
              <div className="flex items-center h-full">
                <div className="flex items-center gap-[2px] h-full">
                  {/* Bell with badge */}
                  <div className="relative flex items-center justify-center rounded-[6px] size-[40px] cursor-pointer hover:bg-[rgba(255,255,255,0.06)] transition-colors">
                    <IconBell className="size-5" />
                    {notifCount > 0 && (
                      <span
                        className="absolute flex items-center justify-center bg-[#ffce4f] border border-black rounded-[4px]"
                        style={{ top: 4, right: 6, width: 12, minHeight: 10, fontSize: 9, fontWeight: 500, color: "#000", letterSpacing: "0.04em", lineHeight: "12px" }}
                      >
                        {notifCount}
                      </span>
                    )}
                  </div>

                  {/* Vertical divider */}
                  <div className="w-px self-stretch" style={{ background: "rgba(255,255,255,0.08)" }} />

                  {/* Layout icon */}
                  <div className="flex items-center justify-center rounded-[6px] size-[40px] cursor-pointer hover:bg-[rgba(255,255,255,0.06)] transition-colors">
                    <IconLayout className="size-5" />
                  </div>
                </div>
              </div>

              {/* Wallet badge + avatar */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Wallet badge */}
                <div
                  className="flex items-center rounded-[6px] shrink-0"
                  style={{ border: "1px solid #474747", height: 24 }}
                >
                  {/* Wallet icon + numbers */}
                  <div className="flex items-center gap-[2px] px-1">
                    <IconWallet className="size-3" />
                    <span
                      className="font-switzer font-medium text-[12px] uppercase text-center"
                      style={{ color: "#ffe295", lineHeight: "18px" }}
                    >
                      {wallets}
                    </span>
                  </div>
                  {/* Separator */}
                  <div className="w-px self-stretch" style={{ background: "#474747" }} />
                  {/* Balance + chain */}
                  <div className="flex items-center gap-[2px] justify-center px-1" style={{ width: 64 }}>
                    <span className="font-switzer font-medium text-[12px] uppercase text-[#d9d9d9]" style={{ lineHeight: "18px" }}>
                      {balance}
                    </span>
                    <ChainIcon chain={chain} className="size-3" />
                  </div>
                </div>

                {/* Avatar + chevron */}
                <div className="flex items-center gap-[2px] cursor-pointer">
                  <div
                    className="rounded-[6px] overflow-hidden flex items-center justify-center bg-[#2a2a2a] shrink-0"
                    style={{ width: 32, height: 32 }}
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span style={{ fontSize: 16 }}>🐵</span>
                    )}
                  </div>
                  <IconChevronDown className="size-5" />
                </div>
              </div>
            </>
          ) : (
            /* Not logged in: CTA button */
            <button
              type="button"
              onClick={onCtaClick}
              className="flex items-center justify-center px-4 rounded-[6px] font-switzer font-semibold text-[12px] uppercase cursor-pointer transition-opacity hover:opacity-80"
              style={{ height: 32, background: "#ffce4f", color: "#101010", letterSpacing: "0.04em", lineHeight: "18px" }}
            >
              {ctaLabel}
            </button>
          )}
        </div>
      </header>
    );
  }
);

Header.displayName = "Header";
export { Header };
