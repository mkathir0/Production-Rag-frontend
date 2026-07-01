<div align="center">
  <h1>Production RAG Frontend</h1>
  <p>A modern, high-performance web interface for the RAG platform, inspired by ChatGPT.</p>

  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://ui.shadcn.com/"><img src="https://img.shields.io/badge/shadcn/ui-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui" /></a>
</div>

<br />

## Overview

This repository contains the client-side application for the Production RAG system. Built with Next.js and React, it delivers a seamless, highly responsive conversational interface. The frontend is designed to handle real-time streaming, universal file uploads, and persistent local state management without requiring complex backend database synchronizations for chat history.

---

## Features

- **Real-Time Token Streaming:** Processes Server-Sent Events (SSE) to render AI responses character-by-character, ensuring immediate visual feedback.
- **Persistent Conversation History:** Utilizes browser `localStorage` to manage chat sessions. Users can switch between historical chats instantly with zero latency and no backend database overhead.
- **Intelligent Auto-Titling:** Automatically derives conversational context from the user's initial prompt to generate clean, readable sidebar titles.
- **Universal Document Upload:** Features an interactive attachment UI (supporting PDF, CSV, DOCX, TXT, MD) complete with loading states and contextual message injection.
- **Rich Text Formatting:** Renders complex AI responses using `react-markdown` and `remark-gfm`, supporting code blocks, tables, lists, and inline formatting.
- **Responsive Design:** Engineered with Tailwind CSS and `shadcn/ui` components for a polished, minimalist aesthetic that works across devices.

---

## Technical Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Language:** TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Components:** [shadcn/ui](https://ui.shadcn.com/), [Radix UI](https://www.radix-ui.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Markdown Processing:** `react-markdown`, `remark-gfm`

---

## System Architecture

The frontend is strictly decoupled from the backend logic. It operates statelessly with respect to the LLM backend.

1. **State Management (`use-conversations.ts`):** 
   All chat histories, session IDs, and active views are managed in standard React hooks synchronized with `localStorage`.
2. **API Layer (`ai.ts`):** 
   The application intercepts user input and relays the *entire active conversation array* to the backend via a `POST /api/chat` request, allowing the Python backend to remain completely stateless.
3. **Proxy Routes:** 
   Next.js API routes (`/src/app/api/...`) act as a secure proxy layer to forward requests to the FastAPI backend, bypassing complex CORS issues and hiding internal ports.

---

## Local Development Setup

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### 1. Environment Configuration

Clone the repository and configure the environment variables:

```bash
cp .env.example .env.local
```

Ensure your `.env.local` points to the correct backend API URL (default is `http://127.0.0.1:8000`).

### 2. Installation & Execution

Install the required dependencies and start the development server:

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be accessible at `http://localhost:3000`.

---

## Building for Production

To create an optimized production build:

```bash
npm run build
npm run start
```

This will compile the Next.js application, optimize assets, and start a Node.js server suitable for production deployment on platforms like Vercel or AWS.
