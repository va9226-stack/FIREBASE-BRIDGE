# Firebase Desktop Bridge

## Overview
A React + TypeScript application built with Vite that provides a Bridge Portal interface for Firebase desktop operations.

## Project Structure
- `firebase-desktop-bridge (3)/` - Main application directory
  - `App.tsx` - Main application component
  - `components/` - React components
  - `services/` - Service layer
  - `types.ts` - TypeScript type definitions
  - `constants.tsx` - Application constants
  - `vite.config.ts` - Vite configuration

## Tech Stack
- React 19
- TypeScript
- Vite
- @google/genai (Gemini AI integration)
- JSZip

## Development
- Frontend runs on port 5000
- Run with: `npm run dev` from the project directory
- Build with: `npm run build`

## Documentation
- Final Blueprint: `docs/FINAL_BLUEPRINT.md`
- Integration Specification: `docs/INTEGRATION_SPECIFICATION.md`
- Claims/Innovations: `docs/CLAIMS.md`
- Prior Art: `docs/PRIOR_ART.md`
- Changelog: `docs/CHANGELOG.md`
- Inventors: `docs/INVENTORS.md`
- Timestamps: `docs/TIMESTAMPS.md`

## Environment Variables
- `GEMINI_API_KEY` - API key for Google Gemini AI (optional, for AI features)

## Recent Changes
- 2026-02-01: Integrated Replit Auth for authentication
  - Replaced custom API key authentication with Replit Auth (OpenID Connect)
  - Added useAuth hook for frontend authentication state
  - Login page now shows "Login with Replit" button (supports Google, GitHub, email)
  - Full-stack: Express backend serves built React frontend
- 2026-01-31: Fixed authentication flow and app loading
  - Fixed React hooks ordering violation (useMemo before early return)
  - Updated auth flow to properly authenticate users after entering API key
  - Simplified AI service to work as local simulation (no external API required)
  - Fixed Vite CVE-2025-30208 vulnerability by upgrading to v6.2.3
  - Configured static deployment for publishing
- 2026-01-31: Initial setup for Replit environment
  - Fixed React/React-DOM version compatibility
  - Updated Vite config to use port 5000 and allow all hosts
  - Added .gitignore
