# Nikhilesh Rao — Portfolio

An interactive personal portfolio with two complete looks, dark and light, switched by pulling the hanging cord in the top-right corner. It includes an AI chat assistant that answers questions about my work.

Built with React, TypeScript, Vite, Tailwind CSS, GSAP, Framer Motion and Lenis. The chat assistant runs as a Vercel serverless function backed by Google Gemini.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

To use the chat assistant locally, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. Without a key, the rest of the site works and the chat replies "Chat is not configured."

## Deploy

The site is set up for [Vercel](https://vercel.com): import the repository, keep the detected Vite settings, and add `GEMINI_API_KEY` under Project Settings → Environment Variables. Vercel serves the site from `dist/` and deploys `api/chat.ts` as the `/api/chat` function. Vercel Web Analytics is already wired in; turn it on in the Vercel dashboard.

`npm run build` type-checks and builds the site into `dist/`.

## Edit the content

Every fact on the site lives in **`src/data/portfolio.ts`**: name, links, roles, skills, projects, experience, education, highlights and certifications. Change it there and the whole site follows, including what the chat assistant knows.

| What | Where |
|---|---|
| Hero portrait and the figure in Skills | `public/assets/portrait-cutout.webp` (transparent background) |
| Project images | `public/images/projects/` |
| Résumé link | `profile.resume` in `src/data/portfolio.ts` |
| The giant name in the hero | `profile.heroWord` in `src/data/portfolio.ts` |
| Theme colours (dark and light) | top of `src/index.css` |
| Chat assistant rules and model | `api/chat.ts` |

## How the site is put together

| File | What it does |
|---|---|
| `src/components/PullCord.tsx` | The pull cord that switches dark / light mode |
| `src/lib/theme.ts` | Theme switching, saved between visits, with the circular reveal |
| `src/components/Hero.tsx`, `HeroPortrait.tsx` | Hero with the giant name and the portrait |
| `src/components/Expertise.tsx`, `fx/TechOrbit.tsx` | Skills, with three orbits of skills around the portrait |
| `src/components/Projects.tsx` | Filterable project cards and case-study overlays |
| `src/components/Experience.tsx` | Timeline, highlights and certifications |
| `src/components/Contact.tsx` | Contact links and footer |
| `src/components/ChatBot.tsx`, `api/chat.ts` | Chat assistant (UI and serverless function) |

## Credits

Layout and interactions adapted from an open portfolio template ("theme changing portfolio").
