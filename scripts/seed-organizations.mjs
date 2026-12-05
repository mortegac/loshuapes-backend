/**
 * seed-organizations.mjs
 *
 * Creates sample organizations in DynamoDB via the AppSync GraphQL API.
 *
 * Usage:
 *   APPSYNC_ENDPOINT=https://xxxxxxxxxx.appsync-api.us-east-1.amazonaws.com/graphql \
 *   APPSYNC_API_KEY=da2-xxxxxxxxxxxxxxxxxxxx \
 *   node scripts/seed-organizations.mjs
 *
 * The API key must have been provisioned by Amplify (expiresInDays: 30).
 * Find it in the Amplify Console → Data → API details, or via:
 *   aws appsync list-graphql-apis --profile rutabrasil
 */

// ─── Config ──────────────────────────────────────────────────────────────────

const ENDPOINT = process.env.APPSYNC_ENDPOINT;
const API_KEY = process.env.APPSYNC_API_KEY;

if (!ENDPOINT || !API_KEY) {
  console.error(
    "Error: APPSYNC_ENDPOINT and APPSYNC_API_KEY environment variables are required."
  );
  process.exit(1);
}

// ─── GraphQL helpers ──────────────────────────────────────────────────────────

async function gql(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }

  const json = await res.json();

  if (json.errors?.length) {
    throw new Error(JSON.stringify(json.errors, null, 2));
  }

  return json.data;
}

// ─── Mutations ───────────────────────────────────────────────────────────────

const CREATE_ORGANIZATION = /* GraphQL */ `
  mutation CreateOrganization($input: CreateOrganizationInput!) {
    createOrganization(input: $input) {
      id
      name
      slug
      active
      createdAt
    }
  }
`;

const LIST_ORGANIZATIONS = /* GraphQL */ `
  query ListOrganizations {
    listOrganizations {
      items {
        id
        slug
        name
      }
    }
  }
`;

// ─── Seed data ────────────────────────────────────────────────────────────────

const SAMPLE_ORGANIZATIONS = [
  {
    name: "RutaBrasil Core",
    slug: "rutabrasil-core",
    description: "Organización principal del proyecto RutaBrasil.",
    active: true,
  },
  {
    name: "Agência Nordeste Viagens",
    slug: "agencia-nordeste",
    description: "Agência de turismo especializada en el Nordeste brasileño.",
    active: true,
  },
  {
    name: "Amazonia Expedições",
    slug: "amazonia-expedicoes",
    description: "Operadora de turismo de aventura en la Amazonia.",
    active: true,
  },
  {
    name: "Sul Brasil Tours",
    slug: "sul-brasil-tours",
    description: "Especialistas en la región Sur de Brasil.",
    active: true,
  },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("\nRutaBrasil — Seed Organizations");
  console.log(`Endpoint: ${ENDPOINT}\n`);

  // Fetch existing slugs to avoid duplicates
  console.log("Checking existing organizations...");
  const existing = await gql(LIST_ORGANIZATIONS);
  const existingSlugs = new Set(
    (existing.listOrganizations?.items ?? []).map((o) => o.slug)
  );

  if (existingSlugs.size > 0) {
    console.log(
      `  Found ${existingSlugs.size} existing org(s): ${[...existingSlugs].join(", ")}`
    );
  }

  console.log("\nCreating organizations...");
  const results = [];

  for (const org of SAMPLE_ORGANIZATIONS) {
    if (existingSlugs.has(org.slug)) {
      console.log(`  [skip] "${org.name}" (slug: ${org.slug}) already exists.`);
      continue;
    }

    try {
      const data = await gql(CREATE_ORGANIZATION, { input: org });
      const created = data.createOrganization;
      results.push(created);
      console.log(
        `  [ok]   "${created.name}" created with id: ${created.id}`
      );
    } catch (err) {
      console.error(`  [fail] "${org.name}":`, err.message);
    }
  }

  console.log("\nDone.");
  console.log(
    `  Created: ${results.length} | Skipped: ${SAMPLE_ORGANIZATIONS.length - results.length}\n`
  );
}

main().catch((err) => {
  console.error("\nSeed failed:", err.message ?? err);
  process.exit(1);
});
