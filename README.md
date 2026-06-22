<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Yasmeine — SPE SU SC BD Hub

A starter dashboard application built with React, Vite, and Tailwind CSS, integrated with Gemini (AI) for assistant features. This README explains how to run the project locally, configure the Gemini API key, and troubleshoot common setup issues.

## Features

- Vite + React frontend
- Tailwind CSS utility-first styling
- Core dashboard layout and session persistence
- Configuration and examples for Gemini API integration

## Prerequisites

- Node.js v16 or newer
- npm (comes with Node.js) or pnpm/yarn if you prefer

## Quick start — Run locally

1. Clone the repository:

```bash
git clone https://github.com/ykholeaf-bot/Yasmeine.git
cd Yasmeine
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the project root and add your Gemini API key (do NOT commit this file):

```env
# .env.local
GEMINI_API_KEY=your_api_key_here
# Optional: VITE_ prefixes if code reads via import.meta.env in the frontend
# VITE_GEMINI_API_KEY=your_api_key_here
```

Notes:
- If the frontend uses Vite's import.meta.env, prefix environment variables with `VITE_` (e.g. `VITE_GEMINI_API_KEY`).
- The repository may include server-side code that reads `process.env.GEMINI_API_KEY` — check source files to confirm which variable name is expected.

4. Start the development server:

```bash
npm run dev
```

5. Build for production:

```bash
npm run build
# Preview the production build
npm run preview
```

## Configuration checklist

- Ensure your `.env.local` file is present and the API key is valid.
- If you see errors about undefined environment variables, open the code that calls the Gemini API and verify whether it expects `GEMINI_API_KEY` or `VITE_GEMINI_API_KEY`.
- If API calls fail, check network connectivity and whether the key has usage limits or IP restrictions.

## Common issues & fixes

- "Module not found" or import errors: run `npm install` again and check for typos in import paths.
- Tailwind not applying styles: ensure `tailwind.config.js` includes the correct `content` paths (e.g., `src/**/*.{js,ts,jsx,tsx}`) and that the PostCSS/Vite plugin is configured.
- Build fails with syntax errors: open the file and check for unmatched JSX tags or missing imports.
- Missing GEMINI key errors: add `.env.local` with the correct variable name, restart the dev server after changing env files.

## Security and best practices

- Never commit `.env.local` or any file that contains secrets. Add `.env.local` to `.gitignore`.
- Prefer storing sensitive keys in a secret manager for production deployments.

## Contributing

If you'd like to improve the project, please:

1. Fork the repo
2. Create a feature branch
3. Open a PR with a clear description of changes

## License

This project does not include a license file in the repository. If you want to add one, consider adding an `MIT` or `Apache-2.0` LICENSE file.

## Contact

If you need more help fixing specific runtime errors, tell me which command you ran (`npm run dev` or `npm run build`) and paste the terminal error output — I will diagnose and fix the exact issues.
