import {
  BotMessageSquare,
  Eye,
  EyeOff,
  FileChartColumn,
  Lightbulb,
  Lock,
  Mail,
  Scale,
  Ticket,
  UsersRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";

import { ThemeToggle } from "../../components/theme-toggle";

const features = [
  { icon: BotMessageSquare, label: "AI Agent" },
  { icon: UsersRound, label: "User Management" },
  { icon: Ticket, label: "Ticket Management" },
  { icon: Scale, label: "SLA" },
  { icon: FileChartColumn, label: "Reports & Analytics" },
  { icon: Lightbulb, label: "Knowledge Base" },
];

export function meta() {
  return [
    { title: "SautiDesk - Login" },
    {
      name: "description",
      content: "Log in to SautiDesk — your unified support platform.",
    },
  ];
}

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 dark:bg-gray-950">
      <aside className="from-primary relative hidden overflow-hidden bg-gradient-to-br to-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-8">
          <Link to="/" className="inline-flex w-fit items-center">
            <img
              src="/logo/logoWhite.png"
              alt="SautiDesk"
              className="h-10 w-auto"
            />
          </Link>

          <div className="space-y-4">
            <h1 className="text-4xl leading-tight font-semibold tracking-tight">
              Welcome to Sauti Desk
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-indigo-100">
              Sauti Desk is your unified platform for managing support tickets,
              communication, and knowledge sharing. Whether you&apos;re an
              organization owner, team member, or client, everything you need is
              in one place.
            </p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {features.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-medium backdrop-blur-sm"
              >
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-10">
          <img
            src="/images/loginImage.webp"
            alt="SautiDesk dashboard preview"
            className="w-full rounded-xl border border-white/10 shadow-2xl shadow-black/40"
          />
          <p className="mt-6 text-xs text-indigo-200/80">
            © Sautidesk 2026 — Built for teams of all sizes.
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 pt-6 lg:px-10">
          <Link to="/" className="inline-flex items-center lg:hidden">
            <img
              src="/logo/logoText.png"
              alt="SautiDesk"
              className="h-8 w-auto"
            />
          </Link>

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="#"
              className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950"
            >
              Book a Demo
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 py-12 lg:px-10">
          <div className="w-full max-w-md">
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
                  Log in to your account
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Welcome back! Enter your details to continue.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
                noValidate
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pr-3 pl-10 text-sm text-gray-900 transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Password
                    </label>
                    <Link
                      to="#"
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      Forgot your password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pr-10 pl-10 text-sm text-gray-900 transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 transition hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:text-gray-200"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="size-4" />
                      ) : (
                        <Eye aria-hidden="true" className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-900"
                >
                  Sign In
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                New to SautiDesk?{" "}
                <Link
                  to="#"
                  className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Sign up here
                </Link>
              </p>
            </div>

            <p className="mt-8 text-center text-xs text-gray-500 lg:hidden dark:text-gray-500">
              © Sautidesk 2026
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
