# Vercel website build

Import the repository with **Root Directory** set to the repository root (`.`).
The root `vercel.json` provides the build command and output directory; remove
conflicting project-level build/output overrides if they were previously set.

The Vercel command type-checks the workspace, then builds only the Imagine
website. The mockup sandbox is an internal preview tool and is not part of this
website deployment. `PORT` and `BASE_PATH` are supplied for Vite configuration
validation during the static build; Vercel serves the resulting files, not a
Vite server.

## Backend limitation

This configuration deploys the frontend only. It does not deploy the Express API,
PostgreSQL database, or private upload storage. The quote page can be displayed,
but submissions and attachment uploads require the existing `/api` backend to be
hosted and securely connected separately. Do not treat a successful frontend
build as verification that the inquiry form works on Vercel.

The existing noindex and crawler restrictions remain in place.
