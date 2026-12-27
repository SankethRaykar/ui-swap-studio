export type AssetSource =
  | 'Uiverse'
  | 'shadcn/ui'
  | 'Aceternity'
  | 'Magic UI'
  | 'Flowbite'
  | 'DaisyUI'
  | 'Lucide'
  | 'Google Fonts'
  | 'Studio'

export type SlotKind = 'button' | 'icon' | 'heading' | 'card' | 'badge'

export type OutputMode = 'modern' | 'legacy'

export type WorkspaceView = 'visual' | 'split' | 'code'

export type ViewportPreset = 'desktop' | 'tablet' | 'mobile'

export type AssetTab = 'buttons' | 'icons' | 'fonts' | 'themes' | 'cards'

export type RightTab = 'inspector' | 'review' | 'transpiler'

export interface ButtonAsset {
  id: string
  kind: 'button'
  name: string
  source: AssetSource
  tags: string[]
  description: string
  /** Outer wrapper class(es) applied to the element */
  className: string
  /** Inner HTML template with optional {{LABEL}} and {{ICON}} placeholders */
  innerHtmlTemplate: string
  /** Complete standalone snippet for Asset Hub preview */
  previewHtml: string
  /** Scoped CSS using unique class prefix `.uis-btn-*` */
  css: string
  previewBg: 'dark' | 'light'
}

export interface IconAsset {
  id: string
  kind: 'icon'
  name: string
  source: AssetSource
  tags: string[]
  svg: string
}

export interface FontAsset {
  id: string
  kind: 'font'
  name: string
  source: AssetSource
  headingFamily: string
  bodyFamily: string
  googleFontsUrl: string
  legacyFallbackHeading: string
  legacyFallbackBody: string
  category: 'Sans' | 'Display' | 'Serif' | 'Mono' | 'Handwriting'
  sampleText: string
}

export interface ThemeTokens {
  bg: string
  surface: string
  surface2: string
  border: string
  text: string
  textMuted: string
  primary: string
  primaryText: string
  accent: string
  accent2: string
  success: string
  warning: string
  danger: string
}

export interface ThemeAsset {
  id: string
  kind: 'theme'
  name: string
  source: AssetSource
  description: string
  mode: 'dark' | 'light'
  tokens: ThemeTokens
}

export interface CardAsset {
  id: string
  kind: 'card'
  name: string
  source: AssetSource
  description: string
  className: string
  css: string
  previewBg: 'dark' | 'light'
}

export type DragAsset =
  | { type: 'button'; id: string }
  | { type: 'icon'; id: string }
  | { type: 'font'; id: string }
  | { type: 'theme'; id: string }
  | { type: 'card'; id: string }

export interface PreservedHook {
  slotId: string
  tag: string
  id?: string
  name?: string
  href?: string
  onclick?: string
  type?: string
  formAction?: string
  ariaLabel?: string
  originalText?: string
}

export interface SlotInfo {
  slotId: string
  kind: SlotKind
  tag: string
  text: string
  classes: string[]
  id?: string
  name?: string
  href?: string
  onclick?: string
  type?: string
  role?: string
  ariaLabel?: string
  title?: string
  dataAttrs: Record<string, string>
  appliedAssetId?: string
  appliedAssetSource?: string
  appliedAssetName?: string
  fontFamily?: string
  inlineStyle?: string
  borderRadius?: string
  padding?: string
  hasIcon?: boolean
}

export interface StudioPage {
  id: string
  filename: string
  title: string
  /** Original raw HTML imported/seeded (used for reset & hook verification) */
  originalHtml: string
  /** Current working HTML (with modern customizations applied) */
  html: string
  /** Baseline functional hooks extracted from originalHtml */
  originalHooks: PreservedHook[]
  /** Undo/redo history stacks storing HTML snapshots */
  past: string[]
  future: string[]
  /** Currently active theme & font IDs for quick display */
  activeThemeId?: string
  activeFontId?: string
  /** Timestamp of last edit */
  updatedAt: number
}

export interface SwapResult {
  html: string
  message: string
  changedSlotId?: string
}

export interface TranspileLogEntry {
  id: string
  type: 'var' | 'inline' | 'convert' | 'strip' | 'font' | 'layout' | 'info'
  selector?: string
  property?: string
  from?: string
  to?: string
  note: string
}

export interface TranspileReport {
  html: string
  inlineDeclarationsWritten: number
  cssVariablesResolved: number
  propertiesStripped: number
  propertiesConverted: number
  googleFontsSimplified: number
  mediaRulesLogged: number
  keyframesRemoved: number
  sourceBytes: number
  outputBytes: number
  compatibilityScore: number
  logs: TranspileLogEntry[]
}

export type ReviewSeverity = 'pass' | 'warn' | 'fail'

export type ReviewCategory =
  | 'Structure & HTML'
  | 'Preserved Hooks'
  | 'Accessibility'
  | 'Legacy / Flash Compat'

export interface ReviewFinding {
  id: string
  category: ReviewCategory
  severity: ReviewSeverity
  title: string
  detail: string
  selector?: string
  fixable?: boolean
  fixActionId?: string
}

export interface ReviewReport {
  score: number
  passCount: number
  warnCount: number
  failCount: number
  fixableCount: number
  findings: ReviewFinding[]
  mode: OutputMode
  checkedAt: number
}

export interface ToastMessage {
  id: string
  type: 'success' | 'info' | 'warning' | 'error'
  text: string
}
