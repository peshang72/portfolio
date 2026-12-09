"use client";

import { useActionState, useState } from "react";
import type { Service } from "@/content/content";
import { serviceIconNames, type ServiceIconName } from "@/content/service-icons";
import { ServiceIcon, serviceIconLabels } from "@/site/service-icon";
import { saveService, type SaveServiceState } from "./actions";
import { Field, inputClass } from "./form-field";
import { FormStatus } from "./form-status";
import { serviceFields } from "./service-form-data";

type Values = { title: string; description: string; icon: ServiceIconName | null };

const blank: Values = { title: "", description: "", icon: null };

const choice =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-hairline px-4 py-2 text-sm text-muted transition-colors has-checked:border-accent/50 has-checked:bg-accent/15 has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-accent";

/**
 * Adds a Service (with no service) or edits one. Inputs are controlled, so
 * what the Owner typed stays put when a save is refused.
 */
export function ServiceForm({ service }: { service: Service | null }) {
  const [values, setValues] = useState<Values>(service ?? blank);
  const [state, formAction, pending] = useActionState(saveService.bind(null, service?.id ?? null), {
    status: "idle",
  } as SaveServiceState);
  const errors = state.status === "invalid" ? state.errors : {};
  const bind = (field: "title" | "description") => ({
    name: serviceFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
  });

  return (
    <form action={formAction} className="mt-8 space-y-6" noValidate>
      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <Field label="Title" hint="What you offer, like “Web apps”." error={errors.title}>
          {(props) => <input {...props} {...bind("title")} className={inputClass} />}
        </Field>
        <Field label="Description" hint="Optional: a sentence or two on what a client gets." error={errors.description}>
          {(props) => <textarea {...props} {...bind("description")} rows={4} className={inputClass} />}
        </Field>
        <fieldset>
          <legend className="text-sm font-medium">Icon</legend>
          <p className="mt-1 text-xs text-muted">Optional: shown at the top of the Service’s card.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[null, ...serviceIconNames].map((icon) => (
              <label key={icon ?? "none"} className={choice}>
                <input
                  type="radio"
                  name={serviceFields.icon}
                  value={icon ?? ""}
                  checked={values.icon === icon}
                  onChange={() => setValues((current) => ({ ...current, icon }))}
                  className="sr-only"
                />
                {icon && <ServiceIcon name={icon} className="size-4" />}
                {icon ? serviceIconLabels[icon] : "None"}
              </label>
            ))}
          </div>
          {errors.icon && <p className="mt-1.5 text-xs text-red-300">{errors.icon}</p>}
        </fieldset>
      </section>

      <FormStatus state={state} pending={pending} submit={service ? "Save Service" : "Add Service"} />
    </form>
  );
}
