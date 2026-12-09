import type { Profile } from "@/content/content";
import { ContactForm } from "./contact-form";
import { whatsappChatUrl, whatsappGreeting } from "./whatsapp";

/**
 * The home page's Contact section: the Inquiry form, emailed to the Owner,
 * and a WhatsApp chat for Visitors who would rather talk there, when the
 * Profile has a WhatsApp number.
 */
export function Contact({ profile }: { profile: Profile }) {
  return (
    <div>
      <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-foreground/80">
        Have a role, a project or a question in mind? Send a message and I’ll reply by email.
      </p>
      <ContactForm ownerEmail={profile.email} />
      {profile.whatsappNumber && (
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-hairline pt-6">
          <p className="text-sm text-muted">Rather chat?</p>
          <a
            href={whatsappChatUrl(profile.whatsappNumber, whatsappGreeting(profile.name))}
            target="_blank"
            rel="noreferrer"
            className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors hover:border-accent/50"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
              <path
                d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5Z"
                strokeLinejoin="round"
              />
            </svg>
            Chat on WhatsApp
            <span className="sr-only">(opens WhatsApp)</span>
          </a>
        </div>
      )}
    </div>
  );
}
