"use client";

import Link from "next/link";

export function LandingHeader() {
  // App URL - redirect to /app (will handle auth redirect if needed)
  const appUrl = "/app";

  // Handle smooth scroll for anchor links
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-gogol-bg/95 backdrop-blur supports-[backdrop-filter]:bg-gogol-bg/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="text-xl font-bold text-foreground hover:text-gogol-cyan transition-colors duration-200"
            >
              Gogols.ai
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <a
                href="#train"
                onClick={(e) => handleNavClick(e, "#train")}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                Train
              </a>
              <a
                href="#experience"
                onClick={(e) => handleNavClick(e, "#experience")}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                Experience
              </a>
              <a
                href="#services"
                onClick={(e) => handleNavClick(e, "#services")}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 cursor-pointer"
              >
                Services
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href={appUrl}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              Open App
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
