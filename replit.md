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

## Environment Variables
- `GEMINI_API_KEY` - API key for Google Gemini AI (optional, for AI features)

## Recent Changes
- 2026-01-31: Initial setup for Replit environment
  - Fixed React/React-DOM version compatibility
  - Updated Vite config to use port 5000 and allow all hosts
  - Added .gitignore
