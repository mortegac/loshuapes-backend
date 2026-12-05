import { defineAuth } from "@aws-amplify/backend";

export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  groups: ["ADMIN", "PARTNER", "CLIENT"],
  userAttributes: {
    preferredUsername: {
      mutable: true,
      required: false,
    },
  },
});
