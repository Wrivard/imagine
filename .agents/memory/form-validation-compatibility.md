---
name: Form validation compatibility
description: Why the frontend resolver must explicitly support the schema's Zod major version.
---

Keep the React Hook Form resolver and Zod schema major versions compatible.
The legacy resolver major version 3 does not correctly recognize Zod 4 validation
errors. Use an adapter that explicitly supports Zod 4 rather than suppressing errors
or casting the schema to satisfy incompatible declarations.

**Why:** A successful TypeScript check and build did not catch the incompatibility;
invalid fields instead threw uncaught errors and blocked every wizard step in the browser.
After the dependency upgrade, the preview also retained an old optimized dependency
across a normal restart, even though the production build used the correct package.

**How to apply:** Check the schema/resolver pairing whenever adding or changing a
form, and exercise invalid and partially completed values as well as a valid submit.
The Zod 3 compatibility subpath alone is not a clean fix: the old adapter's declarations
can still resolve root Zod 4 types and fail compilation even when its runtime works.
Verify the dependency actually served by the preview before repeating browser tests;
package resolution on disk and a passing production build are not sufficient evidence.
