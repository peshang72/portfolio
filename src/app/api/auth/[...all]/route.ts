import { toNextJsHandler } from "better-auth/next-js";
import { appAuth } from "@/auth/auth";

// better-auth's endpoints: the GitHub OAuth callback, sessions and sign-out.
export const { GET, POST } = toNextJsHandler((request) => appAuth().handler(request));
