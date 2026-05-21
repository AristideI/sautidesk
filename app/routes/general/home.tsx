import { Link } from "react-router";

import { ThemeToggle } from "../../components/theme-toggle";
import { getButtonClassNames } from "../../components/ui/button-styles";

export function meta() {
  return [
    { title: "SautiDesk - Home" },
    { name: "description", content: "Welcome to SautiDesk!" },
  ];
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-white dark:bg-gray-950">
      {/* Navbar */}
      <header className="flex items-center justify-between border-b border-gray-100 px-8 py-4 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <img
            src="/logo/logoText.png"
            alt="SautiDesk"
            className="h-8 object-contain dark:hidden"
          />
          <img
            src="/logo/logoWhite.png"
            alt="SautiDesk"
            className="hidden h-8 object-contain dark:block"
          />
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className={getButtonClassNames({ variant: "primary", size: "md" })}
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-1 items-center justify-between gap-8 px-16 py-20">
        {/* Left: text */}
        <div className="max-w-xl">
          <h1 className="text-5xl leading-tight font-bold text-gray-900 dark:text-white">
            <span className="bg-linear-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              AI
            </span>
            -powered helpdesk
            <br />
            for teams of all sizes
          </h1>
          <p className="mt-6 text-base text-gray-600 dark:text-gray-400">
            Empower your agents to enhance productivity, automate workflows, and
            deliver exceptional customer experiences – within Microsoft Teams or
            any tools you already use. SautiDesk stands for better service,
            better products, and AI that truly delivers.
          </p>
          <div className="mt-8 flex flex-col gap-2">
            <Link
              to="/signup"
              className={getButtonClassNames({
                variant: "primary",
                size: "lg",
                className: "px-8 text-sm font-bold tracking-widest uppercase",
              })}
            >
              Start Your Free Trial
            </Link>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              No credit card required.
            </p>
          </div>
        </div>

        {/* Right: hero image */}
        <div className="shrink-0">
          <img
            src="/images/hero.png"
            alt="SautiDesk platform illustration"
            className="w-130 object-contain"
          />
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-t border-gray-100 py-6 text-center dark:border-gray-800">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Trusted by 7,000+ businesses around the world
        </p>
      </div>
    </main>
  );
}
