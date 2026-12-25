"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useThemeStore } from "@/store/theme-store";

export function StoreHydrator() {
  const theme = useThemeStore((s) => s.theme);
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <Toaster
      position="top-center"
      closeButton
      theme={theme}
      toastOptions={{
        duration: 3500,
        style: {
          fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
        },
        classNames: {
          toast:
            "!rounded-xl !border !border-border-strong !bg-surface-solid !text-text !shadow-xl",
          success: "!bg-accent !text-accent-fg !border-accent",
          info: "!bg-surface-solid !text-accent-text !border-brand/40",
          error: "!bg-rose-950 !text-rose-50 !border-rose-800",
          closeButton: "!bg-surface-solid !text-text !border-border",
        },
      }}
    />
  );
}
