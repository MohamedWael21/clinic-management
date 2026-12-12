# Clinic Management Server

The API is built with NestJS and the Prisma ORM PostgreSQL runtime. It binds to
`0.0.0.0` so clinic workstations can reach it over the local network.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to the clinic PostgreSQL database, replace `JWT_SECRET`
   with a random value of at least 32 characters, and replace the example doctor
   credentials with a unique, strong password.
3. Install dependencies with `npm install`.
4. Apply the project's database migrations.
5. Run `npm run seed` to create the initial doctor when the users table is empty
   and ensure the default Consultation service exists.

The seed command requires `INITIAL_DOCTOR_USERNAME` and
`INITIAL_DOCTOR_PASSWORD` only when there are no users. It hashes the password
with Argon2id and does not print it.

## Run and verify

```sh
npm run start:dev
```

`GET /health` checks that the database and application schema are reachable.
The development server enables CORS for local development; production is
expected to serve the frontend from the same origin.

Run the focused checks with:

```sh
npm run build
npm run lint
npm test
```

`BACKUP_DIR` defaults to `./backups`.
