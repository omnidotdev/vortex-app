---
"@omnidotdev/vortex-app": patch
---

The query cost check in CI now prices every GraphQL operation the way vortex-api does (at the rows each list reads, at most 100 per page), against its new limit.
