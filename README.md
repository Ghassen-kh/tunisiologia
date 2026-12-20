# Tunisiologia

A web app about the culture, history and people of Tunisia, built with Angular 20 and PrimeNG. It runs in Docker and is deployed automatically to Render by an Azure DevOps pipeline.

**[Open the live demo](https://tunisiologia-shell-lib-latest.onrender.com)** (free hosting: the first visit can take about a minute to wake up, and so can the first sign-in)

Use one of the demo accounts on the login page, or sign in with `demo@tunisiologia.tn` / `Demo@1234`.

![Login page](docs/screenshots/login-light.png)

| Dark mode | Create account |
| --- | --- |
| ![Login page in dark mode](docs/screenshots/login-dark.png) | ![Create account page](docs/screenshots/register.png) |

| Home | Phone |
| --- | --- |
| ![Home page after signing in](docs/screenshots/home.png) | <img src="docs/screenshots/login-mobile.png" alt="Login page on a phone" width="260"> |

## Features

- Sign in, create an account and reset a password, with validation and clear error messages
- Route guards for signed-in and signed-out pages
- "Keep me signed in", light and dark themes, responsive layout
- Standalone components, signals, reactive forms and lazy-loaded pages

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | Angular 20, TypeScript, RxJS, PrimeNG, SCSS |
| Demo API | json-server |
| Delivery | Docker, nginx, Azure Pipelines (self-hosted agent), Docker Hub, Render |

## How it is deployed

```mermaid
flowchart LR
  A[Push to main] --> B[Azure Pipelines]
  B --> C[Check the Angular build]
  C --> D[Build Docker images]
  D --> E[Docker Hub]
  E --> F[Render: web app on nginx]
  E --> G[Render: demo API]
```

Every image is tagged with its build number, so each deployment can be traced and rolled back. See [`pipeline.yaml`](pipeline.yaml), [`Dockerfile`](Dockerfile) and [`Dockerfile.api`](Dockerfile.api).

Development happens in a private Azure DevOps repo. This repo is a published copy of the public parts.

## Run it locally

Needs Node.js 22.

```bash
npm ci
npm run dev
```

Then open http://localhost:4200. The demo API runs on port 3000. Run the unit tests with `npm test`.

## About the demo API

The API stands in for a real backend so the sign-in flow can be tried end to end. It has no real authentication, stores passwords as plain text, and resets its data on every restart, so please don't enter a real password. A production version would check credentials on a server, with hashed passwords and a database.
