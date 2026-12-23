# Serve a static portfolio with serverless chat

To keep the portfolio available independently of chat and inexpensive under intermittent traffic, build the pages with Astro and TypeScript, use small plain scripts for interactivity, add React only if the chat needs it, and serve the static files from S3 through CloudFront. Route chat separately to AWS Lambda, using DynamoDB for usage accounting and CloudWatch for operational metrics, with Terraform managing the infrastructure. This accepts AWS-specific infrastructure in exchange for avoiding an always-on application server.

## DNS stays on Cloudflare

The domain and its email forwarding already run on Cloudflare, and Email Routing requires Cloudflare DNS, so the domain is not moved to Route 53. Hosting the site on Cloudflare as well would be simpler, but running it on S3 and CloudFront is part of what the portfolio is meant to demonstrate.

The PDF CVs are served from Cloudflare R2, which doesn't charge for download traffic, so they can be replaced without redeploying the site. Visits are counted with Cloudflare Web Analytics, and CV downloads with the bucket's own request metrics.

## Runtime

Start with Python to reuse Abdu’s experience and existing AI client libraries. Reconsider the runtime only if measurements show that initialization materially delays the first visible reply after trimming dependencies and startup work; switching to Go would not reduce the time spent waiting for the model.
