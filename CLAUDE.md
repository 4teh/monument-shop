# monument-shop

Online shop of a monument company: ASP.NET Core API (.NET 10, MongoDB, SignalR, JWT) and a React UI.

Reply to the user in Ukrainian. The UI text is Ukrainian. New code comments are in English.

## Layout
- `Monument.api/Monument.api/` - API project
  - controllers only map HTTP to services; services hold business rules and database access
  - requests and responses are separate types in `Contracts/`, never database models
  - reads take a `CancellationToken`; changes do not, so that a closed tab cannot stop one halfway
  - lists that grow are returned as `PagedResponse`, sorted by something unique
  - throw `BusinessRuleException` for errors the user should read (in Ukrainian)
- `Monument.api/Monument.api.Tests/` - integration tests, need MongoDB
- `monument.ui/` - UI: React 19, TypeScript, Vite, Tailwind, TanStack Query
  - server data comes from the hooks in `src/services/queries.ts`; do not copy it into state or cache it elsewhere
  - colors are theme names from `tailwind.config.js`, not hex values

Comment only what the code cannot say: a reason, a limit, a trap.

## Checks
- API: `dotnet test` in `Monument.api`
- UI: `npm run build`, `npm run lint` and `npm test` in `monument.ui`
- Whole purchase in a browser: `npm run e2e` in `monument.ui`, needs MongoDB; the first time run `npx playwright install chromium`

## Running locally
- MongoDB: `docker run -d -p 27017:27017 mongo:8`
- API: `dotnet run`, https://localhost:5001; without `Jwt__SecretKey` logins last until a restart
- UI: `npm run dev`, http://localhost:5173

## Git
- Commit without asking. Author is the repository owner.
- Messages: English, imperative, one short line; add a body only when the reason is not obvious.
- Work on a branch and open a pull request. Merge into `main` only when the user says so.
- Never commit keys or passwords.

## Deployment
Live demo: https://granit-servis.onrender.com, on the free plans of Render (`render.yaml`) and MongoDB Atlas. A merge into `main` deploys it, unless it changes only files from `ignoredPaths` in `render.yaml`.
