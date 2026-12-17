import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RESCUE_SCRIPT } from "@/lib/live-update";
import { ToastProvider } from "@/components/providers/toast-provider";
import { ErrorBoundary } from "@/components/providers/error-boundary";

export const metadata: Metadata = {
  title: "P/_ayer | Hudba offline",
  description: "Lokální hudební přehrávač s volitelnou čtečkou dokumentů.",
};

export const viewport: Viewport = {
  // Appka má jediné téma: černé pozadí, bílý text, žlutý akcent.
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: RESCUE_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased flex flex-col bg-background text-foreground">
        <ToastProvider>
          <ErrorBoundary>{children}</ErrorBoundary>
        </ToastProvider>
      </body>
    </html>
  );
}
