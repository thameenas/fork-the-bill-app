# BDD tests

These tests use the app like real people do: they open it in a browser, upload a
bill, join, claim items and check what everyone owes. The frontend, backend and
database are all real. Only Gemini is fake, so tests are free and give the same
result every time.

The scenarios are in plain English in [`features/`](features).

## Run

You need Docker running, Node, and whatever the backend needs (Java 21 today).
By default the backend is expected next to this repo, in `../fork-the-bill-service`.

```bash
cd e2e
npm install
npx playwright install chromium
npm test
```

| Command | What it runs |
|---|---|
| `npm test` | Everything |
| `npm run test:working` | Only what should pass today |
| `npm run test:bugs` | Only the known bugs, which fail until fixed |
| `npm test -- --grep "Claim"` | Only scenarios matching a word |
| `npm run report` | Opens the last report, with screenshots of failures |

The tests use ports 3100, 5544, 8180 and 8190, so they don't touch your local
database. They do rebuild `.next`, so stop `npm run dev` first. Logs from the
builds are in `.logs/`.

## Known bugs

`features/06-known-bugs.feature` describes the correct behaviour, so it fails now.
The tags say where the fix belongs: `@backend` or `@frontend`. When a
scenario passes, move it to the feature it belongs to.

## Moving the backend to Python

1. Change the build command, start command and database URL in `backend.env`.
2. Run `npm run test:working`. Everything should pass, as it does on Java.
3. Run `npm run test:bugs`. The scenarios tagged `@backend` should pass too.

The Python backend must:

- read these environment variables: `DATABASE_URL`, `DATABASE_USERNAME`,
  `DATABASE_PASSWORD`, `CORS_ALLOWED_ORIGINS`, `GOOGLE_API_KEY` and
  `GOOGLE_GEMINI_BASE_URL` (the address of the fake Gemini)
- listen on the port in `PORT` (8180 in the tests)
- create its own tables, because the test database starts empty
- send the uploaded photo to Gemini unchanged, because the fake Gemini reads the
  test bill from inside the photo

## Not covered

- How well the real Gemini reads real bills
- Whether a new backend can read the existing live data
