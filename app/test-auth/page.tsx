"use client";

import { useCallback, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import Link from "next/link";
import { Body, H1, H2 } from "@/components/common/Typography";
import { getCurrentUser, getSession, signOut } from "@/lib/supabase";

type AuthSnapshot = {
  user: User | null;
  session: Session | null;
  userError: string | null;
  sessionError: string | null;
  lastUpdated: string | null;
};

const initialSnapshot: AuthSnapshot = {
  user: null,
  session: null,
  userError: null,
  sessionError: null,
  lastUpdated: null,
};

export default function TestAuthPage() {
  const [snapshot, setSnapshot] = useState<AuthSnapshot>(initialSnapshot);
  const [isLoading, setIsLoading] = useState(false);
  const [signOutMessage, setSignOutMessage] = useState<string | null>(null);
  const user = snapshot.user;
  const session = snapshot.session;

  const refreshSnapshot = useCallback(async () => {
    setIsLoading(true);
    setSignOutMessage(null);

    const [{ user, error: userError }, { session, error: sessionError }] =
      await Promise.all([getCurrentUser(), getSession()]);

    setSnapshot({
      user,
      session,
      userError: userError?.message ?? null,
      sessionError: sessionError?.message ?? null,
      lastUpdated: new Date().toLocaleString(),
    });
    setIsLoading(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    setIsLoading(true);
    const { error } = await signOut();
    setSignOutMessage(
      error ? `Sign out failed: ${error.message}` : "Signed out successfully.",
    );
    await refreshSnapshot();
    setIsLoading(false);
  }, [refreshSnapshot]);

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-8">
      <div className="max-w-4xl mx-auto">
        <H1 className="mb-2">Auth Testing Console</H1>
        <Body className="text-lavender-600 mb-6">
          Use this page to confirm sign-up, login, session persistence, and
          logout behavior.
        </Body>

        <div className="flex flex-wrap gap-3 mb-8">
          <Link className="btn-primary" href="/register">
            Go to Register
          </Link>
          <Link className="btn-secondary" href="/login">
            Go to Login
          </Link>
          <Link className="btn-ghost" href="/dashboard">
            Go to Dashboard
          </Link>
          <button
            className="btn-primary"
            onClick={refreshSnapshot}
            disabled={isLoading}
            type="button"
          >
            {isLoading ? "Refreshing..." : "Refresh Auth Snapshot"}
          </button>
          <button
            className="btn-danger"
            onClick={handleSignOut}
            disabled={isLoading}
            type="button"
          >
            Sign Out
          </button>
        </div>

        {signOutMessage ? (
          <div className="mb-6 rounded-2xl border border-lavender-200 bg-lavender-50 p-4 text-sm text-lavender-700">
            {signOutMessage}
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          <section className="card">
            <H2 className="mb-3">Current User</H2>
            {snapshot.userError ? (
              <Body className="text-danger-600">{snapshot.userError}</Body>
            ) : user ? (
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-semibold">User ID:</span> {user.id}
                </p>
                <p>
                  <span className="font-semibold">Email:</span>{" "}
                  {user.email ?? "N/A"}
                </p>
                <p>
                  <span className="font-semibold">Created:</span>{" "}
                  {user.created_at}
                </p>
              </div>
            ) : (
              <Body className="text-slate-500">
                No user loaded. Sign in or sign up to populate.
              </Body>
            )}
          </section>

          <section className="card">
            <H2 className="mb-3">Session</H2>
            {snapshot.sessionError ? (
              <Body className="text-danger-600">{snapshot.sessionError}</Body>
            ) : session ? (
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-semibold">Access Token:</span>{" "}
                  {session.access_token.slice(0, 12)}...
                </p>
                <p>
                  <span className="font-semibold">Expires At:</span>{" "}
                  {session.expires_at
                    ? new Date(session.expires_at * 1000).toLocaleString()
                    : "Unknown"}
                </p>
                <p>
                  <span className="font-semibold">Refresh Token:</span>{" "}
                  {session.refresh_token ? "Available" : "Missing"}
                </p>
              </div>
            ) : (
              <Body className="text-slate-500">No active session found.</Body>
            )}
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-3">Phase 1.1 Manual Checklist</H2>
          <Body className="text-slate-600 mb-4">
            Check each step as you verify the auth flow using the links above.
          </Body>
          <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
            <li>Sign up a new account from /register.</li>
            <li>Confirm email verification (if enabled in Supabase).</li>
            <li>Log in using the registered credentials.</li>
            <li>Refresh the page to confirm session persistence.</li>
            <li>Sign out and verify protected routes redirect to /login.</li>
          </ul>
        </section>

        <div className="mt-6 text-sm text-slate-500">
          <p>
            <span className="font-semibold">Last updated:</span>{" "}
            {snapshot.lastUpdated ?? "Not yet refreshed"}
          </p>
        </div>
      </div>
    </div>
  );
}
