"use client";

import Link from "next/link";
import { Body, H1, H2 } from "@/components/common/Typography";

const checklistItems = [
  "Verify cotton candy color palette displays correctly.",
  "Check typography rendering (all 5 fonts visible).",
  "Test responsive design (mobile, tablet, desktop).",
  "Verify hover states and animations.",
  "Test form validation messages.",
  "Check accessibility (keyboard navigation, screen reader).",
];

export default function TestUiPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-8">
      <div className="max-w-4xl mx-auto">
        <H1 className="mb-2">UI/UX Testing Console</H1>
        <Body className="text-lavender-600 mb-6">
          Use this checklist to complete Phase 1.2 UI/UX validation across the
          app.
        </Body>

        <div className="flex flex-wrap gap-3 mb-8">
          <Link className="btn-primary" href="/">
            Go to Landing
          </Link>
          <Link className="btn-secondary" href="/login">
            Go to Login
          </Link>
          <Link className="btn-secondary" href="/register">
            Go to Register
          </Link>
          <Link className="btn-ghost" href="/dashboard">
            Go to Dashboard
          </Link>
        </div>

        <section className="card">
          <H2 className="mb-3">Phase 1.2 Manual Checklist</H2>
          <Body className="text-slate-600 mb-4">
            Walk through each item while reviewing the pages above.
          </Body>
          <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
            {checklistItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
