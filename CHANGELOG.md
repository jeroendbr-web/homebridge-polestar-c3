# Changelog

## 0.3.0 — 31 December 2026
- New: seat and steering wheel heating. Choose a level per seat and for the steering wheel; it is applied every time climate is started from HomeKit. The default (Auto) leaves it to the car, as before. This has not been confirmed on a real car yet: please report in an issue whether it works on yours.
- New settings screen: tap the seats and steering wheel in a drawing of the car to set the heating, sliders for temperature and refresh intervals, and a light and dark look. Existing settings are kept. If the screen cannot load your settings, Homebridge's standard form is shown instead.

## 0.2.7 — 21 December 2026
- Fix: after turning climate on (or off) in HomeKit, the switch could flip back after about 20 seconds, so you had to tap it twice. The car only reports the new climate state after about a minute. The switch now keeps the state you chose for up to 2 minutes while the plugin checks the car (after 20, 70 and 125 s); if the car has not confirmed by then, the switch follows the car again and the log says so. Same fix as kaohlive/Polestar v3.5.3.

## 0.2.6 — 16 December 2026
- Fix: password login failed with "Auth page did not contain resume URL" since Polestar ID moved its login page to Keycloak (`auth.polestar.com`, late November 2026). The login now follows the Keycloak flow (ported from kaohlive/Polestar v3.5.3); the old flow is kept as fallback. Stored sessions were not affected until they expired. Thanks @alantiller for reporting (#1).
- A wrong password, a one-time-code (two-step verification) page or another step on the Polestar ID login is reported with what to do, and the plugin stops retrying until Homebridge is restarted, so it never keeps posting the password (lockout risk).
- gzip-compressed replies from Polestar (e.g. to lock/unlock) are now decompressed (capped at 4 MB) instead of rejected.

## 0.2.5 — 14 December 2026
- Fix: turning climate on (or locking/unlocking) from HomeKit sometimes did nothing. The plugin skipped the command when its cached state, up to one poll interval old, said the car was already in that state — e.g. after climate had switched itself off or was changed in the Polestar app — and logged nothing. Commands you give are now always sent; only duplicates within 30 s and commands still in flight are skipped (and logged).

## 0.2.4 — 2 December 2026
Fixes the official Polestar app failing to control the car while the plugin runs (tested for a week on a Polestar 3).
- The connection to Polestar is closed after every poll and command instead of being kept open with a ping every 30 s.
- Calmer polling by default: every 20 minutes, 15 while charging or climate is on (was 10 and 2). Still configurable down to 5 minutes; the settings screen explains the risk and the log warns below 10 minutes.
- When Polestar limits requests (RESOURCE_EXHAUSTED / HTTP 429), polling slows down (up to 6x, max 60 min) and failed reads are not retried.
- Commands are never stacked: a second command while one is being sent, or the same command within 30 s, is skipped.
- Existing configurations keep their own intervals; only unset values use the new defaults.

## 0.2.3 — 18 November 2026
Verified by Homebridge 🎉. Suggestions from the review:
- Fix: the client advertised gzip support it does not have; a compressed reply would have thrown outside any error handler and could crash Homebridge. It now only asks for uncompressed replies, and an unexpected compressed frame is reported as a normal error.
- Client messages (GOAWAY, retries, failed pings) go through the Homebridge log with the plugin name; routine reconnects are now debug-level, so the hourly `HTTP/2 GOAWAY received` line no longer shows in the normal log.
- Licence identifier updated to `GPL-3.0-only`.
- "Verified by Homebridge" badge in the README.

## 0.2.2 — 17 November 2026
- Fix: about once an hour a refresh failed with "Refresh failed: no status could be read". The Polestar backend closes the connection roughly every hour (HTTP/2 GOAWAY) and requests in flight were cancelled without a retry. Each status read now retries once on a fresh connection.
- "Refresh failed" now includes the underlying reason.
- Fix: a refresh error was not reported when one of the services is unsupported by the vehicle.

## 0.2.1 — 16 November 2026
- Everything in English: log messages, accessory names, settings screen and documentation.
- Existing accessories keep the names they already have in the Home app; only newly added accessories get English names.

## 0.2.0 — 16 November 2026
- Polestar C3 client updated to Homey Polestar v3.5.0: the login session (refresh token) is stored in Homebridge storage, so there is no password login on every restart; network errors keep the session; no more duplicate token refreshes.
- Auth events in the log (session restored / expired / password login).
- Unsupported services (gRPC UNIMPLEMENTED, differs between Polestar 2/3/4) are reported once and then skipped.
- Startup failed? Automatic retry (5 → 60 min). Clean shutdown when Homebridge stops.
- Faster refresh while charging or climate is on (`activePollIntervalMinutes`, default 2 min).
- HomeKit shows "No Response" when there has never been (or not for a long time) any data, instead of made-up values.
- New: climate as a thermostat (target + cabin temperature), door/window/tailgate sensors, tyre pressure/service warnings, "find my car" button (flash/honk).
- The lock reverts its target state when a command fails.
- `ConfiguredName` on services, vehicle firmware version in accessory info, accessory categories.
- Ready for Homebridge 2.x: `engines` node `^22.12 || ^24 || ^26`, homebridge `^1.8 || ^2.0`. Node 18/20 no longer supported.
- Settings screen with sections, conditional fields and a `required` array.
- Smoke test with real HAP-NodeJS (`npm test`).

## 0.1.0 — 6 July 2026
- First version: lock + battery, climate switch, charger sensor, optional charging switch.
