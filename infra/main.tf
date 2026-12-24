terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }

  # The bucket name is given at `terraform init`; see README.md.
  backend "s3" {
    key          = "portfolio.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

# CloudFront only accepts certificates from us-east-1, so everything lives there.
provider "aws" {
  region = "us-east-1"

  default_tags {
    tags = { project = "abdu.online" }
  }
}

variable "domain" {
  type    = string
  default = "abdu.online"
}

variable "domain_ready" {
  description = "Set to true once the certificate is issued, to serve the site on the real domain."
  type        = bool
  default     = false
}

locals {
  hosts = [var.domain, "www.${var.domain}"]
}

data "aws_caller_identity" "current" {}

# --- Files -------------------------------------------------------------------

resource "aws_s3_bucket" "site" {
  bucket = "abdu-online-site-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

data "aws_iam_policy_document" "site_bucket" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site_bucket.json
}

# --- Delivery ----------------------------------------------------------------

resource "aws_acm_certificate" "site" {
  domain_name               = var.domain
  subject_alternative_names = ["www.${var.domain}"]
  validation_method         = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "abdu-online-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_function" "viewer_request" {
  name    = "abdu-online-viewer-request"
  runtime = "cloudfront-js-2.0"
  code    = file("${path.module}/viewer-request.js")
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_response_headers_policy" "site" {
  name = "abdu-online-security"

  security_headers_config {
    content_security_policy {
      override                = true
      content_security_policy = file("${path.module}/content-security-policy.txt")
    }
    content_type_options {
      override = true
    }
    frame_options {
      override     = true
      frame_option = "DENY"
    }
    referrer_policy {
      override        = true
      referrer_policy = "strict-origin-when-cross-origin"
    }
    strict_transport_security {
      override                   = true
      access_control_max_age_sec = 31536000
    }
  }
}

resource "aws_cloudfront_distribution" "site" {
  enabled         = true
  comment         = var.domain
  aliases         = var.domain_ready ? local.hosts : []
  http_version    = "http2and3"
  is_ipv6_enabled = true
  # The cheaper classes leave out South America, where many visitors will be.
  price_class = "PriceClass_All"

  origin {
    origin_id                = "site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "site"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.viewer_request.arn
    }
  }

  # S3 answers 403 for a missing file because CloudFront may not list the bucket.
  custom_error_response {
    error_code         = 403
    response_code      = 404
    response_page_path = "/404.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.domain_ready ? null : true
    acm_certificate_arn            = var.domain_ready ? aws_acm_certificate.site.arn : null
    ssl_support_method             = var.domain_ready ? "sni-only" : null
    minimum_protocol_version       = var.domain_ready ? "TLSv1.2_2021" : null
  }
}
