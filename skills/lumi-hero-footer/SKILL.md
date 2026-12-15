---
name: lumi-hero-footer
description: Build or adapt Lumi as an expressive orb in a website hero and footer, including smooth morphing, pointer play, and idle cues. Use when a site needs the large-header and footer version of Lumi.
---

# Lumi Hero and Footer

Implement a single continuous Lumi orb that begins in the hero, becomes a compact companion as the visitor scrolls, and settles as a complete orb in the footer. Keep the footer height fixed while Lumi arrives. Use the interaction contract in [references/interaction-contract.md](references/interaction-contract.md).

## Integration

- Inspect the target site's hero, footer, navigation, and floating overlays before choosing anchors. Reuse its layout and design tokens; keep Lumi's warm coral, amber, and pearl glass palette saturated enough to read.
- Use one shared state and one rendering path for hero, compact, and footer modes. Move the orb between anchors rather than mounting several visible copies.
- Make the large hero orb an accessible button. Clicking it reveals four clear destinations: Book Lab, Code Compiler, Engineering, and Lumi Study Assistant. Let the host site provide the route targets.
- Add cursor gaze, soft breathing, blink, a small “catch me” response, and an idle “marked your last spot” cue. After a longer idle period, send a light particle trace toward the last pointer position. Keep motion low-amplitude and use the browser's reduced-motion preference.
- Ensure the footer interaction opens the assistant, displays a short goodbye, and keeps the orb fully visible. Respect modal stacking so Lumi never covers sign-in, dashboard, or booking dialogs.
- Validate the orb in the hero, compact state, footer, and over a modal. Check a small screen and keyboard activation.

## Glass rendering rule

Do not put a clipped SVG blur filter over the orb: its filter bounds can leave a visible rectangular patch. Build glints from circular radial gradients, clip the glass and its children to a circle, and keep the rendering canvas transparent outside the sphere. If a rectangle appears in any orb size, inspect filters, canvas backgrounds, and clipping before adjusting colors.

For the ShiftLab implementation, the integrated reference is `liquid-glass-agent.js` with its `.lg-*` styles in `styles.css`. Adapt anchors and callbacks to the new site's structure rather than copying its app-specific selectors blindly.

