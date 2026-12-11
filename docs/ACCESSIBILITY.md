# Accessibility and responsive UX

Phase 15 strengthens the nine-view static fictional workspace without enabling a backend, provider connection, microphone, speech synthesis or real appointment.

## Interface and keyboard

- The first keyboard control skips to main content without changing the route.
- Hash navigation identifies the active page with aria-current and focuses the main landmark after a route change.
- Each main view has a single primary heading. CRM view toggles expose their pressed state; metric labels are plain text rather than labels for nonexistent form controls.
- Native modal dialogs isolate the background. The conversation dialog supports Escape, Tab and Shift+Tab containment, a focusable scrollable transcript, and focus restoration to its triggering agent. Start and End move focus to the relevant next control. Clearing the transcript moves focus to the close control.
- The optional studio introduction presents a static alternative when reduced motion is requested. It can be closed by keyboard. The agent card reveal and CSS animation/transition behavior respect reduced motion.
- CRM slot selection moves focus into the scheduling select, dismissal returns it to the initiating control, and successful stage and appointment mutations focus the status message.

## Responsive and visual system

The static workspace uses system fonts, readable tertiary text, a consistent dark-blue accent, high-contrast focus outlines, bounded modal dimensions, and navigation/touch controls with a minimum 44px height. The sales pipeline reflows to two columns at intermediate widths and one column on narrow screens. The header is no longer sticky so it does not obscure focused controls. Charts retain numerical labels in addition to visual progress bars. Language-specific transcript entries carry language metadata.

## Automated gate

The production Vite preview is exercised by scripts/check-accessibility.mjs using Chromium and isolated axe-core tooling. The audit targets automated WCAG 2.0 and 2.1 A/AA rules, nine desktop views, representative populated states, keyboard and modal behavior, reduced motion and reflow at 320, 390 and 768 CSS pixels. The existing full-stack CRM and analytics journey remains mandatory, as does disposable MongoDB verification. The browser test intercepts unexpected network requests and media API attempts. No live service is contacted. Automated accessibility checks are not equivalent to certification or comprehensive assistive-technology testing; manual screen-reader testing and real device/browser coverage remain limitations.

Phase 15 implementation is under CI verification. Do not advance until the required checks pass on the exact reviewed main revision.
