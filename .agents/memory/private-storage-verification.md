---
name: Private storage verification
description: Why upload authorization and server-side file processing require separate verification.
---

Treat signed upload authorization and server-side object access as separate capabilities.

**Why:** In this environment, the storage sidecar successfully signed upload URLs while the Google client failed to discover a project ID for server-side reads. A successful upload ticket alone therefore did not prove that a complete inquiry could be saved with its attachments.

**How to apply:** Preserve the signed-request approach for internal storage access unless project discovery is explicitly configured. When changing attachment processing, verify an actual private upload followed by a complete submission, not just URL generation.
