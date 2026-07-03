# Dashboard V2 - Frontend Implementation

## Summary

Refactored the Management Dashboard to use the new Corporate Funnel backend endpoint and redesigned the layout according to the V2 specifications. The Corporate Funnel represents the complete commercial journey from Lead to Sale, combining both business modules into a single funnel visualization.

## Changes Made

### 1. Frontend Service Updates

**File:** `src/services/dashboardService.ts`

- Added `FunnelStage` interface to match backend `FunnelStageDTO`
- Updated `ManagementDashboard` interface to include `corporateFunnel: FunnelStage[]` (renamed from `leadFunnel`)
- Backend endpoint `/dashboard/management` returns `CorporateFunnel` data

### 2. Dashboard Funnel Component Update

**File:** `src/App/components/dashboard/DashboardFunnel.tsx`

- Changed from `StatusGroup` to `FunnelStage` data structure
- Updated props: `groups` → `stages`, `statusLabels` → `stageLabels`
- Added `stageColors` prop to support custom colors per stage
- Added percentage display for each funnel stage
- Now displays cumulative conversion (how many reached at least this stage)
- Maintains pyramid visualization with theme-aware colors
- Generic component that renders any funnel stages provided by backend

### 3. New Reusable Components

#### DashboardDonutChart
**File:** `src/App/components/dashboard/DashboardDonutChart.tsx`

- Generic donut chart for categorical data visualization
- Theme-aware with dark/light mode support
- Configurable inner/outer radius, legend, tooltip
- Empty state handling
- Reusable for Leads by Origin, Sales by Type, etc.

#### DashboardCommercialPerformance
**File:** `src/App/components/dashboard/DashboardCommercialPerformance.tsx`

- Displays commercial KPIs: Average Ticket, Conversion Rate, Sales This Month, Average Sales Cycle
- Gracefully hides unavailable metrics (null/undefined)
- Calculates Average Ticket from sales and VGV
- Theme-aware colored metric cards
- Loading skeleton support

#### DashboardBrokerPodium
**File:** `src/App/components/dashboard/DashboardBrokerPodium.tsx`

- Top 3 brokers with podium styling (gold, silver, bronze)
- Special visual treatment for #1 (gold gradient, crown icon)
- Remaining brokers listed in compact format
- Displays: Avatar, Broker Name, Sales, VGV, Conversion
- Theme-aware with loading skeletons

### 4. Dashboard Layout Refactor

**File:** `src/App/pages/Dashboard/ManagementDashboard.tsx`

#### KPI Cards (Row 1)
Updated to match requirements:
- **Leads Recebidos** (was "Leads Hoje") - Shows leadsThisMonth
- **Leads Aceitos** (new) - Calculated from funnel AcceptedLead stage
- **Vendas** (was "Vendas no Mês") - Shows salesThisMonth
- **VGV** (was "VGV no Mês") - Shows vgvThisMonth
- **Conversão** (was "Taxa de Conversão") - Shows conversionRate

#### Row 2: Corporate Funnel + Commercial Performance
- **Left (14 cols):** Corporate Funnel - Uses new `DashboardFunnel` with `FunnelStage` data
- **Right (10 cols):** Commercial Performance - New `DashboardCommercialPerformance` component
- Removed: Lead Pipeline, Operational Alerts

#### Row 3: Leads by Origin + Monthly Sales
- **Left (12 cols):** Leads by Origin - Empty state with placeholder message
- **Right (12 cols):** Monthly Sales - Uses `trends.salesByMonth` with `TrendDataDTO`
- Note: Backend must add leads by origin data in future

#### Row 4: Top Brokers
- Full-width section with podium styling
- Uses new `DashboardBrokerPodium` component
- Removed: Commission Trend chart

### 5. Corporate Funnel Stage Labels and Colors

**File:** `src/App/pages/Dashboard/ManagementDashboard.tsx`

Added Portuguese label mapping for Corporate Funnel stages:
```typescript
const CORPORATE_FUNNEL_STAGE_LABELS: Record<string, string> = {
  NewLead: 'Novo Lead',
  AcceptedLead: 'Lead Aceito',
  Docs: 'Docs',
  Analysis: 'Análise',
  Approved: 'Aprovado',
  ContractSigned: 'Contrato Assinado',
  Sold: 'Vendidos',
}
```

Added color mapping to differentiate Lead stages (1-5) from Sales stages (6-7):
```typescript
const CORPORATE_FUNNEL_STAGE_COLORS: Record<string, string> = {
  NewLead: '#3B82F6',           // Blue (Lead stage)
  AcceptedLead: '#22C55E',      // Green (Lead stage)
  Docs: '#F59E0B',              // Orange/Yellow (Lead stage)
  Analysis: '#EF4444',         // Red/Orange (Lead stage)
  Approved: '#8B5CF6',          // Purple (Lead stage)
  ContractSigned: '#14B8A6',   // Teal (Sales stage)
  Sold: '#10B981',              // Emerald (Sales stage)
}
```

### 6. Component Exports

**File:** `src/App/components/dashboard/index.ts`

Added exports for new components:
- `DashboardDonutChart`
- `DashboardCommercialPerformance`
- `DashboardBrokerPodium`

## Backend Integration

### Backend Endpoint
- **Endpoint:** `GET /api/dashboard/management`
- **DTO:** `ManagementDashboardDTO` includes `CorporateFunnel: List<FunnelStageDTO>`
- **Service:** `DashboardMetricsService.GetCorporateFunnelAsync()` implemented

### Funnel Stage Data Structure
Backend returns cumulative funnel stages:
- `Stage`: Corporate funnel stage name (e.g., "NewLead", "AcceptedLead", "ContractSigned", "Sold")
- `Order`: Integer position in funnel (0-6)
- `Count`: Cumulative count (entities that reached at least this stage)
- `Percentage`: Cumulative percentage relative to total leads received

### Corporate Funnel Stages (from backend)
1. **NewLead** - Lead.Status == New
2. **AcceptedLead** - Lead.Status >= Accepted
3. **Docs** - Lead.Status >= ProposalSent
4. **Analysis** - Lead.Status >= UnderAnalysis
5. **Approved** - Lead.Status >= FinancingApproved
6. **ContractSigned** - Sale.Status >= ContractSigned
7. **Sold** - Sale.Status == Completed

**Note:** Lost leads are excluded from funnel (cannot determine drop-off stage). Sales stages (6-7) come directly from Sales module, not derived from Leads.

## Theme Compliance

All components follow the design system from `skills/frontend-ui-patterns.md`:
- Theme-first: Dark/light mode support via `useThemeMode()`
- Token-first: Uses Ant Design theme tokens
- No hardcoded colors (except specific accent colors for metrics)
- Proper spacing hierarchy (8pt-based rhythm)
- Loading skeletons instead of full-page spinners
- Friendly empty states

## Reusable Components Created

### DashboardDonutChart
- **When to use:** Categorical data visualization (Leads by Origin, Sales by Type, Commission Distribution)
- **When not to use:** Time-series data (use DashboardTrendChart), complex multi-dimensional data

### DashboardCommercialPerformance
- **When to use:** Displaying commercial KPIs in a dashboard (Average Ticket, Conversion Rate, Sales, Sales Cycle)
- **When not to use:** When metrics require complex calculations or drill-down interactions

### DashboardBrokerPodium
- **When to use:** Ranking displays where top performers need visual emphasis (Top Brokers, Top Sales)
- **When not to use:** Simple tabular rankings without podium requirement (use DashboardRankingTable)

## Missing Backend Data

### Leads by Origin
- **Status:** Not yet implemented in backend
- **Frontend:** Empty state with placeholder message
- **Future:** Backend should add origin grouping to dashboard service

### Average Sales Cycle
- **Status:** Not yet calculated in backend
- **Frontend:** Gracefully hidden when null/undefined
- **Future:** Backend should calculate average days from lead creation to sale

## Performance Considerations

- All components use memoization where appropriate
- DashboardFunnel renders fixed pyramid (no expensive calculations)
- Loading skeletons provide perceived performance
- Empty states prevent unnecessary renders
- Recharts components use ResponsiveContainer for optimal sizing

## Responsiveness

Layout uses Ant Design grid system:
- **Desktop (md+):** Multi-column layout (14/10, 12/12 splits)
- **Tablet/mobile (xs):** Single column layout (24 cols)
- All components adapt to container width

## Future Broker Dashboard Compatibility

The new components are designed for reuse in Broker Dashboard:
- `DashboardDonutChart` - Generic for any categorical data
- `DashboardCommercialPerformance` - Accepts optional props, hides unavailable metrics
- `DashboardBrokerPodium` - Can display company ranking or property ranking with same structure
- `DashboardFunnel` - Already generic, works with any FunnelStage data

## Backend Fields Consumed

### From ManagementDashboardDTO
- `KPIs.leadsThisMonth` - Leads Recebidos card
- `KPIs.salesThisMonth` - Vendas card, Commercial Performance
- `KPIs.vgvThisMonth` - VGV card, Commercial Performance (for Average Ticket)
- `KPIs.conversionRate` - Conversão card, Commercial Performance
- `corporateFunnel` - Corporate Funnel visualization, Leads Aceitos calculation
- `trends.salesByMonth` - Monthly Sales chart
- `brokerRanking` - Top Brokers podium

### Not Used (Removed)
- `KPIs.leadsToday` - Removed from KPI cards
- `KPIs.commissionGenerated` - Removed from KPI cards
- `KPIs.commissionPaid` - Removed from KPI cards
- `KPIs.pendingCommissions` - Removed from KPI cards
- `pipeline.leadPipeline` - Replaced by corporateFunnel
- `pipeline.salesPipeline` - Not displayed
- `alerts` - Operational alerts section removed
- `trends.commissionByMonth` - Commission trend chart removed
- `trends.vgvByMonth` - Not displayed

## Documentation Updates

This file should be referenced for:
- Understanding the new dashboard architecture
- Reusing components in other dashboards
- Adding new metrics to Commercial Performance
- Implementing Leads by Origin backend support

## Corporate Funnel Refactor (Latest Update)

### Overview
The Lead Funnel has been refactored to a Corporate Funnel that represents the complete commercial journey from Lead to Sale. The funnel now combines both business modules (Leads and Sales) into a single visualization.

### Key Changes
- **Backend:** Renamed `GetLeadFunnelAsync` to `GetCorporateFunnelAsync` in `DashboardMetricsService`
- **DTO:** Renamed `LeadFunnel` property to `CorporateFunnel` in `ManagementDashboardDTO`
- **Frontend:** Updated interface and component to use `corporateFunnel` instead of `leadFunnel`
- **Stages:** Reduced from 9 operational Lead stages to 7 business milestone stages
- **Data Source:** Sales stages (6-7) come directly from Sales module, not derived from Leads

### Stage Mapping
1. **Novo Lead** - Lead.Status == New
2. **Lead Aceito** - Lead.Status >= Accepted
3. **Docs** - Lead.Status >= ProposalSent
4. **Análise** - Lead.Status >= UnderAnalysis
5. **Aprovado** - Lead.Status >= FinancingApproved
6. **Contrato Assinado** - Sale.Status >= ContractSigned
7. **Vendidos** - Sale.Status == Completed

### Color Differentiation
- Lead stages (1-5): Blue, Green, Orange, Red, Purple palette
- Sales stages (6-7): Teal, Emerald palette
- Visual distinction communicates the transition from Lead process to Sales process

### Component Reusability
The `DashboardFunnel` component remains generic and can render any funnel stages provided by the backend, allowing future dashboards to define different funnels without component changes.
