import axios from "axios";
import {
  AlertCircle,
  BotMessageSquare,
  Eye,
  EyeOff,
  FileChartColumn,
  Lightbulb,
  Loader2,
  Lock,
  Mail,
  Scale,
  Ticket,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import { getButtonClassNames } from "~/components/ui/button-styles";
import { useAuth } from "~/contexts/authContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 6;

/** Same-origin path only — blocks `//evil.com` open redirects. */
function getSafeRedirectPath(path: unknown, fallback: string): string {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  ) {
    return fallback;
  }
  return path;
}

type FieldErrors = {
  email?: string;
  password?: string;
};

function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { error?: { message?: string } }
      | undefined;
    if (data?.error?.message) return data.error.message;
    if (err.response?.status === 400 || err.response?.status === 401) {
      return "Invalid email or password.";
    }
    if (err.code === "ERR_NETWORK") {
      return "Unable to reach the server. Check your connection and try again.";
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return "Something went wrong. Please try again.";
}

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
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isLoading } = useAuth();

  const afterAuthPath = useMemo(
    () =>
      getSafeRedirectPath(
        (location.state as { from?: string } | null)?.from,
        "/dashboard",
      ),
    [location.state],
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(afterAuthPath, { replace: true });
    }
  }, [afterAuthPath, isAuthenticated, navigate]);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < PASSWORD_MIN_LENGTH) {
      errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
    }
    return errors;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await login(email.trim(), password);
      navigate(afterAuthPath, { replace: true });
    } catch (err) {
      setSubmitError(extractErrorMessage(err));
    }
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
              className={getButtonClassNames({
                variant: "primary",
                size: "md",
              })}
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
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>{submitError}</span>
                  </div>
                )}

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
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                      disabled={isLoading}
                      className={`w-full rounded-lg border bg-white py-2.5 pr-3 pl-10 text-sm text-gray-900 transition placeholder:text-gray-400 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500 ${
                        fieldErrors.email
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-800"
                          : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-gray-700"
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p
                      id="email-error"
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.email}
                    </p>
                  )}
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
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password ? "password-error" : undefined
                      }
                      disabled={isLoading}
                      className={`w-full rounded-lg border bg-white py-2.5 pr-10 pl-10 text-sm text-gray-900 transition placeholder:text-gray-400 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500 ${
                        fieldErrors.password
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-800"
                          : "border-gray-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-gray-700"
                      }`}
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
                  {fieldErrors.password && (
                    <p
                      id="password-error"
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={isLoading}
                  leftIcon={
                    isLoading ? (
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : undefined
                  }
                >
                  {isLoading ? "Signing in…" : "Sign In"}
                </Button>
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
