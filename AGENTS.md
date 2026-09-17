# AGENTS Instructions

## Tooling

- Do NOT use Python scripts to read/write files in this repo. Use the file tools or shell-native commands (PowerShell/bash) instead.

## Frontend UI skill: mandatory consult-first rule

For any task that changes UI in this repository (including forms, modals, drawers, CRUD screens, dashboards, tables, uploads, and management screens), you MUST:

1. Read `skills/frontend-ui-patterns.md` first.
2. Compare planned implementation against documented standards.
3. Reuse existing components and patterns before creating new ones.
4. Keep theme-aware behavior compatible with both dark and light mode.

## If introducing a new UI pattern

When a new UI pattern is introduced:

1. Update `skills/frontend-ui-patterns.md` in the same task.
2. Document when to use the new pattern.
3. Document when not to use the new pattern.
4. Explain migration/reuse guidance when relevant.

## WhatsApp Instance Management Feature

### Overview
Admin-only feature for managing WhatsApp instances via Uazapi. Located at `/administracao/whatsapp`.

### Components
- **Page**: `src/App/pages/Management/WhatsAppInstances.tsx` – Single-instance card with inline QR code and connection status
- **Create Modal**: `src/App/components/modais/WhatsAppInstanceFormModal.tsx` – Form to create new instances
- **Service**: `src/services/whatsappInstanceService.ts` – API client for instance operations
- **Types**: `src/types/whatsapp.ts` – TypeScript interfaces and enums

### UI Patterns Used
- **Single-entity "split square" pattern**: one large card split in half; connection data/actions on the left, QR code/confirmation on the right
- `FloatingActionButton` inline variant for modal save action
- `useUiFeedback` for all user feedback (modals, toasts)
- Theme-aware colors and status tags via `getStatusColor()` / `getStatusLabel()` helpers
- Status polling in the page (3-second intervals, auto-cleanup on unmount/disconnect/delete)

### Key Features
- Create instances with optional custom system name
- Generate and display QR code for WhatsApp connection
- Supports QR codes returned as full `data:image/png;base64,...` URIs or raw Base64
- Auto-poll status while connecting (stops on success or error)
- Refresh individual instance status
- Disconnect and delete instances with confirmation
- Display connected phone number and WhatsApp profile name when available
- Status badges (Connected, Connecting, Disconnected, Hibernated)

### API Integration
All endpoints require ADMIN role and use the standard API client with JWT authentication.

## Git commit strategy

When the user requests commits, you MUST follow this strategy:

1. **Small, grouped commits**: Group changes by specification/type (e.g., separate commits for DTO changes, controller changes, service changes, UI component changes, etc.)
2. **Semantic commit messages**: Use conventional commit format (feat:, fix:, refactor:, chore:, etc.)
3. **One logical change per commit**: Each commit should represent a single, self-contained change
4. **No unrelated changes**: Do not mix different types of changes in the same commit
5. **Commit order**: Commit in logical order (e.g., infrastructure before features, dependencies before implementation)
