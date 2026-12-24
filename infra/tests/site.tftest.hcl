# Plans with a stand-in for AWS, so it needs no account.
mock_provider "aws" {
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{}" }
  }
}

run "before_the_domain_is_ready" {
  command = plan

  assert {
    condition     = length(aws_cloudfront_distribution.site.aliases) == 0
    error_message = "The real domain must not be attached before domain_ready is set."
  }
}

run "after_the_domain_is_ready" {
  command = plan

  variables {
    domain_ready = true
  }

  assert {
    condition     = aws_cloudfront_distribution.site.aliases == toset(["abdu.online", "www.abdu.online"])
    error_message = "Both addresses must be served."
  }

  assert {
    condition     = aws_cloudfront_distribution.site.viewer_certificate[0].minimum_protocol_version == "TLSv1.2_2021"
    error_message = "Old TLS versions must be refused."
  }
}
