"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import {
  FiAlertCircle,
  FiArrowRight,
  FiLock,
  FiLogOut,
  FiRefreshCw,
  FiUser,
  FiZap,
} from "react-icons/fi";
import { useAuthStore } from "@/features/auth/auth-store";
import { loginWithDummyJson } from "@/lib/dummyjson";

function getSafeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/checkout";
  }
  return raw;
}

function getLoginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "Connection timed out on a slow network. Please tap Retry.";
    }
    const apiMsg = (error.response?.data as { message?: string } | undefined)
      ?.message;
    if (apiMsg) return apiMsg;
    if (!error.response) {
      return "Network error reaching DummyJSON. Check your connection and try again.";
    }
  }
  return error instanceof Error ? error.message : "Login failed. Please retry.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = getSafeRedirectPath(searchParams.get("redirect"));

  const session = useAuthStore((state) => state.session);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setSession = useAuthStore((state) => state.setSession);
  const logout = useAuthStore((state) => state.logout);

  const [username, setUsername] = useState("emilys");
  const [password, setPassword] = useState("emilyspass");

  const loginMutation = useMutation({
    networkMode: "always",
    mutationFn: ({ user, pass }: { user: string; pass: string }) =>
      loginWithDummyJson(user, pass),
    onSuccess: (nextSession) => {
      setSession(nextSession);
      router.push(redirectPath);
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    loginMutation.mutate({ user: username, pass: password });
  }

  function handleDemoLogin() {
    setUsername("emilys");
    setPassword("emilyspass");
    loginMutation.mutate({ user: "emilys", pass: "emilyspass" });
  }

  if (hasHydrated && session) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-border bg-surface p-6">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-primary">
            <FiUser className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold text-text">
              Signed in as {session.user.firstName} {session.user.lastName}
            </h1>
            <p className="text-xs text-muted">
              @{session.user.username} · {session.user.email}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={redirectPath}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            <span>Continue to Checkout</span>
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/orders"
            className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-text transition-colors hover:border-primary/50 hover:bg-raised"
          >
            View My Orders
          </Link>

          <button
            type="button"
            onClick={logout}
            className="mt-1 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-error/40 bg-error/10 px-4 text-sm font-medium text-error transition-colors hover:bg-error/20"
          >
            <FiLogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-border bg-surface p-5 sm:p-6">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 rounded border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
          DummyJSON Auth
        </span>
        <h1 className="mt-2 font-heading text-xl font-bold text-text">
          Sign in to DhakaFresh
        </h1>
        <p className="mt-1 text-xs text-muted">
          Quick sign-in to place your order or view your Dhaka delivery history.
        </p>
      </div>

      {/* 1-Tap Demo Login for fast mobile checkout */}
      <button
        type="button"
        disabled={loginMutation.isPending}
        onClick={handleDemoLogin}
        className="mb-5 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-primary/50 bg-primary/15 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/25 disabled:opacity-60"
      >
        <FiZap className="h-4 w-4" aria-hidden="true" />
        <span>
          {loginMutation.isPending
            ? "Signing in..."
            : "1-Tap Demo Login (emilys)"}
        </span>
      </button>

      {loginMutation.isError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-error/40 bg-error/10 p-3 text-xs text-error"
        >
          <FiAlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div className="flex-1">
            <p>{getLoginErrorMessage(loginMutation.error)}</p>
            <button
              type="button"
              onClick={() =>
                loginMutation.mutate({ user: username, pass: password })
              }
              disabled={loginMutation.isPending}
              className="mt-2 inline-flex items-center gap-1.5 font-semibold underline disabled:opacity-60"
            >
              <FiRefreshCw
                className={loginMutation.isPending ? "animate-spin" : ""}
                aria-hidden="true"
              />
              Retry sign in
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-username"
            className="mb-1.5 block text-xs font-medium text-text"
          >
            Username
          </label>
          <div className="relative">
            <FiUser
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="login-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-text"
          >
            Password
          </label>
          <div className="relative">
            <FiLock
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{loginMutation.isPending ? "Signing in..." : "Sign in"}</span>
          <FiArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-muted">
        Demo credentials: <code className="text-text">emilys</code> /{" "}
        <code className="text-text">emilyspass</code>
      </p>
    </div>
  );
}
