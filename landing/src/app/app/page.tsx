"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { httpGetApps, httpGetOneUser } from "@/lib/api";
import { toast } from "react-toastify";
import Link from "next/link";

export default function AppPage() {
  const router = useRouter();
  const { currentUser, apps, doSetUser, doSetApps } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      try {
        setLoading(true);
        const { data } = await httpGetOneUser();
        if (data && data.user) {
          doSetUser(data.user);
        } else {
          // If no user data, redirect to login
          router.push("/login");
          return;
        }

        // Check if user has completed onboarding (has at least one app/agent)
        // Use limit 5 (API minimum requirement) but we only need to check if any exist
        const { data: appsData } = await httpGetApps({ limit: 5 });
        doSetApps(appsData.apps || []);

        if (!appsData.apps || appsData.apps.length === 0) {
          // Redirect to onboarding if no agents exist
          router.push("/onboard");
          return;
        }
      } catch (error: any) {
        console.error("Auth check error:", error);

        // Only redirect to login on authentication errors (401)
        // Don't logout on validation errors (400) or other API errors
        if (error?.response?.status === 401) {
          // Authentication failed, redirect to login
          router.push("/login");
        } else {
          // Other errors (validation, network, etc.) - show error but don't logout
          console.error(
            "Non-auth error during app check:",
            error?.response?.data || error?.message
          );
          toast.error(
            error?.response?.data?.error ||
              "Failed to load apps. Please try again."
          );
          // Still set empty apps array to prevent infinite loops
          doSetApps([]);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, doSetUser, doSetApps]);

  if (loading || !currentUser) {
    return (
      <div className="min-h-screen bg-gogol-bg text-foreground">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gogol-cyan"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gogol-bg text-foreground relative">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
            Your AI <span className="text-gogol-cyan">Agents</span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Manage and interact with your AI agents
          </p>
        </div>

        {apps.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-6">
              You don't have any agents yet.
            </p>
            <Link
              href="/onboard"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              Create Your First Agent
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((app, index) => (
              <Link
                key={app._id}
                href={`/agents/${app._id}`}
                className="block p-6 bg-gogol-surface/80 border border-border rounded-lg hover:shadow-gogol-neon-cyan transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 cyber-swap"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {app.displayName}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {app.appTagline || "No description"}
                </p>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${
                      app.aiBot?.status === "on"
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {app.aiBot?.status === "on" ? "Online" : "Offline"}
                  </span>
                  <span className="text-sm text-gogol-cyan transition-transform duration-200 group-hover:translate-x-1">
                    View →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/onboard"
            className="inline-flex items-center px-4 py-2 border border-gogol-cyan text-base font-medium rounded-md text-gogol-cyan hover:bg-gogol-cyan/10 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            + Create New Agent
          </Link>
        </div>
      </div>
    </div>
  );
}

