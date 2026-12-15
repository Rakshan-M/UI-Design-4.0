# ShiftLab UI Design 4.0

ShiftLab is an engineering study workspace for campus lab bookings, experiment preparation, viva revision, code compilers, and Lumi's Liquid Lens notes assistant.

## What's in 4.0

- A simplified engineering-only workspace with Lab Slots promoted directly after the hero.
- A sample lab timetable and local demo reservation flow.
- Physics and chemistry experiment guides with viva questions, answers, and MCQ practice.
- Lumi note uploads for text, PDF, DOCX, and PPTX study materials, with source-based summaries and questions.
- A shared Lumi orb across the hero, Liquid Lens notes, and fixed-height footer.
- Three student demo accounts for Rakshan M, D. Mitthun, and Harsha D Y.

Campus availability and reservations are front-end demo data. This site does not connect to a live campus timetable or booking service.

## Run locally

Serve this directory from any static web server. For example:

```bash
python -m http.server 8787
```

Then open `http://localhost:8787`.

## Deployment

The GitHub Actions workflow in `.github/workflows/pages.yml` deploys the repository root to GitHub Pages when changes are pushed to `main`.

