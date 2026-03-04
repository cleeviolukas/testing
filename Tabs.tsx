/**
 * Tabs – Bananagun Design System
 *
 * Figma source : Bananagun Style Guide → Tabs
 * Figma node   : 16:399 / 16542:18568
 * Built on     : @radix-ui/react-tabs
 *
 * ─── Anatomy ──────────────────────────────────────────────────────────────
 *
 *  <Tabs defaultValue="tab1" type="primary" size="md">
 *    <TabsList>
 *      <TabsTrigger value="tab1">Markets</TabsTrigger>
 *      <TabsTrigger value="tab2" label="12">Portfolio</TabsTrigger>
 *    </TabsList>
 *    <TabsContent value="tab1">…</TabsContent>
 *    <TabsContent value="tab2">…</TabsContent>
 *  </Tabs>
 *
 * ─── Token mapping ────────────────────────────────────────────────────────
 *
 *  alpha-10   = rgba(255,255,255,0.10) — container border / active bg
 *  alpha-5    = rgba(255,255,255,0.05) — hover bg
 *  alpha-dark-50 = rgba(21,20,20,0.5) — dark type container bg
 *  brand      = #FFCE4F               — focus ring
 *  fg-white   = #FFFFFF               — active text
 *  radius-sm  = 6px                   — rounded-sm
 *
 * ─── Types ────────────────────────────────────────────────────────────────
 *
 *  type  → container visual style
 *    "primary"  border kolem celého list containeru
 *    "ghost"    bez borderu, průhledný bg
 *    "dark"     tmavý poloprůhledný bg (alpha-dark-50)
 *    "line"     klasický underline styl (spodní border)
 *
 *  size  → výška tabů
 *    "xs" → 20px   "sm" → 24px   "md" → 32px   "lg" → 40px
 */

"use client";

import * as RadixTabs from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Context – sdílí type + size mezi List a Trigger ─────────────────────

type TabsContextValue = {
  type: "primary" | "ghost" | "dark" | "line";
  size: "xs" | "sm" | "md" | "lg";
};

const TabsContext = createContext<TabsContextValue>({
  type: "primary",
  size: "md",
});

// ─── TabsList variants ────────────────────────────────────────────────────

const listVariants = cva(
  "inline-flex items-center gap-1 rounded-sm p-1",
  {
    variants: {
      type: {
        primary: "border border-alpha-10",
        ghost:   "bg-transparent",
        dark:    "bg-alpha-dark-50",
        line:    "gap-0 p-0 rounded-none border-none",
      },
    },
    defaultVariants: { type: "primary" },
  }
);

// ─── TabsTrigger variants ─────────────────────────────────────────────────

const triggerVariants = cva(
  [
    "relative inline-flex flex-1 items-center justify-center gap-2",
    "rounded-sm font-switzer font-semibold uppercase tracking-wide",
    "transition-all duration-150 select-none outline-none",
    // Unactive state — transparent border prevents layout shift on activation
    "text-alpha-30 border border-transparent",
    // Hover — mirrors ghost button hover
    "hover:bg-alpha-5 hover:text-alpha-50",
    // Focus ring
    "focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-0",
    // Active state via Radix data attr
    "data-[state=active]:text-fg-white",
    "data-[state=active]:bg-alpha-10",
    "data-[state=active]:border-alpha-10",
  ],
  {
    variants: {
      size: {
        xs: "h-5  px-2 text-tiny",
        sm: "h-6  px-3 text-[11px] leading-[14px]",
        md: "h-8  px-4 text-xxs",
        lg: "h-10 px-6 text-xs",
      },
      type: {
        primary: "",
        ghost:   "",
        dark:    "",
        // Line type overrides – underline instead of bg fill
        line: [
          "rounded-none px-2",
          "border-b border-alpha-10 data-[state=active]:border-fg-white",
          "data-[state=active]:bg-transparent data-[state=active]:border-0",
          "data-[state=active]:border-b data-[state=active]:border-fg-white",
        ],
      },
    },
    defaultVariants: { size: "md", type: "primary" },
  }
);

// ─── Subcomponents ────────────────────────────────────────────────────────

/** Wrapper – accepts `type` and `size` and passes them via context */
export interface TabsProps
  extends React.ComponentPropsWithoutRef<typeof RadixTabs.Root>,
    TabsContextValue {}

function Tabs({ type = "primary", size = "md", className, children, ...props }: TabsProps) {
  return (
    <TabsContext.Provider value={{ type, size }}>
      <RadixTabs.Root className={cn("w-full", className)} {...props}>
        {children}
      </RadixTabs.Root>
    </TabsContext.Provider>
  );
}

/** List container */
function TabsList({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixTabs.List>) {
  const { type } = useContext(TabsContext);
  return (
    <RadixTabs.List
      className={cn(listVariants({ type }), className)}
      {...props}
    >
      {children}
    </RadixTabs.List>
  );
}

/** Individual tab trigger
 *
 * @prop label – volitelný badge text vedle labelu (např. počet notifikací)
 */
export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof RadixTabs.Trigger> {
  label?: string;
}

function TabsTrigger({ className, children, label, ...props }: TabsTriggerProps) {
  const { type, size } = useContext(TabsContext);
  return (
    <RadixTabs.Trigger
      className={cn(triggerVariants({ type, size }), className)}
      {...props}
    >
      {children}
      {label && (
        <span
          className={cn(
            // Badge pill next to tab text
            "inline-flex items-center rounded-full border px-2 py-0.5",
            "text-tiny font-medium",
            // Default (unactive) badge style
            "border-alpha-10 bg-alpha-10 text-alpha-70",
            // Active badge style – brand tint
            "group-data-[state=active]:border-brand group-data-[state=active]:bg-brand/10 group-data-[state=active]:text-brand",
          )}
        >
          {label}
        </span>
      )}
    </RadixTabs.Trigger>
  );
}

/** Tab panel content */
function TabsContent({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={cn(
        "mt-2 outline-none",
        "focus-visible:ring-2 focus-visible:ring-brand/60",
        className
      )}
      {...props}
    />
  );
}

// ─── Display names ────────────────────────────────────────────────────────

Tabs.displayName        = "Tabs";
TabsList.displayName    = "TabsList";
TabsTrigger.displayName = "TabsTrigger";
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
