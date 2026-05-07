import type { Metadata } from "next";
import { H1, Body } from "@/components/common/Typography";

export const metadata: Metadata = {
  title: "Dashboard - Budget Candy",
  description: "Your personal budget dashboard",
};
export const dynamic = "force-dynamic";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-8">
      <div className="max-w-7xl mx-auto">
        <H1 className="mb-4">Welcome to Budget Candy! 🍭</H1>
        <Body className="text-lavender-600 mb-8">
          Your personal budgeting dashboard is coming soon. Stay tuned!
        </Body>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Placeholder cards */}
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-shadow"
            >
              <div className="h-32 bg-linear-to-br from-pink-200 to-lavender-200 rounded-xl animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
