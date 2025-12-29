"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { httpLoginWithEmail, httpTokens } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { toast } from "react-toastify";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const { doSetUser } = useAppStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [appJwtReady, setAppJwtReady] = useState(false);

  // Ensure appJwt is loaded before allowing login
  useEffect(() => {
    // Check if appJwt is already set
    if (httpTokens.appJwt) {
      setAppJwtReady(true);
      return;
    }

    // Poll for appJwt (in case AppConfigProvider is still loading)
    const checkInterval = setInterval(() => {
      if (httpTokens.appJwt) {
        setAppJwtReady(true);
        clearInterval(checkInterval);
      }
    }, 100);

    // Timeout after 5 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
      if (!httpTokens.appJwt) {
        toast.error("App configuration not loaded. Please refresh the page.");
      } else {
        setAppJwtReady(true);
      }
    }, 5000);

    return () => clearInterval(checkInterval);
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // CRITICAL: Verify appJwt is set before making request
    if (!httpTokens.appJwt) {
      toast.error(
        "App configuration not loaded. Please wait or refresh the page."
      );
      return;
    }

    setLoading(true);

    try {
      // Log the request details for debugging
      console.log(
        "Making login request with appJwt:",
        httpTokens.appJwt.substring(0, 30) + "..."
      );
      const { data } = await httpLoginWithEmail(email, password);

      // Store tokens (mirrors original app's behavior)
      httpTokens.token = data.token;
      httpTokens.refreshToken = data.refreshToken;
      httpTokens.wsToken = data.wsToken;

      // Set user in store
      doSetUser({
        _id: data.user._id,
        appId: data.user.appId,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        homeScreen: data.user.homeScreen || "",
        isAgreeWithTerms: data.user.isAgreeWithTerms || false,
        isAssetsOpen: data.user.isAssetsOpen || false,
        isProfileOpen: data.user.isProfileOpen || false,
        token: data.token,
        refreshToken: data.refreshToken,
        wsToken: data.wsToken,
        walletAddress: data.user.defaultWallet?.walletAddress || "",
        xmppPassword: data.user.xmppPassword || "",
        xmppUsername: data.user.xmppUsername || "",
        profileImage: data.user.profileImage || "",
        description: data.user.description || "",
        defaultWallet: {
          walletAddress: data.user.defaultWallet?.walletAddress || "",
        },
        email: data.user.email,
        orgId: data.user.orgId,
        theme: data.user.theme as "light" | "dark" | "system" | undefined,
      });

      toast.success("Login successful!");

      // Redirect to app dashboard
      router.push("/app");
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async () => {
    setLoading(true);

    try {
      const { handleGoogleLogin } = await import("@/lib/firebaseAuth");
      await handleGoogleLogin();

      // Redirect to app dashboard
      router.push("/app");
    } catch (error: any) {
      console.error("Social login error:", error);

      // If user not found, they might need to register instead
      if (error.message === "USER_NOT_FOUND") {
        toast.info(
          "Account not found. Please register first or use email/password."
        );
      }
      // Error message already shown in handleGoogleLogin
    } finally {
      setLoading(false);
    }
  };

  if (!appJwtReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gogol-bg text-foreground relative">
        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
        <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
        <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />
        <div className="relative z-10 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gogol-cyan mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gogol-bg text-foreground px-4 relative">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />

      <div className="relative z-10 max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl md:text-4xl font-semibold text-foreground">
            Sign in to your <span className="text-gogol-cyan">account</span>
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleEmailLogin}>
          <div className="rounded-md -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground bg-gogol-surface/80 rounded-t-md focus:outline-none focus:ring-2 focus:ring-gogol-cyan focus:border-gogol-cyan focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-border placeholder-muted-foreground text-foreground bg-gogol-surface/80 rounded-b-md focus:outline-none focus:ring-2 focus:ring-gogol-cyan focus:border-gogol-cyan focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gogol-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>

          <div className="text-center">
            <Link
              href="/register"
              className="text-sm text-gogol-cyan hover:text-gogol-accent transition-all duration-200 hover:scale-105"
            >
              Don't have an account? Sign up
            </Link>
          </div>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gogol-bg text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleSocialLogin}
              disabled={loading}
              className="w-full inline-flex justify-center py-2 px-4 border border-border rounded-md bg-gogol-surface/80 text-sm font-medium text-foreground hover:bg-gogol-surface transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gogol-cyan"></div>
              ) : (
                "Continue with Google"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
