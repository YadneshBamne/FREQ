import { artworks } from '@/app/(works)/works/artworks'

// One entry per section. h is the section height in pixels at a 768px-tall viewport (it scales with the viewport),
// shape picks the form the background morphs into, and the colours are the FREQ palette.
export const SECTIONS = [
  { id: 'hero',     h: 768,  k: 0, bg: '#07020d', core: '#ffd9f6', glow: '#ff35e3', fg: '#ffffff', cy: -0.04, scale: 1.1 },
  { id: 'about',    h: 768,  k: 1, bg: '#b6adff', core: '#fff3fd', glow: '#ff35e3', fg: '#0b0211', cy: -0.02, scale: 1.05 },
  { id: 'what',     h: 1411, k: 2, bg: '#ff35e3', core: '#fff1c7', glow: '#ffb923', fg: '#0b0211', cy: 0,     scale: 1.05 },
  { id: 'work',     h: 1182, k: 3, bg: '#ff4e52', core: '#ffe3ea', glow: '#ffb923', fg: '#0b0211', cy: 0,     scale: 1.1 },
  { id: 'talent',   h: 2205, k: 4, bg: '#ffb923', core: '#fff4d6', glow: '#ff4e52', fg: '#0b0211', cy: 0,     scale: 1.0 },
  { id: 'universe', h: 1490, k: 0, bg: '#07020d', core: '#ffe2a8', glow: '#ff4e52', fg: '#ffffff', cy: -0.04, scale: 1.25 },
  { id: 'approach', h: 2223, k: 5, bg: '#fff2f7', core: '#ffffff', glow: '#ff98e7', fg: '#0b0211', cy: 0,     scale: 1.1 },
  { id: 'enquire',  h: 1465, k: 1, bg: '#14061f', core: '#e4e0ff', glow: '#b6adff', fg: '#ffffff', cy: -0.02, scale: 1.05 },
  { id: 'contact',  h: 1478, k: 4, bg: '#07020d', core: '#ffd9f6', glow: '#ff35e3', fg: '#ffffff', cy: -0.04, scale: 1.1 },
]

// The form's poses: one tube-like body, half of it (it is mirrored). Each pose is nine points along an arm with a
// radius per point, plus the stem (top, bottom, radius) and the overall strength. x is mirrored, y is up, units are
// screen heights. Every pose has the same structure, so blending between any two always looks like one body flowing.
export const POSES = [
  // 0 — horns: arms sweep out and hook back, a fat stem below
  { P: [0.02, 0, 0.09, 0.07, 0.18, 0.13, 0.28, 0.15, 0.38, 0.1, 0.44, 0.01, 0.42, -0.09, 0.34, -0.13, 0.29, -0.07], R: [0.07, 0.075, 0.08, 0.08, 0.075, 0.07, 0.065, 0.055, 0.045], stem: [0.08, -0.32, 0.06], amt: 1 },
  // 1 — pretzel: the arms loop back on themselves
  { P: [0.02, -0.3, 0.1, -0.22, 0.19, -0.14, 0.27, -0.04, 0.27, 0.08, 0.18, 0.12, 0.11, 0.05, 0.14, -0.05, 0.23, -0.08], R: [0.07, 0.07, 0.07, 0.065, 0.06, 0.06, 0.06, 0.06, 0.06], stem: [0.0, -0.4, 0.05], amt: 1 },
  // 2 — S: tall S-curves down each side
  { P: [0.33, 0.5, 0.2, 0.4, 0.12, 0.24, 0.2, 0.1, 0.33, 0, 0.32, -0.14, 0.2, -0.26, 0.11, -0.38, 0.15, -0.5], R: [0.07, 0.08, 0.09, 0.09, 0.085, 0.085, 0.09, 0.085, 0.07], stem: [-0.6, -0.6, 0.0], amt: 1 },
  // 3 — blobs: the arms gather into two soft round masses
  { P: [0.12, 0.04, 0.14, 0.03, 0.16, 0.03, 0.17, 0.02, 0.18, 0.01, 0.19, 0.0, 0.2, 0, 0.21, -0.01, 0.22, -0.01], R: [0.1, 0.11, 0.12, 0.12, 0.12, 0.12, 0.11, 0.11, 0.1], stem: [-0.6, -0.6, 0.0], amt: 1 },
  // 4 — wave: a long ribbon reaching across the screen
  { P: [0.02, 0.02, 0.12, 0.06, 0.22, 0.12, 0.32, 0.08, 0.42, 0, 0.5, 0, 0.58, 0.06, 0.66, 0.1, 0.72, 0.06], R: [0.06, 0.06, 0.06, 0.055, 0.055, 0.05, 0.05, 0.045, 0.04], stem: [0.02, -0.25, 0.05], amt: 1 },
  // 5 — soft: the blobs, quieter (for the pale section)
  { P: [0.12, 0.02, 0.14, 0.01, 0.16, 0, 0.19, -0.01, 0.21, -0.02, 0.23, -0.03, 0.25, -0.04, 0.27, -0.05, 0.28, -0.05], R: [0.1, 0.12, 0.13, 0.13, 0.13, 0.13, 0.12, 0.12, 0.11], stem: [-0.6, -0.6, 0.0], amt: 0.5 },
]

export const NAV = [
  { label: 'About', href: '#about' },
  { label: 'What we do', href: '#what' },
  { label: 'Works', href: '/works' },
  { label: 'Talent', href: '#talent' },
  { label: 'Universe', href: '#universe' },
  { label: 'Contact', href: '#contact' },
]

export const DIGITAL = ['Websites', 'Apps & digital products', 'AI workflows & automation', 'Integrations', 'Optimisation']
export const CREATIVE = ['Film & campaigns', 'Photography', 'Motion', '3D / CGI / VFX', 'Design', 'Events & activations']

export const WORKS = artworks.slice(0, 6)

export const DISCIPLINES = [
  'Directors', 'Creative directors', 'Cinematographers / DOPs', 'Photographers', 'Editors',
  'Colourists', 'Motion designers', '3D / CGI / VFX artists', 'Producers', 'Designers',
]

export const UNIVERSE = [
  ['Gallery or list', 'Switch between a visual gallery and a more information-led list.'],
  ['An asymmetrical grid', 'Varied image ratios and a curated rhythm, not identical cards.'],
  ['Collections', 'Highlights and themed selections, curated by FREQ.'],
  ['Submit your work', 'Every submission is reviewed before it is published. Submitting does not guarantee publication.'],
]

export const PRINCIPLES = [
  ['Editorial, not generic', 'Confident typography, considered spacing, strong art direction and purposeful composition.'],
  ['Cinematic, not cluttered', 'Film, photography, motion and project imagery carry the visual identity.'],
  ['Experimental, but usable', 'Interactions add character without making navigation confusing or slow.'],
  ['Clear commercial paths', 'A potential client quickly understands Digital and Creative, and knows how to enquire.'],
  ['Curated community', 'Talent and Universe feel selected and credited, not like an unmoderated feed.'],
  ['Built to grow', 'The structure supports future expansion without requiring a redesign.'],
]

export const ENQUIRIES = [
  ['Digital', 'A website, app, digital product, AI workflow or automation.'],
  ['Creative', 'A film, campaign, photoshoot, motion, 3D or event production.'],
  ['Talent', 'A question about a collaborator or building a team for a project.'],
  ['General', 'Anything else — say hello.'],
]
