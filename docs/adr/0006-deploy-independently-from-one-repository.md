# Deploy the portfolio and chat independently from one repository

One maintainer can review the shared profile, site, infrastructure and eventual chat service together without coordinating changes across repositories. Publish only the static build to S3 and package only the backend, its dependencies and approved context for Lambda. The first release requires no chat infrastructure, and subsequent site-only changes do not redeploy Lambda.

## Deployment boundaries

Use GitHub Actions with short-lived AWS credentials via OIDC and separate permissions for each deployment. Validate shared profile changes against every consumer, and require approval for infrastructure changes. Use local development and temporary cloud environments for integration testing rather than maintaining a permanent staging environment.

Infrastructure is checked in GitHub Actions but applied by hand, so no workflow holds the broad AWS permissions that would take. DNS records are also added by hand in Cloudflare, which makes moving the live domain a deliberate step.
