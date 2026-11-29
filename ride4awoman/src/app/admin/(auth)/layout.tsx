import { Logo } from "@/components/site/Logo";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root flex min-h-dvh items-center justify-center bg-sand-100 p-3 sm:p-6">
      <div className="flex w-full max-w-xl flex-col items-center rounded-[2rem] border border-white bg-sand-50 px-4 py-10 shadow-[0_20px_60px_-30px_rgba(29,42,36,.35)] sm:px-10 sm:py-12">
        <div className="mb-7"><Logo className="h-14 w-auto" /></div>
        <main id="main" className="card w-full max-w-md p-6 sm:p-8">{children}</main>
        <p className="mt-6 text-center text-xs text-ink-mute">Authorised staff only. Activity is protected and monitored.</p>
      </div>
    </div>
  );
}