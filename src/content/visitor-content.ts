import { cache } from "react";
import { connection } from "next/server";
import { appDb } from "@/db/app-db";
import { createContent } from "./content";

/**
 * The Profile as Visitors see it, read once per request however many
 * components ask. It is read at request time, so a change shows on the next
 * load.
 */
export const visitorProfile = cache(async () => {
  await connection();
  return createContent({ db: appDb(), session: null }).getProfile();
});
