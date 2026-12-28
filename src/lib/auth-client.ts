import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

/**
 * Field definitions shared with the server (src/lib/auth.ts on the API).
 * `inferAdditionalFields` tells the typed client about them so sign-up can
 * send the role selection and profile fields.
 */
const additionalFields = inferAdditionalFields<
  never,
  {
    user: {
      role: { type: "string"; required: false; defaultValue: "user"; input: true };
      sellerStatus: { type: "string"; required: false; input: false };
      phone: { type: "string"; required: false; defaultValue: ""; input: true };
      address: { type: "string"; required: false; defaultValue: ""; input: true };
      businessName: { type: "string"; required: false; defaultValue: "" };
      businessDescription: { type: "string"; required: false; defaultValue: "" };
      isBanned: { type: "boolean"; required: false; defaultValue: false };
    };
  }
>();

export const authClient = createAuthClient({
  // Same-origin through the Next.js proxy (proxy.ts) — no backend URL.
  fetchOptions: {
    credentials: "include", // keep the BetterAuth session cookie
  },
  plugins: [additionalFields],
});
