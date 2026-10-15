
# Enterprise Commerce

Bachelorprojekt 2026 - Enterprise Commerce Prototype.

## Tech Stack

- Umbraco CMS (.NET)
- Umbraco Commerce
- Next.js (planned)
- TypeScript (planned)
- pnpm Workspaces
- Turborepo

## Project Structure

```text
enterprise-commerce/
├── apps/
│   ├── cms/                # Umbraco CMS + Commerce
│   └── web/                # Next.js (planned)
├── packages/
│   ├── ui/                 # Shared UI components (planned)
│   ├── commerce/           # Commerce integrations (planned)
│   └── shared/             # Shared utilities and types (planned)
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

## CMS

Located in `apps/cms`.

Commerce configuration:
- Base Currency: DKK
- Default Country: Denmark

## Monorepo

- Package manager: pnpm 10.24.0
- Build orchestration: Turborepo 2.11.8

## Development

The CMS currently runs independently using `dotnet`.

Future frontend applications will be managed through pnpm and Turborepo.
