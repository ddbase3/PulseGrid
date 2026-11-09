# Pulse Grid Privacy and Accessibility Record

## Scope and evidence

Reviewed against this module's `src/Display/PulseGridDisplay.php`, `tpl/Display/PulseGridDisplay.php`, `assets/game/pulsegrid.js`, `assets/game/pulsegrid.css`, `base3.json`, and `lang/` directories. This record covers only this plugin. It is not a deployment privacy notice and does not establish a host operator's GDPR legal basis or accessibility conformity.

## Processing and storage

- Purpose: run an interactive reaction game and update its score, timer, training state, energy, heat, shield, and combo in the browser.
- Inputs: keyboard and button/touch events; browser frame timing and document visibility/focus state.
- Data: no username, account identifier, IP address, contact data, personal profile, or analytics data is read by the plugin code. A player can produce a score, which is held in volatile JavaScript memory.
- Storage: the game uses no database tables, BASE3 settings/state stores, cookies, localStorage, sessionStorage, IndexedDB, or server files. The score and best score are lost when the JavaScript page context closes or reloads.
- Retention and deletion: values persist only for the lifetime of the open page and are dropped when the page's JavaScript context is destroyed. The player can restart to reset the active run; the session best remains until page unload. No server-side score deletion interface is needed because this plugin does not persist scores.
- Recipients and transfers: the game JavaScript contains no `fetch`, XHR, WebSocket, telemetry, iframe, or external API calls. Its CSS and JavaScript assets are served through the configured BASE3 `IAssetResolver` and host web server. The module has no embedded external fonts, videos, analytics, or tracking pixels.
- Security: the module does not accept user-generated HTML and does not expose a write endpoint. PHP output values are escaped for HTML attributes and text and the initial JavaScript URL is encoded as JSON. Availability, browser security controls, CSP, TLS, authentication, permissions, hosting access logs, and server-side logging are owned by the actual host integration and are not established by this code.

## Host responsibilities and gaps

- The host may create ordinary access, security, and error logs when serving the page and assets. Their contents, storage, retention, access, deletion, and any transfers are unknown without reviewing the deployed host.
- The new feature-controlled Games settings entry delegates its visibility to the host-provided `IAuthorizationService`; the feature audience is held by the active host configuration backend. The game itself does not query this setting and does not gain an additional user-identification or persistence path. Direct game routes are not restricted by navigation visibility. Operators must consider the native host's feature-settings retention and authorization.
- Deployment-specific privacy notices, data protection assessment, ePrivacy/terminal-access review, contracts, and third-party infrastructure reviews remain host-operator responsibilities.

## Accessibility implementation and verification

- Keyboard: all lane and ability actions are buttons; W/A/S/D and arrow shortcuts, Q, Space, P, and Escape are supported. Buttons have focus-visible outlines, accessible labels, and actionable text.
- Equivalent information: pulses use color plus visible signal category names and symbols; remaining time and game events are available as text. A live region announces salient feedback.
- Control: the game can be paused and resumes without losing elapsed time; losing tab/window focus pauses play. Training slows signals and widens the timing window.
- Presentation: responsive layout, contrast-oriented color scheme, reduced-motion preference, forced-colors adjustments, and no rapid visual flashing animation.
- Verification: JavaScript engine automated tests and syntax checks are available in `test/`. Manual keyboard, screen-reader, touch-target, high-contrast, and host AJAX integration checks must be performed in the target environment. WCAG 2.2 AA fulfillment has not been independently verified and is not asserted here.
