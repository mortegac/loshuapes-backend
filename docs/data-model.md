# Modelo de datos — rutabrasil-backend

Esquema de los modelos AppSync/DynamoDB definidos en `amplify/data/rutabrasil.schema.ts` y sus relaciones.

```mermaid
erDiagram
    %% ──────────── Auth / Organizaciones ────────────
    COGNITO_USER ||--o{ UserOrganization : "userId (soft ref)"
    Organization ||--o{ UserOrganization : "hasMany / belongsTo"

    Organization {
        id id PK
        string name
        string slug
        string description
        boolean active
    }

    UserOrganization {
        id id PK
        string userId "Cognito sub"
        id organizationId FK
        enum role "ADMIN | PARTNER | CLIENT"
        boolean active
    }

    %% ──────────── Contenido ────────────
    Destination ||--o{ PresupuestoItem : "hasMany / belongsTo"
    Destination }o..o{ Ruta : "destinoSlugsJson (soft ref por slug)"

    Destination {
        id id PK
        string slug UK
        string nombre
        string estado
        string estadoSigla
        enum macroregion "NORTE..SUL"
        string corredor
        float lat
        float lon
        string aeropuerto
        int diasIdeales
        enum nivelPrecios "BARATO | MEDIO | CARO"
        string estilosJson "JSON array"
        string mejorEpoca
        string resumen
        string comoLlegar
        string loQueNadieTeCuenta
    }

    Ruta {
        id id PK
        string titulo
        int dias
        string destinoSlugsJson "JSON array de slugs"
        string macroregionesJson "JSON array"
        enum perfil "EXPRESS | CLASICA | EPICA"
        float presupuestoBaseUSD
        string descripcion
        string diaADiaJson "JSON: itinerario dia a dia"
        string tips
    }

    PresupuestoItem {
        id id PK
        id destinoId FK
        string concepto
        enum perfil "EXPRESS | CLASICA | EPICA"
        enum temporada "BAJA | ALTA"
        float minBRL
        float maxBRL
    }

    LogisticaItem {
        id id PK
        enum categoria "CLIMA | DINERO | DOCUMENTACION | CONECTIVIDAD"
        string titulo
        string contenido
        int orden
    }

    %% ──────────── Planner público ────────────
    Destination }o..o| PlannerTrip : "destino (soft ref por nombre)"

    PlannerTrip {
        id id PK
        string nombre "perfil viajero"
        string email
        string prefijo
        string telefono
        boolean consent
        boolean marketing
        string paisOrigen
        string destino "requerido"
        int dias "requerido"
        string fechaInicio
        int adultos
        int ninos
        string interesesJson "JSON array"
        string ritmo
        string nivelPresupuesto
        float hotelNoche "BRL"
        float comidaDia "BRL"
        float transporteDia "BRL"
        float imprevistosPct
        float presupuestoTotalBRL
        string itinerarioJson "JSON: dias + actividades"
        string clientId "UUID anonimo del navegador"
        string source "planner-web"
    }
```

## Tipos de relación

| Relación | Tipo | Mecanismo |
|---|---|---|
| `Organization → UserOrganization` | 1:N explícita | `hasMany` / `belongsTo` (`organizationId`) |
| `Destination → PresupuestoItem` | 1:N explícita | `hasMany` / `belongsTo` (`destinoId`) |
| `Cognito User → UserOrganization` | 1:N implícita | `userId` = Cognito `sub` (sin FK en schema) |
| `Ruta → Destination` | N:M implícita | `destinoSlugsJson` guarda array de `Destination.slug` |
| `PlannerTrip → Destination` | N:1 implícita | `destino` guarda el nombre del destino (catálogo del planner) |
| `LogisticaItem` | — | Sin relaciones (contenido independiente) |

> Las relaciones "implícitas" (soft refs) existen solo a nivel de datos — Amplify Gen 2
> almacena arrays como JSON strings en DynamoDB, por lo que no hay integridad referencial;
> la resolución se hace en el cliente.

## Autorización por modelo

| Modelo | ADMIN | PARTNER | CLIENT | Guest/API key |
|---|---|---|---|---|
| `Organization` | CRUD | read | read | — |
| `UserOrganization` | CRUD | read | read | — |
| `Destination` | CRUD | create/read/update | read | guest read |
| `Ruta` | CRUD | create/read/update | read | guest read |
| `LogisticaItem` | CRUD | create/read/update | read | guest read |
| `PresupuestoItem` | CRUD | create/read/update | read | guest read |
| `PlannerTrip` | CRUD | read | — | **API key create** (web pública) |

## Flujo del planner público

```mermaid
flowchart LR
    A[Home rutabrasil.co\nTripPlannerForm] -- "/planner?desde=&destino=&dias=" --> B[/planner\nwizard 8 pasos/]
    B -- "generate()" --> C[Itinerario + presupuesto\nen localStorage]
    C -- "syncTrip() fetch\nx-api-key" --> D[AppSync GraphQL\ncreatePlannerTrip]
    D --> E[(DynamoDB\nPlannerTrip)]
    E -- "userPool auth" --> F[Admin panel\nADMIN/PARTNER]
```
