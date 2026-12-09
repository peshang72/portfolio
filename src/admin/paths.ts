/** Where admin's Projects pages live. */
export const projectsPath = "/admin/projects";

/** A Project's page in admin. */
export const projectPath = (id: number) => `${projectsPath}/${id}`;

/** Where the Owner creates a Project. */
export const newProjectPath = `${projectsPath}/new`;

/** Where admin's Timeline pages live. */
export const timelinePath = "/admin/timeline";

/** A Timeline Entry's page in admin. */
export const timelineEntryPath = (id: number) => `${timelinePath}/${id}`;

/** Where the Owner adds a Timeline Entry. */
export const newTimelineEntryPath = `${timelinePath}/new`;

/** Where admin's Skills pages live. */
export const skillsPath = "/admin/skills";

/** A Skill's page in admin. */
export const skillPath = (id: number) => `${skillsPath}/${id}`;

/** Where the Owner adds a Skill. */
export const newSkillPath = `${skillsPath}/new`;

/** Where admin's Services pages live. */
export const servicesPath = "/admin/services";

/** A Service's page in admin. */
export const servicePath = (id: number) => `${servicesPath}/${id}`;

/** Where the Owner adds a Service. */
export const newServicePath = `${servicesPath}/new`;
