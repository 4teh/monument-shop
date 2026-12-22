# monument-site

Product catalog for a monument company: ASP.NET Core API (.NET 10, MongoDB, SignalR, JWT) and a React UI.

Reply to the user in Ukrainian. The UI text is Ukrainian. New code comments are in English.

## Layout
- `Monument.api/Monument.api/` - API project
- `monument.ui/` - UI: React 19, TypeScript, Vite, Tailwind; conventions in `monument.ui/.github/copilot-instructions.md`

## Checks
- API: `dotnet build` in `Monument.api/Monument.api`
- UI: `npm run build` and `npm run lint` in `monument.ui`; lint already reports 51 errors and 2 warnings, do not add new ones
- There are no automated tests

## Running locally
- MongoDB: `docker run -d -p 27017:27017 mongo:latest`
- API: `dotnet run`, https://localhost:5001, needs a JWT key in `Jwt__SecretKey` or user-secrets
- UI: `npm run dev`, http://localhost:5173

## Git
- Commit without asking. Author is the repository owner, with no AI attribution lines or session links.
- Messages: English, imperative, one short line; add a body only when the reason is not obvious.
- Work on a branch and open a pull request. Merge into `main` only when the user says so.
- Never commit keys or passwords.

There is no live deployment: the Railway subscription has ended.
