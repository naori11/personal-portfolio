import "./globals.css";
import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { MotionProvider } from "../components/MotionProvider";
import { ThemeProvider } from "../components/ThemeProvider";
import { ParticleBackground } from "../components/ParticleBackground";
import { LaunchLoader } from "../components/LaunchLoader";
import { introInitScript } from "../components/launch-loader-state";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const themeInitScript = `(function(){try{var s=localStorage.getItem("theme");var t=s==="light"?"light":"dark";document.documentElement.classList.remove("dark","light");document.documentElement.classList.add(t);}catch(e){}})();`;

export const metadata: Metadata = {
  title: "JUVAN.TECH | Cloud & Infrastructure Engineer",
  description:
    "Cloud & Infrastructure Engineer focused on cloud environments, Infrastructure as Code, CI/CD automation, and supporting backend systems.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans selection:bg-primary/30`}
      >
        <ThemeProvider>
          <LaunchLoader />
          <ParticleBackground />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
          >
            Skip to content
          </a>
          <Navbar />
          <MotionProvider>
            <main id="main-content" className="min-h-screen">
              {children}
            </main>
          </MotionProvider>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
