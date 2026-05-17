# 3D Landing Screen Specification

## 1. Project Overview

- **Project Name**: 3D Landing Screen
- **Type**: Single-page interactive website
- **Core Functionality**: Immersive 3D landing page with animated geometric shapes, parallax effects, and theme toggle between light and dark modes
- **Target Users**: Portfolio visitors, landing page viewers

## 2. UI/UX Specification

### Layout Structure

- **Header**: Fixed top navigation with logo and theme toggle button
- **Hero Section**: Full viewport 3D animated scene with floating geometric objects
- **Content Area**: Centered content overlay on top of 3D scene
- **Floating Elements**: Decorative 3D shapes (icosahedron, torus, octahedron) that rotate and float

### Visual Design

#### Color Palette

**Dark Theme (Default)**:
- Background: `#0a0a0f` (deep space black)
- Primary: `#00f5d4` (electric cyan)
- Secondary: `#7b2cbf` (vivid purple)
- Accent: `#ff6b6b` (coral red)
- Text: `#ffffff`
- Subtext: `#a0a0b0`

**Light Theme**:
- Background: `#f8f9fc` (soft white)
- Primary: `#006d77` (deep teal)
- Secondary: `#9d4edd` (medium purple)
- Accent: `#e63946` (bright red)
- Text: `#1a1a2e`
- Subtext: `#6c757d`

#### Typography

- **Heading Font**: "Syne", sans-serif (bold, futuristic)
- **Body Font**: "DM Sans", sans-serif
- **Hero Title**: 4rem (64px), font-weight 800
- **Subtitle**: 1.5rem (24px), font-weight 400
- **Body**: 1rem (16px)

#### Spacing System

- Section padding: 80px vertical
- Content max-width: 1200px
- Element gaps: 24px standard

#### Visual Effects

- 3D rotating geometric shapes with CSS transforms
- Floating animation (up/down motion)
- Glow effects on shapes using box-shadow
- Smooth theme transition (0.5s ease)
- Parallax scroll effect
- Hover effects on buttons (scale, glow)

### Components

1. **Theme Toggle Button**
   - Icon-based (sun/moon icons)
   - Smooth toggle animation
   - Persists preference in localStorage

2. **Navigation Bar**
   - Logo text on left
   - Theme toggle on right
   - Glassmorphism effect (backdrop-blur)

3. **3D Geometric Shapes**
   - Icosahedron (dodecahedron CSS shape)
   - Torus (ring shape)
   - Octahedron (diamond shape)
   - Each rotates on X/Y/Z axes
   - Different animation speeds

4. **Hero Content**
   - Main headline with gradient text
   - Subtitle with typing effect (optional)
   - CTA button with hover glow

5. **CTA Button**
   - Pill shape with gradient background
   - Pulse animation on hover
   - Icon arrow that animates on hover

## 3. Functionality Specification

### Core Features

1. **Theme Toggle**
   - Click to switch between light/dark
   - Smooth CSS transition
   - Store preference in localStorage
   - Apply on page load

2. **3D Shapes Animation**
   - Continuous rotation on multiple axes
   - Floating up/down motion
   - Different speeds per shape
   - Performance optimized with transform3d

3. **Scroll Effects**
   - Parallax movement of shapes on scroll
   - Content fade-in on load

4. **Responsive Design**
   - Mobile: Simplified 3D scene (fewer shapes)
   - Tablet/Desktop: Full 3D experience

### User Interactions

- Hover on shapes: Slight scale increase
- Hover on CTA: Glow effect + arrow animation
- Click theme toggle: Instant theme switch with smooth transition

### Edge Cases

- localStorage unavailable: Default to dark theme
- Reduced motion preference: Disable animations
- Mobile performance: Reduce shape count

## 4. Acceptance Criteria

- [ ] Page loads with 3D animated shapes visible
- [ ] Theme toggle switches between light and dark modes
- [ ] Theme preference persists across page refresh
- [ ] Shapes rotate continuously with different speeds
- [ ] Shapes float up and down
- [ ] CTA button has hover glow effect
- [ ] Responsive on mobile (shapes visible but simplified)
- [ ] Smooth transitions on theme change
- [ ] No console errors