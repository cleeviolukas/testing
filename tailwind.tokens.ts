/**
 * Bananagun Design System — Tailwind Token Extension
 *
 * Merge into your tailwind.config.ts:
 *
 *   import { bananagunTokens } from '@/design-system/tailwind.tokens'
 *
 *   export default {
 *     theme: {
 *       extend: {
 *         ...bananagunTokens,
 *       },
 *     },
 *   }
 *
 * All values reference CSS custom properties defined in tokens.css,
 * so changing a value in tokens.css automatically updates every
 * Tailwind utility that uses it.
 */

export const bananagunTokens = {
  // ── Font families ────────────────────────────────────────────────────────
  fontFamily: {
    switzer: ['var(--font-ui)', 'sans-serif'],
    logo:    ['var(--font-logo)', 'sans-serif'],
  },

  // ── Colors ───────────────────────────────────────────────────────────────
  colors: {
    // Brand
    brand: {
      DEFAULT: 'var(--color-brand)',
      hover:   'var(--color-brand-hover)',
      active:  'var(--color-brand-active)',
    },

    // Backgrounds
    bg: {
      primary:   'var(--color-bg-primary)',
      secondary: 'var(--color-bg-secondary)',
    },

    // Foreground (icons, decorative text)
    fg: {
      primary:   'var(--color-fg-primary)',
      secondary: 'var(--color-fg-secondary)',
      brand:     'var(--color-fg-brand)',
      success:   'var(--color-fg-success)',
      error:     'var(--color-fg-error)',
      'error-border': 'var(--color-fg-error-secondary)',
      white:     'var(--color-fg-white)',
    },

    // Semantic text
    text: {
      primary:   'var(--color-text-primary)',
      secondary: 'var(--color-text-secondary)',
      tertiary:  'var(--color-text-tertiary)',
    },

    // Borders
    border: {
      DEFAULT:   'var(--color-border-primary)',
      primary:   'var(--color-border-primary)',
      input:     'var(--color-border-input)',
      'input-hover': 'var(--color-border-input-hover)',
    },

    // Alpha white overlays (used for component surfaces)
    alpha: {
      5:   'var(--color-alpha-5)',
      10:  'var(--color-alpha-10)',
      15:  'var(--color-alpha-15)',
      20:  'var(--color-alpha-20)',
      30:  'var(--color-alpha-30)',
      50:  'var(--color-alpha-50)',
      70:  'var(--color-alpha-70)',
      80:  'var(--color-alpha-80)',
      100: 'var(--color-alpha-100)',
    },

    // Alpha dark overlays
    'alpha-dark': {
      50:  'var(--color-alpha-dark-50)',
      100: 'var(--color-alpha-dark-100)',
    },

    // Gray utility (component surfaces)
    gray: {
      100: 'var(--color-gray-100)',
      300: 'var(--color-gray-300)',
      400: 'var(--color-gray-400)',
      600: 'var(--color-gray-600)',
    },

    // Semantic
    success: {
      DEFAULT: 'var(--color-success)',
      border:  'var(--color-success-border)',
    },
    error: {
      DEFAULT: 'var(--color-fg-error)',
      border:  'var(--color-fg-error-secondary)',
    },
  },

  // ── Font sizes ───────────────────────────────────────────────────────────
  // Each entry: [fontSize, { lineHeight, letterSpacing, fontWeight }]
  fontSize: {
    'tiny':    ['var(--text-tiny)',    { lineHeight: 'var(--leading-tight)',   letterSpacing: 'var(--tracking-wide)' }],
    'xxs':     ['var(--text-xxs)',     { lineHeight: 'var(--leading-normal)' }],
    'xs':      ['var(--text-xs)',      { lineHeight: 'var(--leading-normal)' }],
    'sm':      ['var(--text-sm)',      { lineHeight: 'var(--leading-relaxed)' }],
    'xl-text': ['var(--text-xl)',      { lineHeight: 'var(--leading-loose)' }],
    'display': ['var(--text-display)', { lineHeight: 'var(--leading-display)' }],
  },

  // ── Letter spacing ───────────────────────────────────────────────────────
  letterSpacing: {
    normal:   'var(--tracking-normal)',
    tight:    'var(--tracking-tight)',
    tighter:  'var(--tracking-tighter)',
    wide:     'var(--tracking-wide)',
  },

  // ── Spacing (if you want to use token names) ─────────────────────────────
  // These shadow the default Tailwind scale — keep commented unless needed
  // spacing: {
  //   'xxs': 'var(--space-xxs)',  // 2px
  //   'xs':  'var(--space-xs)',   // 4px
  //   'sm':  'var(--space-sm)',   // 6px
  //   'md':  'var(--space-md)',   // 8px
  //   'lg':  'var(--space-lg)',   // 12px
  //   'xl':  'var(--space-xl)',   // 16px
  // },

  // ── Border radius ────────────────────────────────────────────────────────
  borderRadius: {
    'xxs':  'var(--radius-xxs)',
    'xs':   'var(--radius-xs)',
    'sm':   'var(--radius-sm)',
    'md':   'var(--radius-md)',
    '3xl':  'var(--radius-3xl)',
    'full': 'var(--radius-full)',
  },

  // ── Box shadows ──────────────────────────────────────────────────────────
  boxShadow: {
    'sm':   'var(--shadow-sm)',
    'blur': 'var(--shadow-blur)',
  },
} as const;

// ── Typography style helpers ─────────────────────────────────────────────────
//
// Pre-built class combinations for each Figma text style.
// Use these in components via cn() to keep text styles in sync:
//
//   import { textStyle } from '@/design-system/tailwind.tokens'
//   <p className={cn(textStyle.xxsMedium, 'text-fg-secondary')}>…</p>
//

export const textStyle = {
  // ── Display ────────────────────────────────────────────────────────────
  displayXlSemibold:  'font-switzer font-semibold  text-display leading-[72px]  tracking-normal',

  // ── Body ───────────────────────────────────────────────────────────────
  xlRegular:          'font-switzer font-normal    text-xl-text leading-[30px]  tracking-normal',
  smRegular:          'font-switzer font-normal    text-sm      leading-[24px]  tracking-normal',

  // xs — 14px
  xsMedium:           'font-switzer font-medium    text-xs      leading-[18px]  tracking-normal',
  xsRegular:          'font-switzer font-normal    text-xs      leading-[18px]  tracking-tighter',

  // xxs — 12px
  xxsSemibold:        'font-switzer font-semibold  text-xxs     leading-[18px]  tracking-normal',
  xxsMedium:          'font-switzer font-medium    text-xxs     leading-[18px]  tracking-normal',
  xxsRegular:         'font-switzer font-normal    text-xxs     leading-[18px]  tracking-tight',

  // tiny — 10px  (always uppercase in UI)
  tinySemibold:       'font-switzer font-semibold  text-tiny    leading-[12px]  tracking-wide uppercase',
  tinyMedium:         'font-switzer font-medium    text-tiny    leading-[12px]  tracking-wide uppercase',
  tinyRegular:        'font-switzer font-normal    text-tiny    leading-[12px]  tracking-wide uppercase',
} as const;

export type TextStyle = keyof typeof textStyle;
