import type { Service, ServiceInput } from "./content";
import { isServiceIconName } from "./service-icons";

/** Why each invalid field of a Service cannot be saved. */
export type ServiceErrors = Partial<Record<keyof ServiceInput, string>>;

/** The input, trimmed, or why it cannot be saved. */
export type CheckedService = { ok: true; service: Omit<Service, "id"> } | { ok: false; errors: ServiceErrors };

/** Trims the Owner's input and checks every field, or explains each one that is wrong. No icon is fine. */
export function checkServiceInput(input: ServiceInput): CheckedService {
  const sent = input.icon?.trim() || null;
  const service = {
    title: input.title.trim(),
    description: input.description.trim(),
    icon: sent !== null && isServiceIconName(sent) ? sent : null,
  };

  const errors: ServiceErrors = {};
  if (!service.title) errors.title = "Enter a title, like “Web apps”.";
  if (sent !== null && service.icon === null) errors.icon = "Choose one of the icons, or none.";

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, service };
}
