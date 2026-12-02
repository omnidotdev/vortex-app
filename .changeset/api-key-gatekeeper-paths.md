---
"@omnidotdev/vortex-app": patch
---

Workspace API keys in settings now load, create, and revoke. Every request was sent to an identity route that does not exist, so the list always came back empty and creating or revoking a key failed
