# Frontend UI Patterns Skill

## Scope and intent

This document is the single source of truth for UI implementation patterns in `imob-manager-front`.

Reference implementation priority:
1. `src/App/components/modais/PropertyFormScrollable.tsx`
2. `src/App/components/FloatingActionButton/FloatingActionButton.tsx`
3. `src/contexts/ThemeContext.tsx`
4. Existing reusable table/status/upload components

Use this skill for all new or refactored:
- forms
- modals
- drawers
- CRUD screens
- dashboards
- tables
- uploads
- management screens

---

## Design principles

- Theme-first: every visual decision must work in dark and light mode.
- Token-first: consume theme tokens and CSS variables before hardcoding values.
- Pattern reuse over invention: reuse existing components and interaction models.
- Clear hierarchy: sectioning, typography, spacing, and CTA priority must be obvious.
- Progressive disclosure: dense data is expandable/collapsible rather than overloaded.
- Accessibility baseline: keyboard, contrast, and focus are not optional.

---

## Visual identity

### Core brand and tokens

- Primary accent: `#FF7A18`
- Accent hover: `#E86B0A`
- Dark base: `#080C1A`
- Dark surface: `#0D1126`
- Dark text primary: `#E6ECFF`
- Light base: `#F7F7F7`
- Light surface: `#FFFFFF`
- Light text primary: `#1A1A2E`

Defined in:
- `src/contexts/ThemeContext.tsx`
- `src/Routes/Router.tsx` (Ant Design bridge tokens)

### Dark mode philosophy

#### Surface hierarchy
- Level 0 (page): `palette.background.default` / `--app-base-bg`
- Level 1 (cards/modals/tables): `palette.background.paper` / `--app-surface`
- Level 2 (elevated overlays): use elevated dark surfaces (`#141830` equivalent)

#### Elevation hierarchy
- Default cards/tables: subtle border + minimal shadow
- Main modals: strong elevation (`PropertyFormScrollable` uses deep shadow)
- Floating CTA: orange-tinted shadow for primary focus

#### Border hierarchy
- Primary structural border: `rgba(255,255,255,0.08)`
- Secondary separators: `rgba(255,255,255,0.05)`
- Tertiary splits/dividers: `rgba(255,255,255,0.04)`

#### Text hierarchy
- Primary: high contrast (`#E6ECFF`)
- Secondary/meta labels: muted blues/grays (`#6B7599`, `#9da8c8`)
- Section labels: uppercase micro-headings for scanability

#### Interaction patterns
- Hover should clarify affordance, not change layout drastically.
- Focus and keyboard states must mirror hover discoverability.
- Accent color is for intent (CTA/status), not for large passive surfaces.

### Light mode philosophy

Lessons learned from transparency/background regressions:

- Never hardcode page backgrounds in component-level styles.
- Always use theme tokens (`theme.palette.*`) or CSS variables from `ThemeContext`.
- Always use CSS variables driven by `ThemeContext` (`--app-base-bg`, `--app-base-text`, `--app-surface`).
- Never create dark-mode-specific hacks that break light mode.
- Components must render correctly in both themes without conditional hacks outside token usage.

Light-mode implementation rule:
- If dark mode uses alpha overlays, light mode must use equivalent readable contrast (not transparent-over-white ambiguity).

---

## Theme usage standards

- Source of truth: `ThemeModeProvider` in `src/contexts/ThemeContext.tsx`.
- Theme mode persistence: `localStorage` key `themeMode`.
- Ant Design theme tokens must stay synchronized through `AntdConfigBridge` in `src/Routes/Router.tsx`.
- New component colors should map to existing token families:
  - background: `colorBgBase`, `colorBgContainer`, `colorBgElevated`
  - border: `colorBorder`, `colorBorderSecondary`
  - text: `colorText`, `colorTextSecondary`

Do:
- Read mode from `useThemeMode()` when component-level dynamic behavior is needed.
- Prefer semantic token assignment over raw hex.

Avoid:
- Isolated per-component theme constants disconnected from provider tokens.
- Mixed MUI + Ant token conflicts for the same UI surface.

---

## Status tag standard

- Status values should render as colored tags/badges rather than plain text
  when presented in tables, details, or operational cards.
- Reuse `StatusBadge` for generic boolean/entity states such as `Ativo`,
  `Inativo`, `Bloqueado`, and `Pendente`.
- Reuse `src/utils/statusTagColors.ts` for free-text or ordered business
  statuses so the same semantic color is used across screens.
- Prefer Ant Design semantic colors (`success`, `processing`, `warning`,
  `error`, `default`) and keep the mapping theme-compatible.
- Do not use color as the only meaning: always render the status label and
  preserve keyboard/contrast accessibility.

When migrating a status column, replace the plain text renderer with the
shared badge/status-color helper; do not create a screen-specific color map
unless the status has a genuinely local meaning.

---

## Typography hierarchy

Current baseline:
- Family: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`

Recommended hierarchy (from PropertyForm patterns):
- Modal title: 16px, 700, uppercase, slight letter spacing
- Modal subtitle/meta: 11px, 500, uppercase, muted tone
- Section labels: 11px, 700, uppercase, letter spacing ~`0.06-0.08em`
- Form labels: default Ant label + optional micro-labels in card sections
- Body text: 13-14px
- Helper/hints: 11-12px secondary color

---

## Spacing system

Use an 8pt-based spacing rhythm:
- 4: micro spacing (icon/label micro-adjustments)
- 8: compact gaps (inline actions, compact rows)
- 12: internal grouped controls
- 16: default section/row gap
- 20-24: major separation in modal blocks

PropertyForm reference:
- Grid gutter: `16`
- Section-to-section: divider + content spacing
- Card internals (Typologies): `12-16`
- Footer action separation: full-width row with opposite-aligned actions

---

## Modal standards (PropertyForm reference)

### Header pattern

- Two-line header:
  - title (action + entity): e.g. `Cadastrar Empreendimento` / `Editar Empreendimento`
  - subtitle (context): e.g. `Preencha os dados...` / `Atualize os dados`
- Include close action via modal shell (X + cancel path).
- Header copy should be task-oriented and explicit.

### Body pattern

- Organized by named sections with visual separators (`Divider` + section label).
- Sections should be grouped into business meaning, not by backend DTO order.
- Use cards for repeatable sub-entities (`TypologiesSection`).
- Keep long content scrollable (`maxHeight` body with internal scroll).

### Footer pattern

- Left: secondary action (`Cancelar`).
- Right: primary CTA via `FloatingActionButton` inline variant.
- CTA label changes by context (`Cadastrar`, `Salvar`, `Fechar`).
- Disable primary action when no actionable delta exists (edit mode no-change case).

---

## Form standards

### Field layout

- Use responsive grid (`Row` + `Col`) with breakpoints:
  - `xs=24`
  - `md` and `lg` for horizontal grouping
- Group related fields on same row only when cognitive relationship is strong.
- Keep labels clear, helper text short, and validation local to each field.
- Numeric fields should use `InputNumber` and proper `min/step`.
- Format-sensitive fields should normalize input (CNPJ/CEP patterns).

### Responsive behavior

- Desktop: 2-3 columns max per row.
- Tablet/mobile: collapse to single column naturally through breakpoints.
- Avoid fixed widths inside forms except for very specific controls.

### Preferred section organization

Use this order when relevant:
1. Basic Information
   - identity + classification (`name`, `type`, ownership)
2. Administrative Information
   - status, operational toggles, internal metadata
3. Business Information
   - pricing/commercial/availability details
4. Address Information
   - CEP/UF/city/logradouro + location fields
5. Media
   - gallery upload/reorder/delete
6. Related Data
   - nested entities (typologies, linked records)

When to use each:
- Basic: always
- Administrative: when entity has lifecycle flags/configs
- Business: when value/commerce fields exist
- Address: when location is persisted
- Media: when visual assets exist
- Related Data: when one-to-many child editing is needed

---

## CTA standards (`FloatingActionButton`)

Reference: `src/App/components/FloatingActionButton/FloatingActionButton.tsx`

### Purpose

Primary call-to-action emphasis for create and save actions.

### Behavior

- Collapsed: icon-only circular button
- Expanded (hover/focus, interactive only): icon + label reveal
- Loading: icon replaced by spinner
- Disabled: reduced opacity + non-interactive cursor

### Variants

- `floating`: fixed/absolute placement in screen corner
- `inline`: embedded in modal/footer flows without floating shadow behavior

### Usage examples

- `Cadastrar Empreendimento`
- `Nova Unidade`
- `Novo Cliente`
- `Nova Comissão`
- `Novo Usuário`

### Placement rules

- Floating page CTA: bottom-right with safe margin (usually `24-32px`).
- Only one primary floating CTA per screen.
- Inline CTA inside modal footer when action finalizes form.

### Mobile rules

- Keep visible area safe from bottom OS/browser bars.
- Ensure touch target remains at least 44x44 (already satisfied by 48).
- Avoid overlap with sticky navigation or drawers.

### Accessibility rules

- Always provide meaningful `aria-label`.
- Focus should trigger expanded state (already supported).
- Ensure sufficient contrast between orange CTA and background.

### When to use

- Main “create new” action on CRUD list screens.
- Primary save action in rich modals requiring emphasis.

### When NOT to use

- Secondary actions (filters, exports, minor operations).
- Screens with multiple competing primary actions.
- Dense toolbars where standard buttons are clearer.

---

## Upload standards

Reference: `src/App/components/PropertyImageGallery/PropertyImageGallery.tsx`

- Use drag-and-drop via `Upload.Dragger` as default interaction.
- Support click-to-upload fallback in same zone.
- Always validate:
  - allowed types (`jpeg/png/webp`)
  - max file size (10MB current standard)
  - max item count (15 current standard for property images)
- Show clear empty state (`Empty`) when no media exists.
- Show immediate image previews for staged files (create mode).
- Edit mode should support:
  - reorder (drag handle)
  - delete with confirmation
  - persistence of sort order
- Provide explicit upload hint text with constraints.

Upload cards pattern:
- 104x104 card blocks
- preview image cover
- top-left drag handle
- top-right destructive action
- subtle bordered surface

---

## Table standards

References:
- `ExpandableTable`
- Property and commissions listing screens
- Ant token overrides in `Router.tsx`

### Dark mode table behavior

- Header uses darker elevated surface (`#111529` via token override).
- Row hover uses low-alpha accent tint (`rgba(255,122,24,0.06)`).
- Borders and separators follow dark border hierarchy.

### Expandable rows

- Use expandable rows for details instead of navigation whenever quick context is needed.
- Double-click expansion pattern is acceptable in management tables.
- For long child tables, use `ExpandableTable` with gradient “Ver mais / Mostrar menos”.

### Dense operational tables without horizontal scroll

- Prioritize the workflow-critical columns in the main table and use responsive breakpoints to collapse secondary columns on narrow screens.
- Move secondary data into an expandable row; preserve its edit controls there so compacting the table never removes an existing edit path.
- Avoid fixed left columns and horizontal scrolling for this pattern. Give long values ellipsis with a keyboard-focusable tooltip.
- Keep one row draft and one Save/Cancel action set while editing; expanding a row should expose the supplemental fields and those actions.
- When to use: wide operational workspaces such as a PDV where users need several fields but should not pan horizontally.
- When not to use: reports whose primary task is comparing every field across many rows; keep those as exports or dedicated report views.
- Migration guidance: keep summary fields in the main table and move only secondary fields into the expanded editor; do not silently drop editing support.

### Hover states

- Row hover should indicate interactivity with subtle contrast shift.
- Action icon buttons should rely on tooltip + icon clarity.

### Row density

- Default for primary tables.
- `size="small"` for nested/expanded tables.

### Action placement

- Keep secondary and destructive actions in the final column (`Ações`).
- For dense operational tables, a narrow untitled final action column may combine expand/edit icon buttons with a minimal gap; Save/Cancel belong in the expanded edit panel.
- Use icon-only text buttons with tooltips for compactness.
- Destructive action must be explicit (danger + confirmation).

### Status visualization

- Keep status in dedicated column.
- Use semantically colored tags/badges.
- For progressive/payment states, prefer dedicated component (`CommissionPaymentStatusBadge`).

---

## Management list screen standard (header, filters, pagination)

Reference implementation: `src/App/pages/Management/Users.tsx`.
Also applied to: `src/App/pages/Properties/Companies.tsx`, `src/App/pages/Properties/Properties.tsx`.

### Page header

- Render `<PageHeader />` from `src/App/components/management` at the top of
  the screen, with no `title` prop on most CRUD list screens.
- The visible page title already comes from the global `Topbar`/`MainLayout`
  (`usePageTitle()`, driven by the route's `sidebarProps.displayText` in
  `AppRoutes.tsx`). A screen must not render its own duplicate heading
  (e.g. a local `<Typography.Title>` repeating the same text) — this creates a
  visibly duplicated title on the page.
- `PageHeader` is still useful bare (no props) purely for consistent top
  spacing/margin before the filter bar, and accepts `title`/`description`/
  `totalRecords`/`actionLabel`/`extra` for the rare screens that need an
  inline CTA or record count next to the header.

### Filter bar

- Keep filters in a lightweight, non-titled container: either the manual flex
  row pattern from `Users.tsx` (`display: flex; gap: 12px; flexWrap: wrap`) or
  a `Card size="small"` with no `title` prop wrapping a `flex`/`Space` row.
- Do not add a loose heading like "Filtros" above the filter controls — the
  filter bar is self-evident from its placement directly under the page
  header/CTA row.
- Give each `Select`/`Input` filter a fixed, reasonable width (`140`-`240`px
  depending on expected content length) instead of `width: '100%'` inside a
  `Col xs={24} md={8}` grid — full-width grid filters stretch to occupy the
  entire screen width on desktop, which reads as broken/unpolished.
- When changing a filter should reset pagination, clear `pagination.current`
  back to `1` in the same `onChange` handler.

### Pagination

- Use `DataTable` from `src/App/components/management` (not a bare antd
  `Table`) for the primary list table of a management screen — it adds the
  themed card wrapper, row striping, and centered "X–Y de Z" pagination
  summary.
- Keep pagination state local to the screen:
  `const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })`.
- Pass it to `DataTable` as:
  ```tsx
  pagination={{
    current: pagination.current,
    pageSize: pagination.pageSize,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50'],
    onChange: (current, pageSize) => setPagination({ current, pageSize }),
  }}
  ```
- This is the default for all management list screens; only deviate (e.g.
  `pagination={false}`) for small, inherently bounded lists (such as a
  read-only list nested inside a modal).

### When NOT to use this standard

- Kanban/pipeline boards (leads, sales) are not paginated tables and are out
  of scope for this pattern.
- Nested/child tables shown inside an expanded row or modal (e.g. units of a
  property, properties of a company) can keep `pagination={false}` or a
  smaller custom pager when the dataset is small and scoped to one parent
  record.

---

## Status standards

### Active/inactive badges

Current baseline:
- Active: green
- Inactive: red

Recommendation:
- Migrate plain `Tag` usages to semantic badge wrapper component for consistent theming.

### Payment state indicators

Reference: `commission-payment-status` components.

- Pending: orange family
- Partial: blue family
- Fully paid: green family
- Adapt colors by theme (`DARK_MODE_COLORS` / `LIGHT_MODE_COLORS`).

### Commission indicators

- Use `CommissionPaymentStatusBadge` (`compact`, `detailed`, `minimal` variants).
- `PaymentProgressIndicator` for quantitative progress.

### Semantic colors

- Use semantic intent mapping:
  - success: green
  - warning/attention: orange
  - info/in-progress: blue
  - danger/error: red
- Avoid using semantic colors as decorative noise.

---

## Accessibility standards

- Focus states must be visible for all interactive controls.
- Keyboard navigation must fully support:
  - modal actions
  - table actions
  - expandable controls
  - upload interactions (click fallback)
- Contrast requirements:
  - text and controls must remain readable in both themes.
  - avoid low-alpha text on light backgrounds.
- Hover fallback:
  - interactions revealed on hover must also be accessible via focus.
  - icon-only actions must include `aria-label` and tooltip.

---

## UI Feedback standards

Reference:
- `src/hooks/useUiFeedback.ts`

### Approved

- `App.useApp()` only inside the shared hook layer.
- `useUiFeedback()` in screens/components for feedback interactions.
- `ui.confirm({...})` for destructive confirmation flows.
- `ui.success(...)`, `ui.error(...)`, `ui.warning(...)`, `ui.info(...)` for user feedback.

### Forbidden

- Direct static modal APIs in feature code:
  - `Modal.confirm`
  - `Modal.info`
  - `Modal.warning`
  - `Modal.error`
  - `Modal.success`
- Direct `message.*` usage in feature code.
- Direct `notification.*` usage in feature code.

### Why this standard exists

- React 19 + Ant Design v5 static modal methods may fail to mount in this project architecture.
- Centralizing feedback in a single hook avoids repeated migration effort.
- It keeps confirmation and toast UX consistent across CRUD screens.

### Examples

Confirmation:

```ts
const ui = useUiFeedback()

ui.confirm({
  title: 'Excluir registro',
  content: 'Tem certeza que deseja excluir este item?',
  okText: 'Excluir',
  okType: 'danger',
  cancelText: 'Cancelar',
  onOk: async () => {
    await removeItem(id)
    ui.success('Item excluído com sucesso')
  },
})
```

Success and error:

```ts
const ui = useUiFeedback()

try {
  await saveItem(payload)
  ui.success('Dados salvos com sucesso')
} catch {
  ui.error('Erro ao salvar dados')
}
```

Warning and info:

```ts
const ui = useUiFeedback()

ui.warning('Preencha os campos obrigatórios')
ui.info('Processamento iniciado')
```

### When to use

- Any create/update/delete flow that needs user confirmation or feedback.
- Any async operation that returns success/error state to the user.
- Any management/table action that currently uses message/modal feedback.

### When NOT to use

- Do not call Ant Design static feedback APIs directly in pages/components.
- Do not instantiate `App.useApp()` in each screen just to show messages.
- Do not duplicate wrapper hooks with different semantics.

### Migration and reuse guidance

- Replace `Modal.confirm(...)` with `ui.confirm(...)`.
- Replace `message.success/error/warning/info(...)` with `ui.success/error/warning/info(...)`.
- Replace `notification.*(...)` with `ui.*(...)` unless a specialized notification API is intentionally added to the shared hook.

---

## Reusable components discovered

Core reusable components:
- `FloatingActionButton`
- `ExpandableTable`
- `PropertyImageGallery`
- `TypologiesSection`
- `CommissionPaymentStatusBadge`
- `PaymentProgressIndicator`
- `ImageCarousel`
- `InputMoney`
- `LeadAcceptanceCountdown`
- `ChartTitle`

### ChartTitle
- Purpose: render a section/chart title with an info icon tooltip for contextual help.
- Location: `src/App/components/dashboards/SalesDashboard/ChartTitle.tsx`.
- Behavior: theme-aware flex title; the tooltip text comes from the backend (`chartDescriptions` / `description`) and is triggered by an `Info` icon from `@phosphor-icons/react`.
- When to use: any dashboard section or chart that benefits from a short explanation shown on hover.
- When not to use: plain static titles where no contextual help is needed.

### LeadAcceptanceCountdown
- Purpose: render the acceptance SLA countdown inside Kanban lead cards using backend-provided `expiresAt` timestamps.
- Behavior: updates every second with a monospace timer, semantic colors (healthy >10m, attention 5-10m, urgent 0-5m, expired <0) and optional tooltip messaging.
- When to use: any screen that needs to visualize lead acceptance SLA inline without re-opening the lead modal, especially Kanban cards.
- When not to use: statuses other than `LeadStatus.AwaitingAcceptance`, or scenarios where acceptance window is not exposed by the backend.

Cross-cutting infrastructure:
- `ThemeModeProvider` / `useThemeMode`
- Ant Design token bridge (`AntdConfigBridge`)

### Card copy-to-clipboard action (collapsed edge strip)
- Purpose: quick "copy entity data" shortcut on compact card surfaces (e.g. Kanban lead cards) so users can copy the grouped contact fields (nome, telefone, e-mail) without opening a modal.
- Location/reference implementation: `src/App/components/LeadCard/LeadCard.tsx` (contact block spanning the name/phone/email rows).
- Behavior:
  - The copy affordance is an **absolutely positioned tab glued to the card's left edge** (`position: absolute; left: -<card-padding>`), spanning the contact rows vertically. Collapsed it renders as a thin ~5px accent marker; hovering the contact block expands it to ~16px, revealing the `Copy` icon (`@phosphor-icons/react`). Because it lives outside the layout flow, the expansion never shifts the text.
  - One click copies all contact fields as newline-separated lines via `navigator.clipboard.writeText`, with the hidden-`textarea` + `document.execCommand('copy')` fallback for non-secure contexts.
  - Must call `e.stopPropagation()` on `onClick` **and** `onMouseDown` so it never triggers card click or drag-and-drop.
  - Accent tint (`rgba(255,122,24,…)`): stronger when collapsed (reads as an edge marker), lighter when expanded (reads as a button); right-side corners rounded to match the card radius.
  - Feedback via `useUiFeedback()` (`ui.success(...)` / `ui.error(...)`) — never `message.*` directly.
  - Only rendered when the data is actually available/visible (e.g. not rendered when `contactInfoRestricted` masks the fields).
  - Line icons inside the card rows use `display: block` (+ `flexShrink: 0`): inline SVGs align to the text baseline and look vertically off-center.
  - Mobile fallback (`useBreakpoint().isMobile`): the hover-driven edge tab is replaced by a conventional ghost icon button (`minWidth/minHeight: 40`) rendered on the right side of the contact block, vertically centered — touch devices cannot expand the collapsed strip.
- When to use: cards where users frequently need to copy a small fixed group of related fields (contact info, identifiers) and opening a detail modal would be unnecessary friction.
- When not to use: dense multi-field copying (use the details modal instead), fields that may be masked/restricted for the current user, or surfaces where a persistent always-expanded button is preferred for discoverability.

### FormSectionCard
- Purpose: wrap a group of related form fields into an independent, elevated card (icon + title header), replacing divider-only section separation in create/edit modals.
- Location: `src/App/components/forms/FormSectionCard.tsx`.
- Behavior: rounded corners (14px), subtle border (`colorBorderSecondary`), `boxShadowTertiary`, circular icon badge (28px) tinted with `color` prop (defaults to `colorPrimary`).
- When to use: any create/edit modal that groups fields into logical sections (e.g., Basic Info, Personal Profile, Financial Profile) and needs a "profile" feel instead of a flat CRUD form.
- When not to use: single-purpose modals with fewer than ~4 fields, or inline filter bars where a full card header adds unnecessary weight.

### ToggleFormItem
- Purpose: render a boolean `Form.Item` as a label-left / switch-right row instead of spreading multiple `Switch` controls horizontally.
- Location: `src/App/components/forms/ToggleFormItem.tsx`.
- Behavior: uses `noStyle` on the underlying `Form.Item` so it can be embedded directly in a custom flex row; rows are separated by a bottom border for scanability.
- When to use: any form with 2+ boolean toggles that benefit from vertical listing (financial/preferences sections).
- When not to use: a single isolated boolean field (use a plain `Form.Item` + `Switch` instead).

### Shared entity-details content (`LeadDetailsContent`)
- Purpose: keep two or more "view details" surfaces (e.g. Kanban card modal and Management table modal) visually identical by extracting the whole read-only details body into one component.
- Location/reference implementation: `src/App/components/LeadDetailsContent/LeadDetailsContent.tsx`, consumed by `src/App/pages/Leads/LeadsKanban.tsx` and `src/App/pages/Management/Leads.tsx`.
- Behavior:
  - Receives the entity (`lead: Lead`) plus optional page-specific resolvers (e.g. `resolveBrokerName`); owns all section layout via `FormSectionCard` + `Row`/`Col`, including the restricted-contact banner.
  - Dense grid conventions: 2-column rows for paired fields, 3-column (`md=8`) or 4-column (`md=6`) rows for short tag/date fields, always `xs={24}` so fields stack on narrow screens; two `FormSectionCard`s can sit side-by-side in one `Row` with `style={{ height: '100%', marginBottom: 0 }}` (the card accepts an optional `style` prop and collapses its header margin when `children` is empty — e.g. a Tags section with no tags renders title-only).
  - Value formatting lives inside the component (`getLabelFromValue` + `leadConstants` options, `formatPhoneNumber`, `toTitleCase`, `dayjs` for `DD/MM/YYYY HH:mm`).
- When to use: the same entity's details are shown in more than one place, or a details body is large enough to justify its own component.
- When not to use: surfaces that intentionally show different field subsets per context — prefer a shared component with props/variants over duplicating bodies, but don't force unrelated detail views into one component.

### Single-entity "split square" pattern
- Purpose: for screens managing a strictly-limited singleton (or very small, capped-count) resource per tenant (e.g. one WhatsApp instance per organization) that also has an inline "connect" flow (QR code, pairing code, etc.), replace the standard `DataTable` + `FloatingActionButton` combo — and any separate connect modal — with one large centered square block per entity, split in half: connection data/actions on one side, the live connect artifact (QR code) and confirmation on the other.
- Location/reference implementation: `src/App/pages/Management/WhatsAppInstances.tsx`.
- Behavior:
  - Empty state (no entity yet): a large (`maxWidth: 420`, `minHeight: 320`) dashed-border button block, centered vertically and horizontally in the content area, with a circular accent-tinted "+" icon (`Plus` from `@phosphor-icons/react`) and helper text. Hover/focus state swaps the dashed border and background tint to the accent color (state-driven via `useState`, not direct DOM mutation).
  - Populated state: one card per existing entity (`maxWidth: 560`, `minHeight: 360`, `aspectRatio: '4 / 3'` on desktop; stacks to a column with `aspectRatio: undefined` below a `700px` width breakpoint tracked via a small `useIsNarrow` resize hook — no CSS-in-JS media queries needed), split by a `borderRight`/`borderBottom` divider into two equal flex halves:
    - Left/top half: icon badge, instance name, status `Tag` (when not connected), connected phone/profile metadata, and the primary accent `Button` driving the connect action (e.g. "Gerar QR Code" / "Gerar novo QR Code"). After connecting, the status tag is intentionally omitted because the right half already shows a success confirmation.
    - Right/bottom half: the live artifact area — placeholder icon+copy before anything is generated, a `Spin` while loading, the QR `img` (base64) with instructions while connecting, and a green `CheckCircle` (phosphor, `weight="fill"`) confirmation block once connected. This replaces a separate "QR code modal" entirely; the connect flow never leaves the card. The QR source must accept both full `data:image/png;base64,...` URIs and raw Base64 strings.
  - A `Dropdown` (`MoreOutlined` trigger) absolutely positioned top-right of the whole square holds secondary/destructive actions (refresh status, disconnect, delete) instead of a table actions column.
  - Status polling (e.g. every 3s while `Connecting`) is driven from the page itself (per-instance interval refs, cleared on unmount/disconnect/delete) rather than a modal's own lifecycle, since the artifact area is always mounted once the entity exists.
  - The whole content area should use `minHeight: 'calc(100vh - 64px)'` with the block wrapper as a `flex: 1` centered container, so the card visually dominates the page instead of sitting at the top like a table.
- When to use: entities with a hard or near-hard cap of 1 (or a very small fixed number) per tenant, where a full list/table would be mostly empty chrome around a single row, and there's a "connect"-style secondary artifact (QR/pairing code) that benefits from staying visible next to the entity's data instead of a popup.
- When not to use: any resource that can realistically grow beyond a handful of rows per tenant, or any connect flow without a persistent visual artifact — keep using `PageHeader` + `DataTable`/`EmptyState` + `FloatingActionButton` (see `Users.tsx`, `Customers.tsx`) for those, and a regular modal for one-off actions without ongoing polling.
- Migration guidance: if a capped-count screen later needs to support more than ~2-3 entities, migrate back to the standard `DataTable` + `FloatingActionButton` pattern rather than stacking multiple large squares in a grid; if the connect artifact stops needing live polling/persistence, a simple modal is simpler than this split-square layout.

### Standalone action screen pattern
- Purpose: for single-purpose flows entered from an external deep link (e.g. a WhatsApp notification URL like `/leads/aceite/{id}`), where the user must complete exactly one decision/task and app chrome (sidebar, header, breadcrumbs) would be noise — especially on mobile.
- Location/reference implementation: `src/App/pages/LeadAcceptance/LeadAcceptance.tsx` (route registered directly in `src/Routes/Router.tsx`, outside the `MainLayout` route group and absent from `AppRoutes.tsx` so it never appears in the menu).
- Behavior:
  - Page is a `minHeight: 100vh` flex-centered shell rendering a single card (`maxWidth ~480`, `borderRadius 16`, `colorBgContainer` + `colorBorderSecondary`) — works on desktop but is designed mobile-first; primary actions are stacked full-width `Button`s with `height ≥ 48px`.
  - Authentication is still enforced by the `Private` guard, which appends `?redirect=<current path>` to `/login`; `Login.tsx` returns the user via `getSafeRedirect` (validates internal relative paths, rejects `//`/`scheme:` open redirects). The axios 401 interceptor also preserves the current path.
  - Screen state is resolved once per fetch into an explicit union (`loading` / `notFound` / `forbidden` / `error` / `awaiting` / `expired` / `accepted` / `unavailable`) from the API response's masking flags (`contactInfoRestricted`, `acceptedAt`, `expiresAt`, `isLost`, `saleId`) plus HTTP status (404/403). Action failures (400) show the backend message via `useUiFeedback` and re-fetch to resync.
  - Buttons carry a per-action loading flag and are disabled while any action is in flight, preventing double submits.
  - External links open with `window.open(url, '_blank', 'noopener,noreferrer')`; clipboard writes use `navigator.clipboard` with the `document.execCommand('copy')` fallback (see `LeadCard.handleCopyContact`).
- When to use: authenticated one-shot flows triggered by links outside the app (notifications, e-mails, QR codes) where the target user may not be logged in and may be on a phone.
- When not to use: any screen that's part of normal in-app navigation or needs surrounding context/navigation — keep those inside `MainLayout` and register them in `AppRoutes.tsx`.

### Stage function menu label (pipeline columns)
- Purpose: show the pipeline stage's assigned "função" (`requiredStageType`) as a non-clickable header item inside the column's 3-dots dropdown, before the action items.
- Location/reference implementation: `src/utils/pipelineStageMenu.tsx` (`stageFunctionMenuItems`); consumed by `src/App/components/KanbanColumn/KanbanColumn.tsx` (Leads kanban) and `src/App/pages/Sales/SalesKanban.tsx` (Sales kanban inline column menu).
- Behavior: returns a `disabled` menu item (keeps the dropdown open on click; inner spans set explicit `token.colorText`/`colorTextSecondary` so the disabled greying does not hurt readability) followed by a `divider`. Falls back to `Nenhuma função` when the stage has no function.
- When to use: column-level option menus in kanban boards (Leads and Sales pipelines) — spread the returned items at the top of `menuItems`.
- When not to use: menus unrelated to pipeline stages, or as a substitute for a real info section — it is a compact contextual hint only.

### Stage-function gate modal (kanban drag interception)
- Purpose: intercept a kanban drag-and-drop move when the target (or source) stage carries a semantic `requiredStageType.code` that requires extra data or a decision before the move completes.
- Location/reference implementation: `src/App/components/modais/LeadVisitModal.tsx` (LEAD_VISIT entry/exit), plus the `LEAD_REQUIRES_UPDATE`/`LEAD_IN_ANALYSIS` interception that reuses `LeadFormModal` in `src/App/pages/Leads/LeadsKanban.tsx` (`handleDragEnd`).
- Behavior:
  - `handleDragEnd` returns the same-column early-exit **before** any stage-function checks, so reordering inside a column never opens a modal.
  - The drop is parked in `pendingStageChange` state; the modal's submit calls `moveLeadToStage(leadId, targetStageId, payload)` and the optimistic update patches both `pipelineStageId` and the full `pipelineStage` object (plus any function-specific fields like `visitDoneAt`).
  - Cancelling the modal clears `pendingStageChange` and the lead stays in its original column — the modal is a hard gate.
  - A dedicated modal (not the full edit form) is used when the function needs focused input (e.g. visit scheduling with `DatePicker showTime`); the shared `LeadFormModal` is used when the function means "complete the lead data".
  - Reuse the standard modal shell: `destroyOnHidden`, theme-aware `styles.content`, `Cancelar` + primary action, `useUiFeedback` for errors.
- When to use: any new `RequiredStageType` code whose stage transition must collect data or confirmation from the user before persisting.
- When not to use: purely visual stage flags (organizational functions) or transitions with no required input — let them move directly.

### Kanban filter/action toolbar
- Purpose: keep global filters and page actions visually distinct on dense Kanban headers so users can scan and operate them without confusing actions with filters.
- Location/reference implementation: `src/App/components/KanbanToolbar/KanbanToolbar.tsx`, used by `src/App/pages/Leads/LeadsKanban.tsx` and `src/App/pages/Sales/SalesKanban.tsx`.
- Behavior:
  - Renders separate accessible `role="group"` regions for filters and actions, with independent theme-token surfaces and borders.
  - Desktop places the flexible, wrapping filters group beside the compact actions group; mobile stacks the groups and uses full-width actions. Responsiveness uses the shared `useBreakpoint()` hook.
  - Keep filter clearing compact and conditional on active filters. Normally keep the primary/common action visible; when the toolbar must be especially compact, the action set may be grouped under one overflow `Dropdown`, with the most frequent action first and explicit labels on all menu items.
  - An icon-only overflow trigger must have an accessible name and tooltip. The component owns only grouping/layout. Each page owns its filter state, permissions, handlers, and action content.
- When to use: Kanban headers with multiple global filters and separate page-level actions.
- When not to use: filter-only toolbars, single-action headers, or non-Kanban surfaces that have an existing page-specific header pattern.
- Migration guidance: pass filters and actions as separate React nodes with meaningful accessible group labels; do not place action buttons in the filter slot or recreate the group surfaces/styles in each Kanban page.

### Kanban column internal filter
- Purpose: let a single kanban column filter its own cards when a stage function produces meaningful sub-states (e.g. LEAD_VISIT → Agendadas vs Realizadas).
- Location/reference implementation: `KanbanColumn` accepts an optional `headerExtra?: ReactNode` rendered between the header and the card list; `LeadsKanban` passes a `Segmented` (`Todas`/`Agendadas`/`Realizadas`) only for stages whose `requiredStageType.code` matches, and applies the filter inside the `leadsByStage` memo.
- Behavior: filter state lives in the page (not the column); filtering happens before cards reach the column so `leadCount` and rendering stay consistent; the column itself stays generic.
- When to use: a stage function that splits its cards into distinct subsets worth isolating.
- When not to use: global filters (they belong in the page header) or columns where every card shares the same sub-state — an always-on segmented control would be noise.

### Lead acceptance countdown + expired card state
- Purpose: render a lead's acceptance window (`lead.expiresAt`) as human-readable time and flag expired cards visually.
- Location/reference implementation: `src/utils/leadTime.ts` (`formatTimeAmountShort` → `2d 5h` / `4h 23min` / `12min 34s` / `45s`, `formatTimeAmountLong` → pt-BR phrases like `2 dias e 5 horas`); consumed by `src/App/components/LeadCountdown/LeadAcceptanceCountdown.tsx`; expired border in `src/App/components/LeadCard/LeadCard.tsx`.
- Behavior:
  - The pill never renders negative time — once `expiresAt` passes it shows `Expirado` in the red tone and wraps itself in a `Tooltip` (`Expirado há {formatTimeAmountLong(...)}`).
  - The countdown keeps its own 1s interval; it reports flips upward via the optional `onExpiredChange` callback so the parent card can paint a red border (`rgba(248, 113, 113, 0.7)`) without running a second interval. Gate the border on the countdown being visible (`shouldShowCountdown`) so a stale flag cannot persist after the pill unmounts.
  - Parents lazy-init their expired state from `expiresAt` so an already-expired lead renders red on first paint.
- When to use: any lead-time display (acceptance windows, SLAs) — reuse `leadTime.ts` instead of hand-rolling `MM:SS` math.
- When not to use: static timestamps (created/updated dates) — keep `dayjs(...).fromNow()`/`format` for those; the helper is for durations, not absolute dates.

### Shared create/edit form modal
- Purpose: reuse one complete entity form for both "create" and "edit" flows instead of maintaining a simplified create variant.
- Location/reference implementation: `src/App/components/modais/LeadFormModal.tsx` — `isCreate = !initialValues?.id` switches title (`Novo Lead`/`Editar Lead`), submit label (`Criar`/`Salvar`), and the save branch (`createLead` vs. `updateLead` + `updateLeadAnalysis` + `assignBroker`). Mounted from `LeadsKanban` and `Management/Leads` as a dedicated instance (`createModalOpen`), separate from the edit instance.
- Behavior:
  - Create-only fields are conditionally rendered (e.g. `source` select); shared fields keep the same layout in both modes.
  - Non-form state must be reset when opening without `initialValues` (e.g. `draftBrokerId`), since `destroyOnClose` only resets `Form` fields.
  - Role-aware bits stay client-side only as hints — the API re-enforces them (broker is force-self-assigned server-side; the broker picker simply isn't rendered for non-admins).
  - If an existing modal instance's `onSaved` carries extra workflow logic (e.g. the kanban edit modal completes a `pendingStageChange`), mount a **separate instance** for creation — do not overload one instance with divergent submit semantics.
  - Create payloads use an explicit `CreateXPayload` interface (no server-managed fields like `pipelineStageId`/`organizationId`/`status`), not `Omit<Entity, 'id'>` — prevents invalid binds and accidental privilege fields.
- When to use: restoring or adding entity creation where a full-featured edit form already exists.
- When not to use: create flows that collect only 2–3 trivial fields (a lightweight inline form may be cheaper) or entities whose create semantics differ fundamentally from edit (e.g. multi-step wizards).

### Shared auth page shell (`AuthPageShell`)
- Purpose: keep every standalone auth screen (login, first-access invite, shared registration link, future recovery/onboarding pages) visually identical by extracting the split-screen layout into one component.
- Location/reference implementation: `src/App/components/AuthPageShell/AuthPageShell.tsx`, consumed by `src/App/pages/Login/Login.tsx`, `src/App/pages/PrimeiroAcesso/PrimeiroAcesso.tsx`, and `src/App/pages/CadastroCompartilhado/CadastroCompartilhado.tsx`.
- Behavior:
  - Desktop split: ~2/3 visual panel (`login-cover.png`, `contain`, centered, white surface) + ~1/3 form panel (`flex: 0 0 33.3333%`, `colorBgContainer` — never `colorBgBase`). Mobile/tablet hides the image panel and the form panel goes full-width with `100dvh`.
  - Flex-column panel: content area (`flex: 1`) + copyright footer pinned to the panel bottom. No nested `Paper`/`Card` inside the panel — content is exposed directly on the surface.
  - `align` prop controls vertical placement: default `center` (tall registration forms) or `flex-start` with proportional `vh` top padding (`~14vh` desktop / `~6vh` mobile) for short forms like Login.
  - Theme-aware logo (`logo.png` light / `logo-white.png` dark via `useThemeMode`), ~108px, centered, followed by left-aligned `heading`/`description` props.
  - Form conventions inside the shell: single column, `layout="vertical"`, Ant `requiredMark` (never hardcode `*` in labels), registration forms use internal placeholders instead of labels, `size="large"` inputs, `block` + `size="large"` primary submit. The shell owns `maxWidth` — children must not add their own `maxWidth`/`paddingInline` (nested caps squeeze the form).
- When to use: any standalone (non-`MainLayout`) authentication or public-facing entry screen.
- When not to use: screens inside the authenticated app chrome, or one-shot task pages with their own centered-card pattern (`LeadAcceptance`).

### Avatar photo upload (`UserPhotoUpload`)
- Purpose: optional profile-photo selection with square crop, shared across registration, invite, profile, and admin user forms.
- Location/reference implementation: `src/App/components/UserPhotoUpload/UserPhotoUpload.tsx`.
- Behavior:
  - Compact centered avatar (88px); hover/focus overlay exposes only an edit icon; clicking opens a `Popover` anchored to the avatar with `Visualizar foto` / `Adicionar foto` / `Remover foto` — no inline dropzone in the form, no helper caption under the avatar.
  - File selection happens in a `Modal` with `Upload.Dragger`; validation (JPEG/PNG/WebP, ≤10MB) runs in `beforeUpload` before opening a second `Modal` with `react-easy-crop` (`aspect={1}`, `cropShape="round"`, zoom `Slider`); the crop is rasterized via canvas to a JPEG `File` passed to `onChange`.
  - Temporary `URL.createObjectURL` objects are tracked in refs and revoked on replace/cancel/unmount; `resetSignal` clears a pending preview.
  - Two persistence modes: forms pass the `File` up for the parent submit (registration `FormData`), while `onRemovePersisted` (profile page) fires the delete API immediately.
  - Feedback via `useUiFeedback`; a11y via `aria-label` on the overlay button and keyboard-focusable overlay.
- When to use: any user-facing avatar/photo field, staged (FormData) or immediate-persistence flows.
- When not to use: multi-image galleries (use `PropertyImageGallery`) or non-image uploads.

### Analytics dashboard filter bar (`AnalyticsDashboardFilters`)
- Purpose: keep dashboard-level filters role-aware and visually consistent across Management and Broker analytic dashboards.
- Location/reference implementation: `src/App/components/dashboard/AnalyticsDashboardFilters.tsx`, consumed by `src/App/pages/Dashboard/ManagementDashboard.tsx` and `src/App/pages/Dashboard/BrokerDashboardV1.tsx`.
- Behavior: renders a compact theme-aware `Card` containing a required `RangePicker` period filter. Admins additionally see broker selection plus disabled placeholders for future scopes (store/team/manager/group). Broker profiles see only the period control. The component owns control layout and emits the complete `ManagementDashboardFilters` object; each page owns data loading and API integration.
- When to use: analytic dashboard pages that share the `/dashboard/*` filter contract.
- When not to use: Kanban toolbars, CRUD list filters, or dashboards whose backend query contract differs from the analytic dashboard filter model.
- Migration guidance: keep unavailable future dimensions disabled and labeled clearly instead of wiring misleading query parameters to unrelated entities.

---

## Screens to migrate to this design system

Priority 1 (modals/forms):
- `src/App/components/modais/CommissionForm.tsx`
- `src/App/pages/Management/Users.tsx` (embedded modal)
- `src/App/pages/Properties/Companies.tsx` (embedded modal)

Migrated to `FormSectionCard` / `ToggleFormItem` pattern:
- `src/App/components/modais/CustomerForm.tsx`
- `src/App/pages/Management/Customers.tsx` (embedded modal)

Priority 2 (table consistency + actions):
- `src/App/pages/Properties/Properties.tsx` (status tags and inline modal refinement)
- `src/App/pages/Commissions/Commissions.tsx` (header hierarchy and action standardization)
- `src/App/pages/Management/Customers.tsx`
- `src/App/pages/Management/Users.tsx`

Priority 3 (global consistency):
- dashboard widgets in `src/App/components/dashboards/*`

---

## Opportunities for new reusable components

1. `FormSection` component
- Encapsulate section title, subtitle, divider, spacing.
- Use in all create/edit modals.

2. `EntityModalShell` component
- Standard header/body/footer modal shell.
- Includes inline FAB primary action + cancel action.

3. `StatusBadge` generic component
- Wrap active/inactive and simple semantic states.
- Theme-aware color logic (replace ad-hoc `Tag` colors).

4. `ActionIconGroup` component
- Standard actions column with tooltip+icon buttons.
- Enforce spacing and a11y attributes.

5. `UploadCardGrid` component
- Reusable staged/uploaded preview cards with reorder/delete affordances.

6. `DataTableSection` component
- Standard title + controls + table wrapper for consistent spacing and density.

7. `KanbanBoard` pattern
- Horizontal scrollable columns for status-based workflow management.
- Use for entities with clear status transitions (e.g., Leads, Deals, Tasks).
- When to use: When users need to visualize and manage pipeline stages, drag-and-drop status changes are frequent, and visual workflow progression is important.
- When not to use: For simple CRUD lists without status transitions, when data volume is very high, or when status changes are rare/complex.
- Implementation reference: `src/App/pages/Leads/LeadsKanban.tsx`
- Key requirements:
  - Use `@dnd-kit` for drag-and-drop with 8px activation constraint to distinguish clicks from drags
  - Entire card should be draggable with click-to-view-details interaction
  - Interactive elements (menu buttons, actions) must stop propagation to prevent drag initiation
  - Status changes should use PATCH endpoint with `{ status }` payload, not full entity PUT
  - Use inline styles, not `css` prop
  - Dark-mode-first with theme tokens
  - Horizontal scrollbar should be visible and container should use `minHeight: 0` for proper flex scrolling

8. `DashboardFunnel` pattern
- Uses the established inverted-pyramid visualization for cumulative lead totals.
- Width is based on the configured milestone position, not on the value, so the
  visual structure stays stable while the numbers represent "how many reached
  this milestone".
- When to use: When the metric means "how many reached this milestone".
- When not to use: Do not interpret the width as a proportional data value or
  as the current distribution of leads between stages.
- Implementation reference: `src/App/components/dashboard/DashboardFunnel.tsx`
- Key requirements:
  - The totals view uses equal-width bars and displays the denominator percentage alongside each count
  - Displays count prominently (large font, bold) with label below
  - Uses theme-aware colors via `getSeriesColor` and `useThemeMode`
  - Responsive to container height prop
  - Dark-mode-first with appropriate shadows
  - Works with generic `StatusGroup` data structure

9. `SteppedTabs` pattern
- Multi-step form experience using Ant Design Steps component combined with hidden Tabs for content organization.
- When to use: When a form has many logical sections that benefit from progressive disclosure (e.g., lead conversion with sale info + customer profile), when users need clear visual progress through a complex workflow, or when reducing cognitive load by showing one section at a time is beneficial.
- When not to use: For simple forms with fewer than ~8 fields, when all sections need to be visible simultaneously for cross-field validation, or when rapid tab switching is the primary interaction pattern.
- Implementation reference: `src/App/components/modais/LeadConversionModal.tsx`
- Key requirements:
  - Use Ant Design `Steps` component with `current` prop to show progress
  - Use Ant Design `Tabs` with hidden tab bar (`tabBarStyle={{ display: 'none' }}`) for content organization
  - Maintain single form instance across all tabs
  - Footer should include navigation buttons (Previous/Next) and primary CTA only on final step
  - Reset step state when modal opens
  - Use semantic icons for each step matching the section content
  - Dark-mode-first with theme tokens
  - Keep form validation per-step or validate all on final submission

10. Loading state pattern
- Visual feedback for async operations (API calls, form submissions, data loading).
- When to use: Whenever an async operation takes more than ~200ms to complete, including form submissions, data fetching, and any user-triggered API calls.
- When not to use: For synchronous operations, instant state changes, or when the operation completes faster than human perception (~100ms).
- Implementation reference: `src/App/components/FloatingActionButton/FloatingActionButton.tsx`
- Key requirements:
  - Always show loading state on the triggering element (button, form submit action)
  - Disable the triggering element while loading to prevent duplicate submissions
  - Use visual indicators (spinners, progress indicators) that are clearly visible
  - For FloatingActionButton: ensure loading spinner shows even when icon is null
  - For standard buttons: use Ant Design `loading` prop
  - For forms: use Form `submitting` state or custom loading flag
  - For data fetching: use Spin component or skeleton loaders for content areas
  - Maintain loading state until the async operation completes (success or error)
  - Provide error feedback when loading fails (via useUiFeedback hook)

---

## Mobile UI standards

Single source of truth for responsive behavior (mirrors `MAIN_SPEC.md` → Section 8 → "Mobile UI Standards & Guidelines").

### Strategy and breakpoints

- Adaptive strategy — no mobile-first rewrite of existing desktop UI.
- **Only source of responsive JS state**: `useBreakpoint()` from `src/hooks/useBreakpoint.ts` → `{ isMobile (<768), isTablet (768–1023), isDesktop (≥1024) }`, built on MUI `useMediaQuery` + theme breakpoints.
- MUI theme breakpoints are overridden in `buildTheme()` (`src/contexts/ThemeContext.tsx`): `{ xs: 0, sm: 768, md: 1024, lg: 1280, xl: 1536 }`.
- **Forbidden**: ad-hoc `useMediaQuery`, `window.innerWidth`/`resize` listeners, and inline CSS media queries in components. Use the hook or Antd `Row`/`Col` breakpoints.
- Antd `Col` breakpoints are independent of MUI (`xs` < 576, `md` ≥ 768, `lg` ≥ 992) — treat `xs`/`sm` as "compact"; prefer `xs={24}` to stack on mobile.

### Layout

- Mobile content is single-column; page padding 12px horizontal (`MainLayout`), 16px vertical between sections.
- Gutter: `xs: 8`, `sm+: 16`. No fixed widths on cards/tables.
- Full-screen containers use `100dvh` (never `100vh` alone). With `viewport-fit=cover` (in `index.html`), apply `env(safe-area-inset-*)` padding to full-screen containers and floating actions.

### Touch and interaction

- Touch targets: minimum 44×44px, preferred 48px. Primary buttons full-width `height ≥ 48px` (reference: `LeadAcceptance`). List/menu items `minHeight 48px` on mobile. Icon-only actions `minWidth/minHeight ≥ 44px` on mobile.
- No hover-dependent actions on mobile — always provide a tap equivalent (⋯ menu, visible button, or detail modal).
- Feedback always via `useUiFeedback`; transitions ≤ 200ms.

### Mobile navigation

- MUI `Drawer` (temporary) is the official mobile nav — no bottom nav. Width `min(300px, 85vw)`, items `minHeight 48px`, closes on navigation, applies safe-area padding.
- TopBar on mobile: hamburger + truncated title + tenant chip (initials → `Popover` with full name/slug) + user menu. `HeaderControls` never render in the TopBar on mobile; the page renders its own controls in the body (reference: `BrokerDashboardV1`, `ManagementDashboard`).
- Tenant identity is never fully hidden on mobile.

### Content rules

- First fold = primary action + key info; secondary metadata goes to expansion/detail.
- Tables: 2–3 essential columns on mobile or a card list; audit columns and secondary actions move to ⋯/detail.
- Portrait is primary; landscape works without dedicated optimization. Max ~2 elevation levels; lazy-load images; avoid heavy shadows in long lists.

---

## Mandatory workflow for future UI implementation

Before implementing any new UI:
1. Read this file (`/skills/frontend-ui-patterns.md`).
2. Compare target implementation against these standards.
3. Reuse existing components whenever possible.
4. Reuse `FloatingActionButton` where primary CTA emphasis is needed.
5. Reuse PropertyForm modal patterns for create/edit flows.
6. Reuse spacing hierarchy and sectioning model.
7. Reuse theme-aware styling via tokens and `ThemeContext`.
8. Avoid creating new visual patterns without explicit justification.

If a new UI pattern is introduced:
- Update this skill file in the same change.
- Document when it should be used.
- Document when it should not be used.
- Keep this document as an evolving design system artifact.
