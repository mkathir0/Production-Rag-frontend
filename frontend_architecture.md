# Production RAG Frontend Architecture

This document serves as the technical reference for the RAG user interface. The frontend is a decoupled web application designed to consume the FastAPI backend cleanly and securely.

## 1. System Overview

The frontend is built using a modern React stack, heavily utilizing utility-first CSS and unstyled, accessible component primitives.

### Tech Stack
*   **Framework:** Next.js 14+ (App Router)
*   **Language:** TypeScript (`.tsx`)
*   **Styling:** Tailwind CSS (v4)
*   **UI Components:** `shadcn/ui` (Built on top of Radix UI primitives)
*   **Icons:** `lucide-react`
*   **Package Manager:** `npm`

---

## 2. UI Component Architecture (`shadcn/ui`)

The UI does not use heavy, pre-packaged component libraries (like Material UI or Bootstrap). Instead, it uses `shadcn/ui`, which physically copies the source code of highly accessible components directly into the `src/components/ui/` folder. This gives complete control over the markup and styling.

The current interface specifically utilizes:
1.  **`Card` (`CardHeader`, `CardTitle`, `CardContent`, `CardFooter`)**: Used as the main container/wrapper to give the chat interface its structural layout, shadow, and borders.
2.  **`ScrollArea`**: A custom, cross-browser scrollbar component used to wrap the chat history, ensuring smooth scrolling as messages pile up.
3.  **`Input`**: The text field where the user types their questions.
4.  **`Button`**: The submit button (which also handles disabled states during loading).

### Icons
`lucide-react` provides the vector SVG icons used to enhance the UI:
*   `<Bot />`: Represents the RAG Assistant in the header and message bubbles.
*   `<User />`: Represents the human user's message bubbles.
*   `<Send />`: The icon inside the submit button.
*   `<Loader2 className="animate-spin" />`: The rotating spinner shown while waiting for the FastAPI response.

---

## 3. Application Logic (`src/app/page.tsx`)

The entirety of the chat application lives in `page.tsx`. It is a Client Component (marked with `"use client"`) because it relies heavily on React State and DOM manipulation.

### State Management
*   `messages`: An array of objects `[{ role: "user" | "assistant", content: string }]` tracking the conversation history.
*   `input`: Binds to the text input field for controlled component state.
*   `isLoading`: A boolean that locks the input and submit button while the API request is in flight, preventing duplicate requests.

### API Integration (`handleSend`)
When a user submits a message, the frontend executes an asynchronous HTTP POST request to the backend.
```javascript
const res = await fetch("http://localhost:8000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: userMessage })
})
```
It waits for the JSON response (`{ "answer": "..." }`) and appends it to the `messages` array, triggering a re-render.

### Auto-Scrolling
A `useRef` is attached to the `<ScrollArea>`. A `useEffect` hook listens for changes to the `messages` array or `isLoading` state and automatically forces the scroll container to snap to the bottom, ensuring the newest messages are always in view.

---

## 4. Running the Project

**To run the UI Server:**
```bash
cd frontend
npm run dev
```
The server will be available at `http://localhost:3000`.

*Note: For the application to function, the FastAPI backend must simultaneously be running on port `8000`.*
