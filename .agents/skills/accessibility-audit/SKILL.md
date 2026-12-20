---
name: accessibility-audit
description: Perform an evidence-based WCAG 2.2 A and AA accessibility audit of a website or web application, with prioritized findings and a verification plan. Use for accessibility reviews and remediation planning, not implementation unless separately requested.
---

# Accessibility Audit

Audit the requested experience against WCAG 2.2 Level A and AA. Support React,
Next.js, other frameworks, and plain HTML: discover the actual routing, rendering,
components, and test setup rather than assuming a stack.

## Scope and preservation

- Read repository instructions and record current changes. Preserve existing work.
- Audit read-only by default: do not fix/format code, install packages, change
  dependencies/configuration, or save reports without authorization. Do not commit,
  push, deploy, or merge without explicit authorization.
- Identify reviewed routes, shared UI, journeys, interaction states, and devices.
  Confirm that a preview matches the source; distinguish other checkouts, stale
  builds, and production observations.
- Prefer an existing authorized local preview. Inspect command definitions before
  running tools; obtain authorization if they require writes or wider permissions.
  If runtime tools are unavailable, continue source review and report the gap.
- Exercise reversible UI only. Do not send messages/forms, upload, purchase, change
  live services, or alter the user's saved preferences. Use isolated browser state
  and intercept submissions for form tests. Block analytics/external effects when
  testing consent. Do not silently relax these boundaries to complete a check.

## Standards and evidence

Use the [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) as the normative
baseline. Consult official Understanding documents for exceptions and the
[ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for widget
behavior. APG is informative, not an additional set of WCAG requirements.
Verify criterion numbers and levels. Keep AAA advice and usability recommendations
separate from A/AA failures; never infer conformance from a score or ARIA alone.

Classify findings as **runtime-confirmed**, **source-confirmed**, or **needs
verification**. Record route/state, safe reproduction, affected file and 1-based
line, DOM/accessibility-tree/computed-style evidence, and tool/environment details.
Source omissions do not automatically prove browser or screen-reader failure.
Group repeated instances by root cause while listing affected routes/components.

## Review areas

### Semantic HTML, ARIA, and screen readers

- Review document language, titles, landmarks, heading relationships, reading
  order, link purpose, lists/tables, image alternatives, and decorative content
  (1.1.1, 1.3.1–1.3.3, 2.4.2, 2.4.4, 2.4.6, 3.1.1–3.1.2).
- Prefer native elements. Check accessible name/role/value, states, label-in-name,
  referenced IDs, decorative icons, and hidden/modal semantics (2.5.3, 4.1.2).
- Review loading, validation, success/failure, async updates, and navigation for
  appropriate announcements/focus (2.4.3, 4.1.3), without excessive live regions.
- With an available reader, test landmarks/headings, controls/states, dialogs,
  forms, and updates. Record reader/browser/OS versions. DOM or accessibility-tree
  inspection does not substitute for a VoiceOver, NVDA, JAWS, or TalkBack test.

### Keyboard, focus, and mobile navigation

- Exercise Tab/Shift+Tab, Enter/Space, Escape, and widget-specific arrow keys.
  Verify complete operation, logical order, no traps, visible focus, and focus not
  entirely obscured (2.1.1–2.1.2, 2.4.3, 2.4.7, 2.4.11). Include sticky headers,
  consent banners, overlays, and scroll-reveal states.
- Check bypass mechanisms (2.4.1). For client routing test focus, title,
  announcements, fragments, and history. For SSR apps include hydration and direct
  deep links. Do not prescribe a specific focus strategy without assessing flow.
- For mobile disclosure navigation test toggle name/expanded state, real hiding,
  hidden focus stops, open/close, route changes, and viewport transitions. A
  disclosure is not inherently a modal: do not require a modal trap or application
  menu roles for ordinary site navigation.
- Check pointer cancellation and alternatives to multipoint gestures/dragging
  (2.5.1–2.5.2, 2.5.7). Apply the AA 24 CSS px target-size/spacing rule with its
  inline/equivalent/other exceptions (2.5.8); do not require 44 px everywhere.

### Dialogs and lightboxes

- Check name/role, actual modality/inert background, initial focus, contained Tab
  order, visible close action, Escape, restoration, nested overlays, and scroll.
- Test image and video variants and controls after resizing. Confirm semantics
  match behavior; aria-modal alone does not implement a modal interaction.

### Forms and errors

- Check labels, instructions, required state, input purpose/autocomplete (1.3.5),
  error identification/suggestions/associations, invalid state, and status
  messages (3.3.1–3.3.3, 4.1.2–4.1.3).
- Test native and custom validation separately: whitespace, bad formats, async
  errors, pending/success, and focus after errors. Intercept requests; do not claim
  server validation was tested through frontend inspection.
- Where applicable, assess error prevention, redundant entry, and accessible
  authentication (3.3.4, 3.3.7–3.3.8). Mark genuinely absent flows inapplicable.

### Contrast, motion, media, and responsive accessibility

- Measure rendered contrast with opacity/compositing, gradients/images, and
  hover/focus/disabled states: 4.5:1 normal text; 3:1 large text (at least 24 CSS px
  regular or about 18.67 CSS px bold). Relevant control boundaries/indicators need
  3:1 (1.4.3, 1.4.11); apply actual exceptions. Tokens alone are insufficient and
  gradient contrast must not be averaged.
- Assess color-independent meaning (1.4.1), 200% text resizing, reflow at 320 CSS
  px, text-spacing overrides, orientation, and hover/focus content (1.3.4, 1.4.4,
  1.4.10, 1.4.12–1.4.13). Check task usability and clipped descendants, not merely
  document scroll width. Record actual CSS viewport/zoom; resizing is not zoom.
- Emulate reduced motion and check functional visibility, layout, and focus.
  Assess pause/stop/hide for automatic moving content over five seconds alongside
  other content (2.2.2), flashing (2.3.1), and audio control (1.4.2). Reduced-motion
  preference support or interaction-animation control (2.3.3, AAA) is not itself
  a standalone AA requirement.
- Inventory audio/video, controls, prerecorded captions, meaningful alternatives
  and descriptions, and live captions if applicable (1.2.1–1.2.5). Review actual
  media before treating absent tracks/descriptions as a failure; silent and
  decorative media have different requirements.

## Testing and reporting

Combine available automated tools (axe-core, existing tests/framework lint rules)
with manual keyboard/visual checks. Record tool/version, URLs, viewport/states,
passes, failures, and incomplete results. Do not install tools without permission.
Custom DOM assertions are not an axe/Lighthouse scan. Passing automation is not
proof of WCAG conformance. Sample shared UI and unique flows beyond the homepage.

Report in chat unless another destination is authorized:

1. Summarize scope, overall risk, tested states, and evidence levels. This is a
   scoped audit, not certification or a legal compliance determination.
2. Order findings by impact: P0 critical/widespread inability to access service;
   P1 major barriers to essential journeys; P2 meaningful barriers with
   alternatives/workarounds; P3 minor/localized issues or recommendations.
   Calibrate priority to affected users/reach, not scanner labels alone.
3. Each finding needs ID, priority, problem-oriented title, affected files/routes
   with clickable 1-based line links, supported WCAG criteria/levels, evidence and
   reproduction, user impact, confidence/status, a specific recommended fix, and
   precise verification steps. Separate confirmed failures from recommendations.
4. Give an ordered remediation plan, shared-component dependencies, proposed
   regression checks, and acceptance criteria. Do not implement an audit-only plan.
5. List checks/results and skipped checks with reasons, including untested
   readers/devices/media/states, runtime/source mismatches, and uncertainty.
   Confirm which files changed and that existing work/live services were
   preserved. Never assert whole-site conformance from sample results.
