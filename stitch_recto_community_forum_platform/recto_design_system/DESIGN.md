---
name: Recto Design System
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daef'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3ff'
  surface-container: '#e9edff'
  surface-container-high: '#e1e8fd'
  surface-container-highest: '#dce2f7'
  on-surface: '#141b2b'
  on-surface-variant: '#464555'
  inverse-surface: '#293040'
  inverse-on-surface: '#edf0ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#712ae2'
  on-secondary: '#ffffff'
  secondary-container: '#8a4cfc'
  on-secondary-container: '#fffbff'
  tertiary: '#005338'
  on-tertiary: '#ffffff'
  tertiary-container: '#006e4b'
  on-tertiary-container: '#67f4b7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#eaddff'
  secondary-fixed-dim: '#d2bbff'
  on-secondary-fixed: '#25005a'
  on-secondary-fixed-variant: '#5a00c6'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f9f9ff'
  on-background: '#141b2b'
  surface-variant: '#dce2f7'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-sm:
    fontFamily: Geist
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
  stack-xl: 40px
---

## Brand & Style
The design system is built for a high-velocity community environment. It balances a **Modern Corporate** foundation with **Minimalist** restraint to ensure the UI feels "fast" and stays out of the way of user-generated content. The brand personality is youth-friendly and energetic, achieved through vibrant indigo/purple accents and soft, organic card shapes. 

The aesthetic avoids heavy shadows in favor of subtle borders and tonal layering, ensuring the platform feels like a social space rather than a productivity tool. The emotional response should be one of clarity, speed, and approachability.

## Colors
The palette is anchored by a high-energy "Hyper-Indigo" primary and a "Vivid-Purple" secondary, used primarily for interactive states and brand-building moments. 

- **Primary & Secondary:** Reserved for actions (buttons, active links) and brand accents (user badges, thread highlights).
- **Background & Surfaces:** The interface uses a light gray base (#F9FAFB) to reduce eye strain. Pure white (#FFFFFF) is reserved exclusively for elevated card surfaces to create visual distinction.
- **Neutral:** A range of charcoals is used for text hierarchy, ensuring high legibility while avoiding the harshness of pure black.

## Typography
This design system utilizes **Geist** for its technical precision and modern, "developer-adjacent" aesthetic that appeals to young tech-savvy users. 

- **Weight Strategy:** Headlines use Semibold (600) and Bold (700) weights with slight negative letter spacing to create a tight, punchy look. 
- **Readability:** Body text is optimized at 16px for long-form forum posts, ensuring comfort during extended reading sessions. 
- **Scale:** On mobile, display titles scale down aggressively to ensure threads remain readable without excessive vertical scrolling.

## Layout & Spacing
The layout follows a **Fluid Grid** model with a maximum content width of 1280px to prevent lines of text from becoming too long on ultra-wide displays.

- **Rhythm:** An 8px linear scale is used for all layout-level spacing, while a 4px scale is used for internal component padding.
- **Breakpoints:** 
  - **Mobile (<640px):** Single column, 16px side margins. 
  - **Tablet (640px - 1024px):** Two columns (Main Feed + Sidebar), 24px margins.
  - **Desktop (>1024px):** Three columns (Navigation + Feed + Community Info).
- **Density:** Generous "breathable" white space is prioritized between forum threads to reduce visual noise.

## Elevation & Depth
This design system relies on **Tonal Layers** and **Low-Contrast Outlines** rather than heavy shadows to signify depth.

- **Level 0 (Background):** #F9FAFB. The canvas everything sits on.
- **Level 1 (Cards/Feeds):** White (#FFFFFF) surface with a 1px solid border (#F3F4F6). No shadow.
- **Level 2 (Dropdowns/Modals):** White (#FFFFFF) surface with a subtle ambient shadow (Blur: 12px, Opacity: 4%, Color: #000) and a 1px border (#E5E7EB).
- **Interactive Depth:** When a card is hovered, it should not lift; instead, the border color shifts to the primary color at low opacity (Primary-100).

## Shapes
The shape language is defined by **Soft/Rounded** containers that evoke friendliness. 

- **Cards & Major Containers:** Use `rounded-2xl` (1rem) to create a soft, modern enclosure for content.
- **Buttons & Inputs:** Use `rounded-lg` (0.5rem) for a more structured, functional feel within those containers.
- **Badges/Avatars:** Use `rounded-full` (Pill-shaped) to distinguish users and tags from the structural grid of the platform.

## Components

### Buttons
- **Primary:** Solid background (#4F46E5), white text. Transition to darker indigo on hover.
- **Secondary:** Light purple tint background (Secondary-50), purple text (#7C3AED).
- **Ghost:** No background, charcoal text. Used for secondary actions like "Cancel" or "Share".

### Cards
- Standard thread cards feature 24px internal padding, `rounded-2xl` corners, and a 1px border (#F3F4F6).
- Cards should have a subtle 200ms transition on hover for border color changes.

### Inputs & Text Areas
- Background: #FFFFFF. Border: #E5E7EB.
- Focus State: Border color shifts to Primary (#4F46E5) with a 2px outer glow (ring) of the same color at 20% opacity.
- Labels: Use `label-md` in Neutral-500, placed 8px above the input field.

### Chips & Badges
- **Community Tags:** Small, `rounded-full` with a light gray background and `label-md` text.
- **Status Badges:** Use semantic colors (Success/Warning/Error) with 10% opacity backgrounds and 100% opacity text for a "glass" tag effect.

### Lists
- Thread lists should use horizontal dividers (1px solid #F3F4F6) with no side borders to emphasize the vertical flow of information.