import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import "./styles.css"

// Vite serves index.html first. That file has <div id="root"></div>.
// createRoot connects React to that DOM node and renders our App component.
createRoot(document.getElementById("root")!).render(
  // StrictMode runs extra checks in development. It helps catch unsafe patterns
  // early, but does not affect the production build.
  <StrictMode>
    <App />
  </StrictMode>
)
