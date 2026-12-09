"use client";

import { AnimatePresence, motion } from "motion/react";
import { useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  checkInquiry,
  inquiryFieldError,
  inquiryFieldOrder,
  maxMessageLength,
  type InquiryErrors,
  type InquiryField,
  type InquiryValues,
} from "@/content/inquiry-validation";
import { submitInquiryForm, type ContactFormState } from "./contact-actions";
import { inquiryFields } from "./contact-fields";
import { useReducedMotion } from "./motion-preference";
import { revealEase } from "./reveal";

const blank: InquiryValues = { name: "", email: "", message: "" };

const inputClass =
  "mt-2 block w-full rounded-2xl border border-hairline bg-white/[0.03] px-4 py-3 text-base text-foreground placeholder:text-muted/60 transition-colors focus:border-accent/60 focus:bg-white/[0.05] focus:outline-none aria-[invalid=true]:border-red-400/60";

/**
 * The home page's contact form: sends the Visitor's Inquiry to the Owner.
 * Each field is checked as the Visitor leaves it, and again on sending, as
 * the server will; a sent Inquiry gives way to a thank-you, and one that did
 * not send keeps what was typed, to try again.
 */
export function ContactForm({ ownerEmail }: { ownerEmail: string }) {
  const [values, setValues] = useState<InquiryValues>(blank);
  const [errors, setErrors] = useState<InquiryErrors>({});
  // The Inquiry whose thank-you the Visitor closed, to write another.
  const [closedSentAt, setClosedSentAt] = useState<number | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState(async (previous: ContactFormState, data: FormData) => {
    const result = await submitInquiryForm(previous, data);
    if (result.status === "invalid") {
      // The server can find a field wrong the browser passed: move to the first.
      setErrors(result.errors);
      focusFirstError(form.current, result.errors);
    }
    if (result.status === "sent") setValues(blank);
    return result;
  }, { status: "idle" } as ContactFormState);

  const showThanks = state.status === "sent" && state.sentAt !== closedSentAt;

  /** Checks the whole form before it goes: nothing is sent while a field is wrong. */
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const checked = checkInquiry(values);
    if (checked.ok) return;
    event.preventDefault();
    setErrors(checked.errors);
    focusFirstError(event.currentTarget, checked.errors);
  }

  const bind = (field: InquiryField) => ({
    name: inquiryFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      // An error clears as soon as the field is put right, never appears mid-word.
      if (errors[field]) setErrors((current) => ({ ...current, [field]: inquiryFieldError(field, value) }));
    },
    onBlur: () => {
      // Leaving a field the Visitor never touched is not a mistake yet.
      if (!values[field]) return;
      setErrors((current) => ({ ...current, [field]: inquiryFieldError(field, values[field]) }));
    },
  });

  return (
    <div className="relative mt-6">
      <AnimatePresence mode="wait" initial={false}>
        {showThanks ? (
          <Thanks key="thanks" onAnother={() => state.status === "sent" && setClosedSentAt(state.sentAt)} />
        ) : (
          <motion.form
            key="form"
            ref={form}
            action={formAction}
            onSubmit={onSubmit}
            noValidate
            className="space-y-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <ContactField label="Name" error={errors.name}>
                {(props) => <input {...props} {...bind("name")} autoComplete="name" className={inputClass} />}
              </ContactField>
              <ContactField label="Email" error={errors.email}>
                {(props) => (
                  <input {...props} {...bind("email")} type="email" autoComplete="email" className={inputClass} />
                )}
              </ContactField>
            </div>
            <ContactField label="Message" error={errors.message}>
              {(props) => (
                <textarea
                  {...props}
                  {...bind("message")}
                  rows={5}
                  maxLength={maxMessageLength}
                  placeholder="A role, a project, or just hello."
                  className={`${inputClass} resize-y`}
                />
              )}
            </ContactField>

            {/* The honeypot: off screen and out of the Tab order, so only a bot fills it in. */}
            <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
              <label>
                Leave this empty
                <input type="text" name={inquiryFields.honeypot} tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-12 items-center rounded-full bg-accent px-7 text-sm font-medium text-background transition-colors hover:bg-accent/85 disabled:cursor-wait disabled:opacity-60"
              >
                {pending ? "Sending…" : state.status === "failed" ? "Try again" : "Send message"}
              </button>
            </div>
            <SendProblem
              state={state}
              pending={pending}
              fieldsWrong={Object.values(errors).some(Boolean)}
              ownerEmail={ownerEmail}
            />
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Moves the Visitor to the first field that is wrong, to put it right. */
function focusFirstError(form: HTMLFormElement | null, errors: InquiryErrors) {
  const first = inquiryFieldOrder.find((field) => errors[field]);
  const element = first && form?.elements.namedItem(inquiryFields[first]);
  if (element instanceof HTMLElement) element.focus();
}

/** A labelled field, its error tied to it for screen readers. */
function ContactField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({ id, "aria-describedby": error ? `${id}-error` : undefined, "aria-invalid": error ? true : undefined })}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            className="mt-1.5 text-xs text-red-300"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** How each way an Inquiry can fail to go is told to the Visitor. */
const problems = {
  failed: {
    tone: "border-red-400/30 bg-red-400/10 text-red-100/90",
    say: () => (
      <>
        <span className="font-medium text-red-200">Your message didn’t send.</span> What you wrote is still here:
        try again in a moment.
      </>
    ),
  },
  "rate-limited": {
    tone: "border-amber-300/30 bg-amber-300/10 text-amber-50/90",
    say: (ownerEmail: string) => (
      <>
        <span className="font-medium text-amber-100">You’ve sent a few messages already.</span> Give it an hour and
        try again, or email me at{" "}
        <a href={`mailto:${ownerEmail}`} className="underline hover:text-foreground">
          {ownerEmail}
        </a>
        .
      </>
    ),
  },
  invalid: {
    tone: "border-transparent px-0 text-red-300",
    say: () => <>Nothing was sent. Fix the fields marked above.</>,
  },
} as const;

/**
 * Why the last Inquiry did not go, if it did not, announced to screen
 * readers. Fields found wrong stop being mentioned once they are put right.
 */
function SendProblem({
  state,
  pending,
  fieldsWrong,
  ownerEmail,
}: {
  state: ContactFormState;
  pending: boolean;
  fieldsWrong: boolean;
  ownerEmail: string;
}) {
  const problem =
    pending || !(state.status in problems) || (state.status === "invalid" && !fieldsWrong)
      ? null
      : problems[state.status as keyof typeof problems];
  return (
    <div role="alert" aria-live="assertive">
      {problem && (
        <p className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${problem.tone}`}>{problem.say(ownerEmail)}</p>
      )}
    </div>
  );
}

/** The thank-you once an Inquiry is sent: a check mark draws itself in, then the words rise. */
function Thanks({ onAnother }: { onAnother: () => void }) {
  const reduced = useReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null);
  // Focus follows the form away, so screen readers announce what happened.
  useEffect(() => heading.current?.focus(), []);
  const draw = (delay: number) => ({
    initial: { pathLength: reduced ? 1 : 0 },
    animate: { pathLength: 1 },
    transition: { duration: reduced ? 0 : 0.5, delay: reduced ? 0 : delay, ease: revealEase },
  });
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: reduced ? 0 : delay, ease: revealEase },
  });
  return (
    <motion.div
      role="status"
      className="flex flex-col items-start gap-5 rounded-3xl border border-accent/25 bg-accent/[0.06] p-8"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: revealEase }}
    >
      <svg viewBox="0 0 52 52" aria-hidden className="size-14 fill-none stroke-accent stroke-[2.5]">
        <motion.circle cx="26" cy="26" r="24" {...draw(0)} />
        <motion.path d="m15 27 7 7 15-16" strokeLinecap="round" strokeLinejoin="round" {...draw(0.35)} />
      </svg>
      <div>
        <motion.h3
          ref={heading}
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight"
          {...rise(0.55)}
        >
          Message sent. Thank you!
        </motion.h3>
        <motion.p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-foreground/80" {...rise(0.65)}>
          It’s on its way to my inbox, and I’ll reply to the email you gave, usually within a day or two.
        </motion.p>
      </div>
      <motion.button
        type="button"
        onClick={onAnother}
        className="text-sm text-accent hover:underline"
        {...rise(0.75)}
      >
        Send another message
      </motion.button>
    </motion.div>
  );
}
