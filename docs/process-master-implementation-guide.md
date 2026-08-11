# Process Master Implementation Guide

## Purpose
This document is a handoff guide for implementing the Process Master UI in the SamyakSetu Angular application.

## Scope
- Implement the Process Master list and form UI inside the existing feature area.
- Keep the implementation backend-friendly and reusable for future master modules.
- Do not change the application shell, routing structure, or global layout.

## Non-Goals
- No backend integration.
- No global navigation changes.
- No new application shell components.

## Architectural Direction
- Use standalone Angular components.
- Use Reactive Forms and Angular Signals.
- Keep the UI layer thin and expressive.
- Prepare the structure so Department Master, Client Type Master, Designation Master, and similar modules can reuse the same patterns.

## Recommended Folder Structure
```text
src/app/features/config/configuration/process-master/
  constants/
  interfaces/
  models/
  pages/
    process-list/
    process-form/
  services/
```

## Phased Plan

### Phase 1 — AG Grid Setup
Why:
- AG Grid gives the module a professional enterprise table experience with built-in filtering, sorting, pagination, and row selection.

Maintainability:
- The grid configuration is centralized and can be reused by future master modules.

Reuse:
- The same grid shell can be reused for Department, Client Type, Designation, and similar masters.

### Phase 2 — Toolbar
Why:
- A search toolbar improves usability and gives the table a polished business application feel.

Maintainability:
- Search state and toolbar actions remain isolated in the component class.

Reuse:
- The same toolbar pattern can be reused for other master lists.

### Phase 3 — AG Grid List Page
Why:
- The list page should provide efficient data presentation, selection, sorting, filtering, and action handling.

Maintainability:
- Column definitions and grid options stay explicit and easy to evolve.

Reuse:
- The list layout pattern can be reused for each master with only column definitions changed.

### Phase 4 — AG Grid Theme
Why:
- A custom theme makes the grid feel native to the application rather than like a third-party component.

Maintainability:
- Styling is controlled in one place and remains easier to update globally.

Reuse:
- The same visual system can be applied across all master tables.

### Phase 5 — Process Form Page
Why:
- A dedicated form page keeps the experience clean and scalable for add/edit flows.

Maintainability:
- The form is separate from the list page and easy to extend later.

Reuse:
- The same form layout pattern can be reused for other masters.

### Phase 6 — Validation
Why:
- Validation prevents bad data entry and improves data quality.

Maintainability:
- Validation rules are defined close to the form model and are easy to expand.

Reuse:
- The validation pattern can be reused across all forms.

### Phase 7 — Backend-Friendly Data Model
Why:
- The UI should be ready for API integration without major refactoring.

Maintainability:
- Strong typing and service contracts keep the component predictable.

Reuse:
- This pattern can be reused across all CRUD-style master modules.

## Phase 2 Copy-Paste Ready Code

### File: src/app/features/config/configuration/process-master/pages/process-list/process-list.ts
```ts
import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';

interface ProcessRow {
  id: string;
  processName: string;
  rate: number;
  status: string;
  createdDate: string;
  modifiedDate: string;
}

@Component({
  selector: 'app-process-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './process-list.html',
  styleUrl: './process-list.scss',
})
export class ProcessList {
  readonly rows = signal<ProcessRow[]>([]);
  readonly searchTerm = signal('');

  readonly filteredRows = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.rows();
    }

    return this.rows().filter((row) => {
      return (
        row.processName.toLowerCase().includes(term) ||
        row.status.toLowerCase().includes(term)
      );
    });
  });

  constructor(private readonly router: Router) {}

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  refresh(): void {
    // placeholder for future API refresh
  }

  addProcess(): void {
    this.router.navigate(['/configuration/process-master/add']);
  }
}
```

### File: src/app/features/config/configuration/process-master/pages/process-list/process-list.html
```html
<section class="page-shell">
  <div class="page-header">
    <div>
      <div class="breadcrumb">Configuration / Process Master</div>
      <h2>Process Master</h2>
      <p>Manage business processes and rates.</p>
    </div>
  </div>

  <div class="toolbar-card">
    <div class="toolbar-search">
      <input
        type="text"
        placeholder="Search Process..."
        [value]="searchTerm()"
        (input)="onSearchChange($event)"
      />
    </div>

    <div class="toolbar-actions">
      <button type="button" class="btn-secondary" (click)="refresh()">Refresh</button>
      <button type="button" class="btn-primary" (click)="addProcess()">Add Process</button>
    </div>
  </div>
</section>
```

## Implementation Notes for the Next Agent
- Keep the phase order intact.
- Do not introduce routing or layout changes beyond the existing feature page.
- Prefer reusable patterns over one-off markup.
- Use strong typing and explicit interfaces from the start.
- Keep the UI ready for service integration by separating data contract from presentation.
