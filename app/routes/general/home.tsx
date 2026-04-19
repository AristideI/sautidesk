import { ThemeToggle } from "../../components/theme-toggle";

export function meta() {
  return [
    { title: "SautiDesk - Home" },
    { name: "description", content: "Welcome to SautiDesk!" },
  ];
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">SautiDesk</h1>
        <ThemeToggle />
      </header>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-medium">Home</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Toggle the theme using the button in the top-right. Your choice is
          saved to <code>localStorage</code>, and the app falls back to your
          system preference when no choice is set.
        </p>
      </section>
    </main>
  );
}
