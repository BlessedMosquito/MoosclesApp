# Exercise list → exercise detail view

## Why
Logging sets mid-workout through expanding accordions and a bottom drawer is clunky. The user wants a plain list and a dedicated screen per exercise.

## What
- Strength workout page (`add-workout-data/repetition-based`) shows a plain list: exercise name + right chevron.
- Tapping a row slides to the exercise screen (push animation; back slides the other way).
- Exercise screen:
  - "Last time" card: sets of the most recent earlier session of the same exercise (same `exercise_list_id`, or same name when it has none), shown apart from the inputs.
  - Inline pickers: Reps starts empty (0), Weight is prefilled with the last set of this workout, else the last set of the previous session, else empty.
  - "Add set" button, sets of this workout with delete, "Delete exercise".
  - Read-only (completed / preview not editing): no pickers, no delete.

## Approaches
- **A (chosen):** same page, view driven by `?exercise=<id>` pushed to history. Instant (sets preloaded), slide both ways, back button/gesture work.
- B: separate route. Rejected: refetch on each entry and no reverse slide in Next.js.

## Calls made by Claude
- Calendar preview keeps accordions (read-only quick view).
- "Delete exercise" moves to the exercise screen.
- Title of the sets section is "This workout" (works for old workouts too).
- The `popstate` refresh skips list ↔ exercise toggles so going back doesn't reload.
