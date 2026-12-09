"use client";

import { motion } from "motion/react";
import { Fragment } from "react";
import type { Service } from "@/content/content";
import { useReducedMotion } from "./motion-preference";
import { ServiceIcon } from "./service-icon";

const ease = [0.22, 1, 0.36, 1] as const;

/** Cards appear once, when they are a little way up from the bottom of the screen. */
const viewport = { once: true, margin: "0px 0px -10% 0px" };

/**
 * The home page's Services, as cards that rise into place as the Visitor
 * scrolls to them, one just after another. Under reduced motion they only fade in.
 */
export function ServiceCards({ services }: { services: Service[] }) {
  const reduced = useReducedMotion();
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {/* Motion reads `initial` only when an element mounts, and the preference
          is assumed reduced until the browser says otherwise: so the cards
          mount again once it is known, to animate as it says. */}
      <Fragment key={reduced ? "reduced" : "full"}>
        {services.map((service, index) => (
          <motion.li
            key={service.id}
            className="rounded-3xl border border-hairline bg-white/[0.03] p-6"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            viewport={viewport}
            // Side by side cards arrive one after the other; each row starts afresh.
            transition={{ duration: reduced ? 0.3 : 0.55, delay: reduced ? 0 : (index % 2) * 0.08, ease }}
          >
            {service.icon && (
              <span className="mb-5 grid size-11 place-items-center rounded-2xl bg-accent/10 text-accent">
                <ServiceIcon name={service.icon} />
              </span>
            )}
            <h3 className="text-lg font-semibold tracking-tight">{service.title}</h3>
            {service.description && (
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/80">{service.description}</p>
            )}
          </motion.li>
        ))}
      </Fragment>
    </ul>
  );
}
