import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";

export class RutaBrasilStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Placeholder — Amplify Gen 2 maneja Auth, AppSync y DynamoDB.
    // Aquí irán recursos adicionales: S3, CloudFront, etc.

    new cdk.CfnOutput(this, "ProjectName", {
      value: "rutabrasil-backend",
      description: "RutaBrasil Backend Project",
    });
  }
}
