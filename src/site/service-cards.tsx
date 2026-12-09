"use client";

import { motion } from "motion/react";
import type { Service } from "@/content/content";
import { useReveal } from "./reveal";
import { ServiceIcon } from "./service-icon";

/**
 * The home page's Services, as cards that rise into place as the Visitor
 * scrolls to them, one just after another. Under reduced motion they only fade in.
 */
export function ServiceCards({ services }: { services: Service[] }) {
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {services.map((service, index) => (
        // Side by side cards arrive one after the other; each row starts afresh.
        <ServiceCard key={service.id} service={service} delay={(index % 2) * 0.08} />
      ))}
    </ul>
  );
}

function ServiceCard({ service, delay }: { service: Service; delay: number }) {
  const { ref, ...reveal } = useReveal<HTMLLIElement>({ delay });
  return (
    <motion.li ref={ref} className="rounded-3xl border border-hairline bg-white/[0.03] p-6" {...reveal}>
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
  );
}
