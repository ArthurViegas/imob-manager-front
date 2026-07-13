# Broker Dashboard V1

## Overview

The Broker Dashboard is a productivity-focused dashboard designed for individual brokers. Unlike the Management Dashboard which answers "How is the company performing?", the Broker Dashboard answers "What should I work on today and how am I performing?".

Every metric displayed is scoped ONLY to the authenticated broker. No company-wide information or data from other brokers is displayed.

## Architecture

### Backend

#### DTO Hierarchy

```
BrokerDashboardDTO (Root)
├── BrokerKPIDTO
│   ├── LeadsReceivedThisMonth
│   ├── LeadsReceivedToday
│   ├── LeadsAccepted
│   ├── AcceptanceRate
│   ├── SalesThisMonth
│   ├── MonthlyGoalPercentage
│   ├── ExpectedCommission
│   ├── ConversionRate
│   └── ConversionRateVariation
├── List<FunnelStageDTO> (LeadFunnel)
├── FunnelSummaryDTO
│   ├── OverallConversionRate
│   ├── AverageSalesCycleDays
│   └── CompletedSalesCount
├── BrokerPerformanceDTO
│   ├── AverageTicket
│   ├── ApprovalRate
│   ├── AverageConversionTimeDays
│   ├── MonthlyGoalProgress
│   └── MonthlySalesCount
├── List<CategoryDistributionDTO> (LeadStatusDistribution)
├── List<TrendDataDTO> (MonthlySalesTrend)
├── List<BrokerPriorityDTO>
│   ├── Type
│   ├── Count
│   ├── Label
│   ├── Icon
│   └── NavigationPath
└── List<RecentSaleDTO>
    ├── SaleId
    ├── CustomerName
    ├── PropertyName
    ├── SaleValue
    ├── Commission
    ├── Status
    └── SaleDate
```

#### Reusable DTOs

The following generic DTOs are reused from the Management Dashboard:

- `FunnelStageDTO` - Ordered, cumulative funnel stage
- `FunnelSummaryDTO` - Funnel summary metrics
- `CategoryDistributionDTO` - Categorical distribution for charts
- `TrendDataDTO` - Time-series trend data

#### Endpoint

```
GET /api/dashboard/broker
Authorization: ADMIN or BROKER
Query Parameters:
  - startDate (optional)
  - endDate (optional)
  - companyId (optional)
  - brokerId (optional - auto-scoped to authenticated broker)
```

#### Broker Scoping

The endpoint automatically applies broker scoping via the `ApplyBrokerScope` method in `DashboardController`:

- If the authenticated user is a BROKER, their UserId is used as the brokerId
- If the authenticated user is an ADMIN, they can optionally specify a brokerId
- This ensures brokers can only see their own data

#### Service Layer

**IDashboardService**
- `GetBrokerDashboardAsync` - Main orchestrator method

**IDashboardMetricsService** (New Methods)
- `GetBrokerKPIsAsync` - Broker-specific KPIs
- `GetBrokerPerformanceAsync` - Performance metrics
- `GetBrokerPrioritiesAsync` - Actionable priority items
- `GetRecentSalesAsync` - Recent sales for broker
- `GetLeadStatusDistributionAsync` - Lead status distribution

**Reused Methods**
- `GetCorporateFunnelAsync` - Same funnel, broker-scoped
- `GetFunnelSummaryAsync` - Same summary, broker-scoped
- `GetTrendsAsync` - Same trend service, broker-scoped

### Frontend

#### Service Layer

**dashboardService.ts**
- `getBrokerDashboard` - API call to `/api/dashboard/broker`
- TypeScript interfaces for all DTOs

#### Hook

**useBrokerDashboard.ts**
- Custom React hook for data fetching
- Returns: `{ data, loading, error, refresh }`
- Auto-fetches on mount and filter changes

#### Component

**BrokerDashboardV1.tsx**
- Main dashboard screen component
- Reuses existing dashboard components:
  - `DashboardMetricCard`
  - `DashboardMetricGrid`
  - `DashboardFunnel`
  - `DashboardDonutChart`
  - `DashboardTrendChart`
  - `DashboardSection`

#### Layout

Responsive grid layout targeting 1920x1080 resolution:

- **Row 1**: 5 KPI cards (full width)
- **Row 2**: Sales Funnel (60%) + Performance Cards (40%)
- **Row 3**: Lead Status Donut (33%) + Monthly Sales (33%) + Priorities (33%)
- **Row 4**: Recent Sales table (full width)

## Widgets

### Row 1: KPI Cards

#### KPI 1: Leads Recebidos
- **Display**: Total leads received this month
- **Secondary**: New leads received today
- **Icon**: UsersThree
- **Color**: Blue (#60A5FA)
- **Sparkline**: Decorative

#### KPI 2: Leads Aceitos
- **Display**: Accepted leads count
- **Secondary**: Acceptance rate percentage
- **Icon**: Target
- **Color**: Green (#4ADE80)
- **Sparkline**: Decorative

#### KPI 3: Vendas
- **Display**: Sales completed this month
- **Secondary**: Monthly goal percentage (if available), otherwise "Mês Atual"
- **Icon**: Handshake
- **Color**: Orange (#FF7A18)
- **Sparkline**: Decorative

#### KPI 4: Comissão Prevista
- **Display**: Expected commission (Paid + Pending)
- **Scope**: Broker's commissions only
- **Icon**: CurrencyDollar
- **Color**: Purple (#C084FC)
- **Sparkline**: Decorative

#### KPI 5: Conversão
- **Display**: Lead → Sale conversion rate
- **Secondary**: Variation vs previous month (if available)
- **Icon**: Wallet
- **Color**: Light Blue (#38BDF8)
- **Sparkline**: Decorative

### Row 2: Sales Funnel + Performance

#### My Sales Funnel (Left - 60%)
- **Component**: `DashboardFunnel` (reused from Management Dashboard)
- **Stages**:
  1. New Lead (Blue)
  2. Accepted Lead (Green)
  3. Proposal Sent (Orange)
  4. Under Analysis (Red)
  5. Financing Approved (Purple)
  6. Contract Signed (Teal - Sales stage)
  7. Sale Completed (Emerald - Sales stage)
- **Summary Cards**:
  - Overall Conversion Rate
  - Average Sales Time
  - Total Sales

#### My Performance (Right - 40%)
Four performance cards:

1. **Average Ticket** - Average sale value
2. **Approval Rate** - Financing Approved → Sales Completed
3. **Average Conversion Time** - Lead → Sale (in days)
4. **Monthly Goal** - Progress toward monthly goal (if available)

### Row 3: Distribution + Trends + Priorities

#### My Leads by Status (Left - 33%)
- **Component**: `DashboardDonutChart` (reused)
- **Data**: Lead status distribution
- **Interaction**: Click to navigate to filtered Lead Pipeline
- **Statuses**: New, AwaitingAcceptance, Accepted, Contacted, VisitScheduled, ProposalSent, UnderAnalysis, FinancingApproved, InSalesProcess, Lost, AwaitingManagerReview, Converted

#### Monthly Sales Evolution (Center - 33%)
- **Component**: `DashboardTrendChart` (reused)
- **Data**: Sales quantity by month
- **Future**: Switch between Sales, VGV, Commission
- **Current**: Sales only

#### My Priorities (Right - 33%)
- **Purpose**: Most important widget - actionable items
- **Display**: Vertical list of priority items
- **Examples**:
  - ⚠ X Leads aguardando aceitação
  - 📄 X Propostas pendentes
  - 🏦 X Aprovações de financiamento
  - ✍ X Contratos aguardando assinatura
- **Interaction**: Click to navigate to related screen
- **Empty State**: "Tudo em dia. ✅"

### Row 4: Recent Sales

#### Recent Sales Table
- **Columns**:
  - Customer
  - Property
  - Sale Value
  - Commission
  - Status (with color-coded tags)
  - Date
- **Limit**: Latest 5 sales
- **Action**: "Ver todas as vendas" link

## Metrics & Calculations

### Broker KPIs

#### Leads Received This Month
```csharp
Count(Leads WHERE CreatedAt >= MonthStart AND CreatedAt <= MonthEnd AND AssignedBrokerId = BrokerId)
```

#### Leads Received Today
```csharp
Count(Leads WHERE CreatedAt >= Today AND CreatedAt < Today + 1 AND AssignedBrokerId = BrokerId)
```

#### Leads Accepted
```csharp
Count(Leads WHERE CreatedAt >= MonthStart AND CreatedAt <= MonthEnd AND Status >= Accepted AND AssignedBrokerId = BrokerId)
```

#### Acceptance Rate
```csharp
(LeadsAccepted / LeadsReceivedThisMonth) * 100
```

#### Sales This Month
```csharp
Count(Sales WHERE CreatedAt >= MonthStart AND CreatedAt <= MonthEnd AND BrokerId = BrokerId)
```

#### Expected Commission
```csharp
Sum(Commissions WHERE UserId = BrokerId).BrokerCommission
```

#### Conversion Rate
```csharp
(SalesThisMonth / LeadsReceivedThisMonth) * 100
```

#### Conversion Rate Variation
```csharp
((CurrentMonthRate - PreviousMonthRate) / PreviousMonthRate) * 100
```

### Broker Performance

#### Average Ticket
```csharp
Average(Sales WHERE BrokerId = BrokerId).SaleValue
```

#### Approval Rate
```csharp
(CompletedSales / FinancingApprovedLeads) * 100
```

#### Average Conversion Time
```csharp
Average(Sales WHERE Status = Completed AND BrokerId = BrokerId).CreatedAt - Lead.CreatedAt (in days)
```

### Priorities

Priority items are generated based on counts of items in specific statuses:

- **Awaiting Acceptance**: Leads with `Status == AwaitingAcceptance`
- **Proposal Pending**: Leads with `Status == ProposalSent`
- **Financing Approval**: Leads with `Status == UnderAnalysis`
- **Contract Signature**: Sales with `Status == ContractPreparation`

Only items with count > 0 are displayed.

## Visual Language

The Broker Dashboard maintains the same visual language as the Management Dashboard:

- **Cards**: Same border radius, shadows, spacing
- **Charts**: Same colors, tooltips, legends
- **Typography**: Same font sizes, weights, colors
- **Theme**: Same dark/light mode support
- **Icons**: Phosphor Icons (same as Management Dashboard)

### Color Palette

- **Blue**: #60A5FA (Leads)
- **Green**: #4ADE80 (Success/Acceptance)
- **Orange**: #FF7A18 (Sales)
- **Purple**: #C084FC (Commission)
- **Light Blue**: #38BDF8 (Conversion)
- **Teal**: #14B8A6 (Contract Signed)
- **Emerald**: #10B981 (Sale Completed)

## Future Roadmap

The following features are reserved for future implementation:

### Daily Agenda
- Calendar view of daily tasks
- Appointment scheduling
- Customer follow-ups

### Tasks
- Task management system
- Due dates and priorities
- Task completion tracking

### Goal Tracking
- Monthly/quarterly/yearly goals
- Progress visualization
- Goal comparison with peers

### Notifications
- Real-time alerts
- Lead expiration warnings
- Commission payment notifications

### Calendar Integration
- Sync with external calendars
- Meeting scheduling
- Reminder system

## Technical Notes

### Broker Scoping

All queries automatically filter by the authenticated broker's ID. The `ApplyBrokerScope` method in `DashboardController` ensures:

1. Brokers can only see their own data
2. Admins can optionally view a specific broker's data
3. No arbitrary brokerId parameters are allowed for brokers

### Performance Considerations

- All dashboard queries are optimized with proper indexing
- Eager loading (Include) is used for navigation properties
- Single database round-trip where possible
- In-memory aggregation for computed properties

### Placeholder Features

The following features are marked as TODO and will be implemented when the underlying data structures are available:

1. **Monthly Goals**: Requires a goals/quotas table
2. **Commission Calculation**: Currently returns 0, requires commission table join

## Testing

### Backend Tests

Test cases should cover:

1. Broker scoping (brokers see only their data)
2. Admin access (admins can view any broker's data)
3. KPI calculations accuracy
4. Priority item generation
5. Recent sales ordering
6. Date range filtering

### Frontend Tests

Test cases should cover:

1. Component rendering with loading states
2. Empty state handling
3. Navigation from priority items
4. Chart rendering with various data
5. Responsive layout behavior
6. Error handling

## Deployment Checklist

- [ ] Backend DTOs created
- [ ] Service methods implemented
- [ ] Controller endpoint added
- [ ] Frontend service method added
- [ ] Frontend hook created
- [ ] Dashboard component created
- [ ] Route configured
- [ ] Documentation updated
- [ ] Tests written
- [ ] Accessibility verified
- [ ] Responsive design tested
