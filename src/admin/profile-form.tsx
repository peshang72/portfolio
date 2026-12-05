"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import type { Profile } from "@/content/content";
import type { ProfileErrors } from "@/content/profile-validation";
import { accentContrast } from "@/site/contrast";
import { saveProfile, type SaveProfileState } from "./actions";
import { profileFields } from "./profile-form-data";

type Values = Pick<Profile, "name" | "role" | "bio" | "heroText" | "email" | "accentColour"> & {
  whatsappNumber: string;
};
type LinkRow = { key: number; label: string; url: string };

// Sizing is left to each use, so Tailwind width classes never fight.
const inputBase =
  "rounded-xl border border-hairline bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent/60 focus:outline-none aria-[invalid=true]:border-red-400/60";
const inputClass = `${inputBase} mt-2 block w-full`;

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

/** The accent colour field, warning when the colour is hard to read on the dark background. */
function AccentField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const contrast = accentContrast(value);
  return (
    <Field label="Accent colour" hint="A six-digit hex colour, used for highlights across the site." error={error}>
      {(props) => (
        <>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="color"
              aria-label="Pick the accent colour"
              value={contrast ? value : "#000000"}
              onChange={(event) => onChange(event.target.value.toUpperCase())}
              className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-hairline bg-surface p-1"
            />
            <input
              {...props}
              name={profileFields.accentColour}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              spellCheck={false}
              className={`${inputBase} block w-full font-mono uppercase`}
            />
          </div>
          <p aria-live="polite" className="mt-2 text-xs">
            {contrast && !contrast.readable && (
              <span className="block rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-amber-200">
                Low contrast: {contrast.ratio.toFixed(1)}:1 against the dark background, below the 4.5:1 that
                small text needs. Text in this colour will be hard to read. Try a lighter colour.
              </span>
            )}
            {contrast?.readable && (
              <span className="text-muted">Contrast {contrast.ratio.toFixed(1)}:1 against the background. Reads well.</span>
            )}
          </p>
        </>
      )}
    </Field>
  );
}

function SocialLinks({ initial, error }: { initial: Profile["socialLinks"]; error?: string }) {
  const [rows, setRows] = useState<LinkRow[]>(() => initial.map((link, key) => ({ key, ...link })));
  const [nextKey, setNextKey] = useState(initial.length);
  const update = (key: number, change: Partial<LinkRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));

  return (
    <fieldset aria-describedby={error ? "social-links-error" : undefined}>
      <legend className="text-sm font-medium">Social links</legend>
      <p className="mt-1 text-xs text-muted">Shown on the Profile card. Leave a row blank to remove it.</p>
      <ul className="mt-2 space-y-2">
        {rows.map((row, index) => (
          <li key={row.key} className="flex gap-2">
            <input
              name={profileFields.socialLinkLabel}
              aria-label={`Link ${index + 1} label`}
              placeholder="GitHub"
              value={row.label}
              onChange={(event) => update(row.key, { label: event.target.value })}
              className={`${inputBase} w-28 shrink-0 sm:w-36`}
            />
            <input
              name={profileFields.socialLinkUrl}
              aria-label={`Link ${index + 1} URL`}
              type="url"
              placeholder="https://github.com/you"
              value={row.url}
              onChange={(event) => update(row.key, { url: event.target.value })}
              className={`${inputBase} min-w-0 flex-1`}
            />
            <button
              type="button"
              aria-label={`Remove link ${index + 1}`}
              onClick={() => setRows((current) => current.filter(({ key }) => key !== row.key))}
              className="grid size-[42px] shrink-0 place-items-center rounded-xl border border-hairline text-muted hover:text-foreground"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          setRows((current) => [...current, { key: nextKey, label: "", url: "" }]);
          setNextKey((key) => key + 1);
        }}
        className="mt-2 text-sm text-accent hover:underline"
      >
        + Add a link
      </button>
      {error && (
        <p id="social-links-error" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Status({ state, pending }: { state: SaveProfileState; pending: boolean }) {
  if (pending) return <span className="text-muted">Saving…</span>;
  if (state.status === "saved") return <span className="text-emerald-300">Saved. The public site shows the change now.</span>;
  if (state.status === "invalid") return <span className="text-red-300">Nothing was saved. Fix the fields marked below.</span>;
  return null;
}

/**
 * Edits every Profile text field. Inputs are controlled, so what the Owner
 * typed stays put when a save is refused.
 */
export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(saveProfile, { status: "idle" });
  const [values, setValues] = useState<Values>({
    name: profile.name,
    role: profile.role,
    bio: profile.bio,
    heroText: profile.heroText,
    email: profile.email,
    whatsappNumber: profile.whatsappNumber ?? "",
    accentColour: profile.accentColour,
  });
  const errors: ProfileErrors = state.status === "invalid" ? state.errors : {};
  const bind = (field: keyof Values) => ({
    name: profileFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
  });

  return (
    <form action={formAction} className="mt-10 space-y-6" noValidate>
      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <Field label="Name" error={errors.name}>
          {(props) => <input {...props} {...bind("name")} autoComplete="name" className={inputClass} />}
        </Field>
        <Field label="Role" hint="Shown under your name, like “Full-stack developer”." error={errors.role}>
          {(props) => <input {...props} {...bind("role")} className={inputClass} />}
        </Field>
        <Field label="Hero text" hint="The one-line pitch at the top of the home page." error={errors.heroText}>
          {(props) => <textarea {...props} {...bind("heroText")} rows={2} className={inputClass} />}
        </Field>
        <Field label="Bio" hint="The About section." error={errors.bio}>
          {(props) => <textarea {...props} {...bind("bio")} rows={6} className={inputClass} />}
        </Field>
      </section>

      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <Field label="Email" error={errors.email}>
          {(props) => <input {...props} {...bind("email")} type="email" autoComplete="email" className={inputClass} />}
        </Field>
        <Field
          label="WhatsApp number"
          hint="With the country code, like +964 750 000 0000. Leave blank to hide the WhatsApp button."
          error={errors.whatsappNumber}
        >
          {(props) => <input {...props} {...bind("whatsappNumber")} type="tel" className={inputClass} />}
        </Field>
        <SocialLinks initial={profile.socialLinks} error={errors.socialLinks} />
      </section>

      <section className="glass rounded-[2rem] p-6 sm:p-8">
        <AccentField
          value={values.accentColour}
          onChange={(accentColour) => setValues((current) => ({ ...current, accentColour }))}
          error={errors.accentColour}
        />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent/85 disabled:opacity-60"
        >
          Save Profile
        </button>
        <p aria-live="polite" className="text-sm">
          <Status state={state} pending={pending} />
        </p>
      </div>
    </form>
  );
}
