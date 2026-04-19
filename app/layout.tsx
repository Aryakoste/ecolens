import type { Metadata } from "next";
import { UserProvider } from "@auth0/nextjs-auth0/client";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoLens — AI Carbon Footprint Analyzer",
  description:
    "Discover the hidden carbon cost of your daily choices. Powered by Google Gemini AI and secured by Auth0.",
  keywords: ["carbon footprint", "AI", "sustainability", "earth day", "climate"],
  openGraph: {
    title: "EcoLens — AI Carbon Footprint Analyzer",
    description: "Snap a photo or describe your activity. Let AI reveal its carbon impact.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
