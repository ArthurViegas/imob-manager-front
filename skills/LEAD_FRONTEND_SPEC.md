# Lead Frontend Specification

## Overview
This document describes the Lead management frontend implementation for the imob-manager-front application. Note: Frontend implementation is not yet complete - this spec serves as a guide for future development.

---

## 1. TypeScript Interfaces

### 1.1 Lead Interface
```typescript
export interface Lead {
  id: string
  name: string
  phoneNumber?: string
  email?: string
  source: LeadSource
  status: LeadStatus
  assignedBrokerId?: string
  notes?: string
  active: boolean
  convertedCustomerId?: string
  convertedSaleId?: string
  createdAt: string
  updatedAt?: string
}
```

### 1.2 LeadSource Enum
```typescript
export enum LeadSource {
  Unknown = 0,
  Facebook = 1,
  Instagram = 2,
  Website = 3,
  Referral = 4,
  WalkIn = 5,
  WhatsApp = 6,
  Other = 7
}
```

### 1.3 LeadStatus Enum
```typescript
export enum LeadStatus {
  New = 0,
  Contacted = 1,
  VisitScheduled = 2,
  ProposalSent = 3,
  UnderAnalysis = 4,
  FinancingApproved = 5,
  Converted = 6,
  Lost = 7
}
```

---

## 2. Frontend Services (To Be Implemented)

### 2.1 leadService.ts
**Location**: `src/services/leadService.ts`

**Methods to implement**:
```typescript
export const getLeads = async (): Promise<Lead[]> => {
  const { data } = await api.get<Lead[]>('/leads')
  return data
}

export const getLeadById = async (id: string): Promise<Lead> => {
  const { data } = await api.get<Lead>(`/leads/${id}`)
  return data
}

export const createLead = async (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> => {
  const { data } = await api.post<Lead>('/leads', lead)
  return data
}

export const updateLead = async (id: string, lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> => {
  const { data } = await api.put<Lead>(`/leads/${id}`, lead)
  return data
}

export const deleteLead = async (id: string): Promise<void> => {
  await api.delete(`/leads/${id}`)
}

export const convertLeadToCustomer = async (id: string): Promise<Customer> => {
  const { data } = await api.post<Customer>(`/leads/${id}/convert`)
  return data
}
```

**API Endpoints**:
- GET `/leads`
- GET `/leads/{id}`
- POST `/leads`
- PUT `/leads/{id}`
- DELETE `/leads/{id}`
- POST `/leads/{id}/convert`

---

## 3. Frontend Components (To Be Implemented)

### 3.1 LeadForm Modal
**Location**: `src/App/components/modais/LeadForm.tsx`

**Purpose**: Modal form for creating and editing leads

**Fields**:
- Name (required)
- PhoneNumber (optional)
- Email (optional)
- Source (dropdown with LeadSource options)
- Status (dropdown with LeadStatus options)
- AssignedBrokerId (dropdown of brokers - optional)
- Notes (textarea - optional)
- Active (toggle - default true)

**Form Validation**:
- Name: Required
- Email: Format validation if provided
- Phone: Format validation if provided

**Props**:
```typescript
interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (lead: Lead) => void
  initialValues?: Partial<Lead>
}
```

**Behavior**:
- Auto-set status to `LeadStatus.New` on create
- Auto-set source to `LeadSource.Unknown` if not selected
- Auto-set active to true on create
- Use `useUiFeedback` for success/error messages
- Follow PropertyForm modal pattern for consistency

**UI Pattern**: Follow PropertyFormScrollable pattern with sections:
- Basic Information (Name, Phone, Email)
- Lead Details (Source, Status, Assigned Broker)
- Additional Information (Notes, Active)

---

### 3.2 Leads Management Page
**Location**: `src/App/pages/Management/Leads.tsx`

**Purpose**: Main page for managing leads

**Features**:
- Table display of all leads
- Status badge with color coding
- Source badge
- Convert to Customer action button
- Edit/Delete actions (admin only)
- Embedded modal for create/edit
- FloatingActionButton for create action (admin only)
- Filter by status
- Search by name/email/phone
- Use `useUiFeedback` for confirmations and messages

**Table Columns**:
- Name
- Phone
- Email
- Source (Tag/Badge)
- Status (Tag/Badge with color)
- Assigned Broker (if assigned)
- Created At (date)
- Actions (Convert, Edit, Delete - admin only)

**Status Badge Colors**:
- New: Blue
- Contacted: Cyan
- VisitScheduled: Purple
- ProposalSent: Orange
- DocumentsRequested: Yellow
- Converted: Green
- Lost: Red

**Authorization**:
- Admin: Full CRUD access with actions column
- Broker: View only (no actions column, no FAB) - or filter to own leads

**State Management**:
```typescript
const [leads, setLeads] = useState<Lead[]>([])
const [loading, setLoading] = useState(false)
const [modalOpen, setModalOpen] = useState(false)
const [editingLead, setEditingLead] = useState<Lead | null>(null)
const [statusFilter, setStatusFilter] = useState<LeadStatus | null>(null)
const [searchTerm, setSearchTerm] = useState('')
```

**Actions**:
- `handleSave` - Creates or updates lead
- `handleEdit` - Opens modal in edit mode
- `handleOpenModal` - Opens modal in create mode
- `handleDelete` - Shows confirmation and deletes lead
- `handleConvert` - Converts lead to customer

**UI Pattern**: Follow Customers.tsx pattern with additional convert action

---

### 3.3 LeadStatusBadge Component
**Location**: `src/App/components/LeadStatusBadge/LeadStatusBadge.tsx`

**Purpose**: Reusable badge for lead status with color coding

**Props**:
```typescript
interface Props {
  status: LeadStatus
  variant?: 'default' | 'compact' | 'detailed'
}
```

**Behavior**:
- Color based on status
- Display status label
- Optional detailed view with description

---

### 3.4 LeadSourceBadge Component
**Location**: `src/App/components/LeadSourceBadge/LeadSourceBadge.tsx`

**Purpose**: Reusable badge for lead source

**Props**:
```typescript
interface Props {
  source: LeadSource
  variant?: 'default' | 'icon'
}
```

**Behavior**:
- Display source label
- Optional icon for source (Facebook, Instagram, WhatsApp icons)

---

## 4. UI Patterns

### 4.1 Form Pattern
- Follow PropertyFormScrollable pattern
- Section-based layout with dividers
- Required fields: Name
- Optional fields: Phone, Email, Assigned Broker, Notes
- Dropdowns for Source and Status with enum options
- Toggle for Active status
- Use Ant Design Form with vertical layout

### 4.2 Table Pattern
- Standard Ant Design Table
- Status column with LeadStatusBadge
- Source column with LeadSourceBadge
- Actions column with icon buttons (Convert, Edit, Delete)
- Pagination for large datasets
- Search/filter functionality
- Sortable columns

### 4.3 Modal Pattern
- Reuse same modal for create and edit
- Title changes based on mode ("Cadastrar Lead" vs "Editar Lead")
- Button text changes based on mode ("Cadastrar" vs "Salvar")
- Form resets on open
- Pre-fills values on edit
- Follow PropertyForm modal header/body/footer pattern

### 4.4 Convert Action Pattern
- Convert button in actions column
- Confirmation dialog before conversion
- Success message with link to new customer
- Auto-refresh lead list after conversion
- Disable convert button if already converted

### 4.5 Status Badge Pattern
- Color-coded based on status
- Follow CommissionPaymentStatusBadge pattern
- Support multiple variants (default, compact, detailed)

---

## 5. User Feedback

### 5.1 Success Messages
- "Lead cadastrado com sucesso!" - On create
- "Lead atualizado com sucesso!" - On update
- "Lead excluído com sucesso" - On delete
- "Lead convertido para cliente com sucesso!" - On conversion

### 5.2 Error Messages
- "Erro ao cadastrar lead" - On create failure
- "Erro ao salvar lead" - On update failure
- "Erro ao excluir lead" - On delete failure
- "Erro ao converter lead" - On conversion failure
- "Lead já foi convertido" - If already converted

### 5.3 Confirmation Dialogs
```typescript
// Delete confirmation
ui.confirm({
  title: 'Excluir lead',
  content: `Tem certeza que deseja excluir "${lead.name}"?`,
  okText: 'Excluir',
  okType: 'danger',
  cancelText: 'Cancelar',
  onOk: async () => { /* delete logic */ }
})

// Convert confirmation
ui.confirm({
  title: 'Converter lead em cliente',
  content: `Tem certeza que deseja converter "${lead.name}" em cliente?`,
  okText: 'Converter',
  cancelText: 'Cancelar',
  onOk: async () => { /* convert logic */ }
})
```

---

## 6. Data Flow

### 6.1 Create Flow
1. User clicks FloatingActionButton
2. Modal opens with empty form
3. User fills fields and submits
4. `createLead` API call
5. Success message shown
6. Lead added to local state
7. Modal closes

### 6.2 Edit Flow
1. User clicks "Editar" button
2. Modal opens with pre-filled form
3. User modifies fields and submits
4. `updateLead` API call
5. Success message shown
6. Lead list refreshed
7. Modal closes

### 6.3 Delete Flow
1. User clicks "Excluir" button
2. Confirmation dialog shown
3. User confirms
4. `deleteLead` API call
5. Success message shown
6. Lead list refreshed

### 6.4 Convert Flow
1. User clicks "Converter" button
2. Confirmation dialog shown
3. User confirms
4. `convertLeadToCustomer` API call
5. Success message shown with customer link
6. Lead status updated to Converted
7. Lead list refreshed
8. Option to navigate to new customer

---

## 7. Known Issues (To Be Addressed During Implementation)

### 7.1 Backend Limitations
1. **No Broker Filtering**: API returns all leads (should filter by AssignedBrokerId)
2. **No Email Validation**: API doesn't validate email format
3. **No Phone Validation**: API doesn't validate phone format
4. **Empty CPF on Conversion**: Customer created with empty CPF
5. **No Duplicate Detection**: Can create duplicate leads

### 7.2 Frontend Considerations
1. **No Existing Implementation**: Complete frontend needs to be built
2. **Broker Filtering**: Need to decide if brokers see all leads or only their own
3. **CPF Handling**: Need to handle empty CPF after conversion (prompt user to fill)
4. **Status Transitions**: Should validate status transitions in UI
5. **Lead Scoring**: Consider adding lead priority/scoring UI

---

## 8. Recommended Implementation Order

1. **Phase 1: Basic CRUD**
   - Create leadService.ts
   - Create LeadForm modal
   - Create Leads management page
   - Implement create, read, update, delete

2. **Phase 2: Conversion Flow**
   - Implement convert to customer action
   - Handle empty CPF scenario
   - Add navigation to customer after conversion

3. **Phase 3: Enhanced UX**
   - Add status badge component
   - Add source badge component
   - Implement search/filter
   - Add pagination

4. **Phase 4: Advanced Features**
   - Broker filtering
   - Lead history/timeline
   - Lead scoring
   - Follow-up reminders

---

## 9. Integration Points

### 9.1 Customer Integration
- Convert action creates Customer
- Navigate to Customer page after conversion
- Link lead to customer in UI

### 9.2 Broker Integration
- Assign broker dropdown in form
- Display assigned broker in table
- Filter leads by broker (if implemented)

### 9.3 Auth Integration
- Use `useAuth` hook to get user profile
- Admin/Broker role check for UI permissions
- Actions column hidden for brokers (if read-only)

### 9.4 UI Feedback Integration
- Use `useUiFeedback` hook for all user messages
- Follow project's feedback pattern (no direct Modal.confirm)

---

## 10. Component Dependencies

### 10.1 External Dependencies
- `antd` - UI components (Modal, Form, Input, Table, Tag, Button, Select, Switch)
- `react` - React framework
- `@ant-design/icons` - Icon components (UserIcon, ConvertIcon, etc.)

### 10.2 Internal Dependencies
- `leadService` - API service (to be created)
- `customerService` - Existing customer service
- `useAuth` - Authentication context
- `useUiFeedback` - User feedback hook
- `FloatingActionButton` - Reusable FAB component

---

## 11. Accessibility

### 11.1 Requirements
- Basic keyboard navigation via Ant Design
- Form labels present
- ARIA labels for custom interactions
- Focus management in modal
- Screen reader announcements for status changes

### 11.2 Improvements Needed
1. Add ARIA labels to action buttons
2. Ensure focus management in modal
3. Add keyboard shortcuts for common actions
4. Ensure color contrast meets WCAG standards
5. Add screen reader announcements for conversion

---

## 12. Performance Considerations

1. **Pagination**: Implement pagination for large lead lists
2. **Memoization**: Memoize table columns and filters
3. **Virtualization**: Consider virtual scrolling for long lists
4. **Debouncing**: Debounce search input
5. **Caching**: Consider caching lead data

---

## 13. Testing Strategy

### 13.1 Unit Tests Needed
- LeadForm component
- Form validation
- Modal open/close behavior
- Service functions
- Badge components

### 13.2 Integration Tests Needed
- Create lead flow
- Edit lead flow
- Delete lead flow
- Convert lead flow
- Permission-based UI rendering

### 13.3 E2E Tests Needed
- Full lead management workflow
- Conversion to customer workflow
- Cross-browser compatibility
- Mobile responsiveness

---

## 14. Design System Compliance

### 14.1 Must Follow
- Consult `skills/frontend-ui-patterns.md` before implementation
- Use PropertyFormScrollable as reference for modal patterns
- Use FloatingActionButton for primary CTA
- Use theme tokens for colors
- Support dark and light mode
- Use `useUiFeedback` for all user messages

### 14.2 Pattern Reuse
- Reuse PropertyForm modal structure
- Reuse Customers table pattern
- Reuse status badge pattern from commissions
- Reuse form validation patterns
- Reuse confirmation dialog pattern

---

## 15. Future Enhancements

1. **Lead Timeline**: Visual timeline of lead status changes
2. **Lead Scoring**: Priority scoring based on source and engagement
3. **Follow-up Reminders**: Automated reminders for broker follow-ups
4. **Lead Analytics**: Dashboard with lead conversion metrics
5. **Bulk Actions**: Bulk assign, bulk status change
6. **Lead Import**: Import leads from CSV/Excel
5. **Lead Export**: Export leads for reporting
6. **Email Integration**: Send emails directly from lead view
7. **WhatsApp Integration**: Send WhatsApp messages from lead view
8. **Lead Duplication Detection**: Warn on duplicate email/phone
9. **Lead Notes History**: Track notes with timestamps
10. **Lead Source Analytics**: Track conversion rates by source
