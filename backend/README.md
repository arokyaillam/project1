Backend for algo trading platform (Bun + Elysia)

Quick start

1. Copy `.env.example` to `.env` and fill values.
2. Install deps with bun (already installed in this workspace): `bun install`.
3. Run dev server: `bun run src/server.ts`.

Run script

There is a Makefile and `run.sh` to help locally:

	# create .env, start docker, apply migrations and run server
	make dev

or

	./run.sh

# backend

This is the backend for the algo trading platform.

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.2.20. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

See `.env.example` for environment variable hints.
