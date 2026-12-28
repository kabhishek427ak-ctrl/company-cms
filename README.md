# Company CMS

Strapi 5 content API and admin application for the company website.

## Requirements

- Node.js 22 or newer (use an LTS release supported by Strapi)
- npm
- SQLite for local development, or PostgreSQL for production

## Local development

1. Install the exact dependency tree from the lockfile:

   ```sh
   npm ci
   ```

2. Create a local `.env` file and set the required secrets listed below.
3. Start the CMS:

   ```sh
   npm run develop
   ```

The API is available at `http://localhost:1337/api`; the admin UI is at
`http://localhost:1337/admin`.

## Environment configuration

Set these values in deployment environments; do not commit real secrets:

| Variable | Purpose |
| --- | --- |
| `APP_KEYS` | Comma-separated Strapi application keys |
| `ADMIN_JWT_SECRET` | Admin authentication secret |
| `API_TOKEN_SALT` | API token hashing salt |
| `TRANSFER_TOKEN_SALT` | Transfer token hashing salt |
| `ENCRYPTION_KEY` | Strapi secret encryption key |
| `JWT_SECRET` | Users & Permissions JWT secret |
| `CLOUDINARY_NAME` | Cloudinary cloud name |
| `CLOUDINARY_KEY` | Cloudinary API key |
| `CLOUDINARY_SECRET` | Cloudinary API secret |
| `CORS_ORIGINS` | Comma-separated exact browser origins allowed to call the API; defaults to `http://localhost:3000` |

For production, set `DATABASE_CLIENT=postgres` and configure the `DATABASE_*`
variables (or `DATABASE_URL`) for the managed PostgreSQL instance.

## API access

The Public role is initialized at startup with read access to blog, service,
and team-member APIs, and create-only access to contact messages. Public
contact submissions are limited to five requests per IP per 15 minutes. The
rate limiter is process-local; deployments with multiple instances should
also enforce a shared limit at their ingress or gateway.

Contact submissions require `name` (2–100 characters), `email` (up to 255
characters), `subject` (3–150 characters), and `message` (10–2,000 characters).

## Build and upgrade

```sh
npm run build
npm run start
```

Use the Strapi upgrade helper for upgrades, then review and commit the package
manifest and lockfile together:

```sh
npm run upgrade
```

## CI and dependency updates

GitHub Actions runs `npm ci` and builds the admin application on pushes and
pull requests. Dependabot checks npm dependencies weekly.
