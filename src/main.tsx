import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { progressStore } from "./progress/store";
import "./styles.css";

// Load saved progress first, so a question opens with the learner's own code. (Gives up after a few seconds.)
void progressStore.load().finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
