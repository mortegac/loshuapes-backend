/**
 * seed-roles.mjs
 *
 * Creates Cognito groups (ADMIN, PARTNER, CLIENT) and an initial admin user
 * in the Amplify-managed Cognito User Pool.
 *
 * Usage:
 *   COGNITO_USER_POOL_ID=us-east-1_XXXXXXXX \
 *   ADMIN_EMAIL=admin@rutabrasil.com \
 *   ADMIN_TEMP_PASSWORD=TempPass123! \
 *   AWS_PROFILE=rutabrasil \
 *   node scripts/seed-roles.mjs
 */

import {
  CognitoIdentityProviderClient,
  CreateGroupCommand,
  AdminCreateUserCommand,
  AdminAddUserToGroupCommand,
  GetGroupCommand,
} from "@aws-sdk/client-cognito-identity-provider";

// ─── Config ──────────────────────────────────────────────────────────────────

const REGION = process.env.AWS_REGION ?? "us-east-1";
const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@rutabrasil.com";
const ADMIN_TEMP_PASSWORD = process.env.ADMIN_TEMP_PASSWORD ?? "TempPass123!";

if (!USER_POOL_ID) {
  console.error("Error: COGNITO_USER_POOL_ID environment variable is required.");
  console.error(
    "Find it in the Amplify Console → Backend → Auth, or via:\n" +
      "  aws cognito-idp list-user-pools --max-results 20 --profile rutabrasil"
  );
  process.exit(1);
}

// ─── Client ───────────────────────────────────────────────────────────────────

const client = new CognitoIdentityProviderClient({ region: REGION });

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function groupExists(groupName) {
  try {
    await client.send(
      new GetGroupCommand({ GroupName: groupName, UserPoolId: USER_POOL_ID })
    );
    return true;
  } catch (err) {
    if (err.name === "ResourceNotFoundException") return false;
    throw err;
  }
}

async function ensureGroup(groupName, description, precedence) {
  if (await groupExists(groupName)) {
    console.log(`  [skip] Group "${groupName}" already exists.`);
    return;
  }
  await client.send(
    new CreateGroupCommand({
      GroupName: groupName,
      UserPoolId: USER_POOL_ID,
      Description: description,
      Precedence: precedence,
    })
  );
  console.log(`  [ok]   Group "${groupName}" created.`);
}

async function createAdminUser() {
  console.log(`\nCreating admin user: ${ADMIN_EMAIL}`);
  try {
    await client.send(
      new AdminCreateUserCommand({
        UserPoolId: USER_POOL_ID,
        Username: ADMIN_EMAIL,
        TemporaryPassword: ADMIN_TEMP_PASSWORD,
        UserAttributes: [
          { Name: "email", Value: ADMIN_EMAIL },
          { Name: "email_verified", Value: "true" },
        ],
        MessageAction: "SUPPRESS", // Don't send welcome email during seeding
      })
    );
    console.log("  [ok]   Admin user created.");
  } catch (err) {
    if (err.name === "UsernameExistsException") {
      console.log("  [skip] Admin user already exists.");
    } else {
      throw err;
    }
  }

  // Add to ADMIN group
  await client.send(
    new AdminAddUserToGroupCommand({
      UserPoolId: USER_POOL_ID,
      Username: ADMIN_EMAIL,
      GroupName: "ADMIN",
    })
  );
  console.log(`  [ok]   Admin user added to ADMIN group.`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\nRutaBrasil — Seed Roles`);
  console.log(`User Pool: ${USER_POOL_ID}`);
  console.log(`Region:    ${REGION}\n`);

  console.log("Creating Cognito groups...");

  await ensureGroup(
    "ADMIN",
    "Full access administrators. Can manage all content and users.",
    0
  );
  await ensureGroup(
    "PARTNER",
    "Partners with read/write access to content within their organization.",
    10
  );
  await ensureGroup(
    "CLIENT",
    "End clients with read-only access to published content.",
    20
  );

  await createAdminUser();

  console.log("\nDone. Summary:");
  console.log("  Groups created: ADMIN, PARTNER, CLIENT");
  console.log(`  Admin user:     ${ADMIN_EMAIL}`);
  console.log(`  Temp password:  ${ADMIN_TEMP_PASSWORD}`);
  console.log(
    "\nThe admin user must change their password on first login.\n"
  );
}

main().catch((err) => {
  console.error("\nSeed failed:", err.message ?? err);
  process.exit(1);
});
