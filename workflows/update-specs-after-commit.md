---
description: Update project specification documentation after commits
---

This workflow ensures that project documentation (AGENTS.md and skills/) is updated after making commits to keep specifications in sync with code changes.

## When to use this workflow

Run this workflow after completing any commit that:
- Adds new UI components or patterns
- Modifies existing UI components
- Changes theme or styling patterns
- Adds new pages or screens
- Modifies routing or navigation
- Updates service layer or API integration
- Changes form validation or modal patterns
- Updates upload or table components

## Steps to update specs after commit

1. **Review the commit changes**
   - Identify which features/flows were modified
   - Determine which spec files need to be created or updated
   - Note any new patterns or breaking changes

2. **Create or update feature spec in skills/ folder**
   - If a new feature/flow was added or modified:
     - Create or update `skills/[FEATURE]_SPEC.md` (e.g., `CUSTOMER_FRONTEND_SPEC.md`, `COMMISSION_FLOW_SPEC.md`)
     - Include: TypeScript interfaces, services, components, UI patterns, data flows, known issues
   - If an existing spec file exists, update it with the changes
   - Follow the structure of existing spec files for consistency

3. **Update skills/frontend-ui-patterns.md if UI pattern changed**
   - If a new UI pattern was introduced:
     - Document the pattern in the appropriate section
     - Add "When to use" guidance
     - Add "When NOT to use" guidance
     - Add migration/reuse guidance if relevant
   - If an existing pattern was modified:
     - Update the relevant section with new behavior
     - Update examples if needed
   - If a component was deprecated:
     - Mark as deprecated in the document
     - Provide migration path if applicable

4. **Update AGENTS.md if needed**
   - Update git commit strategy if changed
   - Update any project-level guidelines
   - Update "Last Updated" date if applicable

5. **Verify documentation accuracy**
   - Ensure all new patterns are documented
   - Verify component references are correct
   - Check that theme tokens and patterns are current
   - Confirm accessibility standards are reflected

6. **Commit the documentation update**
   - Stage the updated documentation files
   - Create a separate commit with message: `docs: update [file] for [feature/change]`
   - Push the documentation commit

## File mapping

For the imob-manager-front project, the main specification files are:
- `AGENTS.md` - Root level agent instructions
- `skills/frontend-ui-patterns.md` - UI patterns and design system
- `skills/[FEATURE]_SPEC.md` - Feature-specific specifications (e.g., `CUSTOMER_FRONTEND_SPEC.md`, `COMMISSION_FLOW_SPEC.md`)

## Section reference

Key sections to update based on change type:

- **New UI pattern**: Add to appropriate section (modals, forms, tables, uploads, etc.)
- **Theme changes**: "Visual identity" or "Theme usage standards" sections
- **Component changes**: "Reusable components discovered" section
- **New screens**: Add to "Screens to migrate" if applicable
- **Pattern updates**: Update relevant pattern section with new behavior

## Example

After adding a new modal pattern:

1. Add the pattern to the "Modal standards" section
2. Document when to use it
3. Document when NOT to use it
4. Add migration guidance if replacing an existing pattern
5. Commit with message: `docs: update frontend-ui-patterns.md for new modal pattern`
