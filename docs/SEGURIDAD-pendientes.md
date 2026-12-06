# Seguridad — Pendientes

Hallazgos detectados durante el bootstrap de los repos loshuapes (copiados desde rutabrasil).
Documentados aquí para seguimiento. Actualizar el estado a medida que se resuelvan.

## 1. Credenciales expuestas — RESUELTO

Las credenciales heredadas de rutabrasil ya no viven en este proyecto:
- **Password Cognito `hi2@manuelo.dev`**: usuario obsoleto, eliminado del proyecto. Reemplazado por `hi@manuelo.dev` (grupo ADMIN) en el pool loshuapes `us-east-2_aY8X8Dnfz`. Removido de `login.spec.ts` y de `.env.e2e`.
- **AppSync API key de rutabrasil**: el backend se redeployó en la cuenta loshuapes (015234162983); `amplify_outputs.json` (gitignored) ahora contiene una API key nueva de loshuapes. La key de rutabrasil ya no existe en este proyecto.

### Mitigaciones aplicadas
- `login.spec.ts`: sin fallbacks hardcodeados (falla rápido si faltan `E2E_EMAIL`/`E2E_PASSWORD`). `.env.e2e` en `.gitignore`.
- `amplify_outputs.json`: fuera de git y regenerado contra loshuapes.
- Historial reescrito + force-push en ambos repos: los secretos previos no son alcanzables desde `main`.

## 2. Diseño de autorización del schema (heredado de rutabrasil)

Hallazgos del modelo de auth en `amplify/data/`. Son decisiones de diseño que alteran el comportamiento del API — **revisar antes de aplicar**. No introducidos por la copia; aplican igual al proyecto original.

| # | Severidad | Modelo / archivo | Problema | Sugerencia |
|---|---|---|---|---|
| 3 | HIGH | `SharedTrip` (`rutabrasil.schema.ts`) | `allow.publicApiKey().to(["create","read"])` expone también `list`/`listen` a todo el público | Resolver custom / Lambda que reciba el hash de compartición y devuelva solo el registro coincidente, o campo `owner` por registro. Denegar explícitamente `list` y `subscribe` para el principal public-apiKey. |
| 4 | HIGH | `UserOrganization` (`rutabrasil.schema.ts`) | Lectura abierta a ADMIN/PARTNER/CLIENT → cualquier usuario autenticado lista toda la tabla | Scope por-usuario: añadir `owner` ligado al sub de Cognito y usar `allow.owner()`, o resolver custom que filtre por identidad del llamador. Solo ADMIN lista todo. |
| 5 | MEDIUM | `PlannerTrip` (`rutabrasil.schema.ts`) | `allow.publicApiKey().to(["create"])` ingiere PII (email/teléfono/consent/marketing) sin validación ni rate-limit | Mutación custom (Lambda) que: valide formato email/teléfono, aplique límites de longitud, rate-limit por IP/clientId, y confirme consent vía doble opt-in. Marcar `marketing`/`consent` como server-only. |
| 6 | MEDIUM | `data/resource.ts` | `apiKeyAuthorizationMode.expiresInDays: 365` — vida de credencial demasiado larga | Bajar a ≤30 días y automatizar rotación. Reevaluar si `SharedTrip`/`PlannerTrip` realmente necesitan exposición vía API key; si no, quitar `apiKeyAuthorizationMode`. |
