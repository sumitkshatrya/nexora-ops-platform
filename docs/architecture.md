# NEXORA architecture

NEXORA is a browser-based operations dashboard demo. The five modules share a domain model and persisted demo state rather than separate backend services.

```mermaid
flowchart TD
  U[Browser user] --> R[React Router and app shell]
  R --> G[Role-aware route guard]
  G --> V[Dashboard and feature screens]
  V --> C[Shared UI and design-system components]
  V --> S[Zustand workspace store]
  D[Seed and mock records] --> S
  S <--> L[Browser local storage]
  P[Role permissions and domain types] --> G
  P --> V
```

## Boundaries

| Component | Source |
| --- | --- |
| App composition and routes | `src/app/` |
| Role policy | `src/lib/permissions.ts`, `src/components/shared/RouteGuard.tsx` |
| State and mock data | `src/store/useNexoraStore.ts`, `src/data/` |
| UI primitives and style tokens | `src/components/`, `src/styles/globals.css` |
| Domain contracts | `src/types/index.ts` |

## Verification

Run `npm ci`, `npm test`, `npm run lint` and `npm run build`. Unit tests assert the documented module-access matrix. Review the editor and admin flows in the browser after changing navigation.

## Limits

Role switching and local data in this demo are not a server-side security boundary. A production implementation needs authenticated server-side authorization, persistent database storage, validation and audit logging.
