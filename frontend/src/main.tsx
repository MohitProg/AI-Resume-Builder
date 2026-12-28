import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/store/theme.store";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider>
        <Toaster
          position="top-right"
          containerStyle={{ top: 64 }}
          toastOptions={{
            style: {
              background: "var(--elevated)",
              color: "var(--ink)",
              border: "1px solid var(--line-2)",
              borderRadius: "12px",
              fontSize: "13px",
            },
            success: {
              iconTheme: { primary: "var(--success)", secondary: "var(--elevated)" },
            },
            error: {
              iconTheme: { primary: "var(--danger)", secondary: "var(--elevated)" },
            },
          }}
        />
        <App />
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
