import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentSession, isOwner } from "@/auth/owner-session";
import { signInWithGithub } from "@/admin/actions";

export const metadata: Metadata = { title: "Sign in · Admin" };

/** The one admin page open to anyone: GitHub sign-in, for the Owner only. */
export default function SignInPage({ searchParams }: PageProps<"/admin/sign-in">) {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="glass w-full max-w-sm rounded-[2rem] p-8">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Admin</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted">Only the Owner&apos;s GitHub account can sign in.</p>
        <Suspense>
          <SignInError searchParams={searchParams} />
        </Suspense>
        <form action={signInWithGithub} className="mt-8">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            Sign in with GitHub
          </button>
        </form>
      </div>
    </main>
  );
}

/** Sends the Owner on if already signed in, and explains a refused sign-in. */
async function SignInError({ searchParams }: Pick<PageProps<"/admin/sign-in">, "searchParams">) {
  if (isOwner(await currentSession())) redirect("/admin");
  const { error } = await searchParams;
  if (!error) return null;
  const message =
    error === "not_owner"
      ? "That GitHub account can't sign in here. Only the Owner's account can."
      : "Sign-in didn't complete. Please try again.";
  return (
    <p role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
      {message}
    </p>
  );
}
