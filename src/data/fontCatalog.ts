import type { FontAsset } from '../types'

interface FontSeed {
  id: string
  name: string
  family: string
  body?: string
  weights?: string
  bodyWeights?: string
  category: FontAsset['category']
  sample: string
}

function buildFontAsset(seed: FontSeed): FontAsset {
  const weights = seed.weights ?? '400;500;600;700'
  const headingFallback =
    seed.category === 'Serif'
      ? 'Georgia, serif'
      : seed.category === 'Mono'
        ? 'ui-monospace, monospace'
        : seed.category === 'Handwriting'
          ? 'cursive, sans-serif'
          : 'system-ui, sans-serif'
  const legacyHeading =
    seed.category === 'Serif'
      ? "Georgia, 'Times New Roman', serif"
      : seed.category === 'Mono'
        ? "'Courier New', Courier, monospace"
        : seed.category === 'Display'
          ? 'Trebuchet MS, Arial, sans-serif'
          : 'Arial, Helvetica, sans-serif'

  const encodedHeading = seed.family.replace(/\s+/g, '+')
  const url = seed.body && seed.body !== seed.family
    ? `https://fonts.googleapis.com/css2?family=${encodedHeading}:wght@${weights}&family=${seed.body.replace(/\s+/g, '+')}:wght@${seed.bodyWeights ?? '400;500;600'}&display=swap`
    : `https://fonts.googleapis.com/css2?family=${encodedHeading}:wght@${weights}&display=swap`

  const bodyFamily = seed.body
    ? `'${seed.body}', system-ui, sans-serif`
    : `'${seed.family}', ${headingFallback}`

  return {
    id: `font-${seed.id}`,
    kind: 'font',
    name: seed.name,
    source: 'Google Fonts',
    headingFamily: `'${seed.family}', ${headingFallback}`,
    bodyFamily,
    googleFontsUrl: url,
    legacyFallbackHeading: legacyHeading,
    legacyFallbackBody: seed.category === 'Mono' ? "'Courier New', Courier, monospace" : 'Arial, Helvetica, sans-serif',
    category: seed.category,
    sampleText: seed.sample,
  }
}

const FONT_SEEDS: FontSeed[] = [
  // === SANS (24) ===
  { id: 'inter', name: 'Inter', family: 'Inter', weights: '400;500;600;700;800', category: 'Sans', sample: 'Clean product UI' },
  { id: 'jakarta', name: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans', weights: '400;500;600;700;800', category: 'Sans', sample: 'Modern SaaS clarity' },
  { id: 'dm-sans', name: 'DM Sans', family: 'DM Sans', weights: '400;500;600;700', category: 'Sans', sample: 'Balanced & approachable' },
  { id: 'manrope', name: 'Manrope', family: 'Manrope', weights: '400;500;600;700;800', category: 'Sans', sample: 'Geometric precision' },
  { id: 'poppins', name: 'Poppins', family: 'Poppins', weights: '400;500;600;700;800', category: 'Sans', sample: 'Friendly startup brand' },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', weights: '400;500;600;700;800', category: 'Sans', sample: 'Bold urban elegance' },
  { id: 'rubik', name: 'Rubik', family: 'Rubik', weights: '400;500;600;700', category: 'Sans', sample: 'Soft rounded corners' },
  { id: 'nunito', name: 'Nunito', family: 'Nunito', weights: '400;500;600;700;800', category: 'Sans', sample: 'Warm consumer apps' },
  { id: 'work-sans', name: 'Work Sans', family: 'Work Sans', weights: '400;500;600;700', category: 'Sans', sample: 'Screen-first clarity' },
  { id: 'raleway', name: 'Raleway', family: 'Raleway', weights: '400;500;600;700;800', category: 'Sans', sample: 'Refined agency look' },
  { id: 'lato', name: 'Lato', family: 'Lato', weights: '400;700;900', category: 'Sans', sample: 'Classic corporate SaaS' },
  { id: 'open-sans', name: 'Open Sans', family: 'Open Sans', weights: '400;500;600;700', category: 'Sans', sample: 'Readable everywhere' },
  { id: 'roboto', name: 'Roboto', family: 'Roboto', weights: '400;500;700', category: 'Sans', sample: 'Material design staple' },
  { id: 'source-sans', name: 'Source Sans 3', family: 'Source Sans 3', weights: '400;500;600;700', category: 'Sans', sample: 'Crisp documentation' },
  { id: 'ibm-plex-sans', name: 'IBM Plex Sans', family: 'IBM Plex Sans', weights: '400;500;600;700', category: 'Sans', sample: 'Enterprise engineering' },
  { id: 'urbanist', name: 'Urbanist', family: 'Urbanist', weights: '400;500;600;700;800', category: 'Sans', sample: 'Minimalist modern web' },
  { id: 'figtree', name: 'Figtree', family: 'Figtree', weights: '400;500;600;700;800', category: 'Sans', sample: 'Crisp geometric sans' },
  { id: 'instrument-sans', name: 'Instrument Sans', family: 'Instrument Sans', weights: '400;500;600;700', category: 'Sans', sample: 'Editorial product voice' },
  { id: 'albert-sans', name: 'Albert Sans', family: 'Albert Sans', weights: '400;500;600;700;800', category: 'Sans', sample: 'Nordic neo-grotesque' },
  { id: 'onest', name: 'Onest', family: 'Onest', weights: '400;500;600;700;800', category: 'Sans', sample: 'Neutral digital clarity' },
  { id: 'lexend', name: 'Lexend', family: 'Lexend', weights: '400;500;600;700', category: 'Sans', sample: 'Maximum reading speed' },
  { id: 'quicksand', name: 'Quicksand', family: 'Quicksand', weights: '400;500;600;700', category: 'Sans', sample: 'Playful airy rounded' },
  { id: 'red-hat', name: 'Red Hat Display', family: 'Red Hat Display', weights: '400;500;600;700;800', category: 'Sans', sample: 'Open-source authority' },
  { id: 'karla', name: 'Karla', family: 'Karla', weights: '400;500;600;700', category: 'Sans', sample: 'Quirky clean grotesque' },

  // === DISPLAY (24) ===
  { id: 'space-grotesk', name: 'Space Grotesk + Inter', family: 'Space Grotesk', body: 'Inter', weights: '500;600;700', category: 'Display', sample: 'Bold geometric tech' },
  { id: 'syne', name: 'Syne + DM Sans', family: 'Syne', body: 'DM Sans', weights: '600;700;800', category: 'Display', sample: 'Avant-garde studio' },
  { id: 'outfit', name: 'Outfit', family: 'Outfit', weights: '400;500;600;700;800', category: 'Display', sample: 'Startup launch energy' },
  { id: 'sora', name: 'Sora + Inter', family: 'Sora', body: 'Inter', weights: '500;600;700;800', category: 'Display', sample: 'Futuristic fintech' },
  { id: 'bricolage', name: 'Bricolage Grotesque', family: 'Bricolage Grotesque', body: 'Inter', weights: '500;600;700;800', category: 'Display', sample: 'Expressive neo-grotesk' },
  { id: 'archivo', name: 'Archivo + Inter', family: 'Archivo', body: 'Inter', weights: '500;600;700;800', category: 'Display', sample: 'Brutalist headline punch' },
  { id: 'unbounded', name: 'Unbounded', family: 'Unbounded', body: 'DM Sans', weights: '500;600;700;800', category: 'Display', sample: 'Wide cyber statement' },
  { id: 'oxanium', name: 'Oxanium', family: 'Oxanium', body: 'Inter', weights: '500;600;700', category: 'Display', sample: 'Sci-fi dashboard HUD' },
  { id: 'chakra-petch', name: 'Chakra Petch', family: 'Chakra Petch', body: 'Inter', weights: '500;600;700', category: 'Display', sample: 'Mecha gaming aesthetic' },
  { id: 'bebas-neue', name: 'Bebas Neue', family: 'Bebas Neue', body: 'Inter', weights: '400', category: 'Display', sample: 'HIGH IMPACT POSTER' },
  { id: 'anton', name: 'Anton', family: 'Anton', body: 'Inter', weights: '400', category: 'Display', sample: 'ULTRA BOLD HERO' },
  { id: 'oswald', name: 'Oswald', family: 'Oswald', body: 'Inter', weights: '400;500;600;700', category: 'Display', sample: 'Condensed editorial' },
  { id: 'righteous', name: 'Righteous', family: 'Righteous', body: 'DM Sans', weights: '400', category: 'Display', sample: 'Retro synthwave pop' },
  { id: 'exo-2', name: 'Exo 2', family: 'Exo 2', body: 'Inter', weights: '500;600;700;800', category: 'Display', sample: 'Sleek aerospace UI' },
  { id: 'orbitron', name: 'Orbitron', family: 'Orbitron', body: 'Inter', weights: '500;600;700;800', category: 'Display', sample: 'FUTURE TECH 2099' },
  { id: 'audiowide', name: 'Audiowide', family: 'Audiowide', body: 'Inter', weights: '400', category: 'Display', sample: 'Neon electronic pulse' },
  { id: 'kanit', name: 'Kanit', family: 'Kanit', body: 'Inter', weights: '500;600;700', category: 'Display', sample: 'Athletic sleek display' },
  { id: 'barlow-cond', name: 'Barlow Condensed', family: 'Barlow Condensed', body: 'Inter', weights: '500;600;700', category: 'Display', sample: 'Sharp sports headline' },
  { id: 'fredoka', name: 'Fredoka', family: 'Fredoka', body: 'Nunito', weights: '500;600;700', category: 'Display', sample: 'Bubbly cheerful app' },
  { id: 'comfortaa', name: 'Comfortaa', family: 'Comfortaa', body: 'Nunito', weights: '400;600;700', category: 'Display', sample: 'Smooth circular curves' },
  { id: 'teko', name: 'Teko', family: 'Teko', body: 'Inter', weights: '400;500;600;700', category: 'Display', sample: 'Tall technical banner' },
  { id: 'bangers', name: 'Bangers', family: 'Bangers', body: 'DM Sans', weights: '400', category: 'Display', sample: 'COMIC BOOM IMPACT' },
  { id: 'press-start', name: 'Press Start 2P', family: 'Press Start 2P', body: 'JetBrains Mono', weights: '400', category: 'Display', sample: '8-BIT ARCADE' },
  { id: 'archivo-black', name: 'Archivo Black', family: 'Archivo Black', body: 'Inter', weights: '400', category: 'Display', sample: 'Heavy brutalist title' },

  // === SERIF (16) ===
  { id: 'playfair', name: 'Playfair Display', family: 'Playfair Display', body: 'Inter', weights: '600;700;800', category: 'Serif', sample: 'Editorial luxury' },
  { id: 'fraunces', name: 'Fraunces + DM Sans', family: 'Fraunces', body: 'DM Sans', weights: '600;700;800', category: 'Serif', sample: 'Warm boutique craft' },
  { id: 'cormorant', name: 'Cormorant Garamond', family: 'Cormorant Garamond', body: 'Inter', weights: '500;600;700', category: 'Serif', sample: 'High-fashion refinement' },
  { id: 'lora', name: 'Lora', family: 'Lora', weights: '400;500;600;700', category: 'Serif', sample: 'Timeless storytelling' },
  { id: 'merriweather', name: 'Merriweather', family: 'Merriweather', body: 'Inter', weights: '400;700;900', category: 'Serif', sample: 'Classic publication' },
  { id: 'libre-bask', name: 'Libre Baskerville', family: 'Libre Baskerville', body: 'Inter', weights: '400;700', category: 'Serif', sample: 'Literary prestige' },
  { id: 'eb-garamond', name: 'EB Garamond', family: 'EB Garamond', weights: '400;500;600;700', category: 'Serif', sample: 'Renaissance elegance' },
  { id: 'source-serif', name: 'Source Serif 4', family: 'Source Serif 4', weights: '400;600;700', category: 'Serif', sample: 'Long-form essays' },
  { id: 'dm-serif', name: 'DM Serif Display', family: 'DM Serif Display', body: 'DM Sans', weights: '400', category: 'Serif', sample: 'Sharp magazine title' },
  { id: 'newsreader', name: 'Newsreader', family: 'Newsreader', body: 'Inter', weights: '400;500;600;700', category: 'Serif', sample: 'Modern digital press' },
  { id: 'bodoni', name: 'Bodoni Moda', family: 'Bodoni Moda', body: 'Inter', weights: '500;600;700', category: 'Serif', sample: 'Dramatic contrast' },
  { id: 'cinzel', name: 'Cinzel', family: 'Cinzel', body: 'Inter', weights: '500;600;700', category: 'Serif', sample: 'MONUMENTAL ROMAN' },
  { id: 'instrument-serif', name: 'Instrument Serif', family: 'Instrument Serif', body: 'Inter', weights: '400', category: 'Serif', sample: 'Designer portfolio' },
  { id: 'bitter', name: 'Bitter', family: 'Bitter', weights: '400;500;600;700', category: 'Serif', sample: 'Slab serif readability' },
  { id: 'spectral', name: 'Spectral', family: 'Spectral', weights: '400;500;600;700', category: 'Serif', sample: 'Crisp editorial voice' },
  { id: 'crimson-pro', name: 'Crimson Pro', family: 'Crimson Pro', weights: '400;500;600;700', category: 'Serif', sample: 'Refined book typography' },

  // === MONO (13) ===
  { id: 'jetbrains', name: 'JetBrains Mono', family: 'JetBrains Mono', weights: '400;500;600;700', category: 'Mono', sample: 'DEV_CONSOLE // 01' },
  { id: 'fira-code', name: 'Fira Code', family: 'Fira Code', weights: '400;500;600;700', category: 'Mono', sample: 'const fn = () => true' },
  { id: 'source-code', name: 'Source Code Pro', family: 'Source Code Pro', weights: '400;500;600;700', category: 'Mono', sample: 'npm run deploy' },
  { id: 'ibm-plex-mono', name: 'IBM Plex Mono', family: 'IBM Plex Mono', weights: '400;500;600;700', category: 'Mono', sample: 'SYSTEM_STATUS: OK' },
  { id: 'space-mono', name: 'Space Mono', family: 'Space Mono', weights: '400;700', category: 'Mono', sample: 'RETRO_TERMINAL_88' },
  { id: 'roboto-mono', name: 'Roboto Mono', family: 'Roboto Mono', weights: '400;500;600;700', category: 'Mono', sample: 'API v2.4.0 [200]' },
  { id: 'inconsolata', name: 'Inconsolata', family: 'Inconsolata', weights: '400;500;600;700', category: 'Mono', sample: 'select * from ui;' },
  { id: 'ubuntu-mono', name: 'Ubuntu Mono', family: 'Ubuntu Mono', weights: '400;700', category: 'Mono', sample: 'sudo apt upgrade' },
  { id: 'azeret-mono', name: 'Azeret Mono', family: 'Azeret Mono', weights: '400;500;600;700', category: 'Mono', sample: 'CRYPTO_LEDGER_09' },
  { id: 'martian-mono', name: 'Martian Mono', family: 'Martian Mono', weights: '400;500;600;700', category: 'Mono', sample: 'BRUTAL_SPEC_2026' },
  { id: 'red-hat-mono', name: 'Red Hat Mono', family: 'Red Hat Mono', weights: '400;500;600;700', category: 'Mono', sample: 'CLUSTER_NODE_04' },
  { id: 'silkscreen', name: 'Silkscreen', family: 'Silkscreen', weights: '400;700', category: 'Mono', sample: 'PIXEL HUD v1.0' },
  { id: 'vt323', name: 'VT323', family: 'VT323', weights: '400', category: 'Mono', sample: '> BOOTING CRT_' },

  // === HANDWRITING (8) ===
  { id: 'caveat', name: 'Caveat', family: 'Caveat', weights: '500;600;700', category: 'Handwriting', sample: 'Handwritten note!' },
  { id: 'pacifico', name: 'Pacifico', family: 'Pacifico', weights: '400', category: 'Handwriting', sample: 'Surf & studio vibes' },
  { id: 'dancing-script', name: 'Dancing Script', family: 'Dancing Script', weights: '500;600;700', category: 'Handwriting', sample: 'Artisanal signature' },
  { id: 'permanent-marker', name: 'Permanent Marker', family: 'Permanent Marker', weights: '400', category: 'Handwriting', sample: 'Bold Marker Highlight' },
  { id: 'shadows-light', name: 'Shadows Into Light', family: 'Shadows Into Light', weights: '400', category: 'Handwriting', sample: 'Sketchbook annotation' },
  { id: 'satisfy', name: 'Satisfy', family: 'Satisfy', weights: '400', category: 'Handwriting', sample: 'Classic brush script' },
  { id: 'kalam', name: 'Kalam', family: 'Kalam', weights: '400;700', category: 'Handwriting', sample: 'Friendly felt pen' },
  { id: 'patrick-hand', name: 'Patrick Hand', family: 'Patrick Hand', weights: '400', category: 'Handwriting', sample: 'Neat whiteboard notes' },
]

export const EXPANDED_FONT_ASSETS: FontAsset[] = FONT_SEEDS.map(buildFontAsset)
