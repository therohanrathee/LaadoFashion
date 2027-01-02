# Laado Fashion & Boutique

[Women’s tailoring in Gurugram](https://www.laadoboutique.in) · [Final brand kit](brand/README.md)

## Project files

- [src](src/) contains the Next.js storefront, service guides and staff dashboard.
- [public](public/) contains web images, licensed fonts, icons and the service worker.
- [brand](brand/) contains the approved logo files, channel art, colour palette and blank print materials.
- [supabase](supabase/) contains the database migrations, numbered queries and read-only checks.
- [tests](tests/) covers the studio directory, public service pages, pricing and crawler access.

## Local development

Use Node.js 22 and run `npm ci`. Set the local environment variables for Supabase, Resend, Turnstile and web push in `.env.local`. Keep deployment credentials in the hosting provider’s environment settings. Only variables intended for browsers should use the `NEXT_PUBLIC_` prefix.

Run `npm run dev` and open [localhost:3000](http://localhost:3000).

## Checks

Run `npm run lint`, `npx tsx --test tests/studio.test.ts` and `npm run build`. The build uses the public Supabase catalogue. Start the production build with `npm start`, then run `node --test tests/crawl.test.mjs` in another terminal.

## Before publishing

Review `git diff --cached --name-status` before committing. Keep customer records, completed measurement forms, private keys, exports and drafts outside the published folders. The brand kit and the source code are public.
