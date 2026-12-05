/** Where admin's Projects pages live. */
export const projectsPath = "/admin/projects";

/** A Project's page in admin. */
export const projectPath = (id: number) => `${projectsPath}/${id}`;

/** Where the Owner creates a Project. */
export const newProjectPath = `${projectsPath}/new`;
