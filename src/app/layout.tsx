import "./global.css";
import React from "react";
import type { Metadata } from "next";
import { RootProvider } from "fumadocs-ui/provider";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { source } from "@/lib/source";

export const metadata: Metadata = {
  title: {
    default: "OpenGND Docs — Open-Source AI Hardware Documentation",
    template: "%s | OpenGND Docs",
  },
  description:
    "Official Markdown & MDX documentation for OpenGND S1, OpenGND Hub, AI Buddy v1.1.0, and PocketNote Standalone AI Recorder v2.0.0. LLM-ready via /llms.txt and /llms-full.txt.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-19LZRHSMGR"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-19LZRHSMGR');`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ enabled: false }}>
          <DocsLayout
            tree={source.pageTree}
            nav={{
              title: (
                <span className="inline-flex items-center gap-2 font-mono text-sm font-bold tracking-tight">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-fd-border bg-fd-card text-xs text-fd-primary">
                    ⏚
                  </span>
                  <span>OpenGND Docs</span>
                </span>
              ),
              url: "/",
            }}
            links={[
              {
                text: "OpenGND S1",
                url: "https://opengnd.com/s1",
              },
              {
                text: "Hub & Firmwares",
                url: "https://opengnd.com/studio",
              },
              {
                text: "GitHub",
                url: "https://github.com/OpenGND",
              },
              {
                text: "Discord",
                url: "https://discord.gg/8Gx47wz7r",
              },
            ]}
          >
            {children}
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}
