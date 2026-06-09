# AGENTS Instructions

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

## Git commit strategy

When the user requests commits, you MUST follow this strategy:

1. **Small, grouped commits**: Group changes by specification/type (e.g., separate commits for DTO changes, controller changes, service changes, UI component changes, etc.)
2. **Semantic commit messages**: Use conventional commit format (feat:, fix:, refactor:, chore:, etc.)
3. **One logical change per commit**: Each commit should represent a single, self-contained change
4. **No unrelated changes**: Do not mix different types of changes in the same commit
5. **Commit order**: Commit in logical order (e.g., infrastructure before features, dependencies before implementation)
