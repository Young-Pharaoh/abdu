# Hosting

A private S3 bucket behind CloudFront. DNS, email forwarding and the CV files stay on Cloudflare.

Check changes without an AWS account:

```bash
terraform init -backend=false
terraform validate && terraform test
node --test tests/*.test.mjs
```

## First setup

1. Sign in with `aws login`, then create the bucket that holds Terraform's state:

   ```bash
   STATE="abdu-online-tfstate-$(aws sts get-caller-identity --query Account --output text)"
   aws s3 mb "s3://$STATE" --region us-east-1
   aws s3api put-bucket-versioning --bucket "$STATE" --versioning-configuration Status=Enabled
   ```

2. Create the hosting. Read the plan before accepting it.

   ```bash
   terraform init -reconfigure -backend-config="bucket=$STATE"
   terraform apply
   ```

   If it says the GitHub identity provider already exists, the account has one from another project. Import it with `terraform import aws_iam_openid_connect_provider.github <its ARN>` and apply again.

3. On GitHub, create an environment called `production` that only `master` can deploy to. Add the three values from `terraform output github_variables` as repository variables, plus `SITE_DEPLOY` set to `on`.
4. Run the Site workflow from the Actions tab, then review the site at the address from `terraform output site_address`. The real domain is still untouched.

## CV files

Create an R2 bucket in Cloudflare, connect `cv.abdu.online` to it, and upload one PDF per language. Put both addresses in `frontend/src/data/site.ts`. To update a CV later, upload the new file under the same name.

## Going live

1. Add the records from `terraform output certificate_records` in Cloudflare as DNS only, and wait until the certificate shows as issued in AWS.
2. Run `npm run check:launch` in `frontend/`.
3. Set the default of `domain_ready` to `true` in `main.tf` and apply.
4. In Cloudflare, note the current records for `@` and `www`, remove the redirect to `www`, and point both names at `site_address` as DNS only CNAMEs. Leave the MX and TXT records alone, since email depends on them.

To go back, restore the previous two records and the redirect.
