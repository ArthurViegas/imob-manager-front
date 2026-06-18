# Customer Frontend Specification

## Overview
This document describes the Customer management frontend implementation for the imob-manager-front application, including components, services, UI patterns, and user interactions.

---

## 1. TypeScript Interfaces

### 1.1 Customer Interface
```typescript
interface Customer {
  id: string
  name: string
  cpf: string
  email: string
  phoneNumber: string
  status: boolean
}
```

---

## 2. Frontend Services

### 2.1 customerService.ts
**Location**: `src/services/customerService.ts`

**Methods**:
- `getCustomers(): Promise<Customer[]>` - Fetches all customers
- `createCustomer(customer: Omit<Customer, 'id'>)` - Creates new customer
- `updateCustomer(id: string, customer: Omit<Customer, 'id'>)` - Updates customer
- `deleteCustomer(id: string): Promise<void>` - Deletes customer

**API Endpoints**:
- GET `/customers`
- POST `/customers`
- PUT `/customers/{id}`
- DELETE `/customers/{id}`

---

## 3. Frontend Components

### 3.1 CustomerForm Modal
**Location**: `src/App/components/modais/CustomerForm.tsx`

**Purpose**: Modal form for creating and editing customers

**Features**:
- Reusable modal for both create and edit operations
- Fields: Name, CPF, Email, PhoneNumber
- Email is optional in form validation
- Uses `useUiFeedback` for success/error messages
- Auto-sets `status = true` on create

**Form Validation**:
- Name: Required
- CPF: Required
- Email: Optional
- PhoneNumber: Required

**Props**:
```typescript
interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (customer: Customer) => void
  initialValues?: Partial<Customer>
}
```

**Behavior**:
- Resets form on open
- Pre-fills values when editing
- Shows success/error messages via `useUiFeedback`
- Calls `onSaved` callback after successful operation

**UI Pattern**: Basic Ant Design Modal with vertical form layout

---

### 3.2 Customers Management Page
**Location**: `src/App/pages/Management/Customers.tsx`

**Purpose**: Main page for managing customers

**Features**:
- Table display of all customers
- Status badge (green for active, red for inactive)
- Edit/Delete actions (admin only)
- Embedded modal for create/edit
- FloatingActionButton for create action (admin only)
- Uses `useUiFeedback` for confirmations and messages

**Table Columns**:
- Name
- CPF
- Email
- PhoneNumber
- Status (Tag component)
- Actions (Edit/Delete - admin only)

**Authorization**:
- Admin: Full CRUD access with actions column
- Broker: View only (no actions column, no FAB)

**State Management**:
```typescript
const [customers, setCustomers] = useState<Customer[]>([])
const [loading, setLoading] = useState(false)
const [modalOpen, setModalOpen] = useState(false)
const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
```

**Actions**:
- `handleSave` - Creates or updates customer
- `handleEdit` - Opens modal in edit mode
- `handleOpenModal` - Opens modal in create mode
- `handleDelete` - Shows confirmation and deletes customer

**UI Pattern**: Standard CRUD table with embedded modal

---

## 4. UI Patterns

### 4.1 Form Pattern
- Vertical layout using Ant Design Form
- Required fields: Name, CPF, PhoneNumber
- Optional field: Email
- No status toggle in CustomerForm (auto-sets to true)
- Uses Ant Design Input components
- Basic validation rules

### 4.2 Table Pattern
- Standard Ant Design Table
- Status column with Tag component (green/red)
- Actions column with link buttons (admin only)
- No pagination (loads all customers at once)
- No search/filter functionality
- Row key: `id`

### 4.3 Modal Pattern
- Reuses same modal for create and edit
- Title changes based on mode ("Cadastrar Cliente" vs "Editar Cliente")
- Button text changes based on mode ("Cadastrar" vs "Salvar")
- Form resets on open
- Pre-fills values on edit
- onCancel resets editing state

### 4.4 Status Badge Pattern
```typescript
<Tag color={status ? 'green' : 'red'}>
  {status ? 'Ativo' : 'Inativo'}
</Tag>
```

### 4.5 FloatingActionButton Pattern
- Only visible for admin users
- Positioned absolute bottom-right (24px from edges)
- Label: "Cadastrar Cliente"
- Triggers modal in create mode

---

## 5. User Feedback

### 5.1 Success Messages
- "Cliente cadastrado com sucesso!" - On create
- "Cliente atualizado com sucesso!" - On update
- "Cliente excluído com sucesso" - On delete

### 5.2 Error Messages
- "Erro ao cadastrar cliente" - On create failure
- "Erro ao salvar cliente" - On update failure
- "Erro ao excluir cliente" - On delete failure

### 5.3 Confirmation Dialog
```typescript
ui.confirm({
  title: 'Excluir cliente',
  content: `Tem certeza que deseja excluir "${customer.name}"?`,
  okText: 'Excluir',
  okType: 'danger',
  cancelText: 'Cancelar',
  onOk: async () => { /* delete logic */ }
})
```

---

## 6. Data Flow

### 6.1 Create Flow
1. User clicks FloatingActionButton
2. Modal opens with empty form
3. User fills fields and submits
4. `createCustomer` API call
5. Success message shown
6. Customer added to local state
7. Modal closes

### 6.2 Edit Flow
1. User clicks "Editar" button
2. Modal opens with pre-filled form
3. User modifies fields and submits
4. `updateCustomer` API call
5. Success message shown
6. Customer list refreshed
7. Modal closes

### 6.3 Delete Flow
1. User clicks "Excluir" button
2. Confirmation dialog shown
3. User confirms
4. `deleteCustomer` API call
5. Success message shown
6. Customer list refreshed

---

## 7. Known Issues

### 7.1 Current Limitations
1. **No Pagination**: All customers loaded at once
2. **No Search/Filter**: No way to search customers
3. **No Sorting**: Table columns not sortable
4. **No CPF Formatting**: CPF displayed as plain string
5. **No Phone Formatting**: Phone number displayed as plain string
6. **No Email Validation**: Email format not validated in form
7. **No CPF Validation**: CPF format not validated in form
8. **Duplicate Modal**: Both CustomerForm.tsx and embedded modal in Customers.tsx exist

### 7.2 UI/UX Issues
1. **Modal Inconsistency**: Two different modal implementations
2. **No Empty State**: No message when no customers exist
3. **No Loading State**: Loading not shown during API calls
4. **No Error Boundary**: No error handling for component failures
5. **Status Toggle**: Status field not visible in CustomerForm modal

---

## 8. Recommended Improvements

### 8.1 UI/UX Improvements
1. Remove duplicate modal (use only CustomerForm component)
2. Add empty state when no customers exist
3. Add loading indicators for API calls
4. Add CPF formatting (XXX.XXX.XXX-XX)
5. Add phone formatting ((XX) XXXXX-XXXX)
6. Add email validation in form
7. Add CPF validation in form
8. Add status toggle in CustomerForm
9. Add search/filter functionality
10. Add pagination for large datasets
11. Add sorting to table columns
12. Add error boundary

### 8.2 Code Quality
1. Extract table columns to separate component
2. Extract action handlers to custom hook
3. Add TypeScript strict mode compliance
4. Add unit tests for components
5. Add integration tests for user flows

---

## 9. Integration Points

### 9.1 Commission Integration
- Customer name and CPF displayed in commission listings
- Customer dropdown in CommissionForm
- Customer service used by CommissionForm

### 9.2 Auth Integration
- Uses `useAuth` hook to get user profile
- Admin/Broker role check for UI permissions
- Actions column hidden for brokers

### 9.3 UI Feedback Integration
- Uses `useUiFeedback` hook for all user messages
- Follows project's feedback pattern (no direct Modal.confirm)

---

## 10. Component Dependencies

### 10.1 External Dependencies
- `antd` - UI components (Modal, Form, Input, Table, Tag, Button, Switch)
- `react` - React framework
- `@ant-design/icons` - Icon components (if used)

### 10.2 Internal Dependencies
- `customerService` - API service
- `useAuth` - Authentication context
- `useUiFeedback` - User feedback hook
- `FloatingActionButton` - Reusable FAB component

---

## 11. Accessibility

### 11.1 Current State
- Basic keyboard navigation via Ant Design
- Form labels present
- No ARIA labels for custom interactions
- No focus management in modal

### 11.2 Improvements Needed
1. Add ARIA labels to action buttons
2. Ensure focus management in modal
3. Add keyboard shortcuts for common actions
4. Ensure color contrast meets WCAG standards
5. Add screen reader announcements for status changes

---

## 12. Performance Considerations

1. **No Pagination**: All customers loaded at once (issue with large datasets)
2. **No Memoization**: Table columns recreated on each render
3. **No Virtualization**: Long lists may cause performance issues
4. **No Debouncing**: Search/filter would need debouncing if added

---

## 13. Testing Strategy

### 13.1 Unit Tests Needed
- CustomerForm component
- Form validation
- Modal open/close behavior
- Service functions

### 13.2 Integration Tests Needed
- Create customer flow
- Edit customer flow
- Delete customer flow
- Permission-based UI rendering

### 13.3 E2E Tests Needed
- Full customer management workflow
- Cross-browser compatibility
- Mobile responsiveness
