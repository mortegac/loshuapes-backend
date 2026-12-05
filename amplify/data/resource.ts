import { defineData } from "@aws-amplify/backend";
import { schema } from "./rutabrasil.schema.js";

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
    apiKeyAuthorizationMode: {
      expiresInDays: 365,
    },
  },
});
