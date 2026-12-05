import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { RutaBrasilStack } from "../lib/Main.Stack.js";

const app = new cdk.App();

new RutaBrasilStack(app, "RutaBrasilStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? "us-east-1",
  },
  tags: {
    Project: "rutabrasil",
    Environment: process.env.ENVIRONMENT ?? "dev",
  },
});
