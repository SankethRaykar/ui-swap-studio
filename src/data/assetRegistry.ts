import type {
  ButtonAsset,
  CardAsset,
  FontAsset,
  IconAsset,
  ThemeAsset,
} from '../types'
import { EXPANDED_FONT_ASSETS } from './fontCatalog'

export const BUTTON_ASSETS: ButtonAsset[] = [
  {
    id: 'btn-magic-shimmer',
    kind: 'button',
    name: 'Shimmer Beam',
    source: 'Magic UI',
    tags: ['glow', 'gradient', 'dark', 'cta', 'animated'],
    description: 'High-contrast obsidian CTA with animated indigo shimmer sweep.',
    className: 'uis-btn-magic-shimmer',
    innerHtmlTemplate: '<span class="uis-shimmer-sheen" aria-hidden="true"></span><span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-magic-shimmer"><span class="uis-shimmer-sheen" aria-hidden="true"></span><span class="uis-btn-inner">Get Started</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-magic-shimmer {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: 9999px;
  border: 1px solid rgba(129, 140, 248, 0.55);
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #4f46e5 100%);
  color: #f8fafc !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(79, 70, 229, 0.35), inset 0 1px 0 rgba(255,255,255,0.22);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.uis-btn-magic-shimmer .uis-btn-inner {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-magic-shimmer .uis-shimmer-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.28) 50%, transparent 75%);
  transform: translateX(-100%);
  transition: transform 0.65s ease;
  z-index: 1;
}
.uis-btn-magic-shimmer:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255,255,255,0.3);
}
.uis-btn-magic-shimmer:hover .uis-shimmer-sheen {
  transform: translateX(100%);
}
`.trim(),
  },
  {
    id: 'btn-uiverse-brutal',
    kind: 'button',
    name: 'Neo-Brutalist Pop',
    source: 'Uiverse',
    tags: ['brutalist', 'bold', 'yellow', 'hard-shadow'],
    description: 'Thick black border with punchy offset shadow that snaps on press.',
    className: 'uis-btn-uiverse-brutal',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-uiverse-brutal"><span class="uis-btn-inner">Launch Now</span></button>',
    previewBg: 'light',
    css: `
.uis-btn-uiverse-brutal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: 6px;
  border: 2.5px solid #09090b;
  background-color: #facc15;
  color: #09090b !important;
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 0.01em;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 4px 4px 0 #09090b;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.uis-btn-uiverse-brutal .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-uiverse-brutal:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 #09090b;
  background-color: #fde047;
}
.uis-btn-uiverse-brutal:active {
  transform: translate(3px, 3px);
  box-shadow: 1px 1px 0 #09090b;
}
`.trim(),
  },
  {
    id: 'btn-aceternity-neon',
    kind: 'button',
    name: 'Neon Aurora',
    source: 'Aceternity',
    tags: ['neon', 'gradient', 'cyan', 'purple', 'glow'],
    description: 'Glowing cyan-to-fuchsia border ring over a sleek dark core.',
    className: 'uis-btn-aceternity-neon',
    innerHtmlTemplate: '<span class="uis-btn-core">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-aceternity-neon"><span class="uis-btn-core">Explore AI</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-aceternity-neon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: 12px;
  border: 0;
  background: linear-gradient(120deg, #06b6d4, #6366f1, #d946ef);
  cursor: pointer;
  text-decoration: none;
  box-shadow: 0 0 22px rgba(99, 102, 241, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.uis-btn-aceternity-neon .uis-btn-core {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 10px;
  background-color: #090d16;
  color: #f8fafc !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  transition: background-color 0.2s ease;
}
.uis-btn-aceternity-neon:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 32px rgba(6, 182, 212, 0.55);
}
.uis-btn-aceternity-neon:hover .uis-btn-core {
  background-color: #111827;
}
`.trim(),
  },
  {
    id: 'btn-shadcn-solid',
    kind: 'button',
    name: 'Crisp Monochrome',
    source: 'shadcn/ui',
    tags: ['minimal', 'clean', 'enterprise', 'white'],
    description: 'Signature ultra-clean high-contrast button with subtle focus ring.',
    className: 'uis-btn-shadcn-solid',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-shadcn-solid"><span class="uis-btn-inner">Continue</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-shadcn-solid {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 8px;
  border: 1px solid #e4e4e7;
  background-color: #fafafa;
  color: #09090b !important;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.25;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  transition: background-color 0.15s ease, transform 0.15s ease;
}
.uis-btn-shadcn-solid .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-shadcn-solid:hover {
  background-color: #e4e4e7;
}
.uis-btn-shadcn-solid:active {
  transform: scale(0.98);
}
`.trim(),
  },
  {
    id: 'btn-shadcn-outline',
    kind: 'button',
    name: 'Pill Outline',
    source: 'shadcn/ui',
    tags: ['outline', 'secondary', 'ghost', 'pill'],
    description: 'Refined hairline pill button for secondary actions and toolbars.',
    className: 'uis-btn-shadcn-outline',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-shadcn-outline"><span class="uis-btn-inner">Learn More</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-shadcn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 9999px;
  border: 1.5px solid #475569;
  background-color: transparent;
  color: #e2e8f0 !important;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}
.uis-btn-shadcn-outline .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-shadcn-outline:hover {
  background-color: #1e293b;
  border-color: #94a3b8;
  color: #ffffff !important;
}
`.trim(),
  },
  {
    id: 'btn-uiverse-3d',
    kind: 'button',
    name: 'Magnetic 3D Push',
    source: 'Uiverse',
    tags: ['3d', 'tactile', 'indigo', 'game'],
    description: 'Chunky tactile push-button with deep bottom lip and spring click.',
    className: 'uis-btn-uiverse-3d',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-uiverse-3d"><span class="uis-btn-inner">Start Trial</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-uiverse-3d {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 24px;
  border-radius: 12px;
  border: 1px solid #818cf8;
  border-bottom: 4px solid #3730a3;
  background: linear-gradient(180deg, #6366f1 0%, #4f46e5 100%);
  color: #ffffff !important;
  font-weight: 700;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(79, 70, 229, 0.35);
  transition: transform 0.1s ease, border-bottom-width 0.1s ease, filter 0.15s ease;
}
.uis-btn-uiverse-3d .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-uiverse-3d:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}
.uis-btn-uiverse-3d:active {
  transform: translateY(3px);
  border-bottom-width: 1px;
}
`.trim(),
  },
  {
    id: 'btn-aceternity-glass',
    kind: 'button',
    name: 'Frosted Glass',
    source: 'Aceternity',
    tags: ['glass', 'blur', 'translucent', 'modern'],
    description: 'Translucent glassmorphic surface with bright specular edge.',
    className: 'uis-btn-aceternity-glass',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-aceternity-glass"><span class="uis-btn-inner">Live Demo</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-aceternity-glass {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #f8fafc !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition: background-color 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
}
.uis-btn-aceternity-glass .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-aceternity-glass:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.42);
  transform: translateY(-1px);
}
`.trim(),
  },
  {
    id: 'btn-flowbite-emerald',
    kind: 'button',
    name: 'Emerald Gradient',
    source: 'Flowbite',
    tags: ['green', 'emerald', 'saas', 'success'],
    description: 'Clean teal-to-emerald SaaS action button with soft glow.',
    className: 'uis-btn-flowbite-emerald',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-flowbite-emerald"><span class="uis-btn-inner">Upgrade Plan</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-flowbite-emerald {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: 10px;
  border: 1px solid #10b981;
  background: linear-gradient(135deg, #059669 0%, #0d9488 100%);
  color: #ffffff !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.3);
  transition: filter 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.uis-btn-flowbite-emerald .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-flowbite-emerald:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(16, 185, 129, 0.42);
}
`.trim(),
  },
  {
    id: 'btn-daisy-sunset',
    kind: 'button',
    name: 'Sunset Coral',
    source: 'DaisyUI',
    tags: ['warm', 'coral', 'orange', 'friendly'],
    description: 'Vibrant orange-to-rose rounded button designed to convert.',
    className: 'uis-btn-daisy-sunset',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-daisy-sunset"><span class="uis-btn-inner">Try It Free</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-daisy-sunset {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 24px;
  border-radius: 14px;
  border: 0;
  background: linear-gradient(135deg, #f97316 0%, #e11d48 100%);
  color: #ffffff !important;
  font-weight: 700;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(225, 29, 72, 0.35);
  transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
}
.uis-btn-daisy-sunset .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-daisy-sunset:hover {
  transform: translateY(-2px);
  filter: brightness(1.06);
  box-shadow: 0 12px 28px rgba(249, 115, 22, 0.45);
}
`.trim(),
  },
  {
    id: 'btn-magic-pulse',
    kind: 'button',
    name: 'Glow Halo Pill',
    source: 'Magic UI',
    tags: ['blue', 'glow', 'halo', 'rounded'],
    description: 'Electric sky-blue pill with subtle ambient aura ring.',
    className: 'uis-btn-magic-pulse',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-magic-pulse"><span class="uis-btn-inner">Book Demo</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-magic-pulse {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 24px;
  border-radius: 9999px;
  border: 1px solid #38bdf8;
  background-color: #0284c7;
  color: #f8fafc !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.18), 0 8px 22px rgba(2, 132, 199, 0.35);
  transition: box-shadow 0.2s ease, transform 0.2s ease, background-color 0.2s ease;
}
.uis-btn-magic-pulse .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-magic-pulse:hover {
  background-color: #0ea5e9;
  transform: translateY(-1px);
  box-shadow: 0 0 0 7px rgba(56, 189, 248, 0.25), 0 10px 26px rgba(14, 165, 233, 0.45);
}
`.trim(),
  },
  {
    id: 'btn-daisy-ghost',
    kind: 'button',
    name: 'Minimal Ghost',
    source: 'DaisyUI',
    tags: ['ghost', 'subtle', 'minimal', 'link'],
    description: 'Featherweight transparent button that tints on hover.',
    className: 'uis-btn-daisy-ghost',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-daisy-ghost"><span class="uis-btn-inner">Cancel</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-daisy-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 8px;
  border: 1px solid transparent;
  background-color: transparent;
  color: #cbd5e1 !important;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.uis-btn-daisy-ghost .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-daisy-ghost:hover {
  background-color: rgba(148, 163, 184, 0.16);
  color: #ffffff !important;
}
`.trim(),
  },
  {
    id: 'btn-uiverse-cyber',
    kind: 'button',
    name: 'Cyber Bracket',
    source: 'Uiverse',
    tags: ['cyber', 'mono', 'tech', 'terminal'],
    description: 'Sharp technical frame with acid-lime accent and monospace flair.',
    className: 'uis-btn-uiverse-cyber',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-uiverse-cyber"><span class="uis-btn-inner">DEPLOY_APP</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-uiverse-cyber {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 2px;
  border: 1.5px solid #a3e635;
  background-color: #0d1308;
  color: #bef264 !important;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  box-shadow: inset 0 0 12px rgba(163, 230, 53, 0.15);
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}
.uis-btn-uiverse-cyber .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-uiverse-cyber:hover {
  background-color: #a3e635;
  color: #090d05 !important;
  box-shadow: 0 0 22px rgba(163, 230, 53, 0.45);
}
`.trim(),
  },
  {
    id: 'btn-flowbite-soft',
    kind: 'button',
    name: 'Soft Indigo Tint',
    source: 'Flowbite',
    tags: ['soft', 'pastel', 'saas', 'secondary'],
    description: 'Low-glare tinted indigo surface ideal for dashboard controls.',
    className: 'uis-btn-flowbite-soft',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-flowbite-soft"><span class="uis-btn-inner">Export CSV</span></button>',
    previewBg: 'dark',
    css: `
.uis-btn-flowbite-soft {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 9px;
  border: 1px solid rgba(129, 140, 248, 0.35);
  background-color: rgba(99, 102, 241, 0.16);
  color: #c7d2fe !important;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}
.uis-btn-flowbite-soft .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.uis-btn-flowbite-soft:hover {
  background-color: rgba(99, 102, 241, 0.28);
  border-color: rgba(129, 140, 248, 0.65);
  color: #ffffff !important;
}
`.trim(),
  },
  {
    id: 'btn-uiverse-retro',
    kind: 'button',
    name: 'Classic Legacy Bevel',
    source: 'Uiverse',
    tags: ['retro', 'flash', 'legacy', 'classic'],
    description: 'Flash/Legacy-safe beveled steel button with zero modern CSS.',
    className: 'uis-btn-uiverse-retro',
    innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
    previewHtml: '<button class="uis-btn-uiverse-retro"><span class="uis-btn-inner">Submit Form</span></button>',
    previewBg: 'light',
    css: `
.uis-btn-uiverse-retro {
  display: inline-block;
  padding: 9px 20px;
  border-top: 2px solid #f1f5f9;
  border-left: 2px solid #f1f5f9;
  border-right: 2px solid #334155;
  border-bottom: 2px solid #334155;
  border-radius: 3px;
  background-color: #cbd5e1;
  color: #0f172a !important;
  font-family: Arial, Helvetica, sans-serif;
  font-weight: 700;
  font-size: 13px;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
}
.uis-btn-uiverse-retro .uis-btn-inner {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.uis-btn-uiverse-retro:hover {
  background-color: #e2e8f0;
}
.uis-btn-uiverse-retro:active {
  border-top: 2px solid #334155;
  border-left: 2px solid #334155;
  border-right: 2px solid #f1f5f9;
  border-bottom: 2px solid #f1f5f9;
}
`.trim(),
  },
]

export const ICON_ASSETS: IconAsset[] = [
  {
    id: 'icon-sparkles',
    kind: 'icon',
    name: 'Sparkles',
    source: 'Lucide',
    tags: ['ai', 'magic', 'new'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>',
  },
  {
    id: 'icon-rocket',
    kind: 'icon',
    name: 'Rocket',
    source: 'Lucide',
    tags: ['launch', 'fast', 'startup'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
  },
  {
    id: 'icon-zap',
    kind: 'icon',
    name: 'Zap',
    source: 'Lucide',
    tags: ['bolt', 'speed', 'power'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  },
  {
    id: 'icon-shield',
    kind: 'icon',
    name: 'Shield Check',
    source: 'Lucide',
    tags: ['security', 'safe', 'trust'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
  },
  {
    id: 'icon-layers',
    kind: 'icon',
    name: 'Layers',
    source: 'Lucide',
    tags: ['stack', 'design', 'ui'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
  },
  {
    id: 'icon-chart',
    kind: 'icon',
    name: 'Bar Chart',
    source: 'Lucide',
    tags: ['analytics', 'metrics', 'data'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  },
  {
    id: 'icon-cpu',
    kind: 'icon',
    name: 'CPU',
    source: 'Lucide',
    tags: ['chip', 'engine', 'compute'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>',
  },
  {
    id: 'icon-globe',
    kind: 'icon',
    name: 'Globe',
    source: 'Lucide',
    tags: ['web', 'global', 'cdn'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  },
  {
    id: 'icon-lock',
    kind: 'icon',
    name: 'Lock',
    source: 'Lucide',
    tags: ['auth', 'privacy', 'key'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  },
  {
    id: 'icon-users',
    kind: 'icon',
    name: 'Users',
    source: 'Lucide',
    tags: ['team', 'people', 'group'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  },
  {
    id: 'icon-arrow-right',
    kind: 'icon',
    name: 'Arrow Right',
    source: 'Lucide',
    tags: ['cta', 'next', 'go'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  },
  {
    id: 'icon-download',
    kind: 'icon',
    name: 'Download',
    source: 'Lucide',
    tags: ['export', 'save', 'file'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
  },
  {
    id: 'icon-star',
    kind: 'icon',
    name: 'Star',
    source: 'Lucide',
    tags: ['favorite', 'rating', 'pro'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  },
  {
    id: 'icon-check-circle',
    kind: 'icon',
    name: 'Check Circle',
    source: 'Lucide',
    tags: ['done', 'ok', 'success'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  },
  {
    id: 'icon-flame',
    kind: 'icon',
    name: 'Flame',
    source: 'Lucide',
    tags: ['hot', 'trending', 'fire'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  },
  {
    id: 'icon-bell',
    kind: 'icon',
    name: 'Bell',
    source: 'Lucide',
    tags: ['alert', 'notification', 'ring'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  },
  {
    id: 'icon-code',
    kind: 'icon',
    name: 'Code',
    source: 'Lucide',
    tags: ['dev', 'html', 'tag'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  },
  {
    id: 'icon-wallet',
    kind: 'icon',
    name: 'Wallet',
    source: 'Lucide',
    tags: ['billing', 'money', 'pricing'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
  },
  {
    id: 'icon-cloud',
    kind: 'icon',
    name: 'Cloud',
    source: 'Lucide',
    tags: ['deploy', 'server', 'saas'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
  },
  {
    id: 'icon-mail',
    kind: 'icon',
    name: 'Mail',
    source: 'Lucide',
    tags: ['email', 'contact', 'inbox'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  },
  {
    id: 'icon-compass',
    kind: 'icon',
    name: 'Compass',
    source: 'Lucide',
    tags: ['explore', 'navigate', 'map'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  },
  {
    id: 'icon-trophy',
    kind: 'icon',
    name: 'Trophy',
    source: 'Lucide',
    tags: ['award', 'win', 'best'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  },
  {
    id: 'icon-terminal',
    kind: 'icon',
    name: 'Terminal',
    source: 'Lucide',
    tags: ['cli', 'shell', 'dev'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>',
  },
  {
    id: 'icon-settings',
    kind: 'icon',
    name: 'Settings',
    source: 'Lucide',
    tags: ['gear', 'config', 'prefs'],
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  },
]

export const FONT_ASSETS: FontAsset[] = EXPANDED_FONT_ASSETS

export const THEME_ASSETS: ThemeAsset[] = [
  {
    id: 'theme-midnight-indigo',
    kind: 'theme',
    name: 'Midnight Indigo',
    source: 'Studio',
    description: 'Deep navy surfaces with electric indigo & cyan accents.',
    mode: 'dark',
    tokens: {
      bg: '#0b0f19',
      surface: '#111827',
      surface2: '#1a2335',
      border: '#253046',
      text: '#f8fafc',
      textMuted: '#94a3b8',
      primary: '#6366f1',
      primaryText: '#ffffff',
      accent: '#22d3ee',
      accent2: '#a855f7',
      success: '#10b981',
      warning: '#f59e0b',
      danger: '#ef4444',
    },
  },
  {
    id: 'theme-cyber-dark',
    kind: 'theme',
    name: 'Cyber Dark',
    source: 'Aceternity',
    description: 'Pitch-black terminal canvas with acid lime & magenta glow.',
    mode: 'dark',
    tokens: {
      bg: '#07090b',
      surface: '#0f1318',
      surface2: '#171d24',
      border: '#28323e',
      text: '#f4f8f5',
      textMuted: '#8ca098',
      primary: '#84cc16',
      primaryText: '#090d04',
      accent: '#06b6d4',
      accent2: '#ec4899',
      success: '#22c55e',
      warning: '#facc15',
      danger: '#f43f5e',
    },
  },
  {
    id: 'theme-emerald-saas',
    kind: 'theme',
    name: 'Emerald SaaS',
    source: 'Flowbite',
    description: 'Refined slate-emerald developer palette inspired by modern infra tools.',
    mode: 'dark',
    tokens: {
      bg: '#071311',
      surface: '#0d1f1c',
      surface2: '#132e29',
      border: '#1f4740',
      text: '#ecfdf5',
      textMuted: '#8bb8ae',
      primary: '#10b981',
      primaryText: '#042118',
      accent: '#2dd4bf',
      accent2: '#38bdf8',
      success: '#34d399',
      warning: '#fbbf24',
      danger: '#f87171',
    },
  },
  {
    id: 'theme-warm-editorial',
    kind: 'theme',
    name: 'Warm Editorial',
    source: 'Studio',
    description: 'Crisp cream paper aesthetic with espresso ink and terracotta highlights.',
    mode: 'light',
    tokens: {
      bg: '#faf6f0',
      surface: '#ffffff',
      surface2: '#f3ede4',
      border: '#e2d7c8',
      text: '#1c1917',
      textMuted: '#6b6259',
      primary: '#c2410c',
      primaryText: '#ffffff',
      accent: '#b45309',
      accent2: '#0f766e',
      success: '#15803d',
      warning: '#d97706',
      danger: '#dc2626',
    },
  },
  {
    id: 'theme-brutalist-yellow',
    kind: 'theme',
    name: 'Brutalist Yellow',
    source: 'Uiverse',
    description: 'High-voltage sunshine canvas with jet-black borders and cobalt pop.',
    mode: 'light',
    tokens: {
      bg: '#fef08a',
      surface: '#fffbeb',
      surface2: '#fde047',
      border: '#09090b',
      text: '#09090b',
      textMuted: '#3f3f46',
      primary: '#2563eb',
      primaryText: '#ffffff',
      accent: '#ec4899',
      accent2: '#7c3aed',
      success: '#16a34a',
      warning: '#ea580c',
      danger: '#dc2626',
    },
  },
  {
    id: 'theme-minimal-slate',
    kind: 'theme',
    name: 'Minimal Slate',
    source: 'shadcn/ui',
    description: 'Ultra-neutral bright corporate workspace with sharp monochrome hierarchy.',
    mode: 'light',
    tokens: {
      bg: '#f8fafc',
      surface: '#ffffff',
      surface2: '#f1f5f9',
      border: '#e2e8f0',
      text: '#0f172a',
      textMuted: '#64748b',
      primary: '#0f172a',
      primaryText: '#ffffff',
      accent: '#4f46e5',
      accent2: '#0284c7',
      success: '#059669',
      warning: '#d97706',
      danger: '#dc2626',
    },
  },
]

export const CARD_ASSETS: CardAsset[] = [
  {
    id: 'card-glass-blur',
    kind: 'card',
    name: 'Glass Frost',
    source: 'Aceternity',
    description: 'Translucent blur card with crisp highlight hairline.',
    className: 'uis-card-glass-blur',
    previewBg: 'dark',
    css: `
.uis-card-glass-blur {
  background: rgba(255, 255, 255, 0.06) !important;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  border-radius: 16px !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.18) !important;
}
`.trim(),
  },
  {
    id: 'card-neo-brutal',
    kind: 'card',
    name: 'Neo-Brutalist',
    source: 'Uiverse',
    description: 'Thick ink outline with hard offset drop shadow.',
    className: 'uis-card-neo-brutal',
    previewBg: 'light',
    css: `
.uis-card-neo-brutal {
  border: 3px solid #09090b !important;
  border-radius: 8px !important;
  box-shadow: 6px 6px 0 #09090b !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.uis-card-neo-brutal:hover {
  transform: translate(-2px, -2px);
  box-shadow: 8px 8px 0 #09090b !important;
}
`.trim(),
  },
  {
    id: 'card-gradient-glow',
    kind: 'card',
    name: 'Indigo Spotlight',
    source: 'Magic UI',
    description: 'Subtle top-down indigo glow gradient inside a dark card.',
    className: 'uis-card-gradient-glow',
    previewBg: 'dark',
    css: `
.uis-card-gradient-glow {
  background: linear-gradient(160deg, rgba(99, 102, 241, 0.16) 0%, rgba(17, 24, 39, 0.92) 55%) !important;
  border: 1px solid rgba(129, 140, 248, 0.42) !important;
  border-radius: 18px !important;
  box-shadow: 0 14px 34px rgba(79, 70, 229, 0.18) !important;
}
`.trim(),
  },
  {
    id: 'card-elevated-soft',
    kind: 'card',
    name: 'Elevated Soft',
    source: 'Flowbite',
    description: 'Gentle elevation lift with rounded corners and soft depth.',
    className: 'uis-card-elevated-soft',
    previewBg: 'dark',
    css: `
.uis-card-elevated-soft {
  border-radius: 20px !important;
  border: 1px solid rgba(148, 163, 184, 0.22) !important;
  box-shadow: 0 20px 38px -12px rgba(0, 0, 0, 0.32) !important;
}
`.trim(),
  },
  {
    id: 'card-cyber-frame',
    kind: 'card',
    name: 'Cyber Terminal',
    source: 'Uiverse',
    description: 'Sharp 2px border with crisp lime corner-accent feel.',
    className: 'uis-card-cyber-frame',
    previewBg: 'dark',
    css: `
.uis-card-cyber-frame {
  border-radius: 2px !important;
  border: 1px solid #84cc16 !important;
  box-shadow: inset 0 0 24px rgba(132, 204, 22, 0.08) !important;
}
`.trim(),
  },
  {
    id: 'card-flat-legacy',
    kind: 'card',
    name: 'Clean Flat Box',
    source: 'shadcn/ui',
    description: 'Minimal flat hairline box compatible with legacy/Flash HTML.',
    className: 'uis-card-flat-legacy',
    previewBg: 'dark',
    css: `
.uis-card-flat-legacy {
  border-radius: 6px !important;
  border: 1px solid var(--border, #334155) !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
`.trim(),
  },
]

export function getButtonById(id: string): ButtonAsset | undefined {
  return BUTTON_ASSETS.find((b) => b.id === id)
}

export function getIconById(id: string): IconAsset | undefined {
  return ICON_ASSETS.find((i) => i.id === id)
}

export function getFontById(id: string): FontAsset | undefined {
  return FONT_ASSETS.find((f) => f.id === id)
}

export function getThemeById(id: string): ThemeAsset | undefined {
  return THEME_ASSETS.find((t) => t.id === id)
}

export function getCardById(id: string): CardAsset | undefined {
  return CARD_ASSETS.find((c) => c.id === id)
}
