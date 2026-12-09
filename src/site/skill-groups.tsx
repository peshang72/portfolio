import type { SkillGroup } from "@/content/content";

/** The home page's Skills: each group under its name, its Skills as small pills in Geist Mono. */
export function SkillGroups({ groups }: { groups: SkillGroup[] }) {
  return (
    <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {groups.map(({ group, skills }) => (
        <section key={group} aria-label={group}>
          <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{group}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill.id}
                className="rounded-full border border-hairline bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-foreground/90"
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
