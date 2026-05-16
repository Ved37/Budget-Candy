# Budget Candy App Deployment Guide

## ✅ Pre-Deployment Checklist

- [ ] Confirm `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured in the target environment.
- [ ] Verify Supabase auth redirect URLs include your production domain.
- [ ] Run `npm run lint` and ensure there are no errors.
- [ ] Validate the build with `npm run build` locally.
- [ ] Confirm the middleware routes match the production URL structure.

## Vercel Setup

1. Create a new Vercel project and import the `budget-candy-app` repository.
2. In **Project Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Set **Framework Preset** to Next.js and ensure the root directory is `budget-candy-app`.
4. Confirm the build command is `npm run build` and output directory is `.next`.
5. Deploy the project.

## Configure Production Supabase

1. Create a dedicated Supabase project for production.
2. In **Authentication → URL Configuration**, set:
   - Site URL: `https://<your-domain>`
   - Redirect URLs: `https://<your-domain>/**`
3. Enable the same auth providers as development.
4. Run the SQL from `supabase/schema.sql` against the production database.
5. Verify RLS policies are enabled for every table.
6. Copy the production URL + anon key into Vercel environment variables.

## Post-Deployment Checks

- [ ] Log in and register to confirm auth works on production.
- [ ] Validate protected routes redirect correctly.
- [ ] Review the `/dashboard`, `/accounts`, `/income`, `/expenses`, `/debt`, `/savings`, and `/gic` pages.
- [ ] Confirm analytics and settings pages render without errors.
- [ ] Validate the deployment build logs for missing environment variables.

## Custom Domain Setup

1. In Vercel, open **Project Settings → Domains**.
2. Add your custom domain (for example, `budgetcandy.app`).
3. Follow the DNS instructions from Vercel (A record or CNAME).
4. Update Supabase **Authentication → URL Configuration** with the custom domain.
5. Re-run the login and protected route checks on the new domain.

## Monitoring & Logging

1. Enable Vercel Analytics to track performance and usage.
2. Add an error tracker (Sentry, LogRocket, or similar) for client + server errors.
3. Configure Supabase log drains or alerts for auth/database issues.
4. Add uptime monitoring (e.g., UptimeRobot) for key routes like `/login` and `/dashboard`.

## Optional Enhancements

- Configure a custom domain in Vercel.
- Add monitoring/analytics (e.g., Vercel Analytics or Sentry).
- Set up CI checks for lint and build on pull requests.

## CI/CD Notes

This repo includes a GitHub Actions workflow at `.github/workflows/ci.yml` that runs lint and build on pushes and pull requests. Update the Node version or scripts there as needed.
