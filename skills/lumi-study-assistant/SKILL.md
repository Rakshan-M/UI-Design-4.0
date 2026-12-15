---
name: lumi-study-assistant
description: Build or adapt Lumi as a floating study assistant with conversational chat, a liquid-note lens, document summaries, lab availability and contextual learning routes. Use when a site needs the assistant and its home panel without the large hero/footer orb.
---

# Lumi Study Assistant

Create the assistant as a self-contained module that can be embedded without the large hero or footer treatment. Keep the chat panel, note lens, and document intake usable on their own. Use the feature contract in [references/assistant-contract.md](references/assistant-contract.md).

## Integration

- Inspect the site's booking, learning, and compiler routes. Connect Lumi through explicit host callbacks or custom events; keep availability and booking data owned by the host.
- Provide a compact launcher and a responsive assistant home with accessible message history, clear upload state, prompt suggestions, and keyboard submission/close behavior.
- Support text, PDF, DOC/DOCX, PPT/PPTX, and notes where the host has a parser. Summarize extracted text locally or through the host's configured model. Never claim a file was read if extraction failed; show a clear format or empty-text message.
- Add the liquid-note interaction: soften surrounding copy, sharpen the current sentence, magnify under the orb, and draw a few warm particles from the selected words toward Lumi. Use smooth easing and respect reduced motion.
- Let users ask for lab availability or request a booking. Check the host's actual data; distinguish a demo timetable from live inventory. A booking must follow the host's authentication and confirmation flow.
- When a lab is unavailable, have Lumi explain why and offer relevant in-site material where available. If there is no matching page, offer a verified official learning source. Ask the visitor before navigating away.
- Keep the assistant below sign-in, dashboard, and booking overlays in the stacking order. Provide a close action, Escape handling, focus visibility, and a small-screen layout.

## ShiftLab reference

The current site implementation lives in `liquid-glass-agent.js`, `app.js`, and the `.lg-*`, `.manuscript-*`, and `.ai-tutor-*` styles in `styles.css`. Reuse its behavior as a reference, but map integrations to the target site's own routes, backend, and file parsers.

