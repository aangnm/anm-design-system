---
'@anm/design-system': minor
---

Motion foundation: `duration-fast|base|slow` and `ease-standard|emphasized` utilities from the Motion tokens, with every bare transition on duration/fast + easing/standard. Overlays now enter (Modal, Command Menu, menus, popovers, tooltips and Hover Card scale in from 98%; Drawer and Bottom Sheet slide in; scrims fade; Toast rises) and close instantly. One global `prefers-reduced-motion` rule makes transitions instant and stops pulses while spinners keep turning; components no longer use `motion-safe:`.
