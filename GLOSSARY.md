# Glossary

The language of this portfolio site. Use these terms in code, issues and conversation.

## People

**Owner**
The one person the portfolio belongs to, and the only person who can sign in and change content. There are no other accounts.
_Avoid_: admin, user

**Visitor**
Anyone viewing the public site, typically a recruiter, hiring manager or prospective client.
_Avoid_: user, guest

## Content

**Project**
A piece of work the Owner showcases. Every Project has its own page (the Case Study); there are no link-only Projects.
_Avoid_: work item, portfolio item

**Case Study**
The full page for a single Project: fixed facts (title, summary, cover, stack, links, year, role) followed by a free-form written body.
_Avoid_: project detail, post

**Draft**
A Project the Owner is still working on. Visitors never see it.

**Published**
A Project Visitors can see.
_Avoid_: live, public

**Featured**
A Published Project the Owner has chosen to show on the home page. Featured is a separate choice from Published: a Project can be Published without being Featured.

**Profile**
Facts about the Owner shown across the site: name, role, bio, hero text, photo, social links, contact details and CV.
_Avoid_: about, bio (bio is one field of the Profile)

**Timeline Entry**
One dated item of the Owner's history, either a job (experience) or a qualification (education). An entry with no end date is current, and reads "Present".
_Avoid_: resume item, job

**Timeline**
Every Timeline Entry, in the order the Owner put them: the home page's Experience and Education section.
_Avoid_: resume, CV (the CV is a file on the Profile)

**Technology**
One entry in a Project's stack, such as Next.js or Postgres. Visitors filter the Projects by Technology on /projects; only Technologies a Published Project uses are offered.
_Avoid_: tag, tool

**Skill**
A technology or ability the Owner lists on the Profile, independent of any Project's stack. A Skill is not a Technology, though they often share a name. Each Skill belongs to one group the Owner names, such as Frontend; the home page shows Skills group by group, each group where its first Skill is in the Owner's order.

**Service**
Something the Owner offers to clients.

**Inquiry**
A message a Visitor sends to the Owner through the contact form.
_Avoid_: lead, message, contact

## Relationships

- The Owner has exactly one **Profile**, and many **Projects**, **Timeline Entries**, **Skills** and **Services**.
- A **Project** is either **Draft** or **Published**; only a **Published** Project can be **Featured**.
- Each **Project** has exactly one **Case Study**.
- A **Project**'s stack lists its **Technologies**, each once.

## Flagged ambiguities

- "Portfolio" means the whole site, never a single Project or the list of Projects.
