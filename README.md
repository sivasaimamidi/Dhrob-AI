# Dhrob AI

Dhrob AI is a next-generation, feature-rich AI coding and learning companion. It integrates chat, interactive code execution traces, dynamically generated learning quizzes, and voice features into a single, cohesive developer workspace.

---

## Main Theme & Project Goal

The core mission of Dhrob AI is to bridge the gap between AI-driven assistance and active learning. Instead of just giving answers, Dhrob AI helps users understand the "why" and "how" behind code snippets. It provides real-time visualizations, interactive self-assessments, voice synthesis, and context-focused follow-ups to make coding, learning, and debugging highly interactive and engaging.

---

## Core Features

### 🌟 Immersive Landing Page
- Modern, animated introduction page using GSAP and Framer Motion.
- Spotlight reveal animations, stats cards, and an interactive bubble menu for workspace controls.

### 💬 Advanced AI Chat Workspace
- Real-time token streaming with dedicated visual indicators.
- Beautiful markdown rendering, LaTeX math formula display (via KaTeX), and code block highlighting.
- Secure integration with the Groq API via a Vercel Serverless Function proxy (/api/chat) to protect API keys from browser exposure.

### 🔍 Interactive Selected-Text Mini Tab
- Drag-and-resize inline widget that pops up upon text selection.
- Allows asking follow-up questions in context without losing focus.
- Socratic learning mode to gauge understanding by asking probing questions.
- Dot markers placed next to selected lines with complete local IndexedDB persistence for selection history.

### 📊 Loop & Variable Trace Visualizer (TraceViz)
- Analyzes iterative code and plots how variables change step-by-step.
- Renders dynamic line charts using Chart.js to help developers visualize loop behavior and training processes.

### 📝 Auto-Generated Quizzes (QuizViz)
- Automatically compiles multi-choice quizzes based on code snippets and explanation text using LLMs.
- Tracks selected answers, evaluates correctness, and provides explanations for each question.

### 🎙️ Integrated Voice Actions
- **Text-to-Speech (TTS)**: Advanced speech synthesis with sentence-buffering, speed configurations, and manual controls.
- **Voice Input (STT)**: Direct voice-to-text dictation utilizing Web Speech API.

---

## Technology Stack

- **Core Framework**: React 19, TypeScript, Vite
- **Styling & Animation**: Tailwind CSS, GSAP, Framer Motion
- **State Management**: Zustand (with state persistency)
- **Local Storage**: IndexedDB (using the `idb` wrapper)
- **Charts & Graphs**: Chart.js, React ChartJS 2
- **Markdown & Math Formatting**: React Markdown, Remark GFM, Remark Math, Rehype KaTeX, Rehype Highlight
- **Code Editor**: Monaco Editor (`@monaco-editor/react`)
- **Testing**: Vitest, React Testing Library, JSDOM

---

## Repository Structure

The directory is organized into logical components to ensure clean separations of concerns:

```
├── .github/                # GitHub workflows (CI pipelines)
├── api/                    # Vercel Serverless Functions
│   └── chat.ts             # Secure proxy handler for Groq API
├── public/                 # Static assets (favicons, icons, sitemaps, robots.txt)
├── src/
│   ├── assets/             # Images and design assets
│   ├── components/
│   │   ├── Chat/           # Chat containers, bubbles, QuizViz, and TraceViz
│   │   ├── Landing/        # Landing page layout elements, spotlight, stats
│   │   ├── Layout/         # App shells, sidebar navigation, headers
│   │   ├── MiniTab/        # Selection detectors, popups, and MiniTab chat
│   │   └── Voice/          # TTS player and Voice input components
│   ├── pages/              # Lazy-loaded page components (Chat, Settings, Admin, etc.)
│   ├── services/           # Database wrapper (IndexedDB) and LLM API clients
│   ├── stores/             # Zustand global state slices
│   ├── test/               # Test setups and mocks
     ├── types/              # Global TypeScript interfaces
│   └── utils/              # Helper utilities (sentence splitters, theme, hashing)
├── eslint.config.js        # Linter rules
├── tailwind.config.js      # CSS styling configuration
├── tsconfig.json           # TypeScript configuration
├── tsconfig.api.json       # TypeScript configuration for API functions
├── vite.config.ts          # Vite configuration
└── vitest.config.ts        # Unit testing configuration
```

---

## Getting Started

### Prerequisites
- Node.js (version 20 or higher recommended)
- npm (Node Package Manager)

### Environment Variables
Create a `.env.local` file in the root directory and add the following:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### Installation
1. Clone this repository to your local machine.
2. Install all required dependencies using `npm install`.

### Development Scripts
- Run the local development server: `npm run dev`
- Build the production bundle: `npm run build`
- Run linting checks: `npm run lint`
- Run unit tests: `npm run test`
- Preview the production build locally: `npm run preview`

