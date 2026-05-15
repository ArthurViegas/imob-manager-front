# Adapt Frontend to New Backend DTOs

This prompt provides instructions for adapting the imob-manager-front React application to work with the new backend DTOs that include full nested relations.

## Context

The backend (imob-manager) has been updated with new entity structures from imob-integrator:
- All entities now use Guid instead of int for Id fields
- Company entity now has: Cnpj (was cnpj), IsActive (was status), CreatedAt, UpdatedAt
- Property entity has many new fields and nested relations (Typologies, Images, Features, ProviderAccount)
- New GET endpoints return DTOs with full nested relations: PublicCompanyWithRelationsDTO and PublicPropertyWithRelationsDTO

## Frontend Architecture

**Tech Stack:** React 19 + TypeScript + Vite, Ant Design (UI), Axios (HTTP), React Router

**Key Files:**
- `src/services/companyService.ts` - Company API interface and service functions
- `src/services/propertyService.ts` - Property API interface and service functions
- `src/services/api.ts` - Axios configuration with interceptors
- `src/App/pages/Properties/Companies.tsx` - Company management page
- `src/App/pages/Properties/Properties.tsx` - Property management page
- `src/App/components/modais/PropertyForm.tsx` - Property create/edit modal

## Required Changes

### 1. Update Company Interface and Service
**File:** `src/services/companyService.ts`

Current interface:
```typescript
interface Company {
  id: string
  name: string
  cnpj: string
  status: boolean
}
```

Update to:
```typescript
interface Company {
  id: string
  name: string
  cnpj: string  // Keep lowercase for consistency with existing code
  isActive: boolean  // Change from status
  createdAt: string
  updatedAt: string | null
}
```

Also update the create/update function parameters to use `isActive` instead of `status`.

### 2. Update Property Interface and Service
**File:** `src/services/propertyService.ts`

Current interface:
```typescript
interface Property {
  id: string
  name: string
  cnpj: string
  companyId: number  // WRONG: should be string (Guid)
  company: Company
  status: boolean
}
```

Update to match the new backend DTO structure. Since the backend now returns nested relations, you have two options:

**Option A (Recommended):** Create a simplified interface for the table display, keeping only essential fields
```typescript
interface Property {
  id: string
  name: string
  companyId: string  // Change from number to string
  company: Company
  isActive: boolean  // Change from status
}
```

**Option B:** Create full interface with all fields from the new DTO and add interfaces for nested entities (Typology, Image, Feature, ProviderAccount)

### 3. Update PropertyForm Component
**File:** `src/App/components/modais/PropertyForm.tsx`

- Change `companyId` type from number to string in the form
- Update the Select component value handling to use string
- Update form field names to match the new interface (isActive instead of status)

### 4. Update Companies Page
**File:** `src/App/pages/Properties/Companies.tsx`

- Update column dataIndex from `status` to `isActive`
- Update form field names in the modal (isActive instead of status, cnpj instead of cnpj if needed)
- Update the properties modal columns to use the new Property interface

### 5. Update Properties Page
**File:** `src/App/pages/Properties/Properties.tsx`

- Update column dataIndex from `status` to `isActive`
- Update the company name column to handle the new Company interface structure

### 6. Update getPropertiesByCompany Call
**File:** `src/App/pages/Properties/Companies.tsx` and `src/services/propertyService.ts`

The backend endpoint now expects a Guid parameter. Update the service function:
```typescript
export const getPropertiesByCompany = async (companyId: string): Promise<Property[]> => {
  const { data } = await api.get<Property[]>(`/properties/by-company-id?companyId=${companyId}`)
  return data
}
```

Note: Verify the backend endpoint parameter name matches (it might be a route parameter instead of query parameter).

## Additional Considerations

1. **Nested Relations:** The backend now returns full nested relations (Typologies, Images, Features). Decide if you want to:
   - Ignore them for now and keep the current simple interface
   - Add new components to display these relations
   - Create expandable rows in the tables to show nested data

2. **Date Handling:** The backend returns DateTime as ISO strings. Consider using a date library like `date-fns` or `dayjs` for formatting.

3. **Type Safety:** Ensure all TypeScript interfaces match the backend DTOs to avoid runtime errors.

4. **Testing:** Test the following flows:
   - Load companies list
   - Create new company
   - Edit company
   - View company properties
   - Load properties list
   - Create new property
   - Edit property

## Verification Steps

1. Run `npm run dev` to start the development server
2. Navigate to the Companies page and verify data loads correctly
3. Try creating/editing a company
4. Navigate to the Properties page and verify data loads correctly
5. Try creating/editing a property
6. Check browser console for any TypeScript or runtime errors
