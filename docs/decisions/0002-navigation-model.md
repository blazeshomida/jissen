# 0002 — Navigation model

**Status:** accepted for the first milestone, December 19, 2026

## Decision

- Home is a single launcher screen of user-selected app shortcuts. It is the root screen, not a frame around every app.
- Every app, Settings included, is an entry in a typed app registry: identity, label, icon, keywords and a typed entry route. The registry points at routes; TanStack Router owns routing and browser history.
- Search opens a command palette overlay that can find and open apps and add, remove or reorder Home shortcuts.
- Apps own their internal navigation. The first nested example is a plain stack with an Up link to its list screen.
- Home shortcuts persist locally in versioned storage; invalid stored data falls back to defaults.

## Not in this milestone

Workspaces, layout editing, docking, preference sync, the UI Lab tab memory and stack trails, and a plugin framework.
