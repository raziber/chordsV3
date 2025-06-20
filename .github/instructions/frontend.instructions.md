---
applyTo: "components/**/*.tsx"
---

# Frontend (UI) Instructions

- Use React Native functional components + hooks; do not use class components
- Place files in `components/`
- Props must be fully typed — no implicit `any`
- UI components stateless where possible — get data via props
- State belongs in hooks, contexts, or parent components
- Break components into subcomponents if over 50 lines
- Use `StyleSheet.create` for styling
