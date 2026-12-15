# Study assistant feature contract

| Capability | Expected behavior |
| --- | --- |
| Conversation | Chat about the site's subjects, tools, notes, and bookings. Distinguish local demo answers from a configured AI backend. |
| Notes lens | Move or drag Lumi over text; magnify nearby words, emphasize the sentence under the pointer, and draw restrained particle trails into the orb. |
| Document intake | Accept supported study files, extract readable text, summarize it, and generate study prompts. Report unsupported, encrypted, empty, or failed extraction plainly. |
| Labs | Check availability, suggest a bookable slot, and continue into the host's normal booking confirmation. |
| Unavailable rooms | Explain the conflict, recommend an internal resource first, and offer a relevant official source when the site lacks one. The visitor chooses whether to open it. |
| Companion behavior | Follow the pointer gently, blink, offer brief contextual phrases, and keep idle particles subtle. |

Do not pretend a static schedule is live inventory, do not silently redirect the visitor, and do not imply that an uploaded file was analyzed unless text extraction succeeded.

