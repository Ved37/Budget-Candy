"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/supabase";
import { useAuthStore } from "@/lib/authStore";
import { H2, Body } from "@/components/common/Typography";
import Link from "next/link";

export function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setIsLoadingStore = useAuthStore((state) => state.setIsLoading);
  const setErrorStore = useAuthStore((state) => state.setError);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!email || !password || !confirmPassword || !fullName) {
      setError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    setIsLoadingStore(true);

    try {
      const { error: signUpError } = await signUp(email, password, fullName);

      if (signUpError) {
        setError(signUpError.message);
        setErrorStore(signUpError.message);
        return;
      }

      // Redirect to login with success message
      router.push("/login?message=Check your email to verify your account");
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred during sign up";
      setError(errorMessage);
      setErrorStore(errorMessage);
    } finally {
      setIsLoading(false);
      setIsLoadingStore(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <H2 className="mb-2">✨ Budget Candy</H2>
          <Body className="text-lavender-600">Create your account</Body>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl shadow-lg p-8">
          {error && (
            <div className="mb-6 p-4 bg-peach-50 border-2 border-peach-200 rounded-2xl">
              <Body className="text-peach-700">{error}</Body>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-lavender-900 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-3 bg-pink-50 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-lavender-400 focus:ring-2 focus:ring-lavender-200 transition-all"
                disabled={isLoading}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-lavender-900 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full px-4 py-3 bg-pink-50 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-lavender-400 focus:ring-2 focus:ring-lavender-200 transition-all"
                disabled={isLoading}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-lavender-900 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full px-4 py-3 bg-pink-50 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-lavender-400 focus:ring-2 focus:ring-lavender-200 transition-all"
                disabled={isLoading}
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-lavender-900 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full px-4 py-3 bg-pink-50 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-lavender-400 focus:ring-2 focus:ring-lavender-200 transition-all"
                disabled={isLoading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-pink-400 via-pink-400 to-lavender-400 text-white font-bold rounded-xl hover:from-pink-500 hover:via-pink-500 hover:to-lavender-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            >
              {isLoading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-lavender-200"></div>
            <Body className="text-lavender-600">or</Body>
            <div className="flex-1 h-px bg-lavender-200"></div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <Body className="text-lavender-700">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-lavender-600 font-bold hover:underline"
              >
                Sign in
              </Link>
            </Body>
          </div>
        </div>
      </div>
    </div>
  );
}
