# Authentication Toolkit — Demo

This folder contains a small modular demo for an authentication toolkit. It demonstrates a modular configuration system, an extensions registry, persistent state via localStorage, and export/import of demo state.

Files
- `index.html` — demo page (modularized)
- `styles.css` — styling and theme variables
- `auth.js` — JavaScript logic, extensions registry and two example extensions

Quick start
1. Open `auth-demo/index.html` in a browser (double-click or serve with a static file server).
2. Enter a username and click "Simulate Login". The demo generates a fake token and shows session state.
3. Toggle theme (Dark) in header. Theme is persisted by the Local Storage extension.

Configuration
- `auth.js` exposes an `extensions` registry internally. New extensions can be registered by calling `registerExtension(id, descriptor)` where `descriptor` contains `name`, `description`, and lifecycle methods: `activate({state, config, api})`, `deactivate`, `onStateChange` and custom helpers like `save`.
- The demo uses `config.persistKey` to store state in localStorage. Change it if you want to isolate multiple demos.

Extensions
- Local Storage Persistence: auto-saves and restores demo state (username, token, authenticated, theme).
- Export / Import: export demo state to JSON file and import it back.

Backend integration notes
- This demo simulates login and token issuance on the client for demonstration only. For a real integration:
  - Replace `simulateLogin` with a server call (fetch/axios) to your auth endpoint.
  - Store only non-sensitive tokens in localStorage if using it at all; prefer http-only secure cookies for session tokens.
  - Use the extension system to add server-side sync extension to call your API whenever state changes.

Extending the demo
- To add an extension, update `auth.js` and call `registerExtension('my-ext', { name: 'My', description:'..', activate, deactivate, onStateChange })`.
- You can also export the registry or adapt it to load extensions dynamically via ES modules.

License & notes
This demo is intentionally small and dependency-free. Use it as a starting point for building a more complete authentication toolkit.
