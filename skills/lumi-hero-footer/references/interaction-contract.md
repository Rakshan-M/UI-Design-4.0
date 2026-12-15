# Hero and footer interaction contract

Keep the component small enough to embed in an existing site. Expose host callbacks or custom events for the four hero destinations and for opening Lumi chat; do not hard-code the source site's routes.

| State | Expected behavior |
| --- | --- |
| Hero | Large saturated glass orb; click reveals the four destination cards with a gentle scale and fade. |
| Compact | Orb follows the site's chosen home anchor, looks toward the pointer, and stays clear of dialogs and controls. |
| Idle | After a pause, Lumi shows a brief last-spot message; a later, occasional particle trail points toward that location. |
| Footer | Full orb settles inside the existing footer bounds and offers a goodbye plus a click-to-chat action. |
| Reduced motion | Keep the orb and controls visible while disabling wandering, large scale changes, and particle trails. |

Use circular clipping and circular gradient glints only. The content layer must preserve alpha so the orb never has a square backdrop.

