"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { httpLogout } from "@/lib/api";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const router = useRouter();
  const { currentUser, doClearState } = useAppStore();

  const handleLogout = async () => {
    try {
      await httpLogout();
      doClearState();
      if (typeof window !== "undefined") {
        localStorage.clear();
      }
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Clear state anyway
      doClearState();
      if (typeof window !== "undefined") {
        localStorage.clear();
      }
      router.push("/login");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-gogol-bg/95 backdrop-blur supports-[backdrop-filter]:bg-gogol-bg/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link
              href="/app"
              className="text-xl font-bold text-foreground hover:text-gogol-cyan transition-colors duration-200"
            >
              Gogol Agents
            </Link>
            {currentUser && (
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  href="/app"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                >
                  Agents
                </Link>
                <Link
                  href="/stats"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                >
                  Stats
                </Link>
                <Link
                  href="/admin/simple"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                >
                  Admin
                </Link>
                <Link
                  href="/embed"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                >
                  Embed
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-gogol-cyan/50 text-gogol-cyan hover:bg-gogol-cyan/10 hover:border-gogol-cyan transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Landing
                </Link>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {currentUser ? (
              <>
                <ThemeToggle />
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {currentUser.firstName} {currentUser.lastName}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg transition-all duration-200 hover:scale-105 active:scale-95"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
