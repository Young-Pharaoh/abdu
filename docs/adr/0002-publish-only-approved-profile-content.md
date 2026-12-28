# Publish only approved content from one Master Profile

The portfolio and Abdu AI share a Public Profile drawn from explicitly approved content in the Master Profile, rather than maintaining separate biographies. Sending the full Master Profile to a model and asking it to withhold details would expose information that visitors should never receive. Keeping the boundary before publication and inference lets Abdu share relevant context about past roles without making every personal note public.

## Publication boundary

The repository is public, so even unpublished sections of `abdu-profile.md` must be safe to share. Private notes stay outside the repository. The site needs edited copy in three languages, so its text is written separately rather than generated from the Markdown, and automated tests check that every project, tool and contact detail on the site appears in the Master Profile. The assistant will read the same approved content. Abdu AI does not fetch live external sources or treat a visitor’s job description as evidence about Abdu.
