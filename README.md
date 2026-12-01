# NEREID - The Hadal Frontier

A cinematic deep-ocean expedition: pilot a tethered research submersible through a hydrothermal vent field 3,800 metres below the surface.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://nereid-hadal-frontier-3d.vercel.app)
[![CI](https://github.com/devtechedge/nereid-hadal-frontier-3d/actions/workflows/ci.yml/badge.svg)](https://github.com/devtechedge/nereid-hadal-frontier-3d/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Live Demo

**https://nereid-hadal-frontier-3d.vercel.app**

> Status: production build, ready to explore. Everything runs client side. There is no backend, no account and no data collection. The environment is fictional and does not reconstruct a real trench or expedition.

---

## Screenshots

| Mission overview | ROV inspection |
|------------------|----------------|
| ![Mission overview](docs/screenshots/01-overview.jpg) | ![ROV inspection](docs/screenshots/02-rov-inspection.jpg) |

| Black smoker | Life around the vents |
|--------------|-----------------------|
| ![Black smoker](docs/screenshots/03-black-smoker.jpg) | ![Vent fauna](docs/screenshots/04-marine-life.jpg) |

---

## Features

- Explore a procedural vent field with four irregular chimneys, mineral terraces, warm vent mouths and rising hydrothermal plumes.
- Observe a detailed research vehicle with an observation dome, six ducted thrusters, a manipulator arm, spotlight beams and a moving umbilical.
- Switch between five framed camera viewpoints: overview, vehicle inspection, black smoker, vent life and abyssal canyon.
- Pilot the submersible with keyboard or touch controls inside a bounded area with simplified collision.
- Operate forward spotlights with adjustable intensity, trigger a sonar sweep and scan three targets into a discovery log with field notes.
- Watch tube worms, vent crabs, fish and drifting organisms animate quietly in foggy, depth-layered water.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| App | Next.js 16 App Router, React 19 |
| Language | TypeScript strict |
| 3D | Three.js, React Three Fiber, Drei |
| State | Zustand |
| Styling | CSS |
| Tests | Vitest and Playwright |
| Hosting | Vercel |
| CI | GitHub Actions |

---

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Run the full check suite with `npm run verify` (lint, typecheck, unit tests and production build).

---

## License

MIT. See [LICENSE](LICENSE).
