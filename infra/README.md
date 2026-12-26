# Hosting

I host the site in a private S3 bucket behind CloudFront. DNS, email forwarding and the CV files stay on Cloudflare.

I check changes without an AWS account:

```bash
terraform init -backend=false
terraform validate && terraform test
node --test tests/*.test.mjs
```

## First setup

1. I signed in with `aws login`, then created the bucket that holds Terraform's state:

   ```bash
   STATE="abdu-online-tfstate-$(aws sts get-caller-identity --query Account --output text)"
   aws s3 mb "s3://$STATE" --region us-east-1
   aws s3api put-bucket-versioning --bucket "$STATE" --versioning-configuration Status=Enabled
   ```

2. I created the hosting. I read the plan before accepting it.

   ```bash
   terraform init -reconfigure -backend-config="bucket=$STATE"
   terraform apply
   ```

   If Terraform says the GitHub identity provider already exists, the account has one from another project. I import it with `terraform import aws_iam_openid_connect_provider.github <its ARN>` and apply again.

3. On GitHub, I created an environment called `production` that only `master` can deploy to. I added the three values from `terraform output github_variables` as repository variables, plus `SITE_DEPLOY` set to `on`.
4. I ran the Site workflow from the Actions tab, then reviewed the site at the address from `terraform output site_address`. At that point the real domain was still untouched.

## CV files

I created an R2 bucket in Cloudflare, connected `cv.abdu.online` to it, and uploaded one PDF per language. I put both addresses in `frontend/src/data/site.ts`. To update a CV later, I upload the new file under the same name.

## Going live

1. I added the records from `terraform output certificate_records` in Cloudflare as DNS only, and waited until the certificate showed as issued in AWS.
2. I ran `npm run check:launch` in `frontend/`.
3. I set the default of `domain_ready` to `true` in `main.tf` and applied.
4. In Cloudflare, I noted the current records for `@` and `www`, removed the redirect to `www`, and pointed both names at `site_address` as DNS only CNAMEs. I left the MX and TXT records alone, since email depends on them.

To go back, I restore the previous two records and the redirect.
