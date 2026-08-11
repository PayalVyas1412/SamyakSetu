# SamyakSetu Frontend Knowledge Graph

## Scope

The frontend is an Angular standalone-component application in `frontend/samyaksetu-web`. It provides the authentication experience, browser-session handling, route protection, and a reusable authenticated application shell.

## Primary Nodes

| Area | Node | Location | Responsibility |
|---|---|---|---|
| Bootstrap | Angular bootstrap | `src/main.ts` | Bootstraps `App` with `appConfig`. |
| Root | App | `src/app/app.ts`, `app.html` | Hosts the root `RouterOutlet` only. |
| Configuration | Application config | `src/app/app.config.ts` | Registers browser error listeners and the router. |
| Routing | Route map | `src/app/app.routes.ts` | Maps public login and authenticated shell routes. |
| Auth shell | Auth | `src/app/features/authentication/auth/` | Owns Login/Register panel layout, mode, and animation state. |
| Login feature | LoginForm | `src/app/features/authentication/login-form/` | Owns login form validation, loading, API request, and navigation to Home. |
| Registration feature | RegisterForm | `src/app/features/authentication/register-form/` | Owns registration form validation, loading, API request, and registration-success event. |
| Session | AuthService | `src/app/core/Services/auth-service.ts` | Calls auth APIs and stores/reads/removes JWT tokens. |
| Access control | Auth guard | `src/app/core/Guards/auth-guard.ts` | Allows routes only when an authentication token exists. |
| Request auth | JWT interceptor | `src/app/core/Interceptors/jwt-interceptor.ts` | Adds a Bearer token when one exists. |
| Authenticated layout | AppShell | `src/app/core/layout/app-shell/` | Renders Header, Sidebar, TopNav, and a nested `RouterOutlet`. |
| Theme | Header, Sidebar, TopNav | `src/app/core/theme/` | Shared application navigation and branding components. |
| First protected page | Home | `src/app/features/home/home/` | Renders within `AppShell` at `/home`. |
| Global presentation | Global styles | `src/styles.scss` | Defines shared design tokens, layout classes, and responsive styling. |
| Environment | API base URL | `src/environments/` | Supplies `environment.apiUrl`. |

## Route Graph

```mermaid
flowchart TD
    ROOT[/] --> LOGIN_REDIRECT[/login/]
    LOGIN_REDIRECT --> AUTH[Auth component]

    LOGIN[/login/] --> AUTH

    HOME[/home/] --> GUARD{authGuard}
    GUARD -->|token exists| SHELL[AppShell]
    GUARD -->|no token| AUTH
    SHELL --> HEADER[Header]
    SHELL --> SIDEBAR[Sidebar]
    SHELL --> TOPNAV[TopNav]
    SHELL --> CHILD_OUTLET[Nested RouterOutlet]
    CHILD_OUTLET --> HOME_PAGE[Home component]

    UNKNOWN[Unknown path] --> LOGIN_REDIRECT
```

`AppShell` uses `canActivateChild: [authGuard]`. Future protected pages should be added as children of this shell, so they receive the shared layout and guard automatically.

## Authentication Component Graph

```mermaid
flowchart LR
    AUTH[Auth] --> LOGIN[LoginForm]
    AUTH --> REGISTER[RegisterForm]

    LOGIN -->|authenticateUser| SERVICE[AuthService]
    REGISTER -->|registerUser| SERVICE
    REGISTER -->|registrationSucceeded event| AUTH

    AUTH -->|showLogin / showRegister| MODE[activeMode]
    MODE -->|CSS class bindings| ANIMATION[Panel animation]

    LOGIN -->|successful login| HOME[/home/]
    SERVICE -->|POST| API[FastAPI /auth]
```

### Authentication state ownership

| State | Owner |
|---|---|
| Active Login/Register panel | `Auth` |
| Panel animation classes | `Auth` template and SCSS |
| Login fields, validation, loading, API errors | `LoginForm` |
| Registration fields, validation, loading, success/API errors | `RegisterForm` |
| Token persistence and login state lookup | `AuthService` |

## Login and Registration Flows

```mermaid
sequenceDiagram
    participant U as User
    participant LF as LoginForm
    participant AS as AuthService
    participant API as FastAPI
    participant S as Browser Storage
    participant R as Angular Router

    U->>LF: Submit email, password, remember me
    LF->>AS: authenticateUser(email, password, remember)
    AS->>API: POST /auth/login
    API-->>AS: TokenResponse or HTTP error
    alt Login succeeds
        AS->>S: Store token in localStorage or sessionStorage
        LF->>R: Navigate to /home
    else Login fails
        LF-->>U: Display backend detail or fallback error message
    end
```

```mermaid
sequenceDiagram
    participant U as User
    participant RF as RegisterForm
    participant AS as AuthService
    participant API as FastAPI
    participant AUTH as Auth

    U->>RF: Submit registration form
    RF->>AS: registerUser(fullname, email, password, mobileno)
    AS->>API: POST /auth/register
    API-->>AS: MessageResponse or HTTP error
    alt Registration succeeds
        RF-->>U: Show success feedback
        RF->>AUTH: registrationSucceeded
        AUTH->>AUTH: showLogin()
    else Registration fails
        RF-->>U: Display backend detail or fallback error message
    end
```

## Browser Storage Graph

```mermaid
flowchart LR
    LOGIN_RESPONSE[TokenResponse] --> AUTH_SERVICE[AuthService.storeToken]
    AUTH_SERVICE -->|Remember me checked| LOCAL[(localStorage: token)]
    AUTH_SERVICE -->|Remember me unchecked| SESSION[(sessionStorage: token)]
    LOCAL --> TOKEN[AuthService.getToken]
    SESSION --> TOKEN
    TOKEN --> GUARD[authGuard]
    TOKEN --> INTERCEPTOR[jwtInterceptor]
    LOGOUT[AuthService.logout] -->|removes token| LOCAL
    LOGOUT -->|removes token| SESSION
```

## Current Wiring Notes

- `authGuard` is attached to the authenticated `AppShell` child route area.
- `jwtInterceptor` exists but is not registered in `app.config.ts`; protected API requests will not receive an `Authorization` header until it is registered.
- `app.config.ts` currently does not show a `provideHttpClient()` provider. The HTTP client provider should be explicitly registered, together with the interceptor, during frontend hardening.
- Sidebar links already list Configuration, Admin Configuration, Dashboard, and Transaction Module. Those route components are not currently present in the route map.
- `Auth` contains placeholders for a transition-direction implementation, but `showLogin()` and `showRegister()` currently set `activeMode` directly.
