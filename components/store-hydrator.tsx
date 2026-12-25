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
      richColors
      closeButton
      theme={theme}
      toastOptions={{
        duration: 3500,
        style: {
          fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
        },
      }}
    />
  );
}
