output "site_address" {
  description = "CloudFront's own address. Point the domain here to go live."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "certificate_records" {
  description = "CNAME records to add in Cloudflare so the certificate is issued."
  value = {
    for option in aws_acm_certificate.site.domain_validation_options :
    option.resource_record_name => option.resource_record_value
  }
}

output "github_variables" {
  description = "Variables to set on the GitHub repository."
  value = {
    AWS_ROLE_ARN    = aws_iam_role.deploy.arn
    SITE_BUCKET     = aws_s3_bucket.site.bucket
    DISTRIBUTION_ID = aws_cloudfront_distribution.site.id
  }
}
