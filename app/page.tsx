import Link from "next/link";
import { H1, H2, Body } from "@/components/common/Typography";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-lavender-50 to-mint-50">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-lavender-200">
        <div className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍭</span>
            <H2 className="m-0">Budget Candy</H2>
          </div>
          <div className="flex gap-4">
            <Link
              href="/login"
              className="px-6 py-2 rounded-lg font-semibold text-lavender-600 hover:bg-lavender-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-6 py-2 rounded-lg font-semibold bg-gradient-to-r from-pink-400 via-pink-400 to-lavender-400 text-white hover:from-pink-500 hover:via-pink-500 hover:to-lavender-500 transition-all shadow-md"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-8 py-20 text-center">
        <div className="mb-8 text-6xl animate-bounce">🍭</div>
        <H1 className="mb-6 text-5xl">Welcome to Budget Candy</H1>
        <Body className="text-xl text-lavender-600 mb-12 max-w-2xl mx-auto">
          Your sweetest personal budgeting assistant. Track expenses, manage
          accounts, and achieve your financial goals with a playful,
          candy-colored interface.
        </Body>
        <div className="flex gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-pink-400 via-pink-400 to-lavender-400 text-white hover:from-pink-500 hover:via-pink-500 hover:to-lavender-500 transition-all shadow-lg hover:shadow-xl text-lg"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 rounded-xl font-bold bg-white border-2 border-lavender-300 text-lavender-600 hover:bg-lavender-50 transition-all shadow-md text-lg"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-8 py-20">
        <H2 className="text-center mb-12">✨ Features</H2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: "💰",
              title: "Track Expenses",
              description: "Categorize and monitor your spending",
            },
            {
              icon: "🎯",
              title: "Budget Planning",
              description: "Set goals and budgets for each category",
            },
            {
              icon: "📊",
              title: "Analytics",
              description: "Visualize your financial data with charts",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-all"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <H2 className="text-lg mb-3">{feature.title}</H2>
              <Body className="text-lavender-600">{feature.description}</Body>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-pink-100 to-lavender-100 mx-8 rounded-3xl p-12 text-center mb-20">
        <H2 className="mb-4">Ready to sweeten your finances?</H2>
        <Body className="text-lavender-700 mb-6">
          Join thousands of users managing their money with Budget Candy
        </Body>
        <Link
          href="/register"
          className="inline-block px-8 py-4 rounded-xl font-bold bg-linear-to-r from-pink-400 to-lavender-400 text-white hover:from-pink-500 hover:to-lavender-500 transition-all shadow-card"
        >
          Create Free Account
        </Link>
      </div>

      {/* Footer */}
      <footer className="border-t border-lavender-200 py-8 text-center">
        <Body className="text-lavender-600">
          ✨ Budget Candy - Built with Next.js, TypeScript & Tailwind CSS
        </Body>
      </footer>
    </main>
  );
}
