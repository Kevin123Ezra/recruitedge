# RecruitEdge

RecruitEdge is a React + TypeScript app for AI-assisted hiring and career workflows.

It includes:
- Resume-to-job analysis with ATS-oriented suggestions
- Interview practice with adaptive follow-up questions
- Candidate pipeline and job discovery flows
- Recruiter dashboard for scouting, comparing, and reviewing candidates
- Career coach tools (Q&A, path simulation, negotiation, trends)

## Tech Stack
- React 19
- TypeScript
- Vite
- Recharts
- Google GenAI SDK (`@google/genai`)

## Project Structure
```text
.
|-- App.tsx
|-- components/
|   |-- AuthView.tsx
|   |-- Dashboard.tsx
|   |-- RecruiterDashboard.tsx
|   `-- CareerCoach.tsx
|-- services/
|   `-- geminiService.ts
|-- types.ts
|-- index.tsx
`-- index.html
```

## Prerequisites
- Node.js 18+
- npm 9+
- A Google Gemini API key

## Setup
1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` (do not commit it):
```env
# Required for current code path in services/geminiService.ts
API_KEY="your_gemini_api_key_here"
```

3. Start development server:
```bash
npm run dev
```

4. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Scripts
- `npm run dev` - Start local dev server
- `npm run build` - Create production build
- `npm run preview` - Preview production build locally

## How It Works
- `services/geminiService.ts` contains all AI calls (resume analysis, scouting, interview feedback, coaching, etc.).
- UI state and routing are managed in `App.tsx` and feature components under `components/`.
- Charts and visual analytics use `recharts`.

## Security Notes
- Never commit `.env.local` or API keys.
- Rotate keys immediately if they are exposed in screenshots, chat logs, or commits.
- Prefer server-side API calls for production deployments when handling sensitive keys.

## Deployment
Build the app:
```bash
npm run build
```

