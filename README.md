# LearnHub

A small, accessible e-learning app: an **Angular 17** front end talking to an **ASP.NET Core 8** REST API, with automated tests and a GitHub Actions pipeline.

I built it to show how I approach a front-end-led full-stack feature: clear screens, keyboard and screen-reader support, a tidy API behind them, and a pipeline that checks both on every pull request.

![CI](https://github.com/anilkumardvr/learnhub/actions/workflows/ci.yml/badge.svg)

**Live demo:** https://anilkumardvr.github.io/learnhub/

The demo runs the Angular front end on GitHub Pages with the same sample courses built in. Pages can't host the API, so an HTTP interceptor answers those calls and progress is saved in your browser. Run it locally to use the real ASP.NET Core API.

## What it does

- **Course catalogue** with live search and a level filter (debounced, cancels stale requests with `switchMap`)
- **Course page** with ordered lessons and a "mark as complete" action
- **Progress tracking** per learner, stored as xAPI-style *learner → completed → lesson* records
- Works with **SQL Server** through Entity Framework Core, or an in-memory database for local runs and tests

## Accessibility (WCAG 2.1 AA)

- Skip link, visible focus ring on every control, 44 px touch targets
- Real `<label>`s on every field and a `role="search"` form
- Result counts and save confirmations announced through `aria-live` regions
- Focus moves to the page heading after navigation, and page titles change per route
- Progress bar exposes `role="progressbar"` with `aria-valuenow` and `aria-valuetext`
- Colour pairs meet 4.5:1 contrast; motion is turned off for `prefers-reduced-motion`

## Tech

| Layer | Stack |
|---|---|
| Front end | Angular 17 (standalone components, signals, new control flow), TypeScript (strict), RxJS, Reactive Forms, SCSS |
| Back end | C#, ASP.NET Core 8 Web API, Entity Framework Core (SQL Server / InMemory), ProblemDetails, Swagger |
| Tests | Jasmine + Karma (service and component specs), xUnit unit tests and `WebApplicationFactory` integration tests |
| CI | GitHub Actions: parallel API and web jobs, test results and build output uploaded as artifacts |

## API

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/courses?search=&level=` | List and filter courses |
| `GET` | `/api/courses/{id}` | Course with ordered lessons |
| `GET` | `/api/courses/{id}/progress/{learnerId}` | Learner progress for a course |
| `POST` | `/api/courses/{id}/progress` | Mark a lesson complete `{ learnerId, lessonId }` |
| `GET` | `/health` | Health check |

## Run it locally

Prerequisites: .NET 8 SDK and Node 22.

```bash
# API on http://localhost:5080
cd backend/LearnHub.Api
dotnet run --urls http://localhost:5080

# Front end on http://localhost:4200 (proxies /api to the API)
cd frontend
npm install
npm start
```

To use SQL Server instead of the in-memory database, set `ConnectionStrings__LearnHub`.

## Tests

```bash
dotnet test backend/LearnHub.Api.Tests
cd frontend && npm run test:ci
```

## Project layout

```
backend/
  LearnHub.Api/          Controllers, EF Core DbContext + seed data, progress service
  LearnHub.Api.Tests/    xUnit unit + integration tests
frontend/
  src/app/core/          Typed models and the API service
  src/app/shared/        Reusable components (progress bar)
  src/app/features/      Course list and course detail pages (lazy-loaded routes)
.github/workflows/ci.yml
```

## Next steps

- Sign-in with Azure AD B2C in place of the anonymous learner id
- Forward completion records to a Learning Record Store (xAPI)
- Deploy the API to Azure App Service and the front end to Azure Static Web Apps from the same pipeline

---

Built by [Anil Kumar Devandla](https://github.com/anilkumardvr).
