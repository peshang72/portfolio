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
