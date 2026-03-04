# Bananagun Component Guide
> Toto je živý dokument. Při každé nové komponentě přidej sekci níže.
> **Vždy přilož tento soubor do kontextu při generování nových features.**

---

## Tech Stack
- **Framework**: Next.js (React)
- **Styling**: Tailwind CSS
- **Primitives**: Radix UI
- **Font**: Switzer Variable (semibold pro UI elementy)
- **Figma**: `Umu26LN7p8AVA5L7K64Hhf` (Bananagun Style Guide)

---

## Design Tokens (časté hodnoty)

| Token                      | Hodnota                    | Použití                        |
|---------------------------|---------------------------|-------------------------------|
| `--radius-sm`             | `6px`                     | Buttony, inputy                |
| `--spacing-md`            | `8px`                     | Gap uvnitř komponent          |
| `--spacing-3xl`           | `24px`                    | Padding X u lg buttonu        |
| `--color-brand`           | `#FFCE4F`                 | Primary akce, highlighty      |
| `--alpha-black-10`        | `rgba(255,255,255,0.10)`  | Secondary bg a border         |
| `--alpha-black-15`        | `rgba(255,255,255,0.15)`  | Tertiary border               |
| `--alpha-black-100`       | `white`                   | Texty na tmavém pozadí        |

---

## Komponenty

### Button
**Soubor**: `components/Button.tsx`  
**Figma node**: `3287-427074`  
**Závislosti**: `class-variance-authority`, `cn` util

#### Props
| Prop           | Typ                                        | Default      | Popis                              |
|----------------|-------------------------------------------|--------------|------------------------------------|
| `hierarchy`    | `primary \| secondary \| tertiary \| ghost` | `primary`    | Vizuální váha tlačítka             |
| `size`         | `xs \| sm \| md \| lg`                    | `md`         | Velikost (výška: 20/24/32/40px)   |
| `iconLeading`  | `ReactNode`                               | –            | Ikona vlevo od textu              |
| `iconTrailing` | `ReactNode`                               | –            | Ikona vpravo od textu             |
| `iconOnly`     | `boolean`                                 | `false`      | Čtvercový button bez textu        |
| `badge`        | `boolean`                                 | `false`      | Notification dot (žlutá tečka)    |
| `disabled`     | `boolean`                                 | `false`      | Vizuálně zšedí, deaktivuje klik  |

#### Kdy použít kterou hierarchii
- **Primary** → hlavní CTA na stránce (max 1–2 na viewport). Žlutý fill `#FFCE4F`, tmavý text.
- **Secondary** → sekundární akce vedle primary. Poloprůhledný bílý bg + border.
- **Tertiary** → nízká priorita, v toolbarech a filtrech. Pouze border, žádný bg.
- **Ghost** → inline akce, v tabulkách, listech. Žádný border ani bg.

#### Příklady použití
```tsx
// Hlavní CTA
<Button hierarchy="primary" size="lg">Buy Now</Button>

// S ikonami
<Button hierarchy="primary" size="md" iconLeading={<ArrowUpIcon />}>
  Send
</Button>

// Icon-only (toolbar)
<Button hierarchy="ghost" size="sm" iconOnly iconLeading={<SettingsIcon />} />

// Se badge notifikací
<Button hierarchy="secondary" size="md" badge>
  Alerts
</Button>

// Disabled
<Button hierarchy="primary" disabled>Processing...</Button>
```

#### Velikostní reference
| Size | Výška | Font    | Px    | Icon   |
|------|-------|---------|-------|--------|
| xs   | 20px  | 11px    | 12px  | 14px   |
| sm   | 24px  | 12px    | 16px  | 16px   |
| md   | 32px  | 12px    | 20px  | 16px   |
| lg   | 40px  | 14px    | 24px  | 16px   |

#### Stavy (handled automaticky přes CSS)
- `Default` → base styles
- `Hover` → lehčí/tmavší bg podle hierarchie
- `Active` → stisk (ještě tmavší)
- `Disabled` → `opacity-40`, `pointer-events-none`

---

## Tailwind config přidej
```js
// tailwind.config.ts
theme: {
  extend: {
    fontFamily: {
      switzer: ['Switzer Variable', 'sans-serif'],
    },
    colors: {
      brand: '#FFCE4F',
      'brand-hover': '#FFD966',
      'brand-active': '#E6B800',
    },
    borderRadius: {
      sm: '6px',
    },
  }
}
```

---

### Tabs
**Soubor**: `components/Tabs.tsx`  
**Figma node**: `16:399` / `16542:18568`  
**Závislosti**: `@radix-ui/react-tabs`, `class-variance-authority`

Komponenta je postavena na Radix UI Tabs primitive – accessibility a keyboard navigation je automatická.

#### Subkomponenty
| Komponenta      | Popis                                              |
|-----------------|----------------------------------------------------|
| `<Tabs>`        | Root wrapper, přijímá `type` a `size`             |
| `<TabsList>`    | Kontejner pro triggery                            |
| `<TabsTrigger>` | Jednotlivý tab, prop `label` pro badge text       |
| `<TabsContent>` | Panel obsahu pro daný tab                         |

#### Props – `<Tabs>`
| Prop    | Typ                                   | Default     | Popis                          |
|---------|--------------------------------------|-------------|-------------------------------|
| `type`  | `primary \| ghost \| dark \| line`   | `primary`   | Vizuální styl kontejneru      |
| `size`  | `xs \| sm \| md \| lg`              | `md`        | Výška tabů (20/24/32/40px)    |

#### Props – `<TabsTrigger>`
| Prop    | Typ      | Popis                                      |
|---------|----------|--------------------------------------------|
| `value` | `string` | Identifikátor (musí matchovat TabsContent) |
| `label` | `string` | Volitelný badge text vedle labelu          |

#### Kdy použít který typ
- **primary** → sekce s jasně oddělenou navigací (dashboard tabs, trade panel)
- **ghost** → tab navigace bez vizuálního rámce, na světlém nebo neutrálním bg
- **dark** → na kartách nebo panelech kde je potřeba kontrast s tmavým bg
- **line** → kompaktní navigace, filtry, subkategorie (underline styl)

#### Příklady použití
```tsx
// Základní primary tabs
<Tabs defaultValue="markets" type="primary" size="md">
  <TabsList>
    <TabsTrigger value="markets">Markets</TabsTrigger>
    <TabsTrigger value="portfolio" label="3">Portfolio</TabsTrigger>
    <TabsTrigger value="history">History</TabsTrigger>
  </TabsList>
  <TabsContent value="markets"><MarketsList /></TabsContent>
  <TabsContent value="portfolio"><PortfolioView /></TabsContent>
  <TabsContent value="history"><TradeHistory /></TabsContent>
</Tabs>

// Line tabs – např. filtry v tabulce
<Tabs defaultValue="all" type="line" size="xs">
  <TabsList>
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="gainers">Gainers</TabsTrigger>
    <TabsTrigger value="losers">Losers</TabsTrigger>
  </TabsList>
</Tabs>

// Dark tabs – na tmavé kartě
<Tabs defaultValue="chart" type="dark" size="sm">
  <TabsList>
    <TabsTrigger value="chart">Chart</TabsTrigger>
    <TabsTrigger value="orderbook">Order Book</TabsTrigger>
  </TabsList>
</Tabs>
```

#### Tailwind config – doplň
```js
// tailwind.config.ts (již přidáno pro Button, jen připomenutí)
// font-switzer a barva brand jsou potřeba i pro Tabs
```

#### Instalace závislosti
```bash
npm install @radix-ui/react-tabs
```

---

---

### Badge
**Soubor**: `components/Badge.tsx`
**Figma node**: `16546-42464`
**Závislosti**: `class-variance-authority`, `cn` util

#### Props
| Prop       | Typ                                                              | Default     | Popis                                              |
|------------|------------------------------------------------------------------|-------------|----------------------------------------------------|
| `type`     | `primary \| secondary \| blur`                                  | `primary`   | Vizuální styl — brand, bílý, nebo blur             |
| `size`     | `sm \| md \| lg`                                                | `md`        | Velikost (16/20/24px výška u default)             |
| `variant`  | `default \| token \| wallet \| chain \| label \| category`     | `default`   | Obsah a tvar badge                                 |
| `icon`     | `string \| ReactNode`                                           | –           | URL obrázku (token/chain) nebo ikona (wallet)      |
| `icons`    | `ReactNode[]`                                                   | –           | Pole ikon pro label/category varianty             |
| `children` | `ReactNode`                                                     | –           | Text — používá se v default/token/wallet/chain    |

#### Varianty (variant)
- **default** → jen text, pill tvar (`rounded-full`)
- **token** → obrázek tokenu v malém rámečku + text, `rounded-[6px]`
- **wallet** → emoji/ikona v rámečku + text, `rounded-[6px]`
- **chain** → logo chainu v kulatém rámečku + text, pill tvar
- **label** → řada emoji/ikon bez textu, `rounded-[4px]`
- **category** → řada bookmark ikon bez textu, `rounded-[4px]`

#### Typy (type)
- **primary** → brand žlutá border + 10% brand bg, žlutý text
- **secondary** → `white/10` border + bg, `white/70` text
- **blur** → `backdrop-blur-[4px]`, tmavý poloprůhledný bg, stín

#### Příklady použití
```tsx
// Základní pill badge
<Badge type="primary" size="md">New</Badge>
<Badge type="secondary" size="sm">Trending</Badge>
<Badge type="blur" size="lg">Featured</Badge>

// Token badge s obrázkem
<Badge variant="token" type="primary" icon="/tokens/bonk.png">BONK</Badge>

// Wallet badge s emoji
<Badge variant="wallet" type="primary" icon="🔥">Hot</Badge>

// Chain badge
<Badge variant="chain" type="secondary" icon="/chains/solana.png">Solana</Badge>

// Label badge (emoji row)
<Badge variant="label" type="primary" icons={["🔥", "🔥", "🔥"]} />

// Category badge (ikony)
<Badge variant="category" type="primary" icons={[<BookmarkIcon />, <StarIcon />]} />
```

---

### ConfirmButton
**Soubor**: `components/ConfirmButton.tsx`
**Figma node**: `16756-5357`
**Závislosti**: `cn` util

Potvrzovací tlačítko pro buy/sell akce. Na mobilu slide-to-confirm, na desktopu klik s auto-resetem.

#### Props
| Prop               | Typ                          | Default     | Popis                                          |
|--------------------|------------------------------|-------------|-------------------------------------------------|
| `type`             | `buy \| sell`               | `buy`       | Zelený (buy) nebo červený (sell) styl          |
| `use`              | `mobile \| desktop \| quick`| `mobile`    | Mobile = slide, Desktop = klik, Quick = kompakt |
| `label`            | `string`                     | auto        | Text labelu (auto: "Swipe to buy" / "Confirm buy" / "1.00") |
| `completeLabel`    | `string`                     | auto        | Text po potvrzení ("Bought" / "Sold")          |
| `badge`            | `ReactNode`                  | –           | Badge content (token/chain ikona + text)       |
| `disabled`         | `boolean`                    | `false`     | Šedý disabled stav                             |
| `onConfirm`        | `() => void`                 | –           | Callback po potvrzení                          |
| `completeDuration` | `number`                     | `3000`      | Doba zobrazení complete stavu v ms (desktop/quick) |
| `slideThreshold`   | `number`                     | `0.85`      | Práh (0-1) pro mobilní slide potvrzení         |

#### Chování
- **Mobile** — Uživatel swipne thumb doprava. Po dosažení prahu (85%) se spustí `onConfirm` a zobrazí se stav "complete" (zůstane, dokud parent neresetuje).
- **Desktop** — Po kliknutí se zobrazí stav "complete" s check ikonou na ~3s a pak se automaticky vrátí do default stavu.
- **Quick** — Stejné jako desktop, ale kompaktnější layout.

#### Příklady použití
```tsx
// Mobile slide-to-confirm (buy)
<ConfirmButton
  type="buy"
  use="mobile"
  label="Swipe to buy"
  completeLabel="Bought"
  onConfirm={() => executeBuy()}
/>

// Desktop click (sell)
<ConfirmButton
  type="sell"
  use="desktop"
  label="Confirm sell"
  completeLabel="Sold"
  badge={<TokenBadge icon="/tokens/sol.png">SOL</TokenBadge>}
  onConfirm={() => executeSell()}
/>

// Quick buy button
<ConfirmButton
  type="buy"
  use="quick"
  label="1.00"
  badge={<ChainIcon />}
  onConfirm={() => quickBuy(1)}
/>

// Disabled
<ConfirmButton type="buy" use="mobile" disabled />
```

#### Velikostní reference
| Use     | Výška | Font    | Popis                           |
|---------|-------|---------|---------------------------------|
| mobile  | 40px  | 12px    | Plná šířka, slide thumb 32x32  |
| desktop | 32px  | 14px    | Plná šířka, click-to-confirm   |
| quick   | 32px  | 10px    | Auto šířka, kompaktní          |

#### Barvy
| Type | Border                     | Gradient (start)              | Check ikona |
|------|----------------------------|-------------------------------|-------------|
| buy  | `rgba(62,214,158,0.4)`    | `rgba(0,255,163,0.25)`       | `#3ED69E`   |
| sell | `rgba(255,75,96,0.4)`     | `rgba(255,102,120,0.25)`     | `#FF4B60`   |

Vnitřní elementy (thumb, complete button, badge) používají `alpha-black-10` (`rgba(255,255,255,0.1)`) pro bg i border.

---

*Další komponenty budou přidány postupně: Input, Card, Modal...*
