# IMOB Manager - Main Project Specification (MAIN_SPEC.md)

**Last Updated**: 2026-11-11T18:36:23Z
**Version**: 2.7.5
**Status**: Active
**Last Synced**: 2026-11-11T18:36:23Z
**Location**: `D:\projects\MAIN_SPEC.md` (Root project specification)

---

## SYNC INSTRUCTIONS

⚠️ **IMPORTANT**: This is the main specification file located at the project root. It is synced to both repositories after each implementation:

**Sync Process**:
1. Main spec is updated at `D:\projects\MAIN_SPEC.md`
2. Completed implementation specs are moved to `D:\projects\specs\archive/`
3. Main spec is copied to both repositories:
   - `D:\projects\imob-manager\SPEC.md` (backend copy)
   - `D:\projects\imob-manager-front\SPEC.md` (frontend copy)
4. "Last Synced" timestamp is updated in all files
5. Changes are committed in both repositories

**Last Synced**: 2026-11-11T18:36:23Z

---

## Section 1: SDD Process

This project uses **Spec Driven Development (SDD)** - a workflow where all implementations are specified, reviewed, and verified before being merged into the main specification.

### The SDD Workflow:

1. **Spec Creation**: Create a new implementation spec from the template in `D:\projects\specs/active/{feature}/`
2. **Spec Review**: User reviews the spec for completeness and accuracy
3. **Planning**: Devin creates a detailed implementation plan based on the approved spec
4. **Implementation**: Devin implements according to spec and plan
5. **Verification**: User verifies implementation matches spec acceptance criteria
6. **Main Spec Update**: Devin updates this main SPEC.md with feature documentation
7. **Archival**: Move completed spec to `D:\projects\specs/archive/`
8. **Sync**: Copy updated SPEC.md to both repositories

For detailed workflow information, see `D:\projects\specs\SDD_PROCESS.md`

---

## Section 2: Project Rules & Patterns

### Backend Rules (C# .NET)

**DO:**
- Follow layered architecture: Controllers → Services → Repositories → Data
- Use async/await for all database operations
- Implement proper error handling with custom exceptions
- Use DTO separation: Private DTOs for input, Public DTOs for output
- Apply FluentValidation for input validation
- Use dependency injection for all services
- Follow C# naming conventions (PascalCase for public members, camelCase for private)
- Keep controllers thin - business logic belongs in services
- Use repository pattern for data access
- Implement proper logging

**DON'T:**
- Don't put business logic in controllers
- Don't use synchronous database calls
- Don't expose entities directly to API - use DTOs
- Don't hardcode configuration values - use appsettings.json
- Don't ignore async warnings - always await properly
- Don't create god classes - keep responsibilities focused
- Don't use lazy loading - disable it in EF Core

### Frontend Rules (React/TypeScript)

**DO:**
- Use TypeScript for all new code
- Follow functional component patterns with hooks
- Reuse existing components before creating new ones
- Keep components small and focused
- Use proper TypeScript types (no `any`)
- Follow React best practices (hooks rules, proper dependency arrays)
- Use Ant Design components consistently
- Implement proper error boundaries
- Handle loading states appropriately
- Make components theme-aware (dark/light mode)

**DON'T:**
- Don't create duplicate components - check existing ones first
- Don't use `any` type - define proper interfaces
- Don't ignore TypeScript errors
- Don't put business logic in components - use services
- Don't forget to handle error cases
- Don't create overly complex components - split them up
- Don't ignore accessibility - use proper ARIA labels
- Don't duplicate page titles inside page content — page titles are already displayed in the topbar
- Don't duplicate TopBar controls inside page content — the theme toggle and organization/user identity live exclusively in the TopBar
- Don't render page-level refresh actions with a visible text label — use icon-only buttons with `aria-label="Atualizar"`

### Git Commit Strategy

When requesting commits, follow this strategy:

1. **Small, grouped commits**: Group changes by specification/type (e.g., separate commits for DTO changes, controller changes, service changes, UI component changes, etc.)
2. **Semantic commit messages**: Use conventional commit format (feat:, fix:, refactor:, chore:, etc.)
3. **One logical change per commit**: Each commit should represent a single, self-contained change
4. **No unrelated changes**: Do not mix different types of changes in the same commit
5. **Commit order**: Commit in logical order (e.g., infrastructure before features, dependencies before implementation)
6. **No AI/tool attribution tags**: Do not ever add AI or tool signatures, attribution trailers, or coauthor tags to commit messages (for example: "Generated with Devin", "Generated with Cognition", or "Co-Authored-By: Devin"). Commit messages must contain only the semantic subject and, when needed, a concise body explaining the change.

### Release Notes Convention

Whenever the user asks for a version summary or release notes, follow this established format:

1. **Group by version**: one heading per release (`vX.Y.Z`), covering everything shipped between the previous and current version bump; note the prod vs. dev version delta when relevant.
2. **Business language only**: describe what the user gains or what visibly changed — never expose internals (no column names, endpoints, class/file names, technical mechanisms).
3. **One bullet per user-visible outcome**: short, self-contained lines describing the capability or fix, not the implementation.
4. **Mark non-shipped features explicitly**: features developed but disabled/feature-flagged off (or otherwise not going to production) must be labeled `[DESABILITADA - NAO VAI PARA PRODUCAO]` (or equivalent) rather than omitted.
5. **Copyable output**: plain-text friendly formatting (spaces/dashes, no nested markup); generate a `.txt` file when the user needs to share it.
6. Reference example: `D:\projects\release-notes-1.22.4-a-1.27.0.txt`.

---

## Section 3: Technology Stack

### Backend
- **Framework**: .NET 8.0 Web API
- **Database**: PostgreSQL
- **ORM**: Entity Framework Core 9.0.2
- **Authentication**: JWT Bearer tokens with HMAC SHA256 signing
- **Validation**: FluentValidation
- **Documentation**: Swagger/OpenAPI integration

### Frontend
- **Framework**: React
- **Language**: TypeScript
- **UI Library**: Ant Design
- **HTTP Client**: Axios
- **State Management**: React hooks (useState, useEffect, useContext, useMemo)
- **Routing**: React Router

---

## Section 4: Architecture Overview

### Backend Architecture (Layered)

```
Controllers (API Endpoints)
    ↓
Services (Business Logic)
    ↓
Repositories (Data Access)
    ↓
Data (Entity Framework + PostgreSQL)
```

**Key Patterns:**
- **Controllers**: Handle HTTP requests/responses, validation, authorization
- **Services**: Contain business logic, orchestrate repositories
- **Repositories**: Handle database operations, abstract EF Core
- **DTOs**: Separate data transfer objects for API contracts
- **Entities**: Database models with EF Core mappings

### Frontend Architecture

```
Pages (Route-level components)
    ↓
Components (Reusable UI components)
    ↓
Services (API calls)
    ↓
Types (TypeScript interfaces)
```

**Key Patterns:**
- **Pages**: Route-level components that orchestrate UI
- **Components**: Reusable UI elements (modals, forms, tables)
- **Services**: API communication layer using Axios
- **Types**: TypeScript interfaces for type safety
- **Hooks**: Custom hooks for reusable stateful logic

### Data Flow

1. **Frontend**: User interaction → Component event → Service call → API request
2. **Backend**: API request → Controller → Service → Repository → Database
3. **Response**: Database → Repository → Service → Controller → API response → Frontend
4. **Frontend**: API response → Service → Component state update → UI re-render

---

## Section 5: Security & Authentication

### JWT Implementation

**Token Configuration:**
- **Signing Algorithm**: HMAC SHA256
- **Token Expiration**: 24 hours
- **Claims**: Sub (User ID), Email, Name, profile_type
- **Secret Key**: Configured in appsettings.json (should use Azure Key Vault in production)

### Role-Based Access Control

```csharp
public enum ProfileType
{
    ADMIN = 1,            // Full system access
    BROKER = 2,           // Limited access to own data
    INTEGRATION = 3,      // Integration token identity (not a real user profile)
    REGIONAL_MASTER = 4   // ADMIN-equivalent access, switchable across organizations in the same Region
}
```

**Access Rules:**
- **ADMIN**: Full access to all resources within their own organization.
- **BROKER**: Limited access to own operational data (e.g., own leads, sales, commissions, and payments). Customer records are retained for internal metrics and sale/commission relationships, but are not exposed as a standalone menu or broker-accessible CRUD resource.
- **REGIONAL_MASTER**: ADMIN-equivalent access, but scoped to whichever organization is currently active in their JWT (`org_id`), not a fixed one. See "Regions & Regional Master" below for how the active organization is switched.

### Security Features

- **Password Hashing**: SHA512 encryption
- **Security Tracking**: IP address, MAC address, browser detection
- **CORS**: Configured for frontend domains
- **JWT Validation**: Comprehensive token validation
- **Input Validation**: FluentValidation on all inputs
- **SQL Injection Protection**: EF Core parameterized queries

---

## Section 6: Database Conventions

### Entity Base Pattern

All entities inherit from `BaseEntity`:
```csharp
public class BaseEntity
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public bool Status { get; set; }  // Soft delete
}
```

### Migration Strategy

- Use Entity Framework Core migrations
- Create migration: `dotnet ef migrations add MigrationName`
- Apply migration: `dotnet ef database update`
- Always backup database before applying migrations
- Test migrations in development first

### Relationship Patterns

- **One-to-Many**: Use navigation properties with foreign keys
- **Many-to-Many**: Use junction entities
- **Delete Behavior**: Use `Restrict` to prevent accidental deletes
- **Lazy Loading**: Disabled for performance control
- **Indexes**: Add indexes on frequently queried fields

---

## Section 7: API Design Patterns

### RESTful Conventions

- **GET**: Retrieve resources
- **POST**: Create new resources
- **PUT**: Update entire resources
- **PATCH**: Partial updates
- **DELETE**: Remove resources (soft delete)

### URL Patterns

```
/api/{resource}              - List/Create
/api/{resource}/{id}         - Get/Update/Delete
/api/{resource}/{id}/{nested} - Nested resources
```

### DTO Separation

**Private DTOs** (Input):
- Used for POST/PUT requests
- Contain validation attributes
- May exclude sensitive fields

**Public DTOs** (Output):
- Used for GET responses
- Contain computed/calculated fields
- May include navigation properties

### Error Handling

- Use standard HTTP status codes
- Return consistent error response format
- Log errors server-side
- Never expose sensitive information in errors

### Validation

- FluentValidation for complex validation
- Data annotations for simple validation
- Validate in controllers before processing
- Return detailed validation error messages

---

## Section 8: Frontend UI Patterns

### Component Reuse Guidelines

**Before creating a new component:**
1. Check if similar component exists in `src/App/components/`
2. Check if Ant Design has a suitable component
3. Consider if existing component can be extended
4. Document new component in `skills/frontend-ui-patterns.md` if created

### Form Handling Patterns

- Use Ant Design Form components
- Implement proper validation rules
- Handle loading states during submission
- Show success/error feedback
- Reset forms after successful submission

### Modal/Drawer Patterns

- Use Modals for focused actions
- Use Drawers for complex forms
- Always handle close/cancel actions
- Implement proper loading states
- Clear state on close

### State Management

- Use `useState` for local component state
- Use `useContext` for global state (theme, auth)
- Use `useMemo` for expensive computations
- Use `useCallback` for function references
- Keep state as close to where it's used as possible

### Theme Handling

- Support both dark and light modes
- Use Ant Design's theme system
- Test components in both themes
- Use semantic colors (primary, success, warning, error)
- Dark-mode overlay colors are controlled globally in `AntdConfigBridge` (`src/Routes/Router.tsx`): antd `Tooltip` uses `colorBgSpotlight: '#1B2240'` with `colorTextLightSolid: '#E6ECFF'` in dark mode (the default spotlight blue is off-palette); never hardcode tooltip colors per usage

### Page-level actions (refresh, filters)

- Refresh actions are **icon-only** (`ArrowsClockwise`/`ReloadOutlined` icon + `aria-label="Atualizar"`) — never a visible "Atualizar" text label. Applies everywhere: dashboards, management lists, `ListToolbar`, `DashboardHeader`, and page-level refresh buttons injected via `HeaderControlsContext`.
- Filter bars keep their section card but their controls stay contained — date pickers/selects use fixed/min widths and must not stretch edge-to-edge.
- Page headers must not repeat what the TopBar already renders (page title, theme toggle). Reference: `SalesDashboardHeader` renders only the filter row.

### Sidebar and Navigation

- The left sidebar (`Sidebar.tsx`) contains the application logo and collapsible navigation menu; its footer shows the version from `GET /api/auth/health` (compactly when collapsed) and a loading/unavailable label rather than disappearing when the request is pending or fails. User information and the icon-only theme toggle are exposed only in the TopBar, between organization identity and the user menu.
- The brand logo is theme-aware everywhere it appears (sidebar and auth screens): `assets/logo.png` in light mode and `assets/logo-white.png` in dark mode via `useThemeMode`.
- Expanded desktop sidebar width is `240px`, the narrowest width that fits all current menu labels; the collapsed rail remains `80px`. Keep the width centralized in `src/configs/sizeConfigs.ts` and increase it if a future route label does not fit. The mobile temporary Drawer retains `min(300px, 85vw)`.
- The sidebar only exposes navigation links.
- **Logout is intentionally not available in the sidebar.** The logout action is exposed exclusively through the topbar user menu (`TopBar.tsx`) to keep navigation focused and prevent accidental sign-out.
- On mobile, the sidebar uses MUI's temporary `Drawer`. The Drawer provides its own backdrop and `onClose` handler; no custom overlay is used. Custom overlays must not be layered on top of the Drawer, as they block menu clicks and create duplicate dimming.

### Authentication Screens (AuthPageShell)

`AuthPageShell` (`src/App/components/AuthPageShell/AuthPageShell.tsx`) is the **single shared layout** for every standalone auth screen: Login (`/login`), first-access invite acceptance (`/primeiro-acesso`), and shared organization registration (`/cadastro-compartilhado?token=`). Never build a per-page auth layout — extend the shell's props (`heading`, `description`, `maxWidth`, `footer`, `align`) instead.

**Split layout (desktop)**:
- Left ~2/3: visual panel rendering `login-cover.png` centered with `backgroundSize: contain` over a white surface.
- Right ~1/3: form panel (`flex: 0 0 33.3333%`) using `colorBgContainer` — the bluish/gray surface, never `colorBgBase`.
- Mobile/tablet: the image panel is hidden and the form panel takes full width with `100dvh` (see Mobile UI Standards — never `100vh` alone).

**Panel structure** (flex column):
- Content area (`flex: 1`) holding logo + heading + form, followed by a footer pinned to the bottom of the panel (copyright caption). The footer is never part of the vertically positioned content block.
- **No nested card**: logo, heading, and form sit directly on the panel surface — do not wrap them in an inner `Paper`/`Card` (no "block inside a block").

**Vertical alignment** (`align` prop):
- Default `align="center"`: content is centered within the area above the footer (used by registration/invite forms, which are tall).
- `align="flex-start"` (used by Login, whose content is short): anchors the block near the top with proportional `vh` padding (`~14vh` desktop / `~6vh` mobile) instead of letting it float mid-panel.

**Logo**:
- Theme-aware: `logo.png` in light mode, `logo-white.png` in dark mode via `useThemeMode`.
- Horizontally centered, ~108px, followed by the left-aligned `heading`/`description`.

**Auth form conventions**:
- Single column, `layout="vertical"`, width filling the panel's content area (the shell controls `maxWidth`; forms must not apply their own `maxWidth`/`paddingInline` — nested width caps squeeze the fields).
- Required fields use Ant Design `requiredMark`; never hardcode `*` in label text.
- Registration and first-access forms use internal placeholders instead of visible labels (Login keeps labels).
- Inputs are `size="large"` with prefix icons; the primary submit button is `block` + `size="large"`.
- Optional profile photo: `UserPhotoUpload` renders compactly and centered at the top of registration forms — never mid-form, never as an inline dropzone row (the select/drag area only appears inside the modal opened from the avatar popover).

**Multipart forms**:
- Endpoints that accept the optional `photo` file (`POST /api/auth/accept-invite`, `POST /api/auth/register-with-organization-link`, `POST /api/user`, `PUT /api/user/{id}`) consume `multipart/form-data`.
- The shared Axios clients must **not** set a global `Content-Type: application/json`, and callers must **not** set `multipart/form-data` manually — the browser must generate the `boundary`. Setting a fixed JSON header serializes `FormData` files as empty objects and the API returns `415 Unsupported Media Type`.

### Mobile UI Standards & Guidelines

**Strategy**: adaptive (breakpoint-driven), not mobile-first rewrite. A single shared hook `useBreakpoint()` (`src/hooks/useBreakpoint.ts`) is the only source of responsive JS state — built on MUI `useMediaQuery` over the theme breakpoints. Never create ad-hoc `useMediaQuery` calls, `window.innerWidth` listeners, or inline media queries in components; use the hook or Antd `Row`/`Col` breakpoints (`xs/sm/md`).

#### Breakpoints

- The MUI theme overrides `breakpoints.values` in `buildTheme()` (`src/contexts/ThemeContext.tsx`): `{ xs: 0, sm: 768, md: 1024, lg: 1280, xl: 1536 }`.
- **Mobile: `< 768px`** (`theme.breakpoints.down('sm')`). Tablet: `768–1023`. Desktop: `≥ 1024`.
- Antd `Col` breakpoints map independently (`xs` < 576, `sm` ≥ 576, `md` ≥ 768, `lg` ≥ 992, `xl` ≥ 1200) — treat `xs`/`sm` in `Col` props as "compact" and prefer `xs={24}` for mobile stacking.

#### Grid & spacing

- Mobile content is **single-column** (stacked); Antd `xs={24}`.
- Page padding: 12px horizontal on mobile (`MainLayout`), 16px vertical between sections.
- Gutter: `xs: 8`, `sm+ : 16`. Cards/tables must not use fixed widths.

#### Typography

- Body: **14px minimum** (never < 12px for readable content). Section labels keep 11px uppercase.
- TopBar page title: 16–18px with ellipsis. Modal title: 16px.

#### Touch targets

- Minimum **44×44px**; preferred 48px.
- Primary buttons: full-width, `height ≥ 48px` (reference: `LeadAcceptance`).
- List/menu/drawer items: `minHeight: 48px` on mobile (applied in `SidebarItem`/`SidebarItemCollapse`).
- Icon-only actions: `minWidth`/`minHeight ≥ 44px` on mobile (see `LeadCard` copy button pattern).

#### Icons

- Phosphor `size={20–24}` on mobile, `weight="regular"`. Icon-only controls always carry `aria-label`.

#### Mobile navigation

- **MUI `Drawer` (temporary variant) is the official mobile navigation pattern** — no bottom nav.
- Drawer width: `min(300px, 85vw)`; items `minHeight 48px`; closes on navigation; hamburger always visible; Drawer applies `env(safe-area-inset-top/bottom)` padding.
- TopBar mobile: hamburger + truncated title + tenant chip + icon-only theme toggle (minimum 44×44px) + user menu. Place the theme toggle between tenant identity and the user menu. `HeaderControls` (`HeaderControlsContext`) **must not render in the TopBar on mobile** — each page renders its own controls (e.g. refresh button) at the top of its body (reference: `BrokerDashboardV1`, `ManagementDashboard`).
- Tenant identity is never hidden on mobile: a compact chip (organization initials) opens a `Popover` with the full name and slug.

#### Content prioritization

- First mobile fold: primary action + key information. Secondary metadata goes into expansion/detail views.
- Tables: reduce to 2–3 essential columns on mobile or convert to a card list; hide audit columns, long texts, and secondary actions (move to ⋯ menu or detail modal).
- No interaction may depend on hover — every hover-revealed action needs a tap-accessible equivalent.

#### Interactions & feedback

- Visible `active/pressed` states; transitions ≤ 200ms; feedback always via `useUiFeedback` (never static `Modal.*`/`message.*`).
- dnd-kit on touch requires an explicit spike before refactoring (TouchSensor `activationConstraint: { delay: 250, tolerance: 5 }`, `touch-action` on scroll containers). Fallback: replace drag with a "Move to..." menu calling the same stage PATCH endpoint.

#### Orientation & safe-area

- **Portrait is the primary mode**; landscape must work without dedicated optimization.
- Full-screen containers use **`100dvh` (never `100vh` alone)** to avoid mobile browser chrome clipping.
- With `viewport-fit=cover` (set in `index.html`), full-screen containers **must** apply `env(safe-area-inset-*)` padding (top/bottom/left/right) — applies to `LeadAcceptance`, the mobile Drawer, and the floating `FloatingActionButton` (which already offsets `bottom` by the bottom inset).

#### Visual performance

- Max ~2 simultaneous elevation levels; Kanban 10s polling preserved; lazy-load Drive/gallery images; avoid heavy shadows in long lists.

---

## Section 9: Feature Documentation

This section contains comprehensive documentation of all implemented features.

### Commission Management

**Overview**: Real estate commission tracking and payment processing system with automatic calculations and payment tracking.

**Business Rules**:
- Commission-related data (VGV, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) is stored in the Sale entity
- A commission is automatically created in the same transaction when a sale is generated from a lead
- Property commission percentage applies to VGV
- Broker commission percentage applies to property commission
- Tax is deducted from commissions (currently 13%, configured in appsettings.json)
- Payments can be partial or full
- Payment status automatically updates based on payments (Pending, PartiallyPaid, FullyPaid)
- Total commission payments cannot exceed BrokerCommission
- Total bonus payments cannot exceed Bonus amount
- Commission deletion only allowed if no payments exist
- Soft delete used for both commissions and payments

**Entities**:
- `Sale`: Contains commission-related properties (VGV, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) - source of truth for commission data
- `Commission`: Main commission record with calculated properties (reads commission data from related Sale via navigation property)
- `CommissionPayment`: Individual payment records with payment method tracking

**Key Formulas**:
- Commission data (VGV, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) is read from Sale entity
- `SaleCommission` = VGV × (PropertyCommissionPercent / 100)
- `BrokerCommission` = SaleCommission × (BrokerCommissionPercent / 100) × (1 - TaxPercent)
- `RealStateCommission` = SaleCommission × (1 - BrokerCommissionPercent / 100) × (1 - TaxPercent)
- `Tax` = SaleCommission × TaxPercent

**Payment Status Lifecycle**:
- `Pending` (0): No payments made yet
- `PartiallyPaid` (1): Some payments made, but total < BrokerCommission
- `FullyPaid` (2): Total payments >= BrokerCommission

**Payment Methods**:
- `PIX` (1): PIX instant payment
- `DINHEIRO` (2): Cash payment

**API Endpoints**:
- `GET /api/commissions` - List commissions (with filtering: page, pageSize, orderBy, customerName, brokerName, brokerId, companyName, propertyName, cityName, startDate, endDate; the period uses `CommissionDate`, falling back to `CreatedAt`)
- `POST /api/commissions` - Create a standalone/legacy commission when applicable
- `PUT /api/commissions` - Update commission
- `DELETE /api/commissions/{id}` - Delete commission (ADMIN only)
- `GET /api/commissionpayments?commissionId={id}` - List payments for a commission
- `POST /api/commissionpayments` - Create payment (ADMIN only)
- `PUT /api/commissionpayments/{id}` - Update payment (ADMIN only)
- `DELETE /api/commissionpayments/{id}` - Delete payment (ADMIN only)

**Access Control**:
- **Commissions**: ADMIN and BROKER (brokers see only their own commissions)
- **Commission Payments**: ADMIN for write, ADMIN/BROKER for read (brokers see only their own commission payments)

**Frontend Components**:
- Commission list with advanced filtering and search
- Commission form for create/edit with validation (reads commission data from Sale entity)
- Payment management interface with history
- Dashboard with commission metrics and summaries
- Payment status indicators and progress bars

**Validation Rules**:
- VGV must be > 0 (stored in Sale entity)
- PropertyCommissionPercent must be 0-100 (stored in Sale entity)
- BrokerCommissionPercent must be 0-100 (stored in Sale entity)
- Payment amount must be > 0
- Bonus amount must be >= 0 (stored in Sale entity)
- PaymentDate defaults to UTC now if not provided
- Commission data is stored in Sale entity during sale generation, not in Commission entity

*Reference: See `D:\projects\COMMISSION_FLOW_SPEC.md` for detailed specification*

### Lead Pipeline Management

**Overview**: Dynamic Kanban pipeline stages for lead (and sale) management with drag-and-drop support, custom stage creation, and stable semantic stage flags. Stage names and order are editable by administrators, but workflow behavior (lead entry, acceptance, required update and sale generation) is controlled by `RequiredStageType` semantic codes, not by display names or order values. After sale generation, the lead remains in `COMPANY_SIGNED`; the related Sale uses the sales pipeline.

**Business Rules**:
- `PipelineStage` is the source of truth for the current Kanban column and workflow; legacy `Lead.Status` remains a technical assignment/acceptance state, while `LeadBusinessStatus` is the independent operational status catalog.
- Stages can be custom or system-defined
- Drag-and-drop lead movement between stages
- Stage management (create/edit/delete/reorder)
- Mandatory stages cannot be deleted or have leads moved out without proper actions
- Leads must belong to a stage (PipelineStageId is required)
- Stages are organization-scoped (each org has its own stages)
- New organizations automatically get default stages seeded
- Stage names must be unique per organization
- **Kanban column ordering**: every column is ordered by effective rank `BoardOrder ?? -StageEnteredAtTicks` descending. A lead with `BoardOrder = NULL` has automatic order — it enters its stage on top by entry recency (in the `LEAD_ACCEPTED` stage this equals acceptance order, since `StageEnteredAt` is stamped with `AcceptedAt`). A lead with `BoardOrder` set keeps its manually chosen position, which persists across reloads and polling
- **Manual card ordering is a product requirement** (spec `leads/2026-11-26-kanban-manual-card-ordering.md`): users must be able to drop a card at an arbitrary position — within a column or between columns — and have it persist. A stage move accepts optional `beforeLeadId`/`afterLeadId` anchors; `BoardOrder` stores the midpoint between the neighbors' effective ranks (rebalanced when the gap underflows). Do NOT remove manual ordering or make column order purely deterministic again
- `StageEnteredAt` is server-managed: stamped on every `PipelineStageId` transition (creation, acceptance, stage move, sale generation, distribution/expiration resets). Editing a lead does not change its position in the column; a same-column positional move does not restamp it
- **Per-column sort dropdowns** (alphabetical/createdAt) are visual overrides only: while active, positional drops are disabled (`positionable = false`) and drops behave as plain stage moves; persisted `BoardOrder` values remain and reappear when the sort is cleared
- **Lead identity unification** (`LeadContact` person matching, duplicate-check modal, sibling-card sale locking) shipped disabled behind `LeadIdentity:Enabled` (env `LeadIdentity__Enabled`, default `false`). **Decisão 2026-11-26: a feature NÃO vai para produção — não ativar o flag em nenhum ambiente.** With the flag OFF, behavior is identical to the legacy system (no matching, no duplicate modal, no sibling lock); `Leads.CPF` still saves normally. Spec: `leads/2026-11-19-lead-identity-unification.md`
- **Entry period filters**: Lead Kanban, Management Leads, and Sales Kanban expose an inclusive date-range filter based on record `CreatedAt`. The filter is sent to the backend (`startDate`/`endDate`) and combines with the existing role, organization, search, broker, source, tag, customer, property, and stage filters. It is not a filter by current-stage entry; `StageEnteredAt` remains an ordering field. The Lead PDV additionally supports an independent inclusive `SentToAnalysisAt` period filter; Management Leads does not show this filter.
- **Stage names and order are presentation data**: business logic must use `RequiredStageType.Code`
- **Commercial progression gate**: a lead must have a completed closing
  (`ClosingDoneAt`) before it can enter `COMPANY_SIGNED` or generate a sale.
  Scheduling a closing or merely entering the `LEAD_CLOSING` column is not
  sufficient; the closing must be registered as performed first. This rule is
  enforced in both the Kanban and backend APIs.
- A required stage type can only be assigned to **one** stage per (Organization, PipelineType)

**Entities**:
- `PipelineStage`: Stage definitions with color, order, mandatory flag, and optional `RequiredStageTypeId`
- `RequiredStageType`: System catalog of semantic stage functions (`Code`, `Name`, `Description`, `PipelineType`)
- `Lead`: Lead records with required PipelineStageId and optional BusinessStatusId
- `LeadBusinessStatus`: Global fixed status catalog with stable Code and ordered sequence

**Required Stage Types** (system-level catalog, seeded in `RequiredStageTypes`):

| Code | Name (default) | PipelineType | Behavior |
|------|----------------|--------------|----------|
| `LEAD_ENTRY` | Entrada de Lead | Lead (0) | Automated and unassigned manual leads start here; brokers must accept an unassigned lead before moving it |
| `LEAD_ACCEPTED` | Lead Aceito | Lead (0) | Lead moves here after being accepted by a broker |
| `LEAD_REQUIRES_UPDATE` | Necessita Atualizar o Lead | Lead (0) | Dragging a lead here opens the lead edit modal; the lead only moves after a successful save |
| `LEAD_IN_ANALYSIS` | Em Análise | Lead (0) | Dragging a lead here opens the lead edit modal and stamps `SentToAnalysisAt`; exiting to a later stage stamps `AnalysisDoneAt`; a lead cannot move to any stage positioned after this column without `SentToAnalysisAt` |
| `LEAD_VISIT` | Visita | Lead (0) | Dragging a lead here opens a modal requiring the visit to be scheduled (date+time → `VisitScheduled`/`VisitDate`) or registered as already performed (`VisitDoneAt`). Exiting with a scheduled, unconfirmed visit opens a confirmation modal ("Visita realizada" stamps `VisitDoneAt`; "Não realizada" preserves the schedule data). Moving to `LEAD_LOST` skips the modal. The column shows an internal filter (Todas / Agendadas / Realizadas) |
| `LEAD_CLOSING` | Fechamento | Lead (0) | Dragging a lead here opens a modal requiring a closing to be scheduled (date+time → `ClosingScheduled`/`ClosingDate`) or registered as already performed (`ClosingDoneAt`). Exiting with a scheduled, unconfirmed closing opens a confirmation modal; moving to `LEAD_LOST` skips it. The column shows an internal filter (Todas / Agendados / Realizados). This marker does not generate a sale automatically |
| `QUALIFICATION` | Qualificação | Lead (0) | Dragging a lead here opens a modal requiring the broker to mark the lead as Apto or Não apto. Não apto requires `QualificationReason`. The column shows an internal filter (Todas / Aptos / Não aptos), also applied to lead exports |
| `COMPANY_SIGNED` | Assinado Construtora | any (null) | Requires a completed `LEAD_CLOSING` (`ClosingDoneAt`) before entry. The sale modal opens when a valid move to this stage begins; sale generation is the only operation that finalizes entry, and a sold lead remains here and becomes immovable |
| `LEAD_LOST` | Lead Perdido | Lead (0) | Lead is considered lost when moved to a stage with this function; sets `Lead.IsLost` and `Lead.LostAt` |
| `EM_PROCESSO` | Em Processo | Sale (1) | Newly generated sales land here in the Sale pipeline |

**Default Stages** (auto-seeded per organization for `Lead` pipeline):
1. Aguardando Aceite → `LEAD_ENTRY` (mandatory)
2. Em Atendimento → `LEAD_ACCEPTED` (mandatory)
3. Contatado (optional)
4. Visita Agendada (optional)
5. Em Análise → `LEAD_IN_ANALYSIS` (mandatory)
6. Fechamento → `LEAD_CLOSING` (mandatory)
7. Proposta Enviada (optional)
8. Assinado Construtora → `COMPANY_SIGNED` (mandatory)
9. Perdido → `LEAD_LOST` (mandatory)
10. Aguardando Revisão do Gerente (optional)

**Default Stages** (auto-seeded per organization for `Sale` pipeline):
1. Assinado Construtora (optional)
2. Em Processo → `EM_PROCESSO` (mandatory)
3. Assinado Caixa (optional)
4. Concluído (optional)

> **Deprecation Note**: The legacy `MandatoryPipelineStage` enum (order-based) is kept only for backwards compatibility. New logic must use `RequiredStageType.Code`.

**Stage Properties**:
- `Id`: Unique identifier
- `OrganizationId`: Organization scope
- `Name`: Stage name (max 60 chars, unique per org)
- `Color`: Hex color code for UI display
- `Order`: Integer for sequencing
- `IsMandatory`: Boolean - prevents deletion (automatically `true` when a `RequiredStageType` is assigned)
- `RequiredStageTypeId`: Optional FK to `RequiredStageTypes`
- `CreatedAt`, `UpdatedAt`: Audit timestamps

**Required Stage Type Properties**:
- `Id`: Unique identifier (int)
- `Code`: Stable semantic code, used by all business logic
- `Name`: Display name shown in the admin form
- `Description`: Optional description
- `PipelineType`: 0 = Lead, 1 = Sale, `null` = any pipeline

**Required Stage Type Catalog Management**:

`RequiredStageType` remains the semantic catalog used to configure pipeline stages. The Leads and Sales Kanban headers no longer expose a `"Nova Função"` action or a dialog for creating new catalog entries. Existing catalog entries remain available in the stage configuration modal.

- Admin creation remains available through `POST /api/pipeline-stages/required-types`; the backend endpoint and service are unchanged by the Kanban toolbar redesign.
- `Code` is normalized server-side to `UPPER_SNAKE_CASE` regardless of input and must be unique (case-insensitive); duplicates return a controlled `BusinessException`.
- Only the 10 system-recognized codes (`LEAD_ENTRY`, `LEAD_ACCEPTED`, `LEAD_REQUIRES_UPDATE`, `LEAD_IN_ANALYSIS`, `LEAD_VISIT`, `LEAD_CLOSING`, `QUALIFICATION`, `COMPANY_SIGNED`, `LEAD_LOST`, `EM_PROCESSO`) trigger actual backend behavior. Other catalog entries can be assigned to a stage but have no automatic business behavior until logic is explicitly wired to their codes.
- There is no edit/delete UI for `RequiredStageType` entries; the API catalog remains outside the Kanban header workflow.

**Lead Movement Rules** (all rules use `RequiredStageType.Code`):
- Leads can be freely moved between non-mandatory stages
- Automated leads and manual leads without an assigned broker start at `LEAD_ENTRY`; manual leads with an assigned broker may start at the selected Lead stage
- Leads with sales cannot be moved
- Stage deletion requires moving leads first
- **Entry Stage Lock**: A lead sitting in a stage with `LEAD_ENTRY` can only be moved to a stage with `LEAD_ACCEPTED`. An unassigned lead must be accepted first; a manually created lead already accepted at `LEAD_ENTRY` still transitions through `LEAD_ACCEPTED` before later stages. This applies to every profile, including ADMIN. Moving into a `LEAD_ACCEPTED` stage still follows the normal acceptance rules.
- **Acceptance**: When a lead is accepted, it is moved to the stage with `LEAD_ACCEPTED`
- **Required Update**: When a lead is dragged to the stage with `LEAD_REQUIRES_UPDATE`, the lead update modal opens first. The lead is only moved after a successful save
- **Sale Generation**: The "GERAR VENDA" button appears on the lead card when the lead is in the stage with `COMPANY_SIGNED` and does not yet have a `saleId`
- **Post-Generation**: After a sale is generated, the lead **remains in the `COMPANY_SIGNED` stage** and can no longer be moved (the `saleId` check blocks all manual movement); the new `Sale` is placed on the sale pipeline stage with `EM_PROCESSO`, the "GERAR VENDA" button disappears, and the card shows a "Venda Gerada" link to the sales pipeline
|- **Lost Tracking**: When a lead is dragged to the stage with `LEAD_LOST`, `Lead.IsLost` is set to `true` and `Lead.LostAt` is set to the current UTC timestamp. Moving the lead to any other stage clears both fields
- **Visit Tracking**: When a lead is dragged to a stage with `LEAD_VISIT`, a modal requires the broker to schedule the visit (date+time → `Lead.VisitScheduled`/`Lead.VisitDate`) or register an already-performed visit (`Lead.VisitDoneAt`) — the backend rejects the move without visit data. When a lead with a scheduled, unconfirmed visit leaves the stage, a confirmation modal asks whether the visit was performed: "Visita realizada" stamps `Lead.VisitDoneAt`, "Não realizada" moves the lead preserving the schedule data. Moving to `LEAD_LOST` skips this confirmation. The visit column has an internal filter (Todas / Agendadas / Realizadas) and visit datetimes are shown in the lead details modal
- **Closing Tracking**: When a lead is dragged to a stage with `LEAD_CLOSING`, a modal requires scheduling the closing (`Lead.ClosingScheduled`/`Lead.ClosingDate`) or registering an already-performed closing (`Lead.ClosingDoneAt`). Exiting with a scheduled, unconfirmed closing asks whether it was performed; the negative option preserves the appointment data. Moving to `LEAD_LOST` skips this confirmation. The closing column and lead export support Todas/Agendados/Realizados. Closing tracking is independent from and does not automatically generate a Sale.
- **Qualification Tracking**: When a lead is dragged to a stage with `QUALIFICATION`, a modal requires marking it Apto or Não apto. Não apto requires and persists `Lead.QualificationReason`; every new entry reopens the evaluation and replaces the prior response. The column and lead export support Todas/Aptos/Não aptos, with local Kanban filtering.
- **Analysis Gate**: A lead cannot be moved to any stage with `Order` greater than the organization's `LEAD_IN_ANALYSIS` stage unless `Lead.SentToAnalysisAt` is set (i.e., the lead has entered analysis at least once — the marker is never cleared). Enforced by `ValidateAnalysisGateAsync` in both `MoveToStageAsync` and `Update` (closing the PUT `pipelineStageId` bypass), applies to every profile including ADMIN, with no `LEAD_LOST` exemption (the "Perdido" column is being discontinued). Backward moves and moves into the analysis stage itself are unaffected; orgs without a `LEAD_IN_ANALYSIS` stage are not gated. Leads already positioned past analysis were backfilled via `SQL/20260917_BackfillSentToAnalysisAtPostAnalysis.sql`

**Implementation Rules**:

1. **Use `RequiredStageType.Code`, never names or order**. Display names are configurable and order can change. The only stable identifiers are the semantic codes.

   ❌ **Never**: `stage.Name == "Aguardando Aceite"`, `stage.order === 0`
   ✅ **Always**: `lead.pipelineStage?.requiredStageType?.code === REQUIRED_STAGE_CODES.LeadEntry`

2. **Controlled configuration errors**: If a required stage is missing, the backend must throw a `BusinessException` identifying the missing semantic code. Do not fall back to the first stage or a hardcoded name.

3. **Update Full Pipeline Stage Object on Movement**: When optimistically updating lead state after drag-and-drop, always update the entire `pipelineStage` object, not just `pipelineStageId`.

   ❌ **Wrong**: `{ ...lead, pipelineStageId: targetStage.id }`
   ✅ **Correct**: `{ ...lead, pipelineStageId: targetStage.id, pipelineStage: targetStage }`

4. **Include PipelineStage and RequiredStageType in Backend Queries**: Ensure repository queries include both navigation properties so the frontend receives the full `requiredStageType` object.

   ```csharp
   query = query
       .Include(l => l.PipelineStage)
       .ThenInclude(p => p.RequiredStageType);
   ```

5. **Return `RequiredStageType` in DTOs**: `PipelineStageDTO` returns the full nested `requiredStageType` object so the frontend can use `requiredStageType.code` directly.

**Lead Integration and Routing (uses `LEAD_ENTRY`)**:

Automated lead entry, roulette distribution, redistribution, and reset flows use the `LEAD_ENTRY` semantic code, never `Order == 0` or the first stage. Manual creation follows broker assignment policy: without a broker it starts at `LEAD_ENTRY`; with a broker it is accepted immediately at the selected Lead stage.

- **Automated lead creation**: `LeadsService.CreateAsync` (used by webhooks, external integrations, and import) assigns `PipelineStageId` to the stage with `RequiredStageType.Code == LEAD_ENTRY`. Missing stage throws a controlled `BusinessException`.
- **Lead profile fields**: `Lead.BirthDate` stores the date of birth and `Lead.MonthlyIncome` stores the exact monthly income as `decimal(18,2)`. The legacy `AgeRange`/`IncomeRange` fields are removed; existing values are intentionally discarded. The LeadFormModal, LeadPdv, shared Kanban/Management details, and API contracts use only the new fields. Demographic dashboard age/income cards use derived buckets from these precise values.
- **Manual lead creation** (`POST /api/leads` → `LeadsService.CreateManualAsync`): available to ADMIN and BROKER from the Kanban and Management Leads via `LeadFormModal` in create mode. The first section asks for Name, Phone, `Origem do Lead` (business origin), and `Etapa que entra`; all four are required in the frontend create form. For ADMIN, `Corretor Responsável` appears in the first row beside Name and Phone; BROKER users are auto-assigned by the backend and do not see that selector. Manual leads never enter the roulette and are persisted in a single transaction:
  - **Broker self-create**: broker is assigned to themself; service sets `AcceptedAt`, `Accepted` status, and an `Accepted` `LeadAssignment`, then persists the selected initial stage.
  - **Admin + broker selected**: only an active BROKER in the same organization may be selected; the lead is immediately accepted, gets an `Accepted` `LeadAssignment`, and starts in the selected stage. No acceptance-request notification is sent for an already accepted lead.
  - **Admin + no broker**: the modal presets and locks the stage at `LEAD_ENTRY`; the lead is `New`, has null `AcceptedAt`, and no assignment row. The backend forces `LEAD_ENTRY` regardless of client input.
  - **Lead origin vs. acquisition source**: the create form collects the business origin (`Origem do Lead`) from the shared `LEAD_ORIGIN_OPTIONS` list — the same options offered when editing the lead's analysis data — and persists it to `Lead.LeadOrigin`. The technical `Source` channel is no longer user-selected on manual creation and defaults to `Unknown`. `LeadOrigin` is no longer nulled on `POST /api/leads`, and the Kanban card badge prefers the `LeadOrigin` label, falling back to the `Source`/`SourceRaw` label when empty. The legacy `LeadSource.Manual` value remains normalized to `Unknown` on API/export/dashboard output; historical database rows are not rewritten.
  - **Stage and analysis marker**: assigned leads' `pipelineStageId` is validated against an existing stage in the current organization's Lead pipeline. The service sets `StageEnteredAt`; if the selected stage is `LEAD_IN_ANALYSIS` or ordered after it, it also sets `SentToAnalysisAt` server-side. `AnalysisCompletedAt` remains unset.
  - **Input sanitization**: `organizationId` (token), acceptance state, assignment scope, sale/customer, lost-state, and all external/campaign fields are server-controlled. The client cannot forge tenant/acceptance data or assign a non-broker/cross-organization user.
- **Lead distribution / roulette**: `LeadDistributionService` loads the `LEAD_ENTRY` stage before assigning a broker and starting the acceptance timeout. When the roulette restarts or the broker is replaced, the lead is reset to `LEAD_ENTRY`.
- **Automatic expired-assignment redistribution** (enabled via `LeadExpiration__EnableAutoExpiration`): `LeadExpirationBackgroundService` polls for `Pending` `LeadAssignments` whose `ExpiresAt` has passed within `LeadExpiration__MaxReassignmentAgeHours` on every `LeadExpiration__CheckIntervalSeconds` cycle (processing up to `LeadExpiration__MaxBatchSize` per cycle). Historical assignments older than the configured window are left untouched to prevent replaying old leads and sending unexpected notifications. For each eligible expired assignment, `ILeadDistributionService.ExpireAndReassignLeadAsync` runs in a single transaction: the assignment row is locked with `SELECT ... FOR UPDATE`, revalidated as still `Pending`, the lead revalidated as `AwaitingAcceptance` and not sold, the old assignment is marked `Expired`, and the normal round-robin `AssignLeadToNextBrokerAsync` runs in the same transaction - advancing `LeadRotationState.LastBrokerId`, updating `Lead.AssignedBrokerId`, and creating a new `Pending` assignment with a fresh `ExpiresAt`. The expired broker's history is preserved and the lead keeps cycling through active participants until accepted. If acceptance wins the race, the revalidation makes the pass a no-op; notification to the new broker happens after commit as part of the standard distribution flow.
- **Nightly acceptance-timer pause**: when `LeadExpiration__EnableNightPause` is enabled, the acceptance timer pauses during the configured local-time window (default `20:45:00` through `07:54:59`) and resumes at `07:55:00`. Assignments created during the pause start their configured roulette timeout at the next resume time; assignments created before the pause preserve the active time already consumed and continue after the pause. The worker does not redistribute during the pause window. `TimerStartsAt` and `AcceptanceTimeoutMinutes` are persisted per assignment so the countdown and legacy pending assignments remain deterministic.
- **Broker reassignment**: `LeadsService` intelligently handles broker reassignment:
  - If lead is in `LEAD_ENTRY` stage (awaiting acceptance): Resets to `LEAD_ENTRY`, new broker must accept
  - If lead is in any other stage (already accepted): Preserves stage and acceptance state; new broker inherits lead in current state
  - New `LeadAssignment` is created with status matching lead's acceptance state (Pending if awaiting, Accepted if already accepted)
- **Dashboard alerts**: "Aguardando Aceite" and "Leads Expirados" metrics count leads whose `PipelineStage.RequiredStageType.Code == LEAD_ENTRY` and `AcceptedAt` is null.

**API Endpoints**:
- `GET /api/pipeline-stages` - List all stages for organization (ADMIN, BROKER)
- `GET /api/pipeline-stages/by-type?pipelineType={type}` - List stages by pipeline type (ADMIN, BROKER)
- `GET /api/pipeline-stages/required-types` - List system `RequiredStageTypes` catalog (ADMIN, BROKER)
- `POST /api/pipeline-stages/required-types` - Create a new `RequiredStageType` catalog entry (ADMIN only)
- `POST /api/pipeline-stages` - Create custom stage (ADMIN only)
- `PUT /api/pipeline-stages/{id}` - Update stage name, color, and/or required stage type (ADMIN only)
- `DELETE /api/pipeline-stages/{id}` - Delete non-mandatory stage (ADMIN only)
- `POST /api/pipeline-stages/reorder` - Reorder stages (ADMIN only)
- `POST /api/leads` - Create a manual lead with a creator-selected initial stage (ADMIN, BROKER)
- `PATCH /api/leads/{id}/stage` - Move lead to stage (ADMIN, BROKER)
- `GET /api/leads/export?format=xlsx|pdf&...` - Export the filtered Leads report as Excel or tabular PDF (ADMIN, BROKER)
- `POST /api/leads/{id}/generate-sale` - Generate sale from lead (ADMIN, BROKER)

**Sale Generation from Lead**:
- **Trigger**: A drag/drop transition optimistically opens the modal as soon as the move starts, before the stage API response; sale submission stays disabled until the stage update succeeds. If the update fails, the optimistic stage is reverted and the auto-opened modal closes; when the transition came from visit confirmation, the visit modal and entered values are restored. A lead created directly in `COMPANY_SIGNED` opens the modal after creation succeeds. The "GERAR VENDA" button remains a manual fallback, and sale generation still requires modal submission.
- **Endpoint**: `POST /api/leads/{id}/generate-sale`
- **Request Body**: `GenerateSaleDTO` containing sale value, property ID, commission data (propertyCommissionPercent, brokerCommissionPercent, bonus), and optional notes
- **Response**: Creates Customer (using basic lead data: Name, Email, PhoneNumber) and Sale in a single operation
- **Frontend Modal**: `LeadConversionModal` with single-step form containing:
  - Sale data fields, in order: Company, Property, VGV (Sale Value), Notes
  - Commission data: Property commission %, Broker commission %, Bonus
  - Pre-fill: Company, Property, and VGV are auto-filled from lead data (builderName, projectName, vgv) if available
- **Validation**: Lead must be in a stage with `COMPANY_SIGNED` (not status or order based)
- **Post-Generation**: Lead is marked with `saleId` and **remains in the `COMPANY_SIGNED` stage** (the `saleId` check blocks all manual movement); the new `Sale` is placed on the sale pipeline stage with `EM_PROCESSO`; and "GERAR VENDA" button disappears, replaced by a "Venda Gerada" link to the sales pipeline
- **Commission Data Storage**: Commission data (VGV, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) is stored in the Sale entity, not in a separate Commission entity
- **Commission Creation**: Sale generation automatically creates one `Commission` linked to the new `Sale`, with `PaymentStatus.Pending`, the sale's broker, customer, property, and organization. Sale and commission creation are atomic; if commission creation fails, the sale generation is rolled back.
- **Commission Inputs**: Sale generation requires `SaleValue > 0`, `PropertyCommissionPercent` between 0 and 100, and `BrokerCommissionPercent` between 0 and 100. `Bonus` is optional and defaults to zero.

**Access Control**:
- **Stage Read**: ADMIN and BROKER
- **Stage Write** (create/update/delete): ADMIN only
- **Lead Movement**: ADMIN and BROKER
- **Sales data**: ADMIN sees organization sales; BROKER sees and mutates only sales where `Sale.BrokerId` equals the authenticated broker. This scope is enforced in API reads, detail access, status updates, sale creation/generation, commission generation, and exports.

**Frontend Components**:
- Kanban board with drag-and-drop using @dnd-kit
- Stage columns with color display and lead counts
- When a stage has a `RequiredStageType.description`, its header shows a theme-aware info icon with a tooltip describing the stage function; this is available in both Lead and Sales Kanban headers and is hidden for functions without a description
- Shared `KanbanToolbar` on Leads and Sales screens separates filters from page actions using theme-aware surfaces; the compact `Limpar` action appears only while filters are active and groups stack on mobile
- Leads header actions: a single compact icon menu is available to all profiles with `Novo Lead` as its first entry; ADMIN additionally sees labeled `Gerenciar Tags` and `Nova Etapa` entries
- Sales header actions: a compact admin-only `Mais ações` menu contains `Nova Etapa`; the Sales Kanban header does not expose export or `Nova Função`
- Stage management modal (admin only) with color picker and required stage type selector using the existing catalog
- Lead cards with stage information
- Lead report export is available from each `KanbanColumn` options menu and can be scoped to that stage
- Stage dropdown menu (admin only) with edit/rename/delete/reorder options
- Broker prioritization logic for `LEAD_ENTRY` stage
- LeadCard with conditional "GERAR VENDA" button when `lead.pipelineStage.requiredStageType.code === COMPANY_SIGNED`; when the lead has a `saleId` it shows a "Venda Gerada" link that opens the sales pipeline (`/vendas/kanban`) in a new tab, and the card cannot be dragged
- Acceptance countdown pill (`LeadAcceptanceCountdown`) on cards awaiting acceptance (`AwaitingAcceptance` + `expiresAt`): remaining time is formatted via `src/utils/leadTime.ts` (`formatTimeAmountShort` → `2d 5h` / `4h 23min` / `12min 34s` / `45s`); once expired the pill shows "Expirado" (never a negative time), hovering reveals "Expirado há …" (`formatTimeAmountLong`), and the card border turns red until the lead is accepted or redistributed
- LeadCard opens the details modal on card click (no dedicated info button); tags render in a single line at the top of the card via `LeadTagsDisplay` (`nowrap` + ellipsis, `+N` collapse chip with tooltip for hidden tags)
- Lead cards always display phone and email icons; when a value is missing or contact is restricted, the value area stays blank while contact restrictions remain enforced
- Lead details are rendered by the shared `LeadDetailsContent` component used by both the Kanban and Management detail modals: Tags section (title-only when empty), Informações Pessoais (3×2 identity rows plus Renda mensal / Tipo de Emprego), a full-width Origem e Análise row with four responsive columns (origin, derived analysis status, sent/completed dates), Informações do Empreendimento (3 columns), and Informações Adicionais (4-column rows: Corretor Responsável / Origem / Cliente / Venda Gerada, then Status (`LeadBusinessStatus`) / Etapa / CCA / Situação do aceite; the legacy enum is labeled Situação do aceite, with `Notes` rendered as Observações do Lead under Informações Pessoais and `AnalysisNotes` rendered as Observações da análise under Origem e Análise, followed by the four date fields Criado / Atualizado / Visita agendada / Visita realizada); `LeadFormModal` mirrors the same sectioned compact layout; its editable `LeadBusinessStatus` selector is in Informações Adicionais, not Origem e Análise. The legacy `Lead.BrokerName`/`brokerName` field is not presented as Corretor do Imóvel in the detail view; the displayed broker is the assigned/responsible broker.
- `LeadConversionModal` opens immediately on the optimistic transition into `COMPANY_SIGNED`, with submission disabled until the stage API succeeds; on failure the optimistic stage is reverted and the modal closes. Direct creation there opens the modal after creation. The manual `GERAR VENDA` action remains available while no sale exists.

**Constants**:
```typescript
// Frontend: src/constants/pipelineConstants.ts
export const REQUIRED_STAGE_CODES = {
  LeadEntry: 'LEAD_ENTRY',
  LeadAccepted: 'LEAD_ACCEPTED',
  LeadRequiresUpdate: 'LEAD_REQUIRES_UPDATE',
  LeadInAnalysis: 'LEAD_IN_ANALYSIS',
  LeadVisit: 'LEAD_VISIT',
  LeadClosing: 'LEAD_CLOSING',
  Qualification: 'QUALIFICATION',
  CompanySigned: 'COMPANY_SIGNED',
  LeadLost: 'LEAD_LOST',
} as const
```

**DTOs**:
- `PrivateLeadDTO`: Lead output with full `PipelineStage` including nested `RequiredStageType`
- `PipelineStageDTO`: Stage output with nested `requiredStageType` object
- `RequiredStageTypeDTO`: Catalog output (`id`, `code`, `name`, `description`, `pipelineType`)
- `CreatePipelineStageDTO`: Pipeline stage input with `name`, `color`, `pipelineType` (int), and optional `requiredStageTypeId` (int?)
- `UpdatePipelineStageDTO`: Pipeline stage input with `name`, `color`, and optional `requiredStageTypeId` (int?)
- `ReorderPipelineStagesDTO`: Reorder input with `orderedStageIds` and `pipelineType` (int)
- `GenerateSaleDTO`: Sale generation input with sale value, property ID, commission data, and optional notes

**Validation Rules**:
- Stage name required (max 60 characters)
- Stage names must be unique per organization
- Cannot delete mandatory stages
- Cannot delete stages that have leads (must move leads first)
- A required stage type can only be assigned to one stage per (Organization, PipelineType)
- A required stage type can only be used in the pipeline type it supports (`PipelineType` restriction)
- Reorder must include all stage IDs
- Stage order must be sequential without gaps

**Database Schema**:
- `RequiredStageTypes` catalog table with unique `Code` and optional `PipelineType`
- `PipelineStages` table with `RequiredStageTypeId` (nullable FK), indexes on (OrganizationId, Order, PipelineType), and a unique partial index on (OrganizationId, PipelineType, RequiredStageTypeId) for non-null values
- `PipelineType` enum: Lead (0), Sale (1) - extensible for future pipeline types
- `Leads` table with PipelineStageId as required field (NOT NULL)
- `Sales` table with PipelineStageId as required field (NOT NULL) and commission-related columns (Vgv, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) as nullable double precision
- `Commissions` table with obsolete commission-related columns (Vgv, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) marked as nullable for backward compatibility
- Foreign key constraint: ON DELETE RESTRICT (prevents stage deletion if leads/sales exist)
- Default stages seeded per pipeline type for new organizations

**Implementation History**:
- **2026-08-08**: Sales Pipeline Customization - Implemented customizable sales pipeline system using unified PipelineStages table with PipelineType flag; removed SaleStatus enum; added mandatory sales stages (Assinado Caixa, Em Processo, Concluído); updated SalesKanban to use dynamic pipeline stages with admin-only stage management (Spec: `2026-08-08-sales-pipeline-customization`)
- **2026-08-08**: Em Análise Modal Requirement - Added mandatory stage enum and special modal behavior for "Em Análise" stage (Spec: `2026-08-08-em-analise-modal-requirement`)
- **2026-08-08**: Pipeline Stage Settings Access Control - Restricted pipeline stage settings button (delete, rename, move) visibility to admin users only; brokers can no longer see or access stage management controls
- **2026-08-13**: GERAR VENDA Refactor - Simplified sale generation process by removing customer profile data collection; added commission fields (propertyCommissionPercent, brokerCommissionPercent, bonus); implemented auto-fill of company, property, and VGV from lead data; updated validation to use pipeline stage instead of status; Sale now created with valid PipelineStageId from first sales stage (Spec: `2026-08-13-refactor-gerar-venda`)
- **2026-08-13**: Commission Data Migration to Sale Entity - Moved commission-related properties (VGV, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) from Commission entity to Sale entity; removed automatic commission generation during sale creation; commissions must now be created separately; Commission entity properties marked as obsolete for backward compatibility; updated all DTOs and services to handle nullable commission properties with fallback to Sale entity data
- **2026-09-04**: Management Lead Editing - Reused the shared `LeadFormModal` (already used by `LeadsKanban`) on the management leads list (`/administracao/leads`). The details modal now closes before opening the edit modal, preventing two overlapping modals; creation continues to use the simplified create form.
- **2026-09-04**: Kanban Auto-Refresh - Added a 10-second polling refresh to `LeadsKanban` and `SalesKanban` so cards and stages stay in sync across users. Polling is skipped while a card is being dragged.
- **2026-09-12**: Kanban Column Ordering by Stage Entry - Added `Lead.StageEnteredAt` (SQL script `SQL/20260912_AddStageEnteredAtToLead.sql`, backfilled via `COALESCE(AcceptedAt, UpdatedAt, CreatedAt)`); stamped on every stage transition in `LeadsService` (Create, Update, Accept, ConvertToCustomer, MoveToStage), `SalesService.GenerateSaleFromLeadAsync`, and `LeadDistributionService` resets. `LeadsKanban` now sorts every column by `stageEnteredAt ?? createdAt` desc so the last lead to enter stays on top; removed the obsolete `LEAD_ENTRY` broker-prioritization block and same-column local reordering (Spec: `2026-09-12-kanban-stage-entry-ordering`)
- **2026-09-12**: Lead Entity Cleanup - Removed `Priority` and `LeadReceivedDate` from the Lead entity (`LeadReceivedDate` was redundant with `CreatedAt`); dropped both columns via migration `20260912000000_RemovePriorityAndLeadReceivedDateFromLead` (SQL script `SQL/20260912_RemovePriorityAndLeadReceivedDateFromLead.sql`); removed the fields from `PrivateLeadDTO`, `UpdateLeadAnalysisDTO`, and `LeadsService.UpdateLeadAnalysisAsync`; removed the "Prioridade" select and "Data que Recebeu o Lead" date picker from `LeadFormModal`, the corresponding display rows from `LeadsKanban` and Management `Leads` details modals, the `PRIORITY_OPTIONS`/`PRIORITY_COLORS` constants, and the unused `LeadAnalysisModal.tsx` component

- **2026-09-14**: SALE_IN_PROGRESS Removal & Lead Pipeline Consolidation - Removed the "Em Processo de Venda" stage/function entirely. `GenerateSaleFromLeadAsync` keeps the lead in `COMPANY_SIGNED` after creating the sale, while the related Sale enters the sales pipeline at `EM_PROCESSO`. Existing production data was migrated with `20260914_MoveLeadsFromSaleInProgressToSaleAllowed.sql` and `20260914_RemoveSaleInProgressStage.sql`. The application no longer references the removed stage/function; `LeadCard` shows a "Venda Gerada" link when `saleId` is set and cannot be dragged. Customer conversion is performed automatically by `GenerateSaleFromLeadAsync`; the legacy `/convert` endpoint remains only as a compatibility `400` response. (Spec: `2026-09-14-sale-in-progress-lock`)
- **2026-09-17**: Lead PDV - Added the ADMIN/BROKER `/leads/pdv` operational table for all leads with `SentToAnalysisAt`; added editable `AnalysisReferenceDate`, filtered `GET /api/leads/analysis`, transactional `PUT /api/leads/{id}/analysis-workspace`, inline row editing, tag/broker/company/property selectors and theme-aware row state colors. Fixed broker reassignment state loss in `LeadsService.Update` and removed the obsolete internal manual customer-conversion flow. (Spec: `2026-09-17-lead-pdv`)
- **2026-09-17**: Lead Visit Function - Added the `LEAD_VISIT` stage function and `Lead.VisitDoneAt` (SQL script `SQL/20260917_AddLeadVisitFunction.sql`, idempotent, no automatic binding of existing "Visita" columns). `MoveLeadToStageDTO` accepts `visitScheduledFor`/`visitDoneAt`/`visitNotPerformed`; `MoveToStageAsync` enforces visit data when entering a `LEAD_VISIT` stage and stamps `VisitDoneAt` on confirmed exits (skips confirmation for `LEAD_LOST`). New `LeadVisitModal` (entry/exit modes with date+time picker), `KanbanColumn.headerExtra` slot hosting the per-column filter (Todas / Agendadas / Realizadas), visit datetime rows in the lead details modal, and `visitDoneAt` + time-enabled `visitDate` in `LeadFormModal`. (Spec: `2026-09-17-lead-visit-function`)
- **2026-10-07**: Lead Closing Function - Added independent `LEAD_CLOSING` markers (`ClosingScheduled`, `ClosingDate`, `ClosingDoneAt`) and idempotent SQL catalog/schema script `SQL/20261007_AddLeadClosingFunction.sql`. Closing entry/exit uses the shared activity modal and dedicated PATCH payload fields; Kanban and XLSX/PDF exports support Todas/Agendados/Realizados, and LeadFormModal/LeadPdv/details expose the closing fields. Recording a closing remains separate from sale generation. (Spec: `2026-10-07-lead-closing-function`)
- **2026-10-07**: Lead Qualification Function - Added `QUALIFICATION` stage behavior with nullable `Lead.IsQualified` and `Lead.QualificationReason`, mandatory Apto/Não apto entry modal, required free-text reason for Não apto, local Kanban filter and XLSX/PDF `qualificationFilter`. Migration: `SQL/20261007_AddLeadQualificationFields.sql`. (Spec: `2026-10-07-lead-qualification-function`)
- **2026-09-17**: Lead Card Expired State - Added `src/utils/leadTime.ts` (`formatTimeAmountShort`/`formatTimeAmountLong`) converting the acceptance countdown to hours/days units. `LeadAcceptanceCountdown` no longer renders negative time — expired leads show an "Expirado" pill with a hover tooltip for elapsed time and report the flip via `onExpiredChange`, letting `LeadCard` paint a red border. (Spec: `2026-09-17-lead-card-expired-state`)
- **2026-09-17**: Lead Details Redesign & Shared `LeadDetailsContent` - Extracted the lead details body into `src/App/components/LeadDetailsContent`, shared by the Kanban and Management detail modals (which previously used the removed `LeadDetailsGrid`). Compact layout: tags as a single-line collapsing row at the top of `LeadCard` (the redundant info button was removed — card click opens details), `formatPhoneNumber` reused in detail views, analysis status tag derived from `sentToAnalysisAt`/`analysisDoneAt`, and `LeadFormModal` restyled to match (theme-aware modal shell, same section grid). `FormSectionCard` gained an optional `style` prop and collapses its header margin when empty.
- **2026-09-17**: Analysis Stage Gate - Leads can no longer skip the `LEAD_IN_ANALYSIS` column: moving to any stage ordered after it requires `SentToAnalysisAt`. Enforced by `ValidateAnalysisGateAsync` in `MoveToStageAsync` and `Update` (closing the PUT `pipelineStageId` bypass), for all profiles including ADMIN with no `LEAD_LOST` exemption; legacy post-analysis leads backfilled via `SQL/20260917_BackfillSentToAnalysisAtPostAnalysis.sql`; `LeadsKanban.handleDragEnd` pre-checks the rule and shows an error toast. (Spec: `2026-09-17-analysis-stage-gate`)
- **2026-09-17**: Manual Lead Creation - Restored manual lead creation (removed in `0cc48cb`) with the complete `LeadFormModal` in create mode, available to ADMIN and BROKER on `/leads/kanban` (header "Novo Lead" button) and `/administracao/leads` (`PageHeader` action + `EmptyState` action). New `LeadsService.CreateManualAsync` persists the lead, its `LeadAssignment`, and stage resolution in a single transaction outside the roulette: brokers always self-assign and land `Accepted` on `LEAD_ACCEPTED`; admin-assigned leads become `AwaitingAcceptance` on `LEAD_ENTRY` with a `Pending` assignment (no `ExpiresAt`) and a queued notification; admin may also create unassigned. `POST /api/leads` now sanitizes server-managed fields (`organizationId` from token, `pipelineStageId`, `saleId`, `customerId`, `isLost`, `acceptedAt`, external/campaign fields) and `PrivateLeadDTO.DTOToModel` maps `AnalysisReferenceDate`. Frontend gained an explicit `CreateLeadPayload` interface, a create-mode `source` select, and a `notes` field (also editable on update). (Spec: `2026-09-17-manual-lead-creation`)
- **2026-09-18**: Lead Birth Date and Exact Monthly Income - Replaced `AgeRange`/`IncomeRange` with nullable `BirthDate` and `MonthlyIncome` (`numeric(18,2)`) via `SQL/20260918_ReplaceLeadAgeIncomeFields.sql`; legacy values are intentionally discarded. Updated manual creation, LeadFormModal edit, LeadPdv inline editing, shared Kanban/Management details, DTOs, and API payloads; removed legacy range contracts/options from frontend source. Reviewed the full Sales Dashboard path and changed demographic aggregation to derive age/income buckets from precise values. (Spec: `2026-09-18-lead-birthdate-monthly-income`)
- **2026-09-21**: Pipeline Entry Period Filter - Added inclusive `CreatedAt` period filtering to `GET /api/leads` and `GET /api/Sales`, with backend query filtering and `DatePicker.RangePicker` controls in the Lead Kanban, Management Leads, and Sales Kanban. Existing filters, polling, role scoping, and clear-filter behavior remain supported. The Lead PDV supports an independent inclusive `SentToAnalysisAt` period filter, and Management Leads shows Observation plus analysis-entry date columns instead of the email column. (Spec: `2026-09-21-pipeline-entry-period-filter`)
- **2026-09-21**: Manual Lead Source - Added `LeadSource.Manual = 8` and `LeadOrigin = "MANUAL"` enforcement for manual creation, added Manual to the Lead Kanban and Management Leads source filters, and updated the create form defaults. External integration source mapping remains unchanged. (Spec: `2026-09-21-manual-lead-source-filter`)
- **2026-09-25**: Manual Lead Source, Assignment & Initial Stage Correction - Removed Manual from new acquisition-source choices and stopped stamping `LeadOrigin = MANUAL`; legacy source value 8 is retained in storage but normalized to Unknown in API/export/dashboard. Admin manual creation without a broker always starts New at `LEAD_ENTRY`; assigning an active same-organization BROKER creates the lead as Accepted with accepted assignment history at the selected stage. Broker self-creation is also Accepted at the selected stage. In the create modal, Admin's responsible Broker selector is in the first row beside Name and Phone; Broker users are auto-assigned. Assigned stages at/after analysis receive `SentToAnalysisAt`; acceptance-request WhatsApp notifications are not sent for already accepted assignments. (Spec: `2026-09-25-manual-lead-initial-stage`)
- **2026-09-21**: Pipeline Function Description Info - Added a theme-aware `Info` icon with tooltip to Lead and Sales Kanban column headers when the stage's `RequiredStageType.description` is available, reusing the existing dashboard tooltip pattern and accessible labels.
- **2026-09-23**: Lead and Sale Report Export - Added authenticated server-side `GET /api/leads/export` and `GET /api/sales/export` endpoints for filtered `.xlsx` and tabular `.pdf` reports. A shared report table definition guarantees Excel/PDF column parity; export controls were added to the Lead Kanban, Management Leads, and Sales Kanban, preserving organization and profile access rules. (Spec: `2026-09-22-lead-sale-report-export`)

- **2026-09-26**: Lead Card Contact Indicators - Phone and email icons remain visible on every Lead card even when the corresponding value is absent; the value area stays blank, while restricted contact data remains hidden until acceptance.
- **2026-09-28**: Application Release Versioning - Established `v1.1.0` as the first explicit production release version. The backend project now defines SemVer metadata and `GET /api/auth/health` returns the normalized informational version consumed by the frontend Sidebar.
- **2026-10-01**: Lead No-Response Stage & Disposition Workflow (`v1.2.0`) - Added the `LEAD_NO_RESPONSE` stage function: moving a lead to "Não respondeu" opens `LeadNoResponseModal` with the persistence message and requires the "at least 5 contact attempts" confirmation (`HasMadeFiveContactAttempts`), optionally recording `HasRespondedToMessage`; the transition persists atomically. Added lead disposition: brokers can abandon a lead from `LeadFormModal` for `WRONG_NUMBER` or `OUT_OF_REGION` with mandatory notes and a confirmation step, setting `Active = false` and `DiscardStatus = PENDING_ADMIN`. Added the ADMIN-only `GET /api/leads/discarded-pending` queue ("Leads descartados" tab in Management Leads) with `LeadDiscardedTreatmentModal` supporting reactivate+redistribute (stage + broker) and permanent inactivation; discarded/inactivated leads stay in the database for historical metrics. (Migration: `SQL/20261001_AddLeadDispositionWorkflow.sql`; Spec: `2026-09-29-lead-no-response-whatsapp-validation`)
- **2026-10-16**: Expired Roulette Lead Redistribution (`v1.6.0`) - `LeadExpirationBackgroundService` now reassigns expired roulette leads instead of only flagging them. New `ILeadDistributionService.ExpireAndReassignLeadAsync` performs the expire + redistribute atomically: `FOR UPDATE` lock on the assignment, `Pending`/`AwaitingAcceptance`/not-sold/expired revalidation, old assignment marked `Expired`, and the standard round-robin distribution runs in the same transaction (updating `LeadRotationState.LastBrokerId` and `Lead.AssignedBrokerId`, creating a new `Pending` assignment with a fresh `ExpiresAt`). Idempotent — reprocessing the same assignment is a no-op; the lead cycles to the next active participant until accepted. No database migration required. Enable with `LeadExpiration__EnableAutoExpiration=true`; cycle cadence and per-cycle limit via `LeadExpiration__CheckIntervalSeconds` / `LeadExpiration__MaxBatchSize`; historical replay protection via `LeadExpiration__MaxReassignmentAgeHours` (default `24`). (Commit: `13f098c`)
- **2026-10-16**: Analytic Dashboard Filters & Campaign Broker Filter (`v1.6.0`) - Management dashboard metrics now respect the analytic filter bar (period/broker/company/source) via role-aware `AnalyticsDashboardFilters`; broker dashboard analytics align with lead sources. Campaign dashboard gained an integration-broker filter (`CampaignDashboardBrokerOptionDTO`) refining KPI/table breakdowns. Frontend `LeadTagsQuickMenu` for buffered tag editing on lead cards and persisted per-page table page sizes. (Backend: `6892427`, `fa37a55`, `a2b5e3f`; Frontend: `0aa2507`, `1e21f42`, `7364142`, `03a1b31`, `36a9127`)
- **2026-10-21**: Response Reactivation & Abandon Quick Action (`v1.7.1`) - `PATCH /api/leads/{id}/response-status` now accepts `NONE` to reactivate leads marked `NO_RESPONSE` or `STOPPED_RESPONDING`, clearing response metadata without changing `PipelineStageId`/position; leads with generated sales are rejected and ownership/admin rules apply. Kanban card menu shows **Reativar lead** for marked leads (including under the response filters) and Management Leads exposes the same row action. Lead abandonment moved from `LeadFormModal` to a dedicated `LeadAbandonModal` opened from the Kanban quick-action menu — always last, danger-styled — restricted to `LEAD_ACCEPTED` leads without a sale, reusing `POST /api/leads/{id}/discard` and the existing admin queue.
- **2026-10-26**: Sale Editing & Integration Lead Logs (`v1.8.0`) - New `PATCH /api/sales/{id}` (`UpdateSaleDTO`) edits only commercial data — `SaleValue`, `Vgv`, `PropertyCommissionPercent`, `BrokerCommissionPercent`, `Bonus`, `Notes` — with org + broker-ownership enforcement; the unrestricted `PUT /api/sales/{id}` (full `PrivateSaleDTO`) was removed so relationship fields can no longer be overwritten. Details modal gained an **Editar** action opening `SaleEditModal`. Integration ingestion now persists every payload to `IntegrationLeadLogs` (admin page at `/administracao/integracoes/logs`), answers `200` with `{ status, reason }` on malformed payloads, and notifies admins on failures/warnings; `ExternalLeadDTO` required annotations removed for lenient ingest. (Migration: `SQL/20261026_AddIntegrationLeadLogs.sql`)
- **2026-11-26**: Kanban Performance & Persistent Manual Ordering - `Lead.BoardOrder` (`double?`, migration `20261126140400_AddBoardOrderToLead` auto-applied on boot + `SQL/20261126_AddBoardOrderToLead_Migration.sql`, no backfill — `NULL` derives the automatic rank from `StageEnteredAt`); `PATCH /api/leads/{id}/stage` accepts `beforeLeadId`/`afterLeadId` anchors resolved to a midpoint rank with column rebalance when the gap underflows. Frontend orders columns by effective rank `BoardOrder ?? -StageEnteredAtTicks` desc, threads the drop position through all transition modals, and disables positional drops while a column sort option is active. Drag rework: `useSortable`/`SortableContext` replaced by `useDraggable`+`useDroppable` (origin card anchored, `DragOverlay` only), `@tanstack/react-virtual` column windowing with per-stage policies, "Mostrar mais" shown only at column bottom, drop index computed at drop time (no per-mousemove state), and column-scoped auto-scroll (page no longer scrolls during drag). Manual ordering is a standing product requirement — see spec `2026-11-26-kanban-manual-card-ordering.md`.
- **2026-11-26**: Lead Identity Unification — Won't Ship - The `LeadContact` person-identity feature (contact matching, duplicate check, sibling-card sale locking) shipped in v1.24.0 behind `LeadIdentity:Enabled` and will NOT be activated: decision of 2026-11-26 keeps the flag `false` in every environment, including production. Spec updated: `2026-11-19-lead-identity-unification.md`.
- **2026-12-01**: Production Release v1.27.9 (`MINOR`) - Admin hard delete for pipeline entities (Sale, Commission with payments cascade, Lead hierarchy enforcement commission→sale→lead), funnel closing/visit transition confirmations, qualification/create-form fixes, and dashboard date-filter timezone normalization to America/Sao_Paulo day boundaries (`startOf/endOf('day').toISOString()`) aligning dashboard and kanban windows. Deployed via direct `develop`→`master`/`main` merge (backend `b2015b4`, frontend `0e1bd4e`). (Spec: `commissions/2026-12-01-admin-hard-delete-pipeline-entities.md`)
- **2026-12-02**: Production Release v1.29.0 (`MINOR`) - Sale pipeline filters (broker/company/property/stale-days) with A-Z options, sale tags (`SaleTags` + `PUT /api/sales/{id}/tags`) and `Sales.StageEnteredAt`; **tag scopes** (`Tag.Scope` Lead/Sale, migration `20261202224007_AddTagScope`) so each kanban manages its own catalog; sale details modal with Informações/Históricos tabs and auto-loading activity timeline; commission card always visible via `GET /commissions?saleId=` with BROKER seeing only own commission; "Concluído" allowed without manual commission generation when `hasCommission`; uniform sale cards/columns (fixed 300px columns, fixed card structure, `formatPersonName` for customer names). Deployed via direct `develop`→`master`/`main` merge (backend `b7e7e56`, frontend `82e7f56`). (Specs: `sales/2026-12-02-sales-pipeline-filters-and-tags.md`, `sales/2026-12-02-sale-details-commission-visibility.md`, `sales/2026-12-02-sale-concluido-with-existing-commission.md`, `sales/2026-12-02-sale-kanban-ux-standardization.md`)
- **2026-12-02**: Production Hotfix v1.29.1 (`PATCH`) - `LeadsService.PermanentlyDeleteAsync` now removes `LeadBusinessStatusHistory` and `LeadDistributionHistory` rows before deleting the lead, fixing a 23503 FK violation (Restrict) on admin hard delete. Backend-only release (`master` `6a28bfd`).
- **2026-12-04**: Production Hotfix v1.29.2 (`PATCH`) - Secret Exposure Policy added to specs (no credentials in committed files, ever); leaked Neon connection strings sanitized from `MAIN_SPEC.md`/child `SPEC.md`s and `imob-integrator/appsettings.json` after Neon credential alert; credentials rotated. Docs/config-only release.
- **2026-12-04**: Production Release v1.30.0 (`MINOR`) - Lead report export (`GET /api/leads/export`, xlsx/pdf from Leads kanban and Management Leads) now applies the same visibility rule as `GET /api/leads`: only `Active` leads with `DiscardStatus != PENDING_ADMIN` are exported, so discarded/abandoned ("leads com erro") no longer appear in broker/admin downloads. Backend-only filter change in `ReportExportService.ExportLeadsAsync`.

*Reference: See archived specs in `D:\projects\specs/archive/leads/` for detailed implementation history*

### Lead Response Status (Operational Marker)

**Overview**: `ResponseStatus` is a persisted property of `Lead`, not a pipeline stage. A marked lead remains in its real operational `PipelineStage`, stays in API responses, is hidden from the default Kanban card view, and contributes to funnel metrics under its current stage.

**States**:
- `NONE`: no response marker. Also used as the reactivation target for `NO_RESPONSE` and `STOPPED_RESPONDING` leads.
- `NO_RESPONSE`: lead accepted, but did not respond after the required contact attempts.
- `STOPPED_RESPONDING`: lead advanced beyond acceptance and later stopped responding.

**Business Rules**:
- Leads in `LEAD_ENTRY` cannot receive a response marker and do not show a response action.
- Leads in `LEAD_ACCEPTED` use the **Sem resposta** action. The existing confirmation/justification modal requires the five-contact-attempt confirmation and captures `ResponseNotes`, `HasMadeFiveContactAttempts`, and `HasRespondedToMessage`.
- Leads in later operational stages use the **Parou de responder** action. The action opens a confirmation dialog with loading and success/error feedback, but does not require the no-response justification modal.
- Updating response status does not change `PipelineStageId` or `StageEnteredAt` during normal UI marking.
- Leads with generated sales cannot receive a response marker through the response endpoint.
- Marked leads remain returned by `GET /api/leads`; only the Kanban's per-column response filter controls whether they render.
- Each Kanban column has a separate response `Select` beside its existing **Order by** control (`Todos`, `Sem resposta`, `Com resposta`). It combines with, and never replaces, specialized filters such as Qualification's `Todos / Aptos / Não aptos`.
- The legacy response-only stages `LEAD_NO_RESPONSE`, `LEAD_STOPPED_RESPONDING`, `NO_RESPONSE`, and `STOPPED_RESPONDING` are compatibility/migration concepts only; new organizations must not receive response-only columns.

**Reactivation**:
- A lead marked `NO_RESPONSE` or `STOPPED_RESPONDING` can be reactivated by sending `status: "NONE"` to the response-status endpoint. Reactivation clears `ResponseStatus`, `ResponseNotes`, `ResponseMarkedAt`, and `ResponseMarkedById` without changing `PipelineStageId`, `StageEnteredAt`, or operational position.
- The backend rejects `NONE` for leads without a response marker and for leads that already generated a sale.
- ADMIN may reactivate any organization lead; BROKER may reactivate only leads assigned to them.
- Reactivation is exposed as a quick action: in the Kanban card menu the **Reativar lead** item replaces the marking action when `responseStatus` is `NO_RESPONSE` or `STOPPED_RESPONDING` (visible under the "Sem resposta"/"Parou de responder" filters), and Management Leads shows the same action per row. Both require confirmation and update the record in place — no page reload, stage move, or redistribution.

**API Endpoint**:
- `PATCH /api/leads/{id}/response-status` accepts `NO_RESPONSE`, `STOPPED_RESPONDING`, and `NONE` (reactivation only). It updates `ResponseStatus`, `ResponseNotes`, `ResponseMarkedAt`, and `ResponseMarkedById`, and validates organization scope, ADMIN or owning-broker access, acceptance state, current-stage semantics, and sale-generation lock.

**Funnel Metrics**:
- `DashboardMetricsService` groups total, `NO_RESPONSE`, and `STOPPED_RESPONDING` counts by the same `PipelineStageId`.
- `DashboardFunnel` renders each stage total with up to three segments: unmarked leads in the stage color, `NO_RESPONSE` in a lighter shade, and `STOPPED_RESPONDING` in a darker shade.
- The funnel summary includes cards for `CONVERSÃO GERAL`, `TEMPO MÉDIO`, `TOTAL VENDAS`, `SEM RESPOSTA`, and `PARARAM DE RESPONDER`; there is no separate response-by-stage dashboard section.

**Production SQL**:
- `SQL/20261016_LeadResponseStatus.sql` adds the response columns and index without moving leads or deleting stages.
- `SQL/20261016_MoveStoppedRespondingLeadsBack.sql` transactionally previews and corrects legacy data, moves leads out of response-only stages to the closest previous operational stage in the same organization/pipeline, applies `NO_RESPONSE`/`STOPPED_RESPONDING`, and removes empty legacy response stages/types.

### Lead Disposition (Abandonar Lead)

**Overview**: Brokers can abandon an accepted lead that should not continue in service. Abandonment sends the lead to the ADMIN-only discarded queue instead of deleting it; the record remains in the database for historical metrics.

**Business Rules**:
- Abandonment is available only while the lead is in a `LEAD_ACCEPTED` stage and has no generated `SaleId`.
- Valid reasons are `WRONG_NUMBER` ("Número errado") and `OUT_OF_REGION` ("Lead fora da região"); notes are mandatory.
- On success the lead gets `Active = false` and `DiscardStatus = PENDING_ADMIN`, leaving the operational Kanban view.
- The ADMIN "Leads descartados" queue (`GET /api/leads/discarded-pending`) supports reactivate+redistribute (stage + broker) and permanent inactivation via `LeadDiscardedTreatmentModal`.
- Backend enforces organization scope, broker ownership, reason/notes validation, and the sale-generation lock (`POST /api/leads/{id}/discard`).

**Frontend**:
- The action lives in the Kanban card quick-action menu as **Abandonar lead** — always the last item, separated by a divider and rendered with the danger (red) variant.
- It opens the dedicated `LeadAbandonModal` (not the full edit modal): lead name context, reason radio, required notes textarea with character count, cancel and danger confirm buttons, and a subtle red border/shadow on the modal shell to signal a destructive action.
- After confirmation the lead is removed from the local Kanban state without a page reload.

### Lead Deletion (Excluir Lead)

**Overview**: Permanent, hard deletion of a lead — distinct from "Abandonar lead" (soft discard). Unlike disposition, this permanently removes the record and its attribution history; there is no historical trace afterward.

**Business Rules**:
- Allowed for ADMIN/REGIONAL_MASTER for any lead in their organization, and for a BROKER only when `Lead.OwnerBrokerId` equals the authenticated broker — i.e. the broker who originated the lead through their own integration token, regardless of who the lead is currently assigned to (roulette participant) or its pipeline stage.
- A BROKER who is merely the current `AssignedBrokerId` (via roulette distribution) but not the `OwnerBrokerId` cannot delete the lead.
- Deletion is blocked whenever the lead has `SaleId` set or any `Sale` row references it — sold leads are locked as historical CRM data, same rule as the existing admin-only permanent delete.
- Deletion removes `LeadAssignment` and `LeadTag` rows for the lead (FK `Restrict`) before removing the `Lead` itself, in a single transaction.
- Permission and sale-lock checks are enforced server-side in `LeadsService.PermanentlyDeleteAsync`, not only via the `[Authorize]` attribute — a non-owner broker gets `403 Forbidden` regardless of client-side UI state.

**API Endpoints**:
- `DELETE /api/leads/{id}` (ADMIN, BROKER, REGIONAL_MASTER) — ownership-checked permanent delete.
- `DELETE /api/leads/{id}/permanent` (ADMIN, BROKER, REGIONAL_MASTER) — same underlying operation, kept for the existing Management Leads "Excluir definitivamente" action.
- Both endpoints call the same `LeadsService.PermanentlyDeleteAsync(organizationId, leadId, isAdmin, actorId)`; there is no longer a separate soft/no-op delete path.

**Frontend**:
- Kanban card quick-action menu: **Excluir lead** — always the last item (after "Abandonar lead" when both are visible), danger-styled, confirmed via `ui.confirm`. Visible when `(isAdmin || lead.ownerBrokerId === currentUserId) && !lead.saleId`.
- Management Leads table ("Ações" column): the existing **Excluir definitivamente** button is no longer admin-only — it is shown under the same `canDeleteLead` rule (admin, or broker owner, and no sale).
- Both surfaces remove the lead from local state immediately on success (no page reload) and surface the backend's sale-lock message on failure.

### Lead Business Status (Operational Status)

**Overview**: Independent, fixed status catalog used to track the operational/financial progress of a Lead. In the backend the concept is named `LeadBusinessStatus` and serialized as `businessStatus`; in the UI it is displayed as **Status**. This concept is separate from both the current Kanban `PipelineStage` and free-form `Tag` assignments.

**Domain Separation**:
- `PipelineStage` + `RequiredStageType.Code`: current Kanban column and workflow actions.
- `LeadBusinessStatus` / `Lead.BusinessStatusId`: current ordered business status.
- `Tag` / `LeadTag`: organization-scoped free-form labels/notes assigned to a lead.
- Legacy `Lead.Status` remains the technical acceptance/distribution state (`New`, `AwaitingAcceptance`, `Accepted`, etc.); it is not the new operational status and must not be overwritten. The UI labels this value `Situação do aceite` where shown.
- Legacy `Lead.AnalysisStatus` text is not the new status catalog and is left unchanged.

**V1 Catalog**: global/shared across organizations, seeded in `LeadBusinessStatuses`, immutable through the UI/API in this version. The stable `Code` identifies each status; `Order` is a unique sequence used for sorting and reporting only. Any status can be selected regardless of the prior order; no forward-only or adjacent-transition rule exists.

| Code | Order | Name |
|---|---:|---|
| `IN_ANALYSIS` | 0 | Em Análise |
| `APPROVED` | 1 | Aprovado |
| `APPROVED_PENDING` | 2 | Aprovado Pendência |
| `BACEN_PP` | 3 | BACEN PP |
| `CONDITIONED_RATING` | 4 | Condicionado Rating |
| `CONDITIONED_COMMITMENT` | 5 | Condicionado Comprometimento |
| `DOCUMENT_PENDING` | 6 | Pendência Doc |
| `INTERNALIZED` | 7 | Internalizado |
| `RESTRICTION` | 8 | Restrição |
| `BACEN` | 9 | BACEN |
| `REJECTED` | 10 | Reprovado |
| `DROPPED` | 11 | Queda |
| `SOLD` | 12 | Vendido |
| `LOST` | 13 | Perdido |
| `SIGNED_CEF` | 14 | Assinado CEF |

**Business Rules**:
- On every transition into or re-entry into the stage whose semantic code is `LEAD_IN_ANALYSIS`, the business status is set to `IN_ANALYSIS`. Business logic compares stable codes, never stage names or order values.
- Manual leads initially placed at/after analysis receive `IN_ANALYSIS` when the existing creation flow stamps `SentToAnalysisAt`.
- Existing leads with `SentToAnalysisAt IS NOT NULL` are backfilled to `IN_ANALYSIS`. Leads without this marker remain without a business status until a future product decision.
- Business status updates are only allowed after `SentToAnalysisAt` is present. ADMIN may update any lead in the organization; BROKER may update only their own accepted lead. The server enforces tenant and ownership checks.
- Updating business status does not move the Kanban stage, change legacy acceptance status, alter `IsLost`/`LostAt`, generate a sale, or automatically map stage/sale events to `SOLD` or `LOST`. Those values are manually selected.
- Existing tag catalog entries and assignments are preserved exactly, including legacy tags whose names match status labels and `Condicionado/Informal`; no migration from tags to status occurs.
- V1 stores the current status only: no transition history, dashboard counts, aggregate report, status CRUD, or organization-specific catalog customization. Organization-specific catalogs are a future extension.

**API Endpoints**:
- `GET /api/lead-business-statuses` - Return the global status catalog ordered by `Order` (ADMIN, BROKER).
- `PATCH /api/leads/{id}/business-status` - Update a lead's business status (ADMIN, BROKER with ownership rules).
- `PUT /api/leads/{id}/analysis-workspace` - Also accepts `businessStatusId` as part of the transactional PDV row update.
- `PATCH /api/leads/{id}/status` remains the legacy compatibility error response; it is not repurposed.

**Entities and Database**:
- `LeadBusinessStatus`: global catalog with UUID `Id`, unique `Code`, `Name`, and unique `Order`.
- `Lead.BusinessStatusId`: nullable FK to `LeadBusinessStatuses`; null means the lead has not entered/passed analysis under current policy.
- SQL migration: `SQL/20260925_AddLeadBusinessStatusCatalog.sql` creates/seeds the catalog, adds the nullable FK and index, and backfills leads with `SentToAnalysisAt` without modifying tags.
- `Lead.Status` and `LeadAssignment.Status` remain unchanged and continue supporting acceptance/distribution.

**Frontend**:
- Lead PDV displays only Corretor, Data de envio para análise, Cliente, Tags, Status and Observação (from `AnalysisNotes`); Corretor has ascending/descending ordering and Data de envio has newest/oldest ordering directly in the column headers. It also supports an inclusive `SentToAnalysisAt` period filter and multi-select filters for Status and Tags. Status, tags and observation are edited directly in cells with automatic save on exit; desktop has no horizontal scroll and mobile uses stacked cards.
- Shared `LeadDetailsContent` displays the business status as a read-only value in Lead Kanban and Management Leads detail modals; changing it is done through the standard Edit action and `LeadFormModal`.
- `LeadFormModal` edit mode exposes the business status for leads with `SentToAnalysisAt` in Informações Adicionais; create mode does not offer a status.
- The Kanban card remains organized by `PipelineStage`; no business-status Kanban columns/cards are introduced in V1.

### Lead PDV (Leads in Analysis)

**Overview**: Administrative operational table for every lead with `SentToAnalysisAt IS NOT NULL`. The PDV is designed for manager/broker review meetings and provides a spreadsheet-like row editor.

**Access Control**:
- ADMIN users see all analysis leads and can filter by broker.
- BROKER users see only their own accepted leads.
- Server-side tenant and ownership checks are mandatory; frontend filters are not security boundaries.

**API Endpoints**:
- `GET /api/leads/analysis` - Returns the slim PDV projection for leads with `SentToAnalysisAt IS NOT NULL`, optionally filtered by `assignedBrokerId` for ADMIN.
- `PUT /api/leads/{id}/analysis-workspace` - Transactionally updates only `AnalysisNotes`, `BusinessStatusId` and `TagIds`, enforcing tenant and ownership rules.

**AnalysisReferenceDate**:
- Nullable `Lead.AnalysisReferenceDate`, initialized from `SentToAnalysisAt` when first entering analysis.
- Editable in the PDV and LeadFormModal.
- A manual reference date is preserved when the lead re-enters analysis.
- SQL migration: `SQL/20260917_AddLeadPdvReferenceDate.sql`.

**PDV Columns**:
- Corretor, analysis entry date, lead name, Tags, business Status and analysis notes. The PDV intentionally excludes the full lead profile, pipeline stage, contact data, property data, visit data and audit fields from its read contract.
- Potencial, temperature, discount, mesa and lead-received-date fields are intentionally excluded.

**Frontend**:
- Route: `/leads/pdv`.
- Menu label: `PDV de Leads`.
- Uses a responsive Ant Design `DataTable` without horizontal scrolling on desktop and stacked cards on mobile. The six display fields are Corretor, Data de envio para análise, Nome do cliente, Tag, Status and Observação; no details or row-edit action buttons are rendered.
- Status, multiple Tags and `AnalysisNotes` are edited directly in their cells and saved automatically when the control/cell is exited; unchanged values do not trigger requests and failed saves restore the persisted value.

**Related Fixes**:
- `HandleBrokerReassignmentAsync` now operates on the already prepared Lead entity, preventing same-request edits and analysis markers from being discarded when the broker changes.
- The obsolete internal `ConvertToCustomerAsync` flow was removed. Customer conversion remains automatic in `GenerateSaleFromLeadAsync`; the legacy `/convert` endpoint remains a compatibility 400 response.

### Sales Management

**Overview**: Sales management with customizable pipeline stages using unified PipelineStages table with PipelineType flag.

**Business Rules**:
- Sales use customizable pipeline stages (not hardcoded status enums)
- Sales pipeline stages are organization-scoped (multi-tenant isolation)
- Mandatory sales stages cannot be deleted: "Assinado Caixa", "Em Processo", "Concluído"
- Admin users can create, rename, reorder, and delete custom sales pipeline stages
- Broker users can only view and move sales between stages (no stage management)
- First sales stage is "Assinado Caixa" (not "Venda Iniciada")
- Sales can be dragged between pipeline stages in kanban view
- Stage deletion prevented if sales exist in that stage
- Sales pipeline uses same PipelineStages table as leads, differentiated by PipelineType enum

**Entities**:
- `Sale`: Sales records with pipeline stage relationship
- `PipelineStage`: Unified pipeline stages for both leads and sales with PipelineType flag

**Sale Properties**:
- `Id`, `LeadId`, `CustomerId`, `PropertyId`: Core relationships
- `BrokerId`: Optional broker assignment
- `SaleValue`: Sale amount
- `PipelineStageId`: Required foreign key to PipelineStage (replaces Status enum)
- `Notes`: Optional notes
- `OrganizationId`: Organization scope
- `Vgv`: Optional VGV (Valor Geral de Venda) - commission data stored in Sale
- `PropertyCommissionPercent`: Optional property commission percentage - commission data stored in Sale
- `BrokerCommissionPercent`: Optional broker commission percentage - commission data stored in Sale
- `Bonus`: Optional bonus amount - commission data stored in Sale
- `PipelineStage`: Navigation property to PipelineStage
- `CreatedAt`, `UpdatedAt`: Audit timestamps

**PipelineType Enum**:
```csharp
public enum PipelineType
{
    Lead = 0,    // Lead pipeline stages
    Sale = 1     // Sales pipeline stages
}
```

**Mandatory Sales Pipeline Stages** (default seed order - see caveat below, `order` is NOT a stable identifier for these stages):
- **Assinado Construtora** (seeded at Order 0): First stage, set automatically when a sale is generated from a lead
- **Em Processo** (seeded at Order 1): Stage where sales are being processed
- **Assinado Caixa** (seeded at Order 2): Stage where the "GERAR COMISSÃO" button becomes available on the sale card
- **Concluído** (seeded at Order 3): Final, locked stage - only reachable automatically after a commission is generated

⚠️ **Order is not a reliable identifier for these stages.** Admins can freely reorder *any* pipeline column (mandatory or not) via the column's "Mover para a esquerda/direita" menu (`handleMoveStage` → `POST /api/pipeline-stages/reorder`), which rewrites `Order` for every stage in the pipeline based on its new position. Adding a custom column, deleting a non-mandatory one, or simply reordering columns shifts the mandatory stages away from their seeded `Order` values. See "Commission Generation Trigger & Stage Locking" below for the incident this caused and the fix (name-based matching).

**API Endpoints**:
- `GET /api/sales` - List sales (ADMIN, BROKER)
- `GET /api/sales/export?format=xlsx|pdf&...` - Export the filtered Sales report as Excel or tabular PDF (ADMIN, BROKER)
- `GET /api/sales/{id}` - Get sale by ID (ADMIN, BROKER)
- `POST /api/sales` - Create sale (ADMIN, BROKER)
- `PATCH /api/sales/{id}` - Update sale commercial data only — `SaleValue`, `Vgv`, `PropertyCommissionPercent`, `BrokerCommissionPercent`, `Bonus`, `Notes` (ADMIN: any org sale; BROKER: own sales only). Relationship fields (`LeadId`, `CustomerId`, `PropertyId`, `BrokerId`, `PipelineStageId`, `OrganizationId`) cannot be changed through sale updates.
- `DELETE /api/sales/{id}` - Delete sale (ADMIN only)
- `GET /api/pipeline-stages/by-type?pipelineType=Sale` - Get sales pipeline stages (ADMIN, BROKER)
- `POST /api/pipeline-stages` - Create pipeline stage (ADMIN only)
- `PUT /api/pipeline-stages/{id}` - Update pipeline stage (ADMIN only)
- `DELETE /api/pipeline-stages/{id}` - Delete pipeline stage (ADMIN only)
- `POST /api/pipeline-stages/reorder` - Reorder pipeline stages (ADMIN only)

**Access Control**:
- **Sales CRUD**: ADMIN sees all organization sales; BROKER is scoped server-side to `Sale.BrokerId` (list, detail, stage move, create, commission edit, export)
- **Pipeline Stage Management**: ADMIN only (create, rename, delete, reorder)
- **Pipeline Stage View**: ADMIN and BROKER

**Frontend Components**:
- SalesKanban with dynamic pipeline stages
- Drag-and-drop sales between pipeline stages
- Admin-only pipeline stage management (dropdown menu on column headers)
- Pipeline stage CRUD modal (create, rename, delete)
- Stage reordering (move left/right buttons)
- Commission generation from sales (separate action, not automatic)
- Sales filtering by customer, property, broker, and pipeline stage
- Sale details modal displaying commission data from Sale entity
- `SaleEditModal` (opened from the details modal "Editar" action) edits only commercial data — sale value, property/broker commission percentages, bonus, and notes — without exposing lead, customer, property, or broker reassignment. Validation mirrors sale generation: `SaleValue > 0`, commission percentages in `(0, 100]`, `Bonus >= 0`; `Vgv` defaults to `SaleValue` when not provided. Editing a sale updates the values its linked `Commission` computes from, so corrections apply to already-generated commissions. The linked commission's `PaymentStatus` is recalculated after each sale update (`UpdateCommissionPaymentStatusAsync` loads the commission with its `Sale` relation).

**Pipeline Stage Management UI**:
- Three-dot menu on each column header (admin only)
- Menu options: Move left/right, Rename/alter color, Delete
- Delete disabled for mandatory stages
- Move disabled at first/last positions (**not** disabled for mandatory stages - see caveat above)
- Success/error alerts for all operations
- Optimistic UI updates for reordering

**Commission Generation Trigger & Stage Locking (GERAR COMISSÃO)**:

- **Business rule**: The "GERAR COMISSÃO" button only appears on a sale card while the sale is in the **"Assinado Caixa"** stage. Once a commission is generated (`CommissionForm` → `POST /api/commissions`), the sale is automatically moved to **"Concluído"** and the card shows the "✓ Comissão Gerada" / "✓ Venda Encerrada" badges instead of the button.
- **"Concluído" is a locked, terminal stage**:
  - It cannot be reached by manually dragging a card into it - `SalesKanban.handleDragEnd` explicitly blocks any drop where the target stage is "Concluído" and the sale isn't already there, showing a warning toast ("Gere a comissão para concluir a venda."). It is only ever set programmatically, from `handleCommissionSaved`, after `POST /api/commissions` succeeds.
  - Once a sale is in "Concluído", it cannot be dragged out to any other stage (protects sales that were legitimately completed via commission generation from being moved back by mistake).
- **Incident / root cause (2026-08-17)**: This gating logic originally used `sale.pipelineStage?.order === 2` (Assinado Caixa) / `=== 3` (Concluído). Because pipeline column order is fully admin-reorderable (see caveat under "Mandatory Sales Pipeline Stages"), a reorder shifted "Assinado Caixa" away from `order === 2`, and the "GERAR COMISSÃO" button silently stopped appearing after moving a sale there. Additionally:
  - The drag-and-drop optimistic update in `handleDragEnd` only patched `sale.pipelineStageId`, not the full `sale.pipelineStage` object, so button visibility (keyed off `pipelineStage.name`/`order`) stayed stale after a move until the next full reload.
  - There was no guard preventing a sale from being dropped directly into "Concluído" by mistake, which incorrectly flipped the "commission generated" badges without a real `Commission` record ever being created.
- **Fix applied**:
  1. Added `src/utils/pipelineStageHelpers.ts` (`normalizeStageName`, `isStageNamed`, `findStageByName`) which compares stage names case/accent/whitespace-insensitively instead of relying on `order`. `SaleCard.tsx` and `SalesKanban.tsx` now use this helper to detect "Assinado Caixa" and "Concluído".
  2. `handleDragEnd`'s optimistic update now sets both `pipelineStageId` **and** `pipelineStage` (the full target stage object) on the moved sale, so stage-dependent UI (button, badges) updates immediately and correctly.
  3. `handleDragEnd` now rejects manual drops where the target stage is "Concluído" (unless the sale is already there), so "Concluído" can only be reached via the commission-generation flow.
- **Lesson for future stage-gated behaviors** (see also the corrected guidance under "Implementation Best Practices for Special Stage Behaviors" in Lead Pipeline Management): do **not** assume `PipelineStage.order` is a stable identifier for a specific stage in any pipeline where reordering is exposed to admins for mandatory stages (currently true for both Lead and Sale pipelines - move buttons are only disabled at the first/last position, not for `isMandatory` stages). Prefer matching by normalized stage `name`, or introduce a stable backend key (e.g., a `MandatoryStageKey` enum column on `PipelineStage`) if stage names can also be renamed by admins.

**Validation Rules**:
- Sale: LeadId, CustomerId, PropertyId required; PipelineStageId required
- Pipeline Stage: Name required (max 60 chars), PipelineType required
- Stage deletion prevented if sales exist in that stage
- Stage name must be unique within organization and pipeline type
- Mandatory stages cannot be deleted

**DTOs**:
- `PublicSaleDTO`: Sale output with pipeline stage information and commission-related properties (Vgv, PropertyCommissionPercent, BrokerCommissionPercent, Bonus)
- `PrivateSaleDTO`: Sale input with PipelineStageId (replaces Status) and commission-related properties (Vgv, PropertyCommissionPercent, BrokerCommissionPercent, Bonus)
- `PipelineStageDTO`: Pipeline stage output with PipelineType field
- `CreatePipelineStageDTO`: Pipeline stage input with PipelineType (int)
- `ReorderPipelineStagesDTO`: Reorder input with OrderedStageIds and PipelineType

**Database Migration**:
- Added PipelineType column to PipelineStages table (integer, default 0)
- Updated existing lead stages to PipelineType.Lead (0)
- Added indexes for PipelineType filtering
- Added PipelineStageId column to Sales table (uuid, NOT NULL)
- Added foreign key constraint Sales -> PipelineStages
- Removed Status column from Sales table (after migration verification)
- Added commission-related columns to Sales table (Vgv, PropertyCommissionPercent, BrokerCommissionPercent, Bonus) as nullable double precision
- Made commission-related columns in Commissions table nullable for backward compatibility
- Migration: `20260808000000_AddPipelineTypeToPipelineStagesAndSalesPipeline`
- Commission data migration: SQL script at `D:\projects\database_update_move_commission_to_sale.sql`

**Implementation Notes**:
- SaleStatus enum completely removed (no backward compatibility)
- PipelineType enum makes system extensible for future pipeline types (Commission, Property, etc.)
- Sales pipeline stages seeded automatically for new organizations
- Existing sales need manual migration to correct PipelineStageId values
- Dashboard metrics temporarily disabled for sales status filtering (TODO for PipelineStageId implementation)
- Commission data migration requires executing SQL script to move data from Commissions table to Sales table
- Commission entity properties marked as obsolete but kept for backward compatibility during transition period

**Implementation History**:
- **2026-08-17**: Fixed "GERAR COMISSÃO" Button Not Appearing / Stale Stage After Drag - Replaced hardcoded `pipelineStage.order` checks with name-based matching (`src/utils/pipelineStageHelpers.ts`) for "Assinado Caixa"/"Concluído" detection, since admins can reorder mandatory Sales stages (shifting `order`); fixed `handleDragEnd` optimistic update to also refresh the full `pipelineStage` object (not just `pipelineStageId`) so stage-dependent UI updates immediately after a drag; added a guard in `handleDragEnd` preventing sales from being dropped directly into "Concluído" (only reachable via the commission-generation flow). See "Commission Generation Trigger & Stage Locking" above for details.
- **2026-09-04**: Kanban Auto-Refresh - Added a 10-second polling refresh to `SalesKanban` so cards and stages stay in sync across users. Polling is skipped while a card is being dragged.


### Campaign & Ad Analytics Dashboard

**Overview**: Dashboard for measuring lead performance by marketing campaign and advertisement. Administrators see all organization leads, while brokers see only leads assigned to or owned by them. Uses campaign/ad fields already received through the Make webhook integration (`CampaignId`, `CampaignName`, `AdId`, `AdName`, `FormId`) and the `LEAD_LOST` stage function to compute conversion and loss metrics.

**Business Rules**:
- Dashboard is available to `ADMIN` and `BROKER` users.
- `ADMIN` queries aggregate all leads in the organization.
- `BROKER` queries are always scoped server-side to the authenticated broker's `AssignedBrokerId` or `OwnerBrokerId`; client-provided scope cannot broaden access.
- Leads are grouped by `CampaignName` and `AdName` for aggregation.
- `converted` is defined as a lead with `SaleId` populated.
- `lost` is defined as a lead with `IsLost = true` (set when the lead is in a `LEAD_LOST` stage).
- Conversion rate = `converted / totalLeads * 100`.
- Filters by period (start/end date), campaign name, and ad name; name filters use case-insensitive `ILIKE`.
- Admins can filter by integration source: the options are `Integração IMOB` (leads owned by the organization integration, `OwnerBrokerId` null) plus each broker with an active integration token (`OwnerBrokerId` = token owner).
- Admins can filter by assigned broker (`AssignedBrokerId`); the options list includes all active organization brokers (`GET /api/user/brokers`).
- The integration-source and assigned-broker filters are independent and can be combined.
- Leads without `CampaignName`/`AdName` are excluded from campaign/ad aggregations.
- Lead details are paginated separately from the overview.
- The campaign, ad set, and ad aggregation sections show approximately 10 rows by default; larger result sets remain accessible through a vertical scroll.

**Entities**:
- `Lead`: Campaign and ad data stored in `CampaignId`, `CampaignName`, `AdId`, `AdName`, `FormId`. Lost tracking in `IsLost` and `LostAt`.

**API Endpoints**:
- `GET /api/campaigns-dashboard/overview` - Returns KPIs, campaign aggregation, ad aggregation. Optional admin filters: `integrationOwnerId` (token owner id, or `Guid.Empty` for the organization integration) and `assignedBrokerId` (responsible broker).
- `GET /api/campaigns-dashboard/leads` - Returns paginated lead details with the same filter contract.
- `GET /api/campaigns-dashboard/brokers` - Returns active integration-token brokers for the admin integration filter.

**Access Control**:
- `ADMIN` and `BROKER`.
- Broker access is limited to the broker's own leads, including leads received through integration tokens created by that broker.

**Frontend Components**:
- `CampaignDashboardPage` at `/administracao/campanhas`.
- `CampaignDashboardHeader` with period, campaign, and ad filters.
- `CampaignDashboardKPIGrid` for top-level metrics.
- `CampaignMetricsTable` for campaign aggregation.
- `AdMetricsTable` for ad aggregation.
- `CampaignLeadDetailsTable` remains available for future lead-detail flows; the campaign dashboard page focuses on aggregations and does not render a second lead list.

**RequiredStageTypes**:
- `LEAD_LOST` must exist and be assigned to the "Perdido" lead pipeline stage. Seed via `SQL/20260827_AddLeadLostStageType.sql`.

**Database Changes**:
- `Leads.IsLost` (boolean, NOT NULL, default false).
- `Leads.LostAt` (timestamp with time zone, nullable).
- Indexes on `CampaignName`, `AdName`, `SaleId`, `IsLost`.

**Implementation Notes**:
- No separate Campaign/Ad entities; fields remain on `Lead`.
- Make webhook should send `source` as text (`"fb"`, `"ig"`, etc.).
- Backend `MoveToStageAsync` toggles `IsLost` based on the target stage's `RequiredStageType.Code`.

### Multiple Lead Roulettes

**Overview**: Support for multiple independent lead distribution roulettes per organization, each with custom names, timeout configurations, and isolated participant sets.

**Business Rules**:
- Organizations can create multiple roulettes for lead distribution
- Each roulette has a custom textual identifier (name) for webhook integration
- Each roulette also has a stable, machine-friendly `Identifier` auto-derived from its name (`StringUtil.ToIdentifier`): accents stripped, uppercased, non-alphanumeric runs collapsed to a single underscore (e.g. "Teste Gabriel" → `TESTE_GABRIEL`). It is recomputed on create/rename and is the recommended value for webhook `rouletteIdentifier`, since it does not depend on the display name's exact casing, accents, or spacing. The roulette management screen shows it and offers a copy-to-clipboard action.
- Each roulette has independent timeout configuration (AcceptanceTimeoutMinutes)
- Each roulette has independent participant list and round-robin state
- One default roulette per organization (fallback when no identifier specified or when the identifier does not resolve to any roulette) — this applies identically regardless of whether resolution is attempted by GUID, `Identifier`, or name
- Default roulette cannot be deleted
- A non-default roulette can be deleted after its leads are distributed or accepted. Only a lead with a `Pending` assignment and no `AcceptedAt` (still awaiting broker acceptance) blocks deletion. Historical `LeadRouletteId` references are cleared before deletion; participants and rotation state are removed with the roulette.
- Roulette names must be unique (case-insensitive) per organization
- Leads are assigned to roulettes via webhook identifier (name or GUID)
- Roulette name displayed as badge (??) on lead cards in kanban

**Entities**:
- LeadRoulette: Roulette definitions with name, timeout, default flag, and organization scope
- LeadRouletteParticipant: Participant membership scoped by roulette (extended with LeadRouletteId)
- LeadRotationState: Round-robin state scoped by roulette (extended with LeadRouletteId)
- Lead: Lead records with optional LeadRouletteId (nullable for backward compatibility)

**LeadRoulette Properties**:
- Id: Unique identifier (GUID)
- Name: Custom textual identifier (max 100 chars, case-insensitive unique per org)
- Identifier: Normalized, machine-friendly identifier auto-derived from Name (e.g. `TESTE_GABRIEL`); unique per organization, recomputed on rename
- OrganizationId: Organization scope
- IsDefault: Boolean - one per organization
- AcceptanceTimeoutMinutes: Integer - timeout for lead acceptance (default 15)
- RequiresAcceptance: Boolean (default `true`) — when `false`, leads distributed through this roulette skip the accept/reject step entirely: `AssignLeadToNextBrokerAsync` creates the `LeadAssignment` already `Accepted` (no `Pending`, no `ExpiresAt`/`TimerStartsAt`, no timeout), sets `Lead.Status = Accepted` + `AcceptedAt`, and notifies via `QueueDirectIntegrationLeadNotification` instead of the acceptance-request notification. Intended for single-dedicated-broker roulettes. Configurable via `PUT /api/lead-roulettes/{id}/configuration` (`requiresAcceptance`, admin-managed — brokers cannot toggle it, same as the dispatch window) and surfaced in `LeadDistribution.tsx` as an "Exige aceite do corretor" switch that disables the timeout input when off.
- CreatedAt, UpdatedAt: Audit timestamps

**Database Constraints**:
- UQ_LeadRoulettes_Name_Organization: Unique constraint on (Name, OrganizationId) with case-insensitive collation
- UQ_LeadRoulettes_OneDefaultPerOrganization: Unique constraint on (OrganizationId, IsDefault) where IsDefault = true

**Roulette Resolution Strategy** (webhook integration):
1. If `rouletteIdentifier` is a valid GUID, search by LeadRouletteId
2. Otherwise, search by the normalized `Identifier` (e.g. `teste gabriel`, `Teste_Gabriel` and `TESTE_GABRIEL` all resolve the same roulette)
3. Otherwise, search by name (case- and accent-insensitive)
4. If not found and an explicit `RouletteIdentifier` was sent, return 400 Bad Request
5. If identifier is empty/null, or extracted from `AdName` and unresolved, use the organization's default roulette (not an error; no admin notification is sent)

**API Endpoints**:
- GET /api/lead-roulettes - List roulettes for organization (ADMIN, BROKER; brokers receive only their own participant roulettes, never the admin default)
- POST /api/lead-roulettes - Create new roulette (ADMIN, BROKER; broker-created roulettes auto-include the owner as participant)
- PATCH /api/lead-roulettes/{id} - Rename roulette (ADMIN, BROKER scoped to own roulettes)
- DELETE /api/lead-roulettes/{id} - Delete roulette (ADMIN, BROKER scoped to own roulettes; not the default; blocked only while a lead still awaits acceptance)
- PUT /api/lead-roulettes/{id}/configuration - Update timeout and participants atomically (ADMIN, BROKER scoped to own roulettes)
- GET /api/lead-distribution/participants?leadRouletteId={id} - List participants for roulette (ADMIN, BROKER scoped to own roulettes)
- POST /api/lead-distribution/participants - Add participant to roulette (requires leadRouletteId; ADMIN, BROKER scoped to own roulettes)
- PATCH /api/lead-distribution/participants/{id} - Update participant status (ADMIN, BROKER scoped to own roulettes)
- DELETE /api/lead-distribution/participants/{id} - Remove participant from roulette (ADMIN, BROKER scoped to own roulettes; owner cannot remove self)
- POST /api/integrations/leads - Create lead with rouletteIdentifier (optional, supports name or GUID). Every payload is persisted to `IntegrationLeadLogs` before processing, returns `200` with `{ status, reason }` instead of hard-failing, and triggers an admin notification only on failure (`QueueIntegrationLeadIssueNotification`).
- GET /api/integration-lead-logs - List integration ingestion logs (ADMIN only; query: `status`, `page`, `pageSize`). Organization-scoped via the tenant query filter.

**Integration Lead Logs**:
- `IntegrationLeadLog` entity (`SQL/20261026_AddIntegrationLeadLogs.sql`): raw payload, source, `IntegrationLeadLogStatus` (`Processed`, `Failed`, `ProcessedWithWarning`), error reason, optional `LeadId`, `ProcessedAt`. Indexed by `(OrganizationId, Status)` and `CreatedAt`.
- `ExternalLeadDTO` no longer uses `[Required]` data annotations — the endpoint deserializes the raw body leniently so malformed payloads are logged and reported instead of rejected by model binding.
- Frontend: `Logs de integração` page at `/administracao/integracoes/logs` (admin-only, "INTEGRAÇÕES" group) — paginated table with status filter and a drawer showing the formatted raw payload.

**Frontend Components**:
- Roulette selector with tabs/buttons for switching
- Roulette creation/rename/delete modals
- Timeout configuration card (per roulette)
- Participant list with checkboxes (per roulette)
- Atomic save button for timeout + participants together
- Loading state only in participant section (not full page)
- Roulette badge (??) on lead cards in kanban
- Statistics cards (total brokers, active, inactive)

**DTOs**:
- LeadRouletteDTO: Roulette output with all properties
- LeadRouletteCreateDTO: Create input with name
- LeadRouletteRenameDTO: Rename input with new name
- LeadRouletteConfigurationDTO: Atomic update with timeout and participant list
- PrivateLeadDTO: Extended with leadRouletteId and leadRouletteName
- ExternalLeadDTO: Extended with rouletteIdentifier (supports name or GUID)

**Validation Rules**:
- Roulette name required (max 100 characters)
- Roulette names must be unique per organization (case-insensitive)
- Cannot delete default roulette
- Cannot delete a roulette while it has a lead awaiting acceptance (`Pending` assignment without `AcceptedAt`); distributed/accepted leads do not block deletion
- AcceptanceTimeoutMinutes must be > 0
- Roulette identifier (webhook) can be name or GUID

**Access Control**:
- **Roulette Read**: ADMIN sees all organization roulettes; BROKER sees only roulettes in which they are an active participant — the administrative default roulette is never listed for brokers
- **Roulette Write** (create/update/delete): ADMIN for any organization roulette; BROKER may create and manage their own roulettes — a broker-created roulette automatically includes the owner as an active participant and the owner cannot remove themselves
- **Participant Management**: ADMIN for any roulette; BROKER may add/remove other brokers on their own participant roulettes
- **Lead Assignment**: Automatic via webhook with rouletteIdentifier; broker-owned integration tokens fall back to direct assignment to the token owner (never to the admin default roulette)

**Multi-Tenant Isolation**:
- All roulette operations scoped by OrganizationId from JWT token
- No OrganizationId accepted from request body
- Participants validated to belong to same organization
- Leads assigned only to roulettes in same organization

**Lazy Loading Prevention**:
- LeadRoulette included in LeadsRepository.GetAll() queries
- Prevents N+1 queries in kanban display
- leadRouletteName available in PrivateLeadDTO without additional API calls

**Implementation History**:
- **2026-08-19**: Multiple Lead Roulettes - Implemented multi-roulette architecture with independent timeout, participants, and rotation state per roulette; added atomic configuration save combining timeout and participant updates; added roulette badge display on lead cards; extended webhook integration to support roulette identifier resolution by name or GUID; implemented fallback to default roulette when no identifier specified (Spec: 2026-08-17-multiple-lead-roulettes)
- **2026-09-04**: Default Roulette Auto-Creation - `LeadRouletteService.ResolveByIdentifierAsync` now ensures the organization's default roulette is created if it does not yet exist when no identifier is provided.

*Reference: See D:\projects\specs\active\leads\2026-08-17-multiple-lead-roulettes.md for detailed specification*


### Property Management

**Overview**: Property and company management with typologies, images, and cloud storage integration.

**Business Rules**:
- Properties belong to companies (CompanyId is required)
- Properties can have multiple typologies (unit types like "2 Quartos", "1 Quarto (PCD)")
- Properties can have multiple images with ordering support
- Images are stored in Cloudflare R2 (S3-compatible storage)
- Image upload validation: JPEG/PNG/WebP only, max 10MB per file
- Property images have public CDN URLs for frontend access
- Soft delete for properties, typologies, and images

**Entities**:
- `Property`: Main property record with company relationship
- `PropertyTypology`: Unit type definitions with specifications
- `PropertyImage`: Image records with URLs and ordering

**Property Properties**:
- `Id`, `Name`, `CNPJ`: Basic identification
- `CompanyId`: Required foreign key to Company
- `Status`: Active/Inactive (soft delete)
- `Company`: Navigation property
- `Typologies`: Collection of PropertyTypology
- `Images`: Collection of PropertyImage

**PropertyTypology Properties**:
- `Id`, `Name`: Typology name
- `Specifications`: Additional details/fingerprint metadata
- `PropertyId`: Foreign key to Property
- `Status`: Active/Inactive

**PropertyImage Properties**:
- `Id`, `Url`: Public CDN URL
- `PropertyId`: Foreign key to Property
- `SortOrder`: Integer for display ordering
- `Status`: Active/Inactive

**Storage Configuration** (appsettings.json):
```json
"R2": {
  "AccountId": "Cloudflare account ID",
  "AccessKeyId": "R2 access key",
  "SecretAccessKey": "R2 secret key",
  "BucketName": "Bucket name",
  "PublicBaseUrl": "https://cdn.example.com",
  "MaxFileSizeBytes": 10485760  // 10MB
}
```

**API Endpoints**:
- `GET /api/properties` - List properties (ADMIN only)
- `GET /api/properties/{id}` - Get property by ID (ADMIN only)
- `POST /api/properties` - Create property (ADMIN only)
- `PUT /api/properties/{id}` - Update property (ADMIN only)
- `DELETE /api/properties/{id}` - Delete property (ADMIN only)
- `GET /api/properties/by-company-id?companyId={id}` - Get properties by company (ADMIN only)
- `POST /api/properties/{propertyId}/typologies` - Create typology (ADMIN only)
- `PUT /api/properties/{propertyId}/typologies/{typologyId}` - Update typology (ADMIN only)
- `DELETE /api/properties/{propertyId}/typologies/{typologyId}` - Delete typology (ADMIN only)
- `POST /api/properties/{propertyId}/images` - Upload image (multipart, ADMIN only)
- `DELETE /api/properties/{propertyId}/images/{imageId}` - Delete image (ADMIN only)
- `PUT /api/properties/{propertyId}/images/reorder` - Reorder images (ADMIN only)

**Access Control**:
- All Property endpoints: ADMIN only (currently commented out in production)

**Frontend Components**:
- Property list with company filtering
- Property forms (Scrollable and Wizard variants)
- Typology management interface with add/edit/delete
- PropertyImageGallery component with Ant Design Upload
- Drag-and-drop image reordering using @dnd-kit
- Image preview and delete functionality
- Form validation for required fields

**Image Storage Workflow**:
1. Frontend: User selects image file
2. Frontend: Validates file type and size
3. Frontend (Create): Stages file locally, uploads after property creation
4. Frontend (Edit): Immediate API upload with optimistic UI update
5. Backend: Validates file, uploads to R2, stores public URL in database
6. Backend: Generates unique key: `properties/{propertyId}/{guid}`
7. Frontend: Displays image using public CDN URL

**Validation Rules**:
- Property: Name and CNPJ required, valid CompanyId
- Typology: Name required (max length)
- Image: JPEG/PNG/WebP only, max 10MB, PropertyId required

**DTOs**:
- `PublicCompaniesDTO`: Company output (for property selection)
- `PrivateCompaniesDTO`: Company input
- `PropertyTypologyDTO`: Typology output
- `PrivatePropertyTypologyDTO`: Typology input
- `PropertyImageDTO`: Image output with URL

### Customer Management

**Overview**: Customer relationship management with contact information and validation.

**Business Rules**:
- Admins and Brokers can access customers (no filtering by broker)
- CPF validation required (Brazilian tax ID format)
- Email format validation when provided
- Phone number validation required
- Soft delete for customer records (Status field)
- Customers can be associated with commissions (commission data read from Sale entity)

**Entities**:
- `Customer`: Customer records with contact information

**Customer Properties**:
- `Id`: Unique identifier
- `Name`: Customer full name
- `CPF`: Brazilian tax ID (validated format)
- `Email`: Email address (optional, validated if provided)
- `PhoneNumber`: Contact phone number (required)
- `Status`: Active/Inactive (soft delete)
- `CreatedAt`, `UpdatedAt`: Audit timestamps

**API Endpoints**:
- `GET /api/customers` - List customers (ADMIN, BROKER)
- `GET /api/customers/{id}` - Get customer by ID (ADMIN, BROKER)
- `POST /api/customers` - Create customer (ADMIN, BROKER)
- `PUT /api/customers/{id}` - Update customer (ADMIN, BROKER)
- `DELETE /api/customers/{id}` - Delete customer (ADMIN, BROKER)

**Access Control**:
- **Read**: ADMIN and BROKER (brokers can access all customers)
- **Write**: ADMIN and BROKER

**Frontend Components**:
- Customer list with search functionality
- Customer form for create/edit with validation
- CPF input with formatting
- Email and phone number validation
- Customer selection in commission forms (commission data read from Sale entity)

**Validation Rules**:
- Name: Required
- CPF: Required, must match Brazilian CPF format
- Email: Optional, must be valid email format if provided
- PhoneNumber: Required, must be valid phone format
- All validations performed via FluentValidation

**DTOs**:
- Input DTO: Contains all fields except Id and timestamps
- Output DTO: Contains all fields including navigation properties if needed

### Drive Management

**Overview**: Google Drive-native file management system with organization-scoped isolation, replacing the previous database-backed model. Google Drive is the single source of truth for folder/file operations, ensuring the app and drive.google.com are always synchronized.

**Business Rules**:
- Google Drive is the authoritative source for all Drive feature data (no local mirror tables)
- Folders and files are queried directly from Google Drive API
- Organization isolation is enforced via Drive custom properties (`imobOrgId`)
- All Drive items created by the app are stamped with organization metadata
- Deleting/renaming/moving items directly on drive.google.com is immediately reflected in the app
- Download uses authenticated proxy streaming (no public links for security)
- Personal Google account authentication via OAuth user credentials with refresh token
- Multi-tenant isolation within a single Google Drive account using property-based filtering
- Duplicate-name auto-rename on upload (appends timestamp to filename)
- Folder deletion blocked if non-empty (no cascade delete)
- Circular-move prevention for folders (cannot move folder into its own descendants)

**Entities**:
- No database entities for Drive (Google Drive API is the source of truth)
- Legacy `DriveFolders`/`DriveFiles` tables left in place but unused (safe to drop in future cleanup)

**Google Drive Data Model**:
- Folders = Drive `File` resources with `mimeType = "application/vnd.google-apps.folder"`
- Files = Drive `File` resources with any other `mimeType`
- Every folder/file created by the app has `Properties["imobOrgId"] = organizationId.ToString()`
- Files additionally have `Properties["imobUploadedBy"] = userId.ToString()`
- Shared container is `GoogleDriveSettings.RootFolderId` (configured in appsettings)
- Root-level items for an org are those whose Drive `parents` contains `RootFolderId` AND whose `imobOrgId` property matches

**Services**:
- `IGoogleDriveFileSystemClient`: Google Drive API wrapper with folder/file primitives
- `GoogleDriveFileSystemClient`: Implementation using `Google.Apis.Drive.v3.DriveService`
- `GoogleDriveServiceFactory`: Factory for creating authenticated DriveService instances
- `IDriveFolderService`/`DriveFolderService`: Folder management business logic
- `IDriveFileService`/`DriveFileService`: File management business logic

**API Endpoints**:
- `GET /api/drive/folders` - List folders (ADMIN, BROKER)
- `GET /api/drive/folders/{id}` - Get folder by ID (ADMIN, BROKER)
- `POST /api/drive/folders` - Create folder (ADMIN, BROKER)
- `PUT /api/drive/folders/{id}` - Update folder (ADMIN, BROKER)
- `DELETE /api/drive/folders/{id}` - Delete folder (ADMIN, BROKER)
- `GET /api/drive/folders/search` - Search folders by name (ADMIN, BROKER)
- `GET /api/drive/files` - List files (ADMIN, BROKER)
- `GET /api/drive/files/{id}` - Get file by ID (ADMIN, BROKER)
- `POST /api/drive/files` - Upload file (ADMIN, BROKER)
- `PUT /api/drive/files/{id}` - Update file (ADMIN, BROKER)
- `DELETE /api/drive/files/{id}` - Delete file (ADMIN, BROKER)
- `GET /api/drive/files/download/{id}` - Download file (authenticated proxy, ADMIN, BROKER)
- `GET /api/drive/files/search` - Search files by name (ADMIN, BROKER)
- `GET /api/drive/files/filter` - Filter files by content type (ADMIN, BROKER)
- `GET /api/drive/files/provider` - Get storage provider (always returns `{ provider: "GoogleDrive" }`)

**Access Control**:
- **Drive Operations**: ADMIN and BROKER (both roles have full access)
- **Organization Isolation**: Users only see items tagged with their organization's `imobOrgId`

**Authentication Model**:
- Backend uses a single OAuth user credential (owner's personal Google account)
- Brokers/admins authenticate with IMOB Manager JWT (not Google OAuth)
- Google refresh token stored securely in environment-specific secret stores
- Access tokens refreshed automatically by Google SDK
- Brokers never see Google login screens or need Gmail accounts

**DTOs**:
- `DriveFolderDTO`: Folder output with string id (Google Drive file id)
- `CreateDriveFolderDTO`: Folder input with string parentFolderId
- `UpdateDriveFolderDTO`: Folder update with string parentFolderId
- `DriveFileDTO`: File output with string id and folderId
- `UpdateDriveFileDTO`: File update with string folderId

**ID Type Change**:
- All Drive IDs are now strings (Google Drive file ids) instead of GUIDs
- Frontend already treated IDs as opaque strings, so no frontend changes required
- Legacy GUID-based database tables left in place but unused

**Configuration** (appsettings.json/User Secrets):
```json
{
  "GoogleDrive": {
    "AuthMode": "OAuthUser",
    "ClientId": "google-oauth-client-id",
    "ClientSecret": "google-oauth-client-secret",
    "RefreshToken": "oauth-refresh-token",
    "RootFolderId": "google-drive-root-folder-id"
  }
}
```

**Secret Management**:
- Development: `dotnet user-secrets` stores secrets in `%APPDATA%\Microsoft\UserSecrets\<UserSecretsId>\secrets.json`
- Production: Render environment variables (e.g., `GoogleDrive__ClientId`)
- UserSecretsId in `.csproj`: `6d0e2634-a74f-42c7-ba9d-e5959e118b34`
- Secrets are not encrypted (protected by filesystem permissions)
- Never commit secrets to Git repository

**Frontend Components**:
- Drive page with folder/file browsing (Drive.tsx)
- Folder creation, rename, move, delete
- File upload with duplicate-name handling
- File download via authenticated endpoint
- Search functionality for folders and files
- Content type filtering for files
- Breadcrumb navigation
- No changes required after native rewrite (ids already treated as strings)

**Validation Rules**:
- Folder name required
- File upload: validated file type and size (max 10MB)
- Folder deletion blocked if non-empty
- Circular-move prevention for folders
- Organization ID required for all operations

**Implementation History**:
- **2026-08-12**: Google Drive Native Rewrite - Replaced database-backed model with Google Drive-native implementation; added `IGoogleDriveFileSystemClient`; rewrote services to use Drive API directly; switched IDs from GUID to string; implemented authenticated proxy downloads; added organization isolation via Drive properties; verified end-to-end with smoke test (Spec: `2026-08-12-google-drive-native-rewrite`)
- **2026-08-13**: User Secrets Configuration - Configured User Secrets for local development; removed secrets from `appsettings.Development.json`; documented secrets pattern for production deployment via Render environment variables
- **2026-08-13**: Drive UI Redesign - Removed sidebar navigation; implemented local filename filtering (no API calls); redesigned file cards with header layout (icon + name + options); added thumbnail preview via authenticated proxy; cards now square (200px height) with centered image; removed file size and extension display; removed Google native type badges; added double-click to open native Google files in new tab

*Reference: See archived specs in `D:\projects\specs/archive/google-drive/` for detailed implementation history:*
- `2026-08-12-google-drive-native-rewrite.md` - Native Google Drive implementation
- `2026-08-10-google-drive-integration.md` - Original integration spec (superseded by native rewrite)

### User Management

**Overview**: User and broker management with JWT authentication and security tracking.

**Business Rules**:
- SHA512 password hashing for security
- JWT-based authentication with 24-hour token expiration
- Role-based access control (ADMIN, BROKER)
- Security tracking (IP address, MAC address, browser detection)
- Soft delete for user records (Status field)
- User status controls login access

**Entities**:
- `User`: User records with profile types and security info

**User Properties**:
- `Id`: Unique identifier
- `Name`: User full name
- `Email`: Email address (used for login)
- `Password`: SHA512 hashed password
- `ProfileType`: ADMIN (1), BROKER (2), INTEGRATION (3, token identity only), or REGIONAL_MASTER (4)
- `Status`: Active/Inactive (controls login access)
- `PhotoUrl`: Optional public R2 URL of the user's profile photo (nullable text column; see SQL `20261014_AddPhotoUrlToUser.sql`)
- `CreatedAt`, `UpdatedAt`: Audit timestamps

**Profile Types**:
```csharp
public enum ProfileType
{
    ADMIN = 1,
    BROKER = 2,
    INTEGRATION = 3,
    REGIONAL_MASTER = 4
}
```

**JWT Configuration**:
- **Signing Algorithm**: HMAC SHA256
- **Token Expiration**: 24 hours
- **Secret Key**: Configured in Settings.cs (should use Azure Key Vault in production)
- **Claims**: Sub (User ID), Email, Name, profile_type

**Security Tracking**:
- IP address logging
- MAC address capture
- Browser/user-agent detection
- Login attempt tracking

**API Endpoints**:
- `POST /api/auth` - Authenticate user and receive JWT token (Anonymous, Email + Password only)
- `POST /api/auth/forgot-password` - Request password reset code (Anonymous, Email only)
- `POST /api/auth/reset-password` - Reset password with code (Anonymous, Email + Code + NewPassword)
- `POST /api/auth/accept-invite` - Accept first-access invite (Anonymous, `multipart/form-data`: Token + Email + Password + optional `photo` file)
- `GET /api/auth/health` - Service health check (Anonymous; returns status, environment, server date/time, and API assembly version)
- `GET /api/user` - List users (ADMIN only, currently commented out)
- `GET /api/user/{id}` - Get user by ID (ADMIN only, currently commented out)
- `POST /api/user` - Create user (ADMIN only, `multipart/form-data` with optional `photo` file, currently commented out)
- `PUT /api/user/{id}` - Update user (ADMIN only, `multipart/form-data` with optional `photo` file, currently commented out)
- `DELETE /api/user/{id}` - Delete user (ADMIN only, currently commented out)
- `POST /api/user/profile/photo` - Upload/replace the authenticated user's own profile photo (`multipart/form-data`, `photo` file field, ADMIN/BROKER)
- `DELETE /api/user/profile/photo` - Remove the authenticated user's own profile photo (ADMIN/BROKER; idempotent)

**Access Control**:
- **Authentication**: POST /api/auth (anonymous access, tenant resolved from user record)
- **User Management**: ADMIN only (most endpoints currently disabled)

**Authentication Flow**:
1. User submits email and password to `/api/auth` (no tenant slug required)
2. Backend normalizes email (case-insensitive) and searches globally for the user
3. Password hashed with SHA512 and validated against stored hash
4. User's organization is loaded from the database
5. User and organization status are validated
6. JWT token generated with organization claims (org_id, org_slug, org_name)
7. Token and organization info returned in TokensDTO
8. Subsequent requests include Bearer token in Authorization header
9. TenantContextMiddleware reads org_id from JWT to establish tenant context
10. Token validated on each request

**Email Uniqueness**:
- Email addresses are globally unique across all organizations
- Case-insensitive comparison (joao@example.com and JOAO@EXAMPLE.COM are identical)
- Enforced by database partial unique index: `UQ_Users_Email_Active` on `LOWER("Email")` WHERE `Status = true OR Password IS NULL`
- Soft-deleted users (Status=false with password set) can have their email reused in another organization
- Application-level validation in UserService prevents duplicate emails during create/update operations

**Frontend Components**:
- `AuthPageShell` shared auth layout for Login, first-access invite, and shared registration screens (see Section 8 - Authentication Screens)
- Login form with email/password (no tenant field required)
- Password recovery flow (email-only, no tenant field required)
- `UserPhotoUpload` reusable avatar component: click the avatar to open an anchored popover (Visualizar foto / Adicionar foto / Remover foto); selecting a file opens a square-crop modal (`react-easy-crop`, `aspect={1}`, canvas → JPEG `File`); JPEG/PNG/WebP up to 10MB; object URLs are revoked on cleanup/replacement
- Photo persistence: profile page replaces/removes the photo immediately via `/api/user/profile/photo` and updates `AuthContext` + localStorage; registration flows stage the cropped `File` locally and send it inside the registration `FormData`
- TopBar and profile display the photo with initials fallback when absent or on image load error
- JWT token storage and management
- Token refresh handling
- User management interface (admin, currently disabled)
- Security dashboard (future enhancement)

**Validation Rules**:
- Email: Required, valid email format, globally unique (case-insensitive)
- Password: Required, hashed with SHA512 before storage
- Name: Required
- ProfileType: Required, must be valid enum value

**DTOs**:
- `AuthenticatedDTO`: Login request (Email, Password) — no TenantSlug
- `ForgotPasswordDTO`: Password reset request (Email) — no TenantSlug
- `ResetPasswordDTO`: Password reset confirmation (Email, Code, NewPassword, ConfirmNewPassword) — no TenantSlug
- `TokensDTO`: Auth response (User: PublicUserDTO, Token: string, Tenant: TenantInfoDTO)
- `TenantInfoDTO`: Organization info (OrganizationId, OrganizationSlug, OrganizationName)
- `PublicUserDTO`: User output (excludes password)
- `PrivateUserDTO`: User input (includes password for create/update)

**Security Considerations**:
- Passwords never stored in plain text
- JWT secret should be in secure configuration (Azure Key Vault)
- CORS configured for frontend domains
- Comprehensive token validation with debug logging
- Security information logged for audit trail

### Shared Organization Registration Links

**Overview**: ADMIN and BROKER users can generate temporary, reusable registration links scoped to their organization. Each link expires one hour after its own generation, is stored as a SHA-512 hash, and remains independent from links generated later.

**API Endpoints**:
- `POST /api/organization-registration-links` - Generate or replace the caller's link (ADMIN/BROKER)
- `GET /api/organization-registration-links/current` - Read current link metadata (ADMIN/BROKER)
- `DELETE /api/organization-registration-links/current` - Revoke the caller's current link (ADMIN/BROKER)
- `GET /api/auth/organization-registration-link/{token}` - Validate a public registration link
- `POST /api/auth/register-with-organization-link` - Create and authenticate an active BROKER in the link organization

**Business Rules**:
- Organization and profile are derived server-side from the persisted link; anonymous requests cannot override them.
- Registered users are active `BROKER` accounts and the link generator is not stored as a sponsor relationship.
- The existing e-mail first-access invitation flow remains separate and unchanged.

**Security**:
- Plaintext tokens are returned only on generation and are never persisted or logged.
- Link validation checks revocation, one-hour expiration, and organization status.
- E-mail uniqueness and password hashing reuse the existing authentication rules.

**Frontend**:
- ADMIN users generate the link from the existing add-user modal, alongside the invitation action.
- Public registrations use `/cadastro-compartilhado?token={token}` and authenticate immediately after successful registration.
- The registration screen uses the shared `AuthPageShell` (same layout as Login), a single-column placeholder form, and an optional profile photo via `UserPhotoUpload`; `POST /api/auth/register-with-organization-link` consumes `multipart/form-data` with an optional `photo` file field.

### WhatsApp Instance Management & Notifications

**Overview**: Organization-scoped WhatsApp instances managed through Uazapi, used to send broker notifications when leads are assigned or created.

**Business Rules**:
- Each organization can have up to `Uazapi:MaxInstancesPerOrganization` instances (default: 1).
- Instance tokens (`UazapiToken`) are persisted in the `WhatsAppInstances` table and are never exposed in API responses.
- Lead assignment notifications resolve the token from the currently `Connected` instance for the lead's organization.
- No static instance token is used as a fallback; if no connected instance exists, the notification is skipped and logged.
- The frontend login URL for notifications is read from `Frontend:BaseUrl` (env: `Frontend__BaseUrl`).

**Entities**:
- `WhatsAppInstance`: `OrganizationId`, `Name`, `SystemName`, `UazapiInstanceId`, `UazapiToken`, `ConnectionStatus`, `ConnectedPhoneNumber`, `ProfileName`, `LastConnectedAt`, `LastStatusCheckAt`

**Connection Status**:
- `Disconnected=0`, `Connecting=1`, `Connected=2`, `Hibernated=3`

**API Endpoints** (`/api/whatsapp-instances`):
- `GET /api/whatsapp-instances` – List instances
- `GET /api/whatsapp-instances/{id}` – Get by id
- `POST /api/whatsapp-instances` – Create (calls Uazapi `/instance/create`)
- `POST /api/whatsapp-instances/{id}/connect` – Start connection and get QR code
- `GET /api/whatsapp-instances/{id}/status` – Refresh status
- `POST /api/whatsapp-instances/{id}/disconnect` – Disconnect
- `DELETE /api/whatsapp-instances/{id}` – Delete

**Notification Message**:
Default new-lead WhatsApp text sent to the assigned broker:
```
🚀 Olá {brokerName}, chegou um novo lead para você.

Nome: {leadName}

Você tem {acceptTimeoutMinutes} minutos para aceitá-lo antes dele ir para o próximo da roleta!
Aceite agora: {Frontend:BaseUrl}/leads/aceite/{leadId}
```
- `{acceptTimeoutMinutes}` vem de `LeadRoulette.AcceptanceTimeoutMinutes` (default 30); a linha do prazo é omitida em atribuições manuais (sem deadline).

**Lead Acceptance Screen** (`/leads/aceite/{leadId}`):
Standalone, mobile-first page (no `MainLayout`) opened from the notification link. Requires authentication — unauthenticated users are redirected to `/login?redirect=<path>` and return to the screen after logging in. `GET /api/leads/{id}` already returns masked data (`contactInfoRestricted`) for brokers who haven't accepted, so the page resolves its state from that single call:
- `awaiting` (`contactInfoRestricted` and not decided): generic "aceite o lead para ver os dados" screen with the acceptance SLA countdown and **Aceitar** (`POST /api/leads/{id}/accept`) / **Não aceitar** (`POST /api/leads/{id}/reject`, confirmed) buttons.
- `accepted` (data unmasked + `acceptedAt`): contact summary (name, phone, email, source) plus campaign/roulette info (`campaignName`, `adSetName`, `adName`, `leadRouletteName`, `sourceRaw`), with actions: copy client data to clipboard, open `wa.me` chat with the lead's phone, and go to `/leads/kanban`.
- `expired` (`expiresAt` in the past), `unavailable` (`isLost`/`saleId`/already decided), `notFound` (404/invalid GUID) and `forbidden` (403 — not the assigned broker) show explanatory messages with a pipeline shortcut.

**Configuration**:
- `Uazapi:Enabled` (env: `Uazapi__Enabled`) – Enable Uazapi notifications
- `Uazapi:BaseUrl` (env: `Uazapi__BaseUrl`) – Uazapi API base URL
- `Uazapi:AdminToken` (env: `Uazapi__AdminToken`) – Admin token for instance creation
- `Uazapi:MaxInstancesPerOrganization` (env: `Uazapi__MaxInstancesPerOrganization`)
- `Uazapi:SystemName` (env: `Uazapi__SystemName`)
- `Uazapi:TimeoutSeconds` (env: `Uazapi__TimeoutSeconds`)
- `Frontend:BaseUrl` (env: `Frontend__BaseUrl`) – Used to build the lead-acceptance deep link in notifications (`/leads/aceite/{leadId}`)

**Access Control**:
- **WhatsApp Instance Management**: ADMIN only
- **Notifications**: Triggered automatically on lead assignment/reassignment

---

## Section 10: Configuration & Secret Management

### Environment Variables (Current Pattern - 2026-08-31)

**Purpose**: Keep sensitive configuration values (connection strings, API keys, OAuth tokens) out of Git repository while maintaining local development workflow.

**Current Development Setup**:
- **Database**: Neon NonProd (PostgreSQL)
- **Host**: ep-damp-queen-apwm2v8e-pooler.c-7.us-east-1.aws.neon.tech
- **Database**: neondb
- **Environment Variable**: `PORTALHUB_CONNECTION_STRING`

**Quick Setup Scripts**:

**Windows PowerShell**:
```powershell
# Run setup script to configure environment
.\tools/setup-dev-env.ps1

# Then run the application
dotnet run
# or with watch mode
dotnet watch run
```

**Linux/Mac**:
```bash
# Run setup script to configure environment
source ./tools/setup-dev-env.sh

# Then run the application
dotnet run
# or with watch mode
dotnet watch run
```

**Manual Configuration**:
```powershell
# Windows PowerShell
$env:PORTALHUB_CONNECTION_STRING = "Host=<neon-host>; Database=neondb; Username=neondb_owner; Password=<password>; SSL Mode=VerifyFull; Channel Binding=Require;"
```

```bash
# Linux/Mac
export PORTALHUB_CONNECTION_STRING="Host=<neon-host>; Database=neondb; Username=neondb_owner; Password=<password>; SSL Mode=VerifyFull; Channel Binding=Require;"
```

**Secret Exposure Policy — NON-NEGOTIABLE**:

Credentials, connection strings, passwords, tokens, API keys and any other
secret MUST NEVER be committed to any git repository — including
documentation files (SPEC.md, README, docs/, specs/, AGENTS.md), config
files (appsettings*.json), scripts, or code comments. This rule is absolute;
a single violation requires immediate credential rotation.

- **Allowed locations for real values**: environment variables, .NET user
  secrets, `.env` files covered by `.gitignore`, and provider dashboards
  (Render, Vercel, Neon, R2, Uazapi, Google, SMTP).
- **Documentation and examples MUST use placeholders** (`<password>`,
  `your_token`, `Host=<host>`) — never real values, not even "for reference".
- **Before every commit**, verify no secret is staged, e.g.:
  `git diff --cached | grep -inE "password=|npg_|secret|token|apikey|api_key"`
  plus a repo-wide scan for known secret patterns.
- **GitHub push protection / secret scanning must stay enabled** on all
  repositories; never bypass or disable it.
- **If a secret is ever committed**: rotate the credential immediately —
  git history preserves it even after the file is sanitized — then clean the
  file and, when required, rewrite history. Incident of 2026-12-02: a Neon
  connection string with its password was committed to `SPEC.md` and flagged
  by Neon; passwords were rotated and the spec sanitized.

**Configuration Loading Order** (ASP.NET Core):
1. appsettings.json (empty/null for sensitive values)
2. appsettings.Development.json (empty/null for sensitive values)
3. Environment variables (primary source for secrets)
4. Command-line arguments

**Environment Variables Reference**:
```
# Database (Required)
PORTALHUB_CONNECTION_STRING=Host=...;Database=...;Username=...;Password=...;SSL Mode=VerifyFull;Channel Binding=Require;

# Uazapi (Optional - WhatsApp notifications)
Uazapi__Enabled=true
Uazapi__BaseUrl=https://free.uazapi.com
Uazapi__AdminToken=your_admin_token
Uazapi__MaxInstancesPerOrganization=1
Uazapi__SystemName=IMOB Manager
Uazapi__TimeoutSeconds=30

# R2 (Optional - Cloudflare storage)
R2__AccountId=your_account_id
R2__AccessKeyId=your_access_key_id
R2__SecretAccessKey=your_secret_access_key
R2__BucketName=your_bucket_name
R2__PublicBaseUrl=https://your-public-url.com

# Google Drive (Optional)
GoogleDrive__AuthMode=OAuthUser
GoogleDrive__ClientId=your_client_id
GoogleDrive__ClientSecret=your_client_secret
GoogleDrive__RefreshToken=your_refresh_token
GoogleDrive__RootFolderId=your_root_folder_id

# SMTP (Optional - Email)
Smtp__Enabled=true
Smtp__Host=smtp.gmail.com
Smtp__Port=587
Smtp__UseStartTls=true
Smtp__User=your_email@gmail.com
Smtp__Password=your_app_password
Smtp__FromAddress=your_email@gmail.com
Smtp__FromName=IMOB Manager

# Frontend (Optional)
Frontend__BaseUrl=https://your-frontend-url.com

# Lead expiration / roulette reassignment (Optional)
LeadExpiration__EnableAutoExpiration=false
LeadExpiration__CheckIntervalSeconds=60
LeadExpiration__MaxBatchSize=100
LeadExpiration__MaxReassignmentAgeHours=24
LeadExpiration__PauseStartLocalTime=20:45:00
LeadExpiration__PauseEndLocalTime=07:55:00
```

**Lead expiration variables**:
- `LeadExpiration__EnableAutoExpiration`: enables the background worker that redistributes expired pending roulette assignments. Keep `false` unless automatic reassignment is intentionally enabled.
- `LeadExpiration__CheckIntervalSeconds`: interval between worker scans.
- `LeadExpiration__MaxBatchSize`: maximum number of eligible assignments processed per scan.
- `LeadExpiration__MaxReassignmentAgeHours`: maximum age of an expired assignment eligible for redistribution. Older historical assignments are ignored to prevent replaying old leads and sending unexpected notifications.
- Night pause is enabled by default for the current Brazil operation (`America/Sao_Paulo`); no environment variable is required. If the system expands internationally, expose the enable flag and time zone as deployment configuration at that point.
- `LeadExpiration__PauseStartLocalTime`: local time when the pause begins (default `20:45:00`).
- `LeadExpiration__PauseEndLocalTime`: local time when the timer resumes (default `07:55:00`).
- `LeadExpiration__TimeZoneId`: time zone used for the pause schedule (default `America/Sao_Paulo`).

**Security Considerations**:
- Never commit environment variables or secrets to Git repository
- Use `.env.example` as template for required variables
- Rotate credentials if accidentally exposed
- For production, use dedicated secret manager (Azure Key Vault, AWS Secrets Manager)
- Connection strings are environment-specific and should never be in version control

**Code Integration**:
```csharp
// ServiceExtensions.cs - automatic environment variable loading
var connectionString = configuration.GetConnectionString("portalhub_connection_string");
if (string.IsNullOrWhiteSpace(connectionString))
{
    connectionString = Environment.GetEnvironmentVariable("PORTALHUB_CONNECTION_STRING");
}

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException("No connection string configured. Provide ConnectionStrings:portalhub_connection_string or set the PORTALHUB_CONNECTION_STRING environment variable.");
}
```

**Current Secret Keys**:
- PORTALHUB_CONNECTION_STRING (PostgreSQL/Neon - Required)
- Uazapi__AdminToken (WhatsApp instance creation)
- R2__AccessKeyId, R2__SecretAccessKey (Cloudflare R2)
- GoogleDrive__ClientSecret, GoogleDrive__RefreshToken (Google Drive OAuth)
- Smtp__Password (Email)

---

## Section 10.1: Git Branches & Development Workflow

### Branch Strategy

**Production Branches**:
- **`master`** (Backend API): Production-ready code
  - Repository: `https://github.com/ArthurViegas/imob-manager.git`
  - Only merged from `develop` after testing
  - Protected branch - requires review

- **`main`** (Frontend UI): Production-ready code
  - Repository: `https://github.com/ArthurViegas/imob-manager-front.git`
  - Only merged from `develop` after testing
  - Protected branch - requires review

**Development Branches**:
- **`develop`** (Both repositories): Active development branch
  - Backend: `https://github.com/ArthurViegas/imob-manager/tree/develop`
  - Frontend: `https://github.com/ArthurViegas/imob-manager-front/tree/develop`
  - **`develop` is also the NonProd branch/environment** for both repositories.
  - Render (backend) and Vercel (frontend) NonProd deployments follow `origin/develop`.
  - **Always work on `develop` branch for new features and NonProd validation.**
  - Merged to `master`/`main` when ready for production.

### Development Workflow

1. **Create Feature Branch** (optional, from `develop`):
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**:
   - Commit frequently with semantic messages
   - Follow commit strategy from Section 2

3. **Push to Develop**:
   ```bash
   git push origin develop
   # or if using feature branch
   git push origin feature/your-feature-name
   git checkout develop
   git merge feature/your-feature-name
   git push origin develop
   ```

4. **Testing & Verification**:
   - Test on `develop` branch
   - Verify all acceptance criteria met
   - Run build and tests

5. **Merge to Production**:
   ```bash
   # When ready for production
   git checkout master  # or main for frontend
   git pull origin master
   git merge develop
   git push origin master
   ```

### Production Deployment Workflow

The production deploy is triggered by merging `develop` into the production branch through a descriptive Pull Request (PR/MR). Each platform watches its production branch and redeploys automatically.

### Application Versioning Policy

- The runtime version displayed in the Sidebar comes from `GET /api/auth/health`, which reports the backend assembly version. Set the release version explicitly in `imob-manager/imob-manager.csproj` (`<Version>`). The `Version` field at the top of this file is the specification version, not the application version.
- Every new deployable release must use Semantic Versioning and bump the application version **before building/merging/deploying**, so the deployed artifact reports the release version.
- Choose the bump by impact, not file count: `PATCH` for fixes and small UI/polish changes; `MINOR` for backward-compatible features or workflow enhancements; `MAJOR` for breaking API/data contracts or incompatible behavior.
- A published application version is immutable: it identifies one exact release artifact and must never receive additional functional commits. If `develop` contains commits not yet present in production and its declared version is already deployed in production, bump the application version before publishing `develop` to `nonprod`.
- Before publishing `develop` to `nonprod`, compare `origin/develop` with the production branches (`origin/master` for backend and `origin/main` for frontend). If the declared application version equals the version currently deployed in production but the branch content differs, treat that as a versioning failure and bump both applications first.
- Backend and frontend release versions must stay aligned for a shared release. Update `imob-manager/imob-manager.csproj` (`<Version>`, `<AssemblyVersion>`, `<FileVersion>`, `<InformationalVersion>`) and `imob-manager-front/package.json` + `package-lock.json` in the same release.
- `develop` is the integration and NonProd deployment branch. `master` (backend) / `main` (frontend) are the production branches. There is no separate `nonprod` release branch in the deployment flow; NonProd always follows `origin/develop`.
- Never reuse or overwrite a version that already exists in production. If new work lands on `develop` after a version was deployed, the next `nonprod`/production release must use the next SemVer number.
- After deployment, verify `/api/auth/health` and the Sidebar report the expected version, and record the version/impact in the release PR and Implementation History. A version change made only after deployment requires a subsequent build/deploy to appear in the running system.

**Frontend - Vercel**:
- Production branch: `main`
- Source: `https://github.com/ArthurViegas/imob-manager-front.git`
- Steps:
  1. Open `https://github.com/ArthurViegas/imob-manager-front/pulls`
  2. Click **New Pull Request**
  3. Base: `main` ← Compare: `develop`
  4. Fill title and description with the changes being promoted
  5. Click **Create pull request**
  6. After review, click **Merge pull request**
  7. Vercel redeploys `main` automatically

**Backend - Render**:
- Production branch: `master`
- Source: `https://github.com/ArthurViegas/imob-manager.git`
- Steps:
  1. Open `https://github.com/ArthurViegas/imob-manager/pulls`
  2. Click **New Pull Request**
  3. Base: `master` ← Compare: `develop`
  4. Fill title and description with the changes being promoted
  5. Click **Create pull request**
  6. After review, click **Merge pull request**
  7. Render redeploys `master` automatically

**PR/MR Description Template**:
```
## Deploy to Production

**Source branch:** `develop`
**Target branch:** `main` / `master`
**Application version:** `X.Y.Z`
**Version impact:** `PATCH` / `MINOR` / `MAJOR` — reason

### Changes included
- [List the main commits / features / fixes]

### Verification
- [ ] Builds passing
- [ ] Tests passing
- [ ] Non-prod smoke test completed

### Deployment impact
- Frontend: Vercel auto-deploy on merge
- Backend: Render auto-deploy on merge
```

### Current Development Status (2026-09-04)

**Active Development**:
- **Database**: Neon NonProd (PostgreSQL)
- **Branch**: `develop` (both API and UI)
- **Environment**: Development/NonProduction
- **Connection String**: Via `PORTALHUB_CONNECTION_STRING` environment variable

**Setup Instructions**:
1. Clone repository
2. Checkout `develop` branch: `git checkout develop`
3. Run setup script: `.\tools/setup-dev-env.ps1` (Windows) or `source ./tools/setup-dev-env.sh` (Linux/Mac)
4. Start development: `dotnet run` (API) or `npm run dev` (UI)

---

## Section 11: Integration Points

### Frontend-Backend Communication

**API Base URL**: Configured in environment variables
**Authentication**: Bearer token in Authorization header
**Content Type**: application/json
**Error Handling**: Standard HTTP status codes with error messages

### Data Transformation Rules

**Dates**:
- Backend: DateTime (UTC)
- Frontend: ISO string
- Display: Formatted based on user locale

**Numbers**:
- Backend: decimal/double
- Frontend: number
- Display: Formatted with currency/percentage as needed

**Enums**:
- Backend: C# enums
- Frontend: TypeScript enums
- Display: Localized labels

**Booleans**:
- Backend: bool
- Frontend: boolean
- Display: Yes/No or icons

### API Contracts

**Standard Response Format**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "errors": [ ... ]  // Validation errors
}
```

**Error Response Format**:
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

---

## Appendix A: File Structure

### Backend Structure
```
imob-manager/
├── Controllers/          # API endpoints
├── Services/            # Business logic
├── Repository/          # Data access interfaces
├── Data/                # Database entities
├── DTO/                 # Data transfer objects
├── Enumerator/          # Enums
├── Middleware/          # Request/response processing
├── Extensions/          # Service configuration
├── Persistence/         # Database context
└── Utils/               # Helper utilities
```

### Frontend Structure
```
imob-manager-front/
├── src/
│   ├── App/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Route-level pages
│   │   ├── services/    # API services
│   │   └── types/       # TypeScript types
│   └── ...
```

---

## Appendix B: Common Patterns

### Repository Pattern Example

```csharp
public interface IEntityRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(int id);
    Task<List<T>> GetAllAsync();
    Task<T> CreateAsync(T entity);
    Task<T> UpdateAsync(T entity);
    Task DeleteAsync(int id);
}
```

### Service Pattern Example

```csharp
public interface IEntityService
{
    Task<EntityDTO> GetByIdAsync(int id);
    Task<List<EntityDTO>> GetAllAsync();
    Task<EntityDTO> CreateAsync(CreateEntityDTO dto);
    Task<EntityDTO> UpdateAsync(int id, UpdateEntityDTO dto);
    Task DeleteAsync(int id);
}
```

### Controller Pattern Example

```csharp
[ApiController]
[Route("api/[controller]")]
public class EntitiesController : ControllerBase
{
    private readonly IEntityService _service;

    public EntitiesController(IEntityService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(result);
    }
}
```

---

**End of SPEC.md**

For implementation spec templates, see `D:\projects\specs/templates/`
For SDD workflow details, see `D:\projects\specs/SDD_PROCESS.md`

---

## Integration Token Management (v1.7.0 - 2026-09-10)

**Overview**: Redesigned integration authentication with version-based token revocation. Each organization has a single active integration token that can be regenerated, immediately invalidating the previous token.

### Backend Implementation

**New Components**:
1. **IntegrationTokenMetadata Entity**: Stores organization-scoped metadata (version, generation timestamp, admin user)
2. **IntegrationTokenMetadataRepository**: Manages metadata persistence with atomic version increment
3. **IntegrationTokenRequirement & IntegrationTokenHandler**: Custom ASP.NET Core authorization handler for token version validation
4. **New Endpoints**:
   - `POST /api/auth/integration-token/generate`: Generate new token (admin-only)
   - `GET /api/auth/integration-token`: Retrieve token metadata without plaintext (admin-only)

**Key Behaviors**:
- Token is generated as a JWT with `token_version` claim matching the current metadata version
- Token does not expire (100-year expiration as per project JWT constraints)
- Plaintext token is never persisted; only metadata is stored
- Generating a new token increments the version, immediately invalidating all previous tokens
- Token validation checks both signature and version; stale versions return 403 Forbidden
- Organization isolation enforced: tokens from org A cannot access org B resources

**Database Schema**:
```sql
CREATE TABLE "IntegrationTokenMetadata" (
    "Id" UUID PRIMARY KEY,
    "OrganizationId" UUID NOT NULL UNIQUE,
    "Version" INTEGER NOT NULL DEFAULT 1,
    "GeneratedByUserId" UUID NOT NULL,
    "GeneratedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
    "CreatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
    "UpdatedAt" TIMESTAMP WITH TIME ZONE,
    CONSTRAINT "FK_IntegrationTokenMetadata_Organizations_OrganizationId" 
        FOREIGN KEY ("OrganizationId") REFERENCES "Organizations"("Id") ON DELETE RESTRICT,
    CONSTRAINT "FK_IntegrationTokenMetadata_Users_GeneratedByUserId" 
        FOREIGN KEY ("GeneratedByUserId") REFERENCES "Users"("Id") ON DELETE RESTRICT
);
```

**Manual SQL**: `SQL/20260910_AddIntegrationTokenMetadata.sql`

### Frontend Implementation

**New Components**:
1. **Integration Management Page** (`/administracao/integracao`): Page for admin and broker token management
2. **Integration Service**: API client for token generation and metadata retrieval
3. **Webhook Documentation**: Complete endpoint documentation with payload examples and field descriptions

**Key Features**:
- Generate new token with confirmation dialog warning about invalidation
- Display plaintext token once after generation with copy-to-clipboard (with fallback for older browsers)
- Show current token metadata (version, generation time, admin who generated it)
- Complete webhook documentation including:
  - Endpoint URL (derived from API configuration)
  - Authentication header format
  - JSON payload example
  - Field descriptions (required vs optional)
  - Response codes (200, 400, 401, 403)
- Theme-aware UI (dark/light mode support)

**Configuration**:
- API base URL extracted to `src/config/apiConfig.ts` for reuse
- Webhook URL derived from API configuration automatically

### Deployment Impact

**Breaking Change**: The old fixed integration token (if any) will stop working after deployment because:
1. Old token lacks the `token_version` claim
2. New authorization handler validates `token_version` against database metadata
3. No metadata exists for the old token, so validation fails with 403

**Migration Path**:
1. Deploy new backend
2. Admin generates new token via `/administracao/integracao`
3. Admin updates integration in Make/n8n/Zapier with new token
4. Integration resumes working

### Files Modified

**Backend**:
- `Data/Entities/IntegrationTokenMetadata.cs` (new)
- `Repository/IntegrationTokenMetadataRepository/` (new interface and implementation)
- `Authorization/IntegrationTokenRequirement.cs` (new)
- `Authorization/IntegrationTokenHandler.cs` (new)
- `Services/Auth/AuthService.cs` (added `GenerateIntegrationTokenV2Async`, `GetIntegrationTokenInfoAsync`)
- `Services/Auth/IAuthService.cs` (added new method signatures)
- `Controllers/AuthController.cs` (added `/integration-token/generate` and `/integration-token` endpoints)
- `Controllers/IntegrationController.cs` (added `[Authorize(Policy = "IntegrationToken")]`)
- `Extensions/ServiceExtensions.cs` (registered repository, handler, and policy)
- `Persistence/AppDbContext.cs` (added DbSet and entity configuration)
- `DTO/IntegrationTokenGenerateResponseDTO.cs` (new)
- `DTO/IntegrationTokenInfoDTO.cs` (new)
- `Repository/UserRepository/UserRepository.cs` (improved `UpdateIgnoreFiltersAsync` to not mask BusinessException)
- `SQL/20260910_AddIntegrationTokenMetadata.sql` (new manual migration)

**Frontend**:
- `src/config/apiConfig.ts` (new, exports `API_BASE_URL` and `getWebhookUrl()`)
- `src/services/api.ts` (updated to use `API_BASE_URL`)
- `src/services/integrationService.ts` (new)
- `src/types/integration.ts` (new)
- `src/App/pages/Management/Integration.tsx` (new)
- `src/Routes/AppRoutes.tsx` (added `/administracao/integracao` route)

---

## External Lead Integration & Campaign Dashboard

**Overview**: The `POST /api/integrations/leads` endpoint receives external leads from Make/n8n/Zapier and maps optional marketing fields (`CampaignId`, `CampaignName`, `AdSetId`, `AdSetName`, `AdId`, `AdName`, `FormId`) directly to the `Lead` entity as plain strings. It also resolves the lead roulette from an explicit `RouletteIdentifier` or from the `|| <identifier>` suffix embedded in `AdName`. An unresolved identifier — explicit or extracted — falls back to the organization's default roulette so the lead is still distributed to an active broker; this is expected behavior, recorded as `ProcessedWithWarning` in `IntegrationLeadLogs` without triggering admin notifications.

**Key Behaviors**:
- `RouletteIdentifier` has priority over `AdName` extraction.
- `AdName` may contain `|| 115`, `|| NomeDaRoleta`, or `| ANDREI`; the text after the last pipe delimiter is used as the roulette identifier. When there is no pipe, an `AdName` that exactly matches a roulette name or identifier is also resolved.
- Unresolved roulette identifiers (explicit or extracted) fall back to the organization's default roulette; no error is returned and no WhatsApp notification is sent — the mismatch is recorded only in the integration log.
- The campaign dashboard (`/api/campaigns-dashboard`) aggregates leads by `Campaign > AdSet > Ad` and is ADMIN-only.
- `ExternalLeadDTO` also accepts optional lead profile/qualification fields — `notes`, `gender`, `birthDate`, `city`, `monthlyIncome`, `employmentType` — mapped onto the same `Lead` columns used by manual creation/edit. An invalid individual value (negative `monthlyIncome`, future `birthDate`, or a string over 500 characters) is dropped/truncated with a logged warning instead of failing the request; the request only fails outright when no usable contact information is present. `city`, `employmentType`, and `gender` use the same closed catalogs as the manual lead form (`CITY_OPTIONS`, `EMPLOYMENT_TYPE_OPTIONS`, `GENDER_OPTIONS` in `leadConstants.ts`) — integrations must send only the canonical codes listed in `docs/EXTERNAL_LEAD_INTEGRATION.md`; out-of-catalog values are stored as received but do not match form options or dashboard groupings. `leadOrigin` is intentionally not accepted here — it stays derived from `source` via `LeadOriginResolver`. `vgv`, `analysisNotes`, `brokerName`, `cca`, `builderName`, and `projectName` are intentionally excluded from this contract: they are internal analysis/assignment/linkage fields with no safe external-write use case (values sent are preserved only in the raw integration log, never written to the `Lead`). (Spec: `specs/active/leads/2026-11-13-external-lead-enrichment-fields.md`)

**Deployment Note**: New `Lead` columns (`AdSetId`, `AdSetName`) are added via the manual SQL script `SQL/20260828_AddAdSetFieldsToLead.sql`. The lead enrichment fields above reuse pre-existing `Lead` columns — no new migration required.

---

## Commercial Funnel (Funil Comercial)

**Overview**: The `/dashboard/management` endpoint returns a `corporateFunnel` collection used by the `DashboardFunnel` component on the **Management Dashboard**. The analytic chart displays cumulative milestone totals: how many leads in the selected cohort reached each recognized stage, regardless of their current stage.

**Key Behaviors**:
- The funnel shows only `PipelineType.Lead` stages, matching the lead kanban.
- `PipelineType.Sale` stages (e.g., sales/vendas) are excluded from the funnel.
- Counts use the persisted milestone fields (`AcceptedAt`, `IsQualified`,
  `SentToAnalysisAt`, `VisitDoneAt`, `ClosingDoneAt`, and `SaleId`) instead of
  the current `PipelineStageId`, so a lead remains counted in every milestone
  it has reached.
- The `LEAD_ENTRY` label is rendered as `Novo Lead` in the chart only; the
  configured pipeline-stage name remains unchanged elsewhere.
- Only stages with a recognized `RequiredStageType` milestone are rendered.
- Counts are scoped to the selected organization, broker, and `Lead.CreatedAt`
  cohort. Percentages use the `LEAD_ENTRY` total as their denominator.
- Funnel milestone snapshots are cached per API instance and shared across the
  whole organization: the cache key is `organization + CreatedAt cohort`
  only (not per broker), so the admin dashboard and every broker's dashboard
  for the same org/period reuse one cached lead set instead of one each. Broker
  filtering is applied in-memory when building the response, not when
  loading/refreshing the cache.
- The first request performs a full projection; later refreshes query only
  leads created or updated after the cached cutoff, with a small overlap
  margin subtracted from the stored cutoff so a lead whose `UpdatedAt` became
  visible to the read slightly after it was stamped is still re-checked on
  the next refresh instead of being silently skipped. The snapshot has a
  five-minute automatic refresh interval, a manual force-refresh path, and a
  25-hour safety expiry (full rebuild) to absorb drift from writes that
  bypass the normal update path (e.g. direct SQL scripts).
- The recognized-stage catalog for an organization is cached separately for
  10 minutes (pipeline stages rarely change), avoiding a stage-catalog query
  on every funnel request even when the lead snapshot itself is served from
  cache.
- `NoResponseCount`/`StoppedRespondingCount` per milestone only count leads
  currently sitting in that exact pipeline stage (response markers stay
  attached to the lead's current operational stage, not to every milestone
  it has historically reached), matching the existing response-status rules.
- The response includes `corporateFunnelCache.updatedAt` (or
  `leadFunnelCache.updatedAt` for the broker dashboard) so the UI can show data
  freshness. The cache is intentionally in-memory and does not require Redis.

---

## Funnel Relationship Analytics (Relações do Funil)

**Overview**: `GET /api/dashboard/analytics/funnel-relationships` returns the 15 stage-to-stage ratios of the commercial funnel ("X para 1" — how many source-stage leads are needed to produce one result in the destination stage). Rendered as grouped KPI cards (`DashboardFunnelRelationshipGrid`) on the existing Analítico dashboards (Management and Broker), positioned between the main KPI grid and the funnel/performance row — no new route or menu.

**Stage semantics** (cohort = leads created in the selected period, org/broker-scoped):
- `LEAD` → lead created (`CreatedAt`)
- `VISITA` → visit completed (`VisitDoneAt`)
- `DOC` → sent to analysis (`SentToAnalysisAt`, "Em Análise")
- `APROVADO` → closing visit scheduled (`ClosingDate`)
- `FECHAMENTO` → closing visit done (`ClosingDoneAt`)
- `VENDA` → lead with a linked `Sale`

**Rules**:
- Ratio = source count / destination count; integers render without decimals (`35`), non-integers with two Brazilian decimals (`12,50`); `--` when destination count is zero.
- Response markers are not pipeline stages or funnel relationships. `NO_RESPONSE` and `STOPPED_RESPONDING` remain attached to the lead's current operational stage and are segmented in the corporate funnel chart.
- A lead marked `NO_RESPONSE` or `STOPPED_RESPONDING` can be reactivated from lead management screens by clearing only `ResponseStatus` and response metadata; its current `PipelineStageId` and position remain unchanged. The backend enforces ownership/admin authorization and rejects reactivation for leads that already generated a sale.
- The business rule is explained once via an `(i)` info icon `Tooltip` next to the section title — never repeated inside each card.
- Layout: LEAD group spans full width (5 cards); the remaining source groups use a compact 2-column grid on desktop/tablet and a single column on mobile.

---

## Recent Changes (v1.7.0 - 2026-10-21)

### Automatic commission generation

**Backend** (`imob-manager`):
1. Sale generation now validates commission inputs and creates the linked commission atomically with the sale and lead conversion.
2. The generated commission starts as `PaymentStatus.Pending` and uses the sale's broker, customer, property, and organization.

**Frontend** (`imob-manager-front`):
1. The existing sale-generation form continues to provide the commission percentages and optional bonus; no second commission action is required for the initial commission.

**Version impact:** `MINOR` — backward-compatible sale workflow enhancement (application version `1.6.2` → `1.7.0`).

---

## Recent Changes (v1.6.2 - 2026-10-21)

### Broker sales and customer access isolation

**Backend** (`imob-manager`):
1. Enforced broker ownership for sales reads, details, status changes, creation, sale generation, commission generation, and exports.
2. Restricted customer CRUD endpoints to admins while preserving the entity for internal metrics and sale/commission relationships.

**Frontend** (`imob-manager-front`):
1. Added defensive broker filtering to the Sales Kanban.
2. Removed the standalone Customers menu and route for all profiles.

**Version impact:** `PATCH` — security and access-control correction (application version `1.6.1` → `1.6.2`).

---

## Recent Changes (v1.6.1 - 2026-10-21)

### Expired assignment replay protection

**Backend** (`imob-manager`):
1. Added `LeadExpiration__MaxReassignmentAgeHours`, defaulting to `24`.
2. Automatic redistribution now ignores historical expired assignments outside the configured window, preventing old leads from being reassigned and notifying brokers after a production restart or backlog replay.
3. Documented all `LeadExpiration__*` environment variables and their operational impact.

**Version impact:** `PATCH` — production safety fix for automatic lead expiration (application version `1.6.0` → `1.6.1`).

---

## Recent Changes (v1.6.0 - 2026-10-16)

### Broker campaign dashboard access

**Backend** (`imob-manager`):
1. Allowed `ADMIN` and `BROKER` access to the campaign dashboard endpoints.
2. Kept organization isolation and scoped broker requests to leads where the authenticated broker is `AssignedBrokerId` or `OwnerBrokerId`.
3. Integration tokens created by a broker already assign incoming leads to that broker; those leads are now included in the broker's campaign analytics.

**Frontend** (`imob-manager-front`):
1. Exposed `/administracao/campanhas` to brokers in the sidebar and route guard.
2. Added the admin-only broker filter, populated only with brokers who have active integration tokens.
3. Preserved the existing campaign filters and tables for both profiles.

**Version impact:** `MINOR` — backward-compatible broker campaign analytics access (application version `1.5.0` → `1.6.0`).

---

## Recent Changes (v1.5.0 - 2026-10-16)

### Lead response status and funnel breakdown

**Backend** (`imob-manager`):
1. Persisted `ResponseStatus`, `ResponseNotes`, `ResponseMarkedAt`, and `ResponseMarkedById` on `Lead`; added `PATCH /api/leads/{id}/response-status`.
2. Removed response-only stages from new organization seeding and grouped `NONE`/`NO_RESPONSE`/`STOPPED_RESPONDING` funnel counts by current `PipelineStageId`.
3. Added production SQL for the additive schema and transactional legacy-stage correction/removal.

**Frontend** (`imob-manager-front`):
1. Added the lead-card quick response action, contextual `Sem resposta`/`Parou de responder` flows, confirmation/loading feedback, and per-column response filters beside **Order by**.
2. Updated `DashboardFunnel` to render response-status segments inside each stage total and added `SEM RESPOSTA`/`PARARAM DE RESPONDER` summary cards.

**Version impact:** `MINOR` — backward-compatible lead workflow and analytics enhancement (application version `1.4.0` → `1.5.0`).

---

## Recent Changes (v1.4.0 - 2026-10-16)

### Funnel Relationship KPIs & dashboard polish

**Backend** (`imob-manager`):
1. `DashboardMetricsService.GetFunnelRelationshipAnalyticsAsync` + `GET /api/dashboard/analytics/funnel-relationships` — org-isolated, broker-scoped, computed from existing `Lead` timestamps and `Sale` linkage (no new table/migration).
2. Corporate funnel excludes the `LEAD_STOPPED_RESPONDING` stage from the rendered stage list.

**Frontend** (`imob-manager-front`):
1. `DashboardFunnelRelationshipGrid` + `useFunnelRelationshipAnalytics` + `dashboardService.getFunnelRelationshipAnalytics`; section placed between KPI grid and funnel/performance on Management and Broker dashboards.
2. Global dark-mode `Tooltip` background fixed via `colorBgSpotlight`/`colorTextLightSolid` tokens in `AntdConfigBridge`.
3. All refresh buttons converted to icon-only with `aria-label="Atualizar"` (dashboards, `Users`, `Leads`, `Customers`, `CampaignDashboardPage`, `ListToolbar`, `DashboardHeader`, `SalesDashboardHeader`).
4. `SalesDashboardHeader` slimmed: removed duplicated page title and theme toggle (already in the TopBar); filter controls no longer stretch edge-to-edge.
5. `LeadQualificationModal` copy clarified ("estaria APTO ou NÃO APTO").

**Version impact:** `MINOR` — new backward-compatible analytics endpoint and dashboard section (application version `1.3.1` → `1.4.0`).

---

## Recent Changes (v1.5.1 - 2026-09-08)

### Lead Rejection & Reassignment Improvements

**Backend Changes** (`imob-manager`):
1. **Allow rejection of manually assigned leads**: Removed the restriction that prevented brokers from rejecting leads without a `leadRouletteId`. Leads can now be rejected regardless of how they were assigned (manual or roulette).
2. **Intelligent broker reassignment**: 
   - When reassigning a lead in `LEAD_ENTRY` stage: Lead resets to entry, new broker must accept
   - When reassigning a lead in any other stage: Stage and acceptance state are preserved, new broker inherits lead as-is
   - New `LeadAssignment` records are created with appropriate status (Pending or Accepted) matching the lead's current state
3. **Removed redundant pipeline stage checks**: Eliminated duplicate `PipelineStageId` validation in `AcceptLead` and `RejectLead` controller actions

**Frontend Changes** (`imob-manager-front`):
1. **Remove leadRouletteId requirement for rejection**: Updated `KanbanColumn` to allow rejection of leads without `leadRouletteId`
2. **Admin unrestricted lead movement**: Admins can now move leads between any stages without acceptance restrictions. Brokers still cannot move unaccepted leads.
3. **Improved drag-and-drop UX**: Added `isAdmin` prop to `KanbanColumn` to conditionally disable drag restrictions for administrators

**Files Modified**:
- Backend: `LeadsService.cs` (ValidateLeadRejectionPreconditions, HandleBrokerReassignmentAsync), `LeadsController.cs`
- Frontend: `KanbanColumn.tsx`, `LeadsKanban.tsx`

**Commits**:
- `b0461bc`: fix: allow lead rejection for manually assigned leads
- `2e8c5e7`: fix: allow lead rejection without leadRouletteId requirement

## Lead Pipeline Filter Persistence (2026-10-28)

The lead Kanban persists its filter state in browser `localStorage`, scoped by organization and authenticated user. For administrators without a saved preference, the assigned-broker filter defaults to the authenticated administrator's own user. Clearing the filter is persisted so the administrator can continue viewing all leads. Brokers retain the existing default behavior. Storage is versioned and malformed values are ignored safely.

## Lead Roulette Identifier (2026-10-28)

Added `LeadRoulette.Identifier`, a stable, machine-friendly identifier auto-derived from `Name` via `StringUtil.ToIdentifier` (strip accents, uppercase, collapse non-alphanumeric runs into a single underscore — e.g. "Teste Gabriel" → `TESTE_GABRIEL`). Computed on `CreateAsync`/`RenameAsync`, validated for per-organization uniqueness (`LEAD_ROULETTE_IDENTIFIER_ALREADY_EXISTS`), and included in `LeadRouletteDTO`. `ResolveByIdentifierAsync` now matches, in order, GUID → `Identifier` → normalized `Name`, so a webhook can send `TESTE_GABRIEL`, `Teste Gabriel`, or the GUID interchangeably. An identifier that does not resolve still falls back to the organization's default roulette — consistent with existing name-based resolution — with no error and no WhatsApp notification. The roulette management screen (`LeadDistribution.tsx`) displays the identifier under the roulette name with a copy-to-clipboard action. Existing rows are backfilled by `SQL/20261028_AddLeadRouletteIdentifier.sql` using an equivalent pure-SQL normalization (no extension dependency).

## Regions & Regional Master Organization Switch (2026-10-29)

**Spec**: `specs/active/users/2026-10-29-regional-master-organization-switch.md`

Introduces a `Region` grouping of organizations (e.g. "Vale dos Sinos") and a new `ProfileType.REGIONAL_MASTER = 4` profile. A `REGIONAL_MASTER` has ADMIN-equivalent access, but to whichever organization is currently active in their JWT, not a fixed one — they can switch their active organization to any other organization sharing the region of their **home** organization (`User.OrganizationId`), directly from the TopBar, without logging out. The system still operates on exactly one active organization at a time; no EF Core global query filter changes — every existing `OrganizationId == tenantContext.OrganizationId` filter is untouched, only the organization bound to `org_id` in the active JWT changes.

- **Entities**: New `Region` (`Name`, `Slug` unique, `Status`). `Organization.RegionId` (nullable FK, `SetNull` on delete). Migration: `SQL/20261029_AddRegionsAndOrganizationRegion.sql` (no backfill — `RegionId` starts null everywhere).
- **Joining a region** (`ADMIN`-only, scoped to the caller's own organization): `GET /api/regions` (list all active regions), `GET /api/regions/current` (the caller's organization's region, if any), `POST /api/regions` (create a region with a `StringUtil.NormalizeName`-derived slug and link the caller's organization to it; rejects duplicate names via `REGION_NAME_ALREADY_EXISTS`), `POST /api/regions/join` (link to an existing region by id; rejects missing/inactive regions via `REGION_NOT_FOUND`). An organization belongs to at most one region at a time; joining a different region replaces the link. Frontend: `/administracao/regiao` (`RegionSettings.tsx`), gated by the new `strictAdminOnly` route flag (visible to `ADMIN` only, not `REGIONAL_MASTER` — region linking is a structural decision for each organization's own admin, not something a visiting regional master should change).
- **Granting the profile**: `REGIONAL_MASTER` is selectable in the Users management screen (`Users.tsx`) exactly like `ADMIN`/`BROKER` today, by an `ADMIN` of the organization (same existing user CRUD flow, no new UI pattern).
- **Switching organization**: `GET /api/auth/available-organizations` lists every active organization sharing the region of the current user's **home** organization (always re-derived from `User.OrganizationId` in the DB, never from the active token, so a `REGIONAL_MASTER` can always switch back home even after switching away); returns an empty list (or a single self-entry when unlinked) for non-`REGIONAL_MASTER` users. `POST /api/auth/switch-organization` (`SwitchOrganizationDTO { organizationId }`) validates, in order: user active, home organization active, `ProfileType == REGIONAL_MASTER`, target organization active, and (unless switching back to the home organization) target organization's `RegionId` matches the home organization's `RegionId` — any failure throws `ForbiddenException` (403), never a 500 or a silently-issued token. On success it re-issues a JWT via the same `GenerateJwtToken` used by login, keeping `sub`/`email`/`given_name`/`profile_type` from the original user and only replacing `org_id`/`org_slug`/`org_name`, returned as the same `TokensDTO { User, Token, Tenant }` shape as `POST /api/auth` login.
- **Authorization audit**: Every controller `[Authorize(ProfileType.ADMIN)]` and `[Authorize(ProfileType.ADMIN, ProfileType.BROKER)]` attribute (except `RegionsController`'s `Create`/`Join`/`List`, which stay `ADMIN`-only) now also accepts `ProfileType.REGIONAL_MASTER`, so a regional master operating in another organization retains the same access an admin/broker of that organization would have — leads, sales, commissions, roulettes, pipelines, tags, WhatsApp instances, dashboards, integration tokens/logs, and user management.
- **Frontend**: `AuthContext` gains `switchOrganization(organizationId)`, which calls the switch endpoint and reuses the existing `applyAuthResponse` login-response handler as-is (same `localStorage`/state persistence as a fresh login). `TopBar.tsx`'s organization name/slug display becomes a clickable control only when `user.profileType === REGIONAL_MASTER` and more than one organization is available; it opens a menu listing every organization in the region (current one checked/bold), and on selection switches and reloads the page so every organization-scoped page re-fetches cleanly. Non-`REGIONAL_MASTER` users see the exact same static display as before (zero behavior change). `Sidebar.tsx`'s `adminOnly` gate now also admits `REGIONAL_MASTER` (new `isAdmin = ADMIN || REGIONAL_MASTER`); the new `strictAdminOnly` flag is `ADMIN`-only and used solely by the `/administracao/regiao` route. `RoleBadge` and `getProfileLabel` (`TopBar.tsx`) display "MASTER REGIONAL"/"Master Regional" for the new profile.
- **Out of scope for this iteration**: aggregated/cross-organization dashboards (switch is one-organization-at-a-time only), multi-region membership, and self-service public organization signup.

## Lead Dashboard Cohort Metrics (2026-10-29)

**Definition**: Lead dashboard KPIs measure unique leads in the selected
cohort, not the number of roulette assignment attempts. The source of truth
for the cohort is `LeadAssignments`, but a lead is counted at most once by
`LeadId`.

### Received Leads

- `LeadsReceived` is `COUNT(DISTINCT LeadAssignments.LeadId)` for assignments
  whose `AssignedAt` falls inside the selected period.
- Reassigning the same lead after expiration does not increment
  `LeadsReceived` again.
- A lead that is delivered to multiple brokers remains one received lead for
  the organization. Broker-scoped dashboards count one lead for that broker
  when the broker has an assignment for the lead in the cohort.
- The total number of assignment rows is an operational delivery metric, not
  the `LeadsReceived` KPI. If needed, it must be exposed separately as
  `RouletteDeliveries`/`Entregas da Roleta`.
- `Leads` row count and `LeadsReceived` are different concepts: the former
  represents all leads stored in the organization, while the latter is the
  distinct-lead cohort for the selected period.

### Mutually Exclusive Outcomes

The outcome cards must classify each unique lead only once, so their totals
must not be inflated by repeated roulette assignments and must reconcile with
the received cohort:

1. **Accepted**: a lead is classified as accepted when it has an accepted
   assignment in the cohort. Acceptance takes precedence over all previous
   expired assignments. A lead that expired and was later accepted appears
   only in `LeadsAccepted`, not in `LeadsExpired`.
2. **Pending**: a lead with no accepted assignment is classified as pending
   when its latest assignment in the cohort is `Pending`.
3. **Expired**: a lead with no accepted assignment is classified as expired
   when its latest assignment in the cohort is `Expired`.
4. **Rejected/other**: if a future assignment status is introduced, it must
   receive an explicit KPI category or be documented as excluded. It must
   never silently disappear from the reconciliation.

For the current status catalog, the expected reconciliation is:

```text
LeadsReceived = LeadsAccepted + LeadsPending + LeadsExpired
```

The same lead must not be counted simultaneously as accepted, pending, and
expired. Historical assignment rows remain available for auditing and roulette
delivery analysis, but they do not create additional lead KPI units.

### Dashboard Scope and Examples

- Management dashboards apply the active organization scope and classify the
  organization-wide unique-lead cohort.
- Broker dashboards apply the active organization and broker scope.
- A lead received by broker A, expired, then received by broker B is one
  organization lead. It is one received lead for A's broker-scoped cohort if
  A's assignment is in the selected cohort, and one received lead for B if
  B's assignment is in the selected cohort; it is never counted multiple
  times within the same broker's KPI.
- If 10 unique leads were received, 5 accepted, 3 expired, and 2 remain
  pending, the dashboard must show `10 / 5 / 3 / 2`, regardless of how many
  `LeadAssignments` were generated by retries or redistributions.
- Repeated expiration/reassignment may remain in the historical assignment
  ledger, but it must not create phantom received leads in analytics.

### Implementation Rules

- Repository KPI queries must use database-side `COUNT(DISTINCT "LeadId")`
  or an equivalent latest-assignment grouping; never count raw assignment
  rows for the lead totals.
- Accepted, pending, and expired queries must use the same received cohort and
  the same organization/broker scope as the received query.
- The dashboard response must expose explicit fields for received, accepted,
  pending, and expired totals.
- Automated tests must cover a lead with multiple expired assignments, a lead
  that expires and is later accepted, broker scoping, organization scoping,
  and reconciliation of the four KPI values.

---

## Recent Changes (v1.10.0 - 2026-10-30)

### Lead outcome analytics, expired assignment visibility, and regional operations

**Backend** (`imob-manager`):
1. Lead dashboard KPIs now classify each unique lead once, preserving the
   reconciliation `LeadsReceived = LeadsAccepted + LeadsPending + LeadsExpired`
   instead of counting repeated roulette-assignment rows.
2. Expired assignment history is queryable independently of the normal
   operational lead list, and `REGIONAL_MASTER` retains admin-equivalent
   organization-scoped access.
3. Regions allow organizations to be grouped under one shared regional scope;
   `POST /api/auth/switch-organization` re-issues a JWT for the selected
   organization while preserving `User.OrganizationId` as the home
   organization.
4. The cumulative commercial funnel uses organization/cohort snapshots with
   incremental refresh, response-status segmentation, cache timestamps, and
   `Leads` indexes on `OrganizationId + CreatedAt/UpdatedAt` for dashboard
   performance.

**Frontend** (`imob-manager-front`):
1. The lead Kanban keeps expired assignments out of the default query; the
   `Aguardando aceite` column can explicitly load expired cards through its
   dedicated filter option without mixing them into `Todos`.
2. Management and broker dashboards render the corrected received/accepted/
   pending/expired totals, funnel freshness timestamp, zero funnel totals, and
   pending lead-assignment cards.
3. `REGIONAL_MASTER` users can switch organizations from the TopBar, while
   `ADMIN` users can manage the organization's region from
   `/administracao/regiao`.
4. Analytic charts and header controls no longer enter a React update loop or
   emit invalid SVG values when loading or refreshing dashboard data.
5. Login/session/theme storage now falls back safely when browser storage is
   restricted, and the build targets Safari 13-compatible output.

**Deployment requirements**:
- Apply `SQL/20261029_AddRegionsAndOrganizationRegion.sql` if the `Regions`
  table and `Organizations.RegionId` do not already exist.
- Seed/link the production `Vale dos Sinos` region and assign the master user
  `ProfileType = 4` plus the principal home organization. The master user must
  sign in again to receive the `REGIONAL_MASTER` JWT.
- Apply the `AddLeadDashboardFunnelIndexes` EF migration (or equivalent SQL)
  so the funnel snapshot queries have the new `Leads` indexes.

**Version impact:** `MINOR` — backward-compatible regional management,
analytics, and lead-history workflow enhancements (application version
`1.9.0` → `1.10.0`).

---

## Recent Changes (v1.10.1 - 2026-10-30)

### Regional-master lead management permissions hotfix

**Frontend** (`imob-manager-front`):
1. `REGIONAL_MASTER` now uses the same non-structural administrative lead
   controls as `ADMIN`, matching the backend's admin-equivalent authorization.
2. The Lead Kanban broker filter, stage management actions, administrative lead
   card behavior, and tag management controls are available to
   `REGIONAL_MASTER` users.
3. Management Leads now exposes the broker filter and the `Leads descartados`
   queue to `REGIONAL_MASTER`, including reactivation and inactivation actions
   already authorized by the backend.

**Deployment requirements**:
- No database migration or SQL update is required.
- Existing `REGIONAL_MASTER` users only need to reload the frontend; no new JWT
  is required for this frontend authorization fix.

**Version impact:** `PATCH` — role-permission regression fix (application
version `1.10.0` → `1.10.1`).

---

## Recent Changes (v1.10.2 - 2026-11-01)

### Assignment-specific lead acceptance links

1. Acceptance notifications now include the immutable `LeadAssignmentId`
   associated with that delivery.
2. The acceptance page and API resolve the timer and assignment status from
   that exact assignment, rather than from the lead's latest pending delivery.
3. An expired or replaced assignment can no longer display the next broker's
   timer or be accepted through the previous broker's link.
4. Acceptance is rejected server-side when the assignment deadline has passed,
   even if the background expiration worker has not processed it yet.
5. Invalid `Forbid("message")` responses were replaced with proper HTTP 403
   responses so stale links no longer produce an ASP.NET authentication-scheme
   exception.

**Deployment requirements**:
- No database migration or SQL update is required.
- New WhatsApp acceptance links use the assignment-specific query parameter.
- Previously sent links without an assignment ID are protected by historical
  assignment ownership and status checks; they no longer inherit the current
  broker's timer.

**Version impact:** `PATCH` — acceptance security and timer correctness fix
(application version `1.10.1` → `1.10.2`).

---

## Recent Changes (v1.10.3 - 2026-11-03)

### Unified lead origin catalog and integration normalization

**Backend** (`imob-manager`):
1. New `Utils/LeadOriginResolver` normalizes raw integration source strings
   (`ig`, `fb`, `wpp`, `zap`, `site`, etc.) into the canonical "Origem do Lead"
   codes shared with the frontend catalog (`WHATSAPP`, `INSTAGRAM`, `FACEBOOK`,
   `SITE`, `OUTRO`).
2. `IntegrationController` now populates `Lead.LeadOrigin` on
   integration-created leads using that resolver, so new integrated leads carry
   a business origin instead of only the technical `Source`/`SourceRaw` pair.
3. Lead report export filtering now accepts `origin` and filters on
   `Lead.LeadOrigin`, matching the unified catalog.
4. Leads that generated a sale can again receive profile/analysis corrections;
   workflow-managed fields (organization, stage, assignment, sale, analysis
   timestamps) are server-preserved during general edits.

**Frontend** (`imob-manager-front`):
1. `LEAD_ORIGIN_OPTIONS` is now the single origin catalog used by the pipeline
   filter, the Management Leads filter, manual lead creation/editing, and card
   display. It gained `WhatsApp`, `Instagram`, `Facebook`, `Site`, and `Outro`.
2. `LeadsKanban` and Management Leads origin filters now filter on
   `lead.leadOrigin` instead of the technical `LeadSource` enum; persisted
   Kanban filters were version-bumped to avoid restoring incompatible values.
3. Report export requests send `origin` instead of `source`.

**Deployment requirements**:
- No database migration is required. The optional historical backfill
  `SQL/20261103_BackfillLeadOrigin.sql` maps existing `Source` values into
  `LeadOrigin` so old leads also appear under the new filter (executed in
  production on 2026-11-03).

**Version impact:** `PATCH` — lead origin consistency fix (application
version `1.10.2` → `1.10.3`).

---

## Recent Changes (v1.11.0 - 2026-11-03)

### Standardized management list header, filters, and pagination

**Frontend** (`imob-manager-front`):
1. `Construtoras` (`src/App/pages/Properties/Companies.tsx`) no longer renders
   a duplicate local page title; the screen now uses the shared `PageHeader`
   (bare, matching the Users screen pattern) and relies on the global
   `Topbar` title driven by the route's `sidebarProps.displayText`.
2. `Construtoras` and `Empreendimentos`
   (`src/App/pages/Properties/Properties.tsx`) list tables now use the shared
   `DataTable` component with the same pagination contract as the Users
   screen: local `{ current, pageSize }` state, `showSizeChanger: true`, and
   `pageSizeOptions: ['10', '20', '50']`.
3. The `Empreendimentos` filter card no longer shows a loose "Filtros" title,
   and its three `Select` filters (Construtora, Cidade, Tipo) now use a fixed,
   reasonable width (`220px`) instead of stretching across the full screen
   width in a 3-column grid. Changing a filter resets pagination to page 1.
4. Documented this as the standard list-screen pattern (header, filter bar,
   pagination) in `skills/frontend-ui-patterns.md` for reuse by future
   management screens.
5. The `Empreendimentos` table now shows only `Nome`, `Tipo` and
   `Construtora`; the image, typologies and active status are available in the
   expanded details view instead of occupying list columns. Images remain
   interactive inside the details section.

**Deployment requirements**:
- No database migration or backend change is required; this release only
  affects `imob-manager-front`.

**Version impact:** `MINOR` — additive UI consistency change, no breaking
contract or behavior change (application version `1.10.3` → `1.11.0`).

---

## Recent Changes (v1.12.0 - 2026-11-03)

### Companies filters/table alignment and Properties city column

**Frontend** (`imob-manager-front`):
1. `Construtoras` (`src/App/pages/Properties/Companies.tsx`) gained a filter
   section in the documented standard: a section card containing a contained
   search input (company name, `300px`), a `CNPJ` input (`200px`), an
   icon-only refresh action (`aria-label="Atualizar"`), and a `Limpar` text
   button that only renders while filters are active.
2. The `Construtoras` table replaced the `Status` column with
   `Empreendimentos` (total properties per company, counted from
   `property.companyId`), renamed `Nome` to `Construtora`, and now uses
   `tableLayout="fixed"` with proportional, left-aligned column widths so the
   columns stay evenly spaced without large gaps.
3. `Empreendimentos` (`src/App/pages/Properties/Properties.tsx`) list table
   gained a `Cidade` column (`city`, `-` when empty).

**Deployment requirements**:
- No database migration or backend change is required; this release only
  affects `imob-manager-front`.

**Version impact:** `MINOR` — additive UI consistency change, no breaking
contract or behavior change (application version `1.11.0` → `1.12.0`).

---

## Recent Changes (v1.13.0 - 2026-11-05)

### Broker-owned lead integrations with roulette distribution

**Backend** (`imob-manager`):
1. Brokers can access the lead roulette management endpoints and create,
   configure, rename, and manage participant membership for their own
   organization-scoped roulettes. Broker-created roulettes automatically
   include their owner as an active participant.
2. Broker-owned integration tokens continue to assign leads directly to the
   token owner when no roulette identifier is provided; brokers do not use or
   create the organization's administrative default roulette.
3. When a broker-owned integration sends `rouletteIdentifier` (or an
   identifier extracted from `adName`), the lead is routed only through a
   roulette in which that broker is an active participant and can be assigned
   to the configured participant brokers.
4. The roulette identifier remains organization-scoped and is resolved by
   stable identifier, normalized name, or GUID according to the existing
   integration contract.
5. A broker cannot view or modify administrative/default roulettes, cannot
   remove themselves from a roulette they own, and an invalid roulette
   identifier falls back to direct assignment to the integration owner.

**Frontend** (`imob-manager-front`):
1. The `Distribuição de Leads` management route is no longer restricted to
   administrators, allowing brokers to create and configure their own
   roulette workflow.
2. The existing integration documentation continues to expose
   `rouletteIdentifier` as the field used to select the roulette.

**Deployment requirements**:
- No database migration is required.
- Backend and frontend changes must be deployed together so the broker
  interface and API authorization remain aligned.

**Version impact:** `MINOR` — additive broker integration and roulette access
  (application version `1.12.0` → `1.13.0`).

---

## Recent Changes (v1.14.0 - 2026-11-05)

### Custom business dates and sale property correction

**Backend** (`imob-manager`):
1. Added organization-scoped business dates alongside immutable audit
   timestamps: `Lead.ReceivedAt`, `Sale.SaleDate`, and
   `Commission.CommissionDate`. Existing records are backfilled from
   `CreatedAt`, while new records default to their creation timestamp unless a
   custom business date is provided.
2. Lead, sale, commission, funnel, ranking, trend, campaign, and sales
   dashboard queries now use the corresponding business date with `CreatedAt`
   as a fallback.
3. Sale commercial updates can change the sale property, including clearing it
   for `Avulso` sales, and the sale-generation flow can set custom sale and
   commission dates.

**Frontend** (`imob-manager-front`):
1. Lead creation/editing exposes an optional `Data de recebimento` field.
2. Sale generation and editing expose `Data da venda`; commission creation,
   editing, and generation expose `Data da comissão`.
3. The sale edit modal can correct the selected property or switch the sale to
   `Avulso`.

**Deployment requirements**:
- Apply migration `20261106000000_AddBusinessDates` or the equivalent SQL to
  populate `ReceivedAt`, `SaleDate`, and `CommissionDate` before testing.
- Deploy backend and frontend together.

**Version impact:** `MINOR` — backward-compatible business-date fields and
workflow enhancements (application version `1.13.0` → `1.14.0`).

---

## Recent Changes (v1.15.0 - 2026-11-06)

### Broker-owned lead visibility and contact masking

**Backend** (`imob-manager`):
1. `GET /api/leads` broker filtering now returns leads where
   `AssignedBrokerId` **or** `OwnerBrokerId` equals the authenticated broker.
   The broker who owns a lead via their own integration token keeps it visible
   in the Kanban even while a roulette assignment is pending with a colleague.
2. Contact-data masking (`PrivateLeadDTO.MaskSensitiveData`, surfaced as
   `contactInfoRestricted`) grants unmasked data to exactly three parties:
   admin-equivalent profiles (`ADMIN`, `REGIONAL_MASTER`), the accepted
   assignee (`AcceptedAt` set and `AssignedBrokerId` = current user), and the
   lead owner (`OwnerBrokerId` = current user). Roulette participants who are
   not the owner only see contact data after accepting the lead.
3. `PrivateLeadDTO` maps `OwnerBrokerId` so the frontend can apply the same
   visibility rule.
4. The administrative default roulette (`IsDefault`) is never listed for or
   resolved by brokers: broker roulette queries exclude it and broker-owned
   integrations with an unresolved `rouletteIdentifier` fall back to direct
   assignment to the token owner, never to the organization default.

**Frontend** (`imob-manager-front`):
1. `canViewLeadContact` (`src/types/lead.ts`) accepts `ownerBrokerId` in the
   lead shape and returns `true` for the lead owner — fixing contact data
   staying hidden from the owner while the lead awaited acceptance.
   `contactInfoRestricted` remains an absolute veto: backend masking is
   authoritative and the helper never widens access beyond it.
2. Broker roulette management screens no longer display the administrative
   default roulette.

**Operational note**:
- `LeadExpiration__EnableAutoExpiration` is enabled in
  `appsettings.Development.json` (with `EnableNightPause` disabled for local
  testing). Production `appsettings.json` still has auto-expiration disabled;
  enabling it is a deliberate production decision — `MaxReassignmentAgeHours`
  already protects against replaying historical expired assignments.

**Deployment requirements**:
- No database migration is required.
- Deploy backend and frontend together so the `ownerBrokerId` contract and
  the masking rules stay aligned.

**Version impact:** `PATCH` — ownership visibility and masking corrections
(application version `1.14.0` → `1.15.0`).

---

## Recent Changes (v1.20.0 - 2026-11-09)

### Per-roulette dispatch window

**Backend** (`imob-manager`):
1. `LeadRoulette` gained `DispatchWindowEnabled`, `DispatchStartLocalTime`,
   `DispatchEndLocalTime`, and `DispatchTimeZoneId`, so each roulette controls
   its own daily lead-dispatch window instead of sharing the global night
   pause. Defaults (`true`, `07:55`, `20:45`, `America/Sao_Paulo`) reproduce
   the previous global behavior.
2. `LeadAssignment` snapshots the same four fields when an assignment is
   created; legacy assignments with `NULL` are normalized by the expiration
   worker on their next cycle using the roulette's current schedule.
3. `LeadDispatchWindowOptions.FromRoulette`/`FromAssignment` translate the
   dispatch window into the existing pause model (dispatch `end→start`
   becomes the pause `start→end`); the worker loop no longer reads the global
   `EnableNightPause`/pause times — the database is authoritative, with
   `TimeZoneId` falling back to `appsettings` only when the DB value is
   empty.
4. `PUT /api/lead-roulettes/{id}/configuration` accepts the window fields;
   `LeadRouletteDTO` exposes them. The worker is still gated globally by
   `LeadExpiration__EnableAutoExpiration`, now enabled in production
   `appsettings.json`.
5. SQL-only rollout: `SQL/20261108_AddPerRouletteDispatchWindow.sql`
   (idempotent `IF NOT EXISTS`) must run before the new backend deploy; the
   matching EF migration `20261107000000_AddPerRouletteDispatchWindow` exists
   for consistency but is not required at runtime.

**Frontend** (`imob-manager-front`):
1. The roulette management screen (`Distribuição de Leads`) exposes the
   dispatch window controls per roulette.
2. `leadRouletteService` normalizes responses missing the new fields to the
   documented defaults so older API versions degrade gracefully during the
   rollout.

### Lead deletion for ADMIN and the broker who owns the lead via their own integration

**Backend** (`imob-manager`):
1. `LeadsService.PermanentlyDeleteAsync` now takes `isAdmin`/`actorId` and
   enforces ownership: admin-equivalent users may delete any organization
   lead; a BROKER may only delete a lead where `OwnerBrokerId` equals their
   own user id (the broker who originated it through their own integration
   token) — a non-owner throws `ForbiddenException` (`403`), independent of
   who currently holds `AssignedBrokerId` via roulette distribution.
2. The sale-lock rule is unchanged: a lead with `SaleId` or any linked `Sale`
   cannot be deleted.
3. `DELETE /api/leads/{id}` was fixed — it previously called the generic
   soft-delete base method, which was a no-op (no `Active` flag was ever
   set) and had no organization scoping. It now calls the same ownership- and
   sale-checked `PermanentlyDeleteAsync` as `DELETE /api/leads/{id}/permanent`,
   both now authorized for `ADMIN`, `BROKER`, `REGIONAL_MASTER`.

**Frontend** (`imob-manager-front`):
1. Kanban card quick-action menu (`LeadCard`) gained **Excluir lead** —
   danger-styled, always the last item, confirmed via `ui.confirm`. Visible
   when `(isAdmin || lead.ownerBrokerId === currentUserId) && !lead.saleId`,
   threaded through `KanbanColumn` as `onDeleteLead`/`canDeleteLead`.
2. Management Leads' existing **Excluir definitivamente** action is no longer
   admin-only; it now follows the same ownership rule as the Kanban action.
3. Both surfaces remove the lead from local state immediately on success and
   surface the backend's sale-lock error message on failure.

### Funnel visual and analytics-marker corrections

**Frontend** (`imob-manager-front`):
1. `DashboardFunnel` keeps the main stage total centered in each pyramid bar;
   the "sem resposta" and "pararam de responder" counts render as fixed-size
   (48px) markers pinned to the bar's right edge — they never stretch the bar
   or shift the centered number.

**Backend** (`imob-manager`):
1. `LeadsService.UpdateLeadAnalysisAsync` no longer silently clears
   `VisitScheduled`, `VisitDate`, `VisitDoneAt`, `ClosingScheduled`,
   `ClosingDate`, or `ClosingDoneAt` when the edit omits them; `MoveToStageAsync`
   also backfills `ClosingDate` from `ClosingDoneAt` so leads recorded as
   already-performed count toward the funnel-relationship milestones
   (VISITA / APROVADO / FECHAMENTO).

**Configuration**:
- `LeadExpiration__EnableAutoExpiration` set to `true` in production
  `appsettings.json` — the expiration/redistribution worker now runs in
  production, driven per-roulette by the dispatch window columns.

**Deployment requirements**:
- Run `SQL/20261108_AddPerRouletteDispatchWindow.sql` in production BEFORE
  deploying the backend (idempotent `IF NOT EXISTS`, safe to re-run).
- Optionally register `20261107000000_AddPerRouletteDispatchWindow` in
  `__EFMigrationsHistory` so future `database update` runs skip it.
- Deploy backend and frontend together so the dispatch-window DTO contract,
  `ownerBrokerId` delete rule, and UI stay aligned.

**Version impact:** `MINOR` — additive dispatch-window configuration and
broker lead-deletion permission plus funnel/marker corrections (application
version `1.19.0` → `1.20.0`).

---

## Recent Changes (v1.21.0 - 2026-11-11)

### Broker-scoped expired leads, management filters, and user-status editing

**Backend** (`imob-manager`):
1. `GET /api/leads/expired` now accepts `brokerId` for admin-equivalent
   profiles. `ADMIN` and `REGIONAL_MASTER` must select a broker before the
   endpoint returns expired-lead history; `BROKER` remains restricted to the
   authenticated user. All results remain scoped to the organization in the
   active JWT.
2. Commission listing now supports city and commission-period filters. The
   period uses `CommissionDate` with `CreatedAt` as the fallback.
3. User updates preserve the existing status when a payload does not include
   a status field.

**Frontend** (`imob-manager-front`):
1. `REGIONAL_MASTER` opens the active store's full lead pipeline by default;
   the user's own id is no longer applied as an implicit broker filter after
   switching organizations.
2. In the Leads Pipeline, `ADMIN` and `REGIONAL_MASTER` can select a broker
   and inspect that broker's expired leads. Expired results are not loaded or
   displayed when no broker is selected; changing or clearing the broker
   refreshes/clears the history.
3. The Commissions screen now filters by broker, company, property, city,
   and commission period.
4. The administrative user form can explicitly edit user status.
5. Roulette dispatch-window time fields remain editable when the user clears
   or replaces a time.

**Versioning policy hardening**:
- The Application Versioning Policy now explicitly requires a new SemVer
  number before publishing additional functional commits under a version
  already deployed to production. `develop` must be compared with the
  production branches before a `nonprod` release candidate is published.
- Backend and frontend application versions must stay aligned for shared
  releases.

**Deployment requirements**:
- No database migration is required.
- Deploy backend and frontend together so the expired-lead `brokerId`
  contract, filters, and profile visibility remain aligned.

**Version impact:** `MINOR` — backward-compatible filters and workflow
enhancements plus profile-visibility corrections (application version
`1.20.0` → `1.21.0`).
