# UI Components

<cite>
**Referenced Files in This Document**
- [button.tsx](file://client/src/components/ui/button.tsx)
- [card.tsx](file://client/src/components/ui/card.tsx)
- [input.tsx](file://client/src/components/ui/input.tsx)
- [label.tsx](file://client/src/components/ui/label.tsx)
- [badge.tsx](file://client/src/components/ui/badge.tsx)
- [progress.tsx](file://client/src/components/ui/progress.tsx)
- [utils.ts](file://client/src/lib/utils.ts)
- [tailwind.config.ts](file://client/tailwind.config.ts)
- [index.css](file://client/src/index.css)
- [Navbar.tsx](file://client/src/components/layout/Navbar.tsx)
- [ATSSimulator.tsx](file://client/src/pages/ATSSimulator.tsx)
- [Dashboard.tsx](file://client/src/pages/Dashboard.tsx)
- [Landing.tsx](file://client/src/pages/Landing.tsx)
- [Login.tsx](file://client/src/pages/Login.tsx)
- [MultiCompare.tsx](file://client/src/pages/MultiCompare.tsx)
- [Register.tsx](file://client/src/pages/Register.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document describes the reusable UI component library used across the client application. It covers the Button, Card, Input, Label, Badge, and Progress components, including their props, styling via Tailwind CSS and design tokens, composition patterns, accessibility features, responsive behavior, and practical usage in forms and layouts. It also outlines the design system principles, color scheme, spacing conventions, and typography used throughout the library.

## Project Structure
The UI components live under client/src/components/ui and are composed with shared utilities and design tokens defined in client/src/lib/utils.ts, client/tailwind.config.ts, and client/src/index.css. Pages import UI components to assemble forms, cards, and interactive layouts.

```mermaid
graph TB
subgraph "UI Components"
BTN["Button<br/>(button.tsx)"]
CARD["Card family<br/>(card.tsx)"]
INPUT["Input<br/>(input.tsx)"]
LABEL["Label<br/>(label.tsx)"]
BADGE["Badge<br/>(badge.tsx)"]
PROG["Progress<br/>(progress.tsx)"]
end
UTILS["Utility: cn()<br/>(utils.ts)"]
TCFG["Tailwind Config<br/>(tailwind.config.ts)"]
CSS["Design Tokens & Utilities<br/>(index.css)"]
BTN --> UTILS
CARD --> UTILS
INPUT --> UTILS
LABEL --> UTILS
BADGE --> UTILS
PROG --> UTILS
BTN --> TCFG
CARD --> TCFG
INPUT --> TCFG
LABEL --> TCFG
BADGE --> TCFG
PROG --> TCFG
BTN --> CSS
CARD --> CSS
INPUT --> CSS
LABEL --> CSS
BADGE --> CSS
PROG --> CSS
```

**Diagram sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [card.tsx:1-79](file://client/src/components/ui/card.tsx#L1-L79)
- [input.tsx:1-25](file://client/src/components/ui/input.tsx#L1-L25)
- [label.tsx:1-20](file://client/src/components/ui/label.tsx#L1-L20)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [progress.tsx:1-41](file://client/src/components/ui/progress.tsx#L1-L41)
- [utils.ts:1-7](file://client/src/lib/utils.ts#L1-L7)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [index.css:1-114](file://client/src/index.css#L1-L114)

**Section sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [card.tsx:1-79](file://client/src/components/ui/card.tsx#L1-L79)
- [input.tsx:1-25](file://client/src/components/ui/input.tsx#L1-L25)
- [label.tsx:1-20](file://client/src/components/ui/label.tsx#L1-L20)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [progress.tsx:1-41](file://client/src/components/ui/progress.tsx#L1-L41)
- [utils.ts:1-7](file://client/src/lib/utils.ts#L1-L7)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [index.css:1-114](file://client/src/index.css#L1-L114)

## Core Components
This section summarizes each component’s purpose, props, styling approach, and typical usage patterns.

- Button
  - Purpose: Interactive control with multiple variants and sizes.
  - Props: Inherits standard button attributes plus variant and size from its variant factory.
  - Styling: Uses a variant factory for variants (default, destructive, outline, secondary, ghost, link, hero, success) and sizes (default, sm, lg, xl, icon). Focus, disabled, and ring styles are applied consistently.
  - Accessibility: Inherits native button semantics; supports focus-visible rings and keyboard operability.
  - Composition: Used widely in navigation and form actions.
  - Example usage paths:
    - [Navbar.tsx:30-104](file://client/src/components/layout/Navbar.tsx#L30-L104)
    - [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
    - [Register.tsx:3-5](file://client/src/pages/Register.tsx#L3-L5)
    - [Landing.tsx:1-2](file://client/src/pages/Landing.tsx#L1-L2)
    - [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)
    - [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
    - [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

- Card
  - Purpose: Container for grouped content with header, title, description, content, and footer parts.
  - Props: Accepts standard div attributes; child components expose specific roles.
  - Styling: Base card uses card background and foreground tokens, subtle border, and elevation shadow. Header, title, description, content, and footer define spacing and typography.
  - Accessibility: Use semantic headings for titles and labels for associated inputs.
  - Composition: Compose CardHeader/CardTitle/CardDescription with CardContent/CardFooter to structure content.
  - Example usage paths:
    - [ATSSimulator.tsx:98-115](file://client/src/pages/ATSSimulator.tsx#L98-L115)
    - [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)
    - [Landing.tsx:1-2](file://client/src/pages/Landing.tsx#L1-L2)

- Input
  - Purpose: Text field for user input.
  - Props: Inherits standard input attributes; supports type and general className.
  - Styling: Rounded borders, card background, muted placeholder, and focus-visible ring; transitions for smooth feedback.
  - Accessibility: Pair with a Label for screen readers and keyboard focus management.
  - Composition: Combine with Label and optional Badge or Button in forms.
  - Example usage paths:
    - [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
    - [Register.tsx:3-5](file://client/src/pages/Register.tsx#L3-L5)
    - [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
    - [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

- Label
  - Purpose: Associates text with form controls.
  - Props: Inherits standard label attributes; applies disabled opacity via peer-disabled utilities.
  - Styling: Medium font weight and compact line height; integrates with peer-based input states.
  - Accessibility: Essential for accessible forms; clicking the label focuses the associated input.
  - Composition: Use alongside Input or other controls.
  - Example usage paths:
    - [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
    - [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
    - [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

- Badge
  - Purpose: Short status or metadata labels.
  - Props: Inherits standard div attributes plus variant from its variant factory.
  - Styling: Circular paddings, border support, and multiple variants (default, secondary, destructive, outline, success, warning, match, missing).
  - Accessibility: Non-interactive; ensure sufficient color contrast against backgrounds.
  - Composition: Display status, tags, or match metrics alongside Cards or Inputs.
  - Example usage paths:
    - [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)
    - [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
    - [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)

- Progress
  - Purpose: Visual indicator of completion or loading state.
  - Props: Accepts standard div attributes plus value (number) and variant (default, success, warning, destructive).
  - Styling: Background bar with animated fill; variant-specific color classes; constrained width and rounded fill.
  - Accessibility: Provide numeric context or aria-live regions for dynamic updates.
  - Composition: Show matching score, upload progress, or step completion.
  - Example usage paths:
    - [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
    - [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

**Section sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [card.tsx:1-79](file://client/src/components/ui/card.tsx#L1-L79)
- [input.tsx:1-25](file://client/src/components/ui/input.tsx#L1-L25)
- [label.tsx:1-20](file://client/src/components/ui/label.tsx#L1-L20)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [progress.tsx:1-41](file://client/src/components/ui/progress.tsx#L1-L41)
- [Navbar.tsx:30-104](file://client/src/components/layout/Navbar.tsx#L30-L104)
- [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- [Register.tsx:3-5](file://client/src/pages/Register.tsx#L3-L5)
- [Landing.tsx:1-2](file://client/src/pages/Landing.tsx#L1-L2)
- [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

## Architecture Overview
The UI components share a consistent styling pipeline:
- Utility function cn merges Tailwind classes safely.
- Tailwind config defines design tokens (colors, radii, shadows, animations).
- index.css defines CSS variables for tokens and utility classes for gradients and shadows.
- Components apply tokens via Tailwind utilities and variant factories.

```mermaid
graph LR
CN["cn()<br/>(utils.ts)"] --> BTN["Button<br/>(button.tsx)"]
CN --> CARD["Card family<br/>(card.tsx)"]
CN --> INPUT["Input<br/>(input.tsx)"]
CN --> LABEL["Label<br/>(label.tsx)"]
CN --> BADGE["Badge<br/>(badge.tsx)"]
CN --> PROG["Progress<br/>(progress.tsx)"]
TCFG["Tailwind Config<br/>(tailwind.config.ts)"] --> BTN
TCFG --> CARD
TCFG --> INPUT
TCFG --> LABEL
TCFG --> BADGE
TCFG --> PROG
CSS["Design Tokens & Utilities<br/>(index.css)"] --> BTN
CSS --> CARD
CSS --> INPUT
CSS --> LABEL
CSS --> BADGE
CSS --> PROG
```

**Diagram sources**
- [utils.ts:1-7](file://client/src/lib/utils.ts#L1-L7)
- [tailwind.config.ts:1-120](file://client/tailwind.config.ts#L1-L120)
- [index.css:1-114](file://client/src/index.css#L1-L114)
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [card.tsx:1-79](file://client/src/components/ui/card.tsx#L1-L79)
- [input.tsx:1-25](file://client/src/components/ui/input.tsx#L1-L25)
- [label.tsx:1-20](file://client/src/components/ui/label.tsx#L1-L20)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [progress.tsx:1-41](file://client/src/components/ui/progress.tsx#L1-L41)

## Detailed Component Analysis

### Button
- Props
  - Inherits standard button attributes (e.g., onClick, disabled).
  - variant: Selects preset style group (default, destructive, outline, secondary, ghost, link, hero, success).
  - size: Selects sizing group (default, sm, lg, xl, icon).
- Styling approach
  - Uses a variant factory to compose base classes with variant and size-specific modifiers.
  - Focus-visible ring and ring-offset are applied for accessibility.
  - Disabled state reduces pointer events and opacity.
- Accessibility
  - Native button semantics; focus-visible ring ensures keyboard navigation visibility.
- Responsive and composition
  - Sizes adapt to different screen contexts; icon size enables compact toolbar buttons.
- Usage patterns
  - Navigation: Secondary vs ghost for active/inactive states.
  - Forms: Destructive for delete actions, success for confirmations.
  - Hero variant for prominent calls-to-action.

```mermaid
classDiagram
class Button {
+ButtonProps
+variant
+size
+disabled
+onClick()
}
class ButtonVariants {
+default
+destructive
+outline
+secondary
+ghost
+link
+hero
+success
+defaultSize
+sm
+lg
+xl
+icon
}
Button --> ButtonVariants : "uses"
```

**Diagram sources**
- [button.tsx:5-35](file://client/src/components/ui/button.tsx#L5-L35)

**Section sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [Navbar.tsx:30-104](file://client/src/components/layout/Navbar.tsx#L30-L104)
- [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- [Register.tsx:3-5](file://client/src/pages/Register.tsx#L3-L5)
- [Landing.tsx:1-2](file://client/src/pages/Landing.tsx#L1-L2)
- [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

### Card
- Props
  - Card: Standard div attributes.
  - CardHeader/CardContent/CardFooter: Standard div attributes.
  - CardTitle/CardDescription: Standard heading/paragraph attributes.
- Styling approach
  - Base card uses card background/foreground, border, and shadow tokens.
  - Header/Footer enforce consistent spacing and alignment.
  - Title uses elevated typography scale; description uses muted text.
- Accessibility
  - Use semantic heading elements for titles.
- Composition patterns
  - Header + Title + Description for metadata.
  - Content area for dense content; Footer for actions.

```mermaid
classDiagram
class Card {
+HTMLAttributes<HTMLDivElement>
}
class CardHeader {
+HTMLAttributes<HTMLDivElement>
}
class CardTitle {
+HTMLAttributes<HTMLHeadingElement>
}
class CardDescription {
+HTMLAttributes<HTMLParagraphElement>
}
class CardContent {
+HTMLAttributes<HTMLDivElement>
}
class CardFooter {
+HTMLAttributes<HTMLDivElement>
}
Card --> CardHeader : "contains"
Card --> CardTitle : "contains"
Card --> CardDescription : "contains"
Card --> CardContent : "contains"
Card --> CardFooter : "contains"
```

**Diagram sources**
- [card.tsx:4-78](file://client/src/components/ui/card.tsx#L4-L78)

**Section sources**
- [card.tsx:1-79](file://client/src/components/ui/card.tsx#L1-L79)
- [ATSSimulator.tsx:98-115](file://client/src/pages/ATSSimulator.tsx#L98-L115)
- [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)
- [Landing.tsx:1-2](file://client/src/pages/Landing.tsx#L1-L2)

### Input
- Props
  - Inherits standard input attributes (e.g., type, value, onChange).
- Styling approach
  - Rounded borders, card background, muted placeholder, and focus-visible ring.
  - Transition for smooth focus and interaction states.
- Accessibility
  - Always pair with a Label; ensure sufficient contrast and visible focus.
- Composition
  - Inline with Label and optional Badge or Button.

```mermaid
classDiagram
class Input {
+InputProps
+type
+value
+onChange()
}
Input --> Label : "paired with"
```

**Diagram sources**
- [input.tsx:4-24](file://client/src/components/ui/input.tsx#L4-L24)

**Section sources**
- [input.tsx:1-25](file://client/src/components/ui/input.tsx#L1-L25)
- [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- [Register.tsx:3-5](file://client/src/pages/Register.tsx#L3-L5)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

### Label
- Props
  - Inherits standard label attributes.
- Styling approach
  - Medium font weight and reduced line height; peer-disabled utilities for disabled states.
- Accessibility
  - Essential for associating text with controls; improves keyboard and assistive tech usability.

```mermaid
classDiagram
class Label {
+LabelHTMLAttributes
}
Label --> Input : "labels"
```

**Diagram sources**
- [label.tsx:4-17](file://client/src/components/ui/label.tsx#L4-L17)

**Section sources**
- [label.tsx:1-20](file://client/src/components/ui/label.tsx#L1-L20)
- [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

### Badge
- Props
  - Inherits standard div attributes plus variant.
- Styling approach
  - Circular padding, border support, and multiple variants (default, secondary, destructive, outline, success, warning, match, missing).
- Accessibility
  - Non-interactive; ensure sufficient contrast and avoid conveying critical actions.

```mermaid
classDiagram
class Badge {
+HTMLAttributes<HTMLDivElement>
+variant
}
class BadgeVariants {
+default
+secondary
+destructive
+outline
+success
+warning
+match
+missing
}
Badge --> BadgeVariants : "uses"
```

**Diagram sources**
- [badge.tsx:5-24](file://client/src/components/ui/badge.tsx#L5-L24)

**Section sources**
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [Dashboard.tsx:3-5](file://client/src/pages/Dashboard.tsx#L3-L5)

### Progress
- Props
  - Inherits standard div attributes plus value (number) and variant (default, success, warning, destructive).
- Styling approach
  - Secondary background bar with rounded fill; variant-specific color classes; constrained width and smooth transition.
- Accessibility
  - Provide numeric context or aria-live regions for dynamic updates.

```mermaid
flowchart TD
Start(["Render Progress"]) --> Compute["Clamp value to 0..100"]
Compute --> ApplyVariant["Select variant class"]
ApplyVariant --> SetWidth["Set inline width (%)"]
SetWidth --> End(["Visible Fill"])
```

**Diagram sources**
- [progress.tsx:9-37](file://client/src/components/ui/progress.tsx#L9-L37)

**Section sources**
- [progress.tsx:1-41](file://client/src/components/ui/progress.tsx#L1-L41)
- [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)
- [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)

## Dependency Analysis
- Internal dependencies
  - All components depend on cn for safe class merging.
  - Variants rely on Tailwind utility classes defined in the design system.
- External dependencies
  - class-variance-authority powers variant factories.
  - tailwind-merge and clsx merge conflicting Tailwind classes.
  - tailwindcss-animate provides keyframes and animation utilities.
- Coupling and cohesion
  - Components are cohesive around a single responsibility and loosely coupled via shared utilities and tokens.

```mermaid
graph TB
BTN["Button"] --> CN["cn()"]
CARD["Card"] --> CN
INPUT["Input"] --> CN
LABEL["Label"] --> CN
BADGE["Badge"] --> CN
PROG["Progress"] --> CN
BTN --> CVA["class-variance-authority"]
BADGE --> CVA
CN --> TM["tailwind-merge"]
CN --> CLX["clsx"]
BTN --> ANIM["tailwindcss-animate"]
PROG --> ANIM
```

**Diagram sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [utils.ts:1-7](file://client/src/lib/utils.ts#L1-L7)
- [tailwind.config.ts:116-116](file://client/tailwind.config.ts#L116-L116)

**Section sources**
- [button.tsx:1-55](file://client/src/components/ui/button.tsx#L1-L55)
- [badge.tsx:1-37](file://client/src/components/ui/badge.tsx#L1-L37)
- [utils.ts:1-7](file://client/src/lib/utils.ts#L1-L7)
- [tailwind.config.ts:116-116](file://client/tailwind.config.ts#L116-L116)

## Performance Considerations
- Prefer variant factories for consistent, cacheable class combinations.
- Use minimal inline styles (e.g., width) only when necessary (as in Progress).
- Keep className merging centralized via cn to reduce DOM churn.
- Leverage CSS transitions and keyframes for smooth animations without heavy JavaScript.

## Troubleshooting Guide
- Conflicting Tailwind classes
  - Symptom: Unexpected overrides or missing styles.
  - Resolution: Ensure cn is used to merge classes; prefer variant factory defaults over ad-hoc overrides.
  - Reference: [utils.ts:4-6](file://client/src/lib/utils.ts#L4-L6)
- Missing focus rings or poor keyboard UX
  - Symptom: No visible focus state.
  - Resolution: Use Button or ensure focus-visible utilities are present; test with Tab navigation.
  - References: [button.tsx:6-6](file://client/src/components/ui/button.tsx#L6-L6), [input.tsx:12-12](file://client/src/components/ui/input.tsx#L12-L12)
- Low contrast text
  - Symptom: Hard-to-read labels or badges.
  - Resolution: Use foreground/background tokens; verify variant choices.
  - References: [index.css:21-42](file://client/src/index.css#L21-L42), [tailwind.config.ts:22-68](file://client/tailwind.config.ts#L22-L68)
- Disabled state not applied
  - Symptom: Button or Input still clickable when disabled.
  - Resolution: Pass disabled prop; verify variant factory disabled classes.
  - References: [button.tsx:6-6](file://client/src/components/ui/button.tsx#L6-L6), [input.tsx:12-12](file://client/src/components/ui/input.tsx#L12-L12)

**Section sources**
- [utils.ts:4-6](file://client/src/lib/utils.ts#L4-L6)
- [button.tsx:6-6](file://client/src/components/ui/button.tsx#L6-L6)
- [input.tsx:12-12](file://client/src/components/ui/input.tsx#L12-L12)
- [index.css:21-42](file://client/src/index.css#L21-L42)
- [tailwind.config.ts:22-68](file://client/tailwind.config.ts#L22-L68)

## Conclusion
The UI component library follows a consistent, design-token-driven approach using Tailwind CSS and variant factories. Components are accessible, composable, and optimized for common patterns like forms, navigation, and content cards. By leveraging shared utilities and tokens, teams can maintain visual coherence and efficient development across pages and features.

## Appendices

### Design System Principles
- Color scheme
  - Primary brand color with light/dark variants.
  - Semantic feedback colors: destructive, success, warning.
  - Surface tokens: background, card, popover, muted.
- Spacing and typography
  - Inter as the primary font stack.
  - Consistent border radius tokens; card and content areas use rounded corners.
- Motion and shadows
  - Elevation shadows for cards; glow effects for hero actions.
  - Smooth transitions for interactive states.

**Section sources**
- [tailwind.config.ts:18-114](file://client/tailwind.config.ts#L18-L114)
- [index.css:5-113](file://client/src/index.css#L5-L113)

### Component Prop Reference
- Button
  - Props: Inherits button HTML attributes; variant, size from variant factory.
  - Example usage: [Navbar.tsx:30-104](file://client/src/components/layout/Navbar.tsx#L30-L104), [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- Card family
  - Props: Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter accept standard HTML attributes.
  - Example usage: [ATSSimulator.tsx:98-115](file://client/src/pages/ATSSimulator.tsx#L98-L115)
- Input
  - Props: Inherits input HTML attributes; supports type.
  - Example usage: [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- Label
  - Props: Inherits label HTML attributes.
  - Example usage: [Login.tsx:3-6](file://client/src/pages/Login.tsx#L3-L6)
- Badge
  - Props: Inherits div HTML attributes; variant from variant factory.
  - Example usage: [ATSSimulator.tsx:1-6](file://client/src/pages/ATSSimulator.tsx#L1-L6)
- Progress
  - Props: Inherits div HTML attributes; value, variant.
  - Example usage: [MultiCompare.tsx:1-6](file://client/src/pages/MultiCompare.tsx#L1-L6)