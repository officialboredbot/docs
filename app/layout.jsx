import { RootProvider } from "fumadocs-ui/provider/next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata = {
  title: {
    default: "bored documentation",
    template: "%s | bored documentation"
  },
  description: "Documentation for the bored Discord bot.",
  icons: {
    icon: "/logo/design3transparent.png",
    shortcut: "/logo/design3transparent.png",
    apple: "/logo/design3transparent.png"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${GeistSans.variable} ${GeistMono.variable} flex min-h-screen flex-col font-sans`}>
        <RootProvider
          search={{
            options: {
              links: [
                ["Add bored to a server", "/"],
                ["Use bored in DMs", "/user-app"],
                ["Set up tickets with /ticket setup", "/ticketing/setup"],
                ["Check server activity", "/activity-stats"]
              ]
            }
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
