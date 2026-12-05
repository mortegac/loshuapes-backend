# rutabrasil-backend

Backend for the RutaBrasil travel guide platform. Powered by AWS Amplify Gen 2 (AppSync GraphQL + DynamoDB + Cognito) with an optional CDK stack for additional infrastructure.

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22.x |
| Language | TypeScript 5.9.x (ESM modules) |
| Backend framework | AWS Amplify Gen 2 |
| API | AppSync (GraphQL) |
| Database | DynamoDB (via Amplify) |
| Auth | Cognito (via Amplify) |
| Extra infra | AWS CDK v2 |

---

## Project structure

```
rutabrasil-backend/
├── amplify/
│   ├── backend.ts              # Amplify backend entry point
│   ├── auth/
│   │   └── resource.ts         # Cognito config (groups, attributes)
│   └── data/
│       ├── resource.ts         # AppSync / DynamoDB config
│       └── rutabrasil.schema.ts  # GraphQL schema (models + auth rules)
├── cdk/
│   ├── bin/rutabrasil.ts       # CDK app entry point
│   ├── lib/Main.Stack.ts       # Main CDK stack (placeholder for S3, CloudFront, etc.)
│   ├── cdk.json
│   └── package.json
├── scripts/
│   ├── seed-roles.mjs          # Creates Cognito groups + initial admin user
│   └── seed-organizations.mjs  # Creates sample organizations via AppSync
├── package.json
└── tsconfig.json
```

---

## Prerequisites

1. Node.js 22.x installed (`node --version`)
2. AWS CLI configured with the `rutabrasil` profile:
   ```bash
   aws configure --profile rutabrasil
   # or use SSO:
   aws configure sso --profile rutabrasil
   ```
3. Amplify CLI installed globally (optional — scripts use `npx`):
   ```bash
   npm install -g @aws-amplify/backend-cli
   ```

---

## Installation

```bash
npm install
```

---

## Development sandbox

Spins up a personal cloud sandbox (isolated per developer):

```bash
npm run sandbox
```

For a one-shot deployment (CI/ephemeral environments):

```bash
npm run sandbox:once
```

The sandbox outputs the Amplify configuration file (`amplifyconfiguration.json`) needed by frontend clients.

---

## Deploy to a named branch (production / staging)

```bash
npm run deploy
# internally: npx ampx pipeline-deploy --branch main --profile rutabrasil
```

---

## CDK — additional infrastructure

The CDK stack (`cdk/`) is a placeholder for resources not managed by Amplify (S3 buckets, CloudFront distributions, etc.).

```bash
# Preview changes
npm run cdk:diff

# Deploy
npm run cdk:deploy

# Synthesize CloudFormation template only
npm run cdk:synth
```

---

## Seeding

### 1. Cognito groups + admin user

Requires the User Pool ID, available after the first sandbox deploy:

```bash
aws cognito-idp list-user-pools --max-results 20 --profile rutabrasil

COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX \
ADMIN_EMAIL=admin@rutabrasil.com \
ADMIN_TEMP_PASSWORD=TempPass123! \
npm run seed:roles
```

### 2. Sample organizations

Requires the AppSync endpoint and an API key, available in the Amplify Console after deploy:

```bash
APPSYNC_ENDPOINT=https://xxxxxxxxxx.appsync-api.us-east-1.amazonaws.com/graphql \
APPSYNC_API_KEY=da2-xxxxxxxxxxxxxxxxxxxx \
npm run seed:orgs
```

---

## GraphQL schema overview

### Auth / Org models

| Model | Description |
|---|---|
| `Organization` | A partner or client organization |
| `UserOrganization` | Maps a Cognito user to an org with a role |

### Content models

| Model | Description |
|---|---|
| `Destination` | Brazilian destination (city/region) |
| `Ruta` | Multi-day itinerary linking destinations |
| `LogisticaItem` | Practical travel info (climate, money, docs, connectivity) |
| `PresupuestoItem` | Per-destination budget entry (BRL, by profile + season) |

### Authorization roles

| Group | Permissions |
|---|---|
| `ADMIN` | Full CRUD on all models |
| `PARTNER` | Create / read / update on content models; read-only on org models |
| `CLIENT` | Read-only on all models |
| Guest (API key) | Read-only on content models |

---

## Useful commands

```bash
# Check AWS identity
aws sts get-caller-identity --profile rutabrasil

# List Cognito user pools
aws cognito-idp list-user-pools --max-results 20 --profile rutabrasil

# List AppSync APIs
aws appsync list-graphql-apis --profile rutabrasil

# Generate GraphQL client code (for frontend)
npm run generate
```

---

## Environment variables reference

| Variable | Used by | Description |
|---|---|---|
| `COGNITO_USER_POOL_ID` | seed-roles | Cognito User Pool ID |
| `ADMIN_EMAIL` | seed-roles | Email for the initial admin user |
| `ADMIN_TEMP_PASSWORD` | seed-roles | Temporary password for the initial admin |
| `APPSYNC_ENDPOINT` | seed-organizations | AppSync GraphQL endpoint URL |
| `APPSYNC_API_KEY` | seed-organizations | AppSync API key |
| `AWS_REGION` | seed-roles | AWS region (default: us-east-1) |
| `CDK_DEFAULT_ACCOUNT` | CDK | AWS account ID |
| `CDK_DEFAULT_REGION` | CDK | AWS region for CDK stack |
| `ENVIRONMENT` | CDK | Environment tag (default: dev) |
