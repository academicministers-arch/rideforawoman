import { Logo } from "@/components/site/Logo";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-sand-100 px-4 py-10">
      <div className="mb-6"><Logo className="h-14 w-auto" /></div>
      <main id="main" className="card w-full max-w-md p-7">{children}</main>
      <p className="mt-6 text-xs text-ink-mute">Authorised staff only. Activity is protected and monitored.</p>
    </div>
  );
}
