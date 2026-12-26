# 0.7.2-beta.1-7in.34 (fork) — 26 December 2026

- 31.5-inch frames: pictures are sent at the full 2560 pixels. They were reduced to 2400 pixels and enlarged again, which cost some sharpness. Smaller frames are unchanged.
- 31.5-inch AI Art Frame 2: portrait, landscape and Rich colours are confirmed on a physical frame.

# 0.7.2-beta.1-7in.33 (fork) — 26 December 2026

- 31.5-inch AI Art Frame 2: pictures are no longer upside down in portrait or landscape. **If you turned on the 180° rotation for this frame, turn it off again.** Pictures already stored on the frame stay as they were; send them again. Other frames are unchanged.
- The 31.5-inch Bluetooth transfer and panel layout are confirmed on a physical frame (firmware 2.2).

# 0.7.2-beta.1-7in.32 (fork) — 26 December 2026

- **Experimental:** the 31.5-inch AI Art Frame 2 can be selected in setup. Pictures are 2560x1440 (1,843,200 bytes) and use the panel layout of the original 31.5-inch frame. Not yet confirmed on a physical frame. If a picture looks scrambled, choose **Linear scanlines** under Configure and send it again.
- A 31.5-inch picture is almost twice as large as a 13.3-inch or 7.1-inch one, so a Bluetooth transfer takes almost twice as long.

# 0.7.2-beta.1-7in.31 (fork) — 18 December 2026

- Wall scene is sent by Home Assistant: the card prepares every frame's part, hands them over together (`POST /api/switchbot_frame_control/wall`, admin only, one scene at a time, 1–4 frames, each part checked before anything is sent), and Home Assistant sends them one after another as its own background task. The phone, app or browser can be closed as soon as the parts are handed over. A failing frame does not stop the others. Each frame reports its part in a `wall_part` attribute (waiting / sending / done / error with the reason); the card shows that progress live.

# 0.7.2-beta.1-7in.30 (fork) — 18 December 2026

- Fix: after sending or selecting a picture, Now showing and the picture browser kept showing the previous picture, because the frame goes on advertising its old slot for a while and the advertisement always won. The newer of the two now wins: Home Assistant's confirmed selection holds until the frame advertises a slot change made after it (for example a change in the SwitchBot app).

# 0.7.2-beta.1-7in.29 (fork) — 17 December 2026

- **Wall scene** (send view): One frame | Wall scene. A wall scene spreads one picture (photo, Claude or ChatGPT) over all frames as if seen through windows in the wall, at the same real-world scale on every frame. Drag to move it, slider to zoom; **Send to all frames** sends each frame its own cut-out in turn through the normal send, with a status per frame. The AIs get the wall's shape and are told where the gaps are.
- Wall layout: without configuration the frames stand side by side, tops aligned, `wall_gap_cm` apart (default 2). Otherwise `wall:` lists each frame's top-left screen corner in cm, for example a 31.5" landscape frame with two portrait 7.1" frames to its right, tops and bottoms aligned:
  `wall: [{frame_id: large, x: 0, y: 0}, {frame_id: top, x: 80.09, y: 0}, {frame_id: bottom, x: 80.09, y: 24.79}]`

# 0.7.2-beta.1-7in.28 (fork) — 17 December 2026

- Send view: the ChatGPT option is its own menu choice, **Describe it to ChatGPT**, with a tick box **Only the frame's 6 colours** (on by default, remembered on the device): ticked asks for a flat poster in black, white, yellow, red, blue and green; unticked for a richer, photo-like picture with e-ink-friendly contrast.
- The card finds its file input by type (`input[type=file]`), not as the first input, so extra fields in a view cannot be mistaken for the picture.

# 0.7.2-beta.1-7in.27 (fork) — 17 December 2026

- **Ask ChatGPT for a picture** (send view, shown when an OpenAI AI Task that can generate images exists, or `openai_entity` in the card config): `ai_task.generate_image` paints a flat poster picture in the frame's orientation, asked to use only the panel's six ink colours (black, white, yellow, red, blue, green); the browser fetches it from Home Assistant, crops it to the frame and hands it to the normal preview and send flow. Same progress indicator and Another version as Describe it to Claude; both share one idea box.

# 0.7.2-beta.1-7in.26 (fork) — 17 December 2026

- Describe it to Claude: a progress indicator while Claude works (animated bar, three steps: Idea sent → Claude draws → Picture ready, elapsed seconds with the usual duration), and a composition hint in the drawing instructions. The model is the Claude AI Task's own setting in Home Assistant (Anthropic integration); use Sonnet or better, and allow enough output tokens (16,000) for a full drawing.

# 0.7.2-beta.1-7in.25 (fork) — 17 December 2026

- **Describe it to Claude** (send view): type an idea; Home Assistant's Claude AI Task (`ai_task.generate_data`, first `ai_task` entity named Claude/Anthropic, or `claude_entity` in the card config) draws a simple SVG illustration sized for the frame's orientation, in flat colours the 6-colour panel shows well. The browser removes anything that is not drawing (scripts, event handlers, links, images, external references), renders it to a JPEG and hands it to the normal preview and send flow. **Another version** draws again.
- Picture browser: on iPhone and iPad the next picture is enlarged during the swipe, not only after the scroll momentum has stopped; quicker size animation.
- Fix: the send preview was drawn into the hidden Now showing picture (the card used the first `<img>`), so no preview appeared; it now targets the preview element explicitly.

# 0.7.2-beta.1-7in.24 (fork) — 17 December 2026

- Settings view: Reconnect after reset asks "Reconnect this frame now?" with Yes / No first.
- Send view: the gallery is no longer a picture source there; it stays under the settings view.
- Picture browser always opens with the picture on the frame in the middle. It could open on the first stored picture when the card was laid out after it got its data (opening the app, a restart, returning from another view): the layout scroll was taken as a swipe. Centring now waits until the card has a size, scrolls caused by the card itself are ignored, and the picture on the frame is always in the list, also one not sent from Home Assistant.

# 0.7.2-beta.1-7in.21 (fork) — 17 December 2026

- Upload card `view: send`: a three-step screen — choose a picture (Photo or file, From the gallery; Describe it to Claude shown as "Later"), choose the frame (each frame button shows the picture on that frame now and its battery), check and send. `view: settings`: frame choice, Connection as a dropdown (Bluetooth by default), Rich colours, Mounted upside down, baby picture, bin reminders, Reconnect after reset with an explanation, gallery. Without `view` the card is unchanged.
- Picture browser: moves to the picture the frame shows whenever that changes (after Show on frame, a send, or a change elsewhere); arrow buttons on computers with a mouse, and the arrow keys.

# 0.7.2-beta.1-7in.20 (fork) — 17 December 2026

- Picture browser redesigned (layout A): the picture in the middle with the previous and next pictures as small thumbnails at either side (tap one to bring it to the middle), the frame's name and battery level in the header, position dots (a counter for more than 15 pictures) and one large **Show on frame** button. The list no longer wraps around.

# 0.7.2-beta.1-7in.19 (fork) — 17 December 2026

- Picture browser on iPhone/iPad: previews appeared only after the first swipe, because WebKit postponed loading of undisplayed images. Pictures waiting to load are now transparent instead of `display:none`, and already-complete pictures are detected.

# 0.7.2-beta.1-7in.18 (fork) — 17 December 2026

- Picture browser: pictures load through a Home Assistant signed address (`auth/sign_path`), falling back to an authenticated fetch; a failure now says why instead of staying on "Loading…". Larger touch targets (48 px buttons).

# 0.7.2-beta.1-7in.17 (fork) — 17 December 2026

- **Picture browser card** (`custom:frame-browser-card`, `frame_id` required; optional `name`, `height`). Swipe (or use ‹ ›) through the pictures sent from Home Assistant that are stored on an AI Art Frame 2, showing their exact e-ink renderings; swiping happens only on the phone or tablet, no Bluetooth. **Show on frame** selects the chosen slot. Opens on the picture the frame shows and marks it "On the frame now"; slots without a rendering can still be chosen.
- The control sensor has a `stored_slots` attribute: the uploads in Previous/Next order.

# 0.7.2-beta.1-7in.16 (fork) — 13 December 2026

- **Previous picture / Next picture image entities** per AI Art Frame 2. They show the exact rendering of the slot the Previous/Next arrow would select (pictures sent from Home Assistant, in slot order, wrapping, notification picture skipped), predicted without a Bluetooth connection (`source: predicted`). Pictures deleted in the SwitchBot app can make the prediction wrong until the next arrow press; the frame's own report stays authoritative for Now showing.

# 0.7.2-beta.1-7in.15 (fork) — 13 December 2026

- **Now showing image entity** per AI Art Frame 2 (`image.<frame>_now_showing`, on the frame's device). Home Assistant serves the exact e-ink rendering itself through its image proxy, so it works on any dashboard card (picture-entity, tile), in the mobile app and in notifications, for every frame at once. It updates when the frame reports another slot or a rendering is stored; slots without a rendering show no picture and `has_preview: false`.
- Card: `show_now_showing: false` hides the card's own Now showing block. The block no longer reloads its picture on every state update (it compared `img.src`, which WebKit may report differently), and only says "exact e-ink rendering" once the picture has actually been drawn.

# 0.7.2-beta.1-7in.14 (fork) — 13 December 2026

- The status sensor lists `preview_slots` (slots with a stored rendering, read at startup and updated on each delivery). The card uses it: a slot without a rendering says so at once instead of retrying, and the picture loads as soon as a rendering exists.

# 0.7.2-beta.1-7in.13 (fork) — 13 December 2026

- Fix: the **Now showing** picture was loaded but never visible, because the card's stylesheet hides every `img` by default (`img{display:none}`) and the Now showing picture did not opt back in. It now sets `display:block`, with a regression test on the stylesheet.

# 0.7.2-beta.1-7in.12 (fork) — 13 December 2026

- Fix: after a restart or when the mobile app reconnects, Home Assistant calls `setConfig` again and the card rebuilds its markup with an empty picture element, while it still believed the picture was loaded. The caption read "exact e-ink rendering" with no picture. A rebuild now resets the loaded picture so it is fetched again, and a loaded picture whose element was emptied is reloaded.

# 0.7.2-beta.1-7in.11 (fork) — 13 December 2026

- Fix: after a Home Assistant restart the card's **Now showing** picture disappeared. The card asked for the picture while the integration was still loading, got a failure and never asked again. It now keeps the last picture while the status sensor is briefly missing, and retries a failed load (every 10 s, then once a minute) instead of giving up.
- Previous/Next and `select_image` now save the selected slot, so the fallback survives a restart before the frame's next advertisement.

# 0.7.2-beta.1-7in.10 (fork) — 11 December 2026

- **Now showing** in the card: the exact e-ink rendering (six ink colours, dithering included, upright as composed) of the picture on screen. Every successful Bluetooth delivery stores the rendering of the buffer that was sent, privately under `frame_art_archive/<frame_id>/shown/` (newest 100 per frame). The slot on screen comes from the frame's own Bluetooth advertisement, so changes made on the frame itself are followed; without a recent advertisement the last slot Home Assistant selected is used. Pictures not sent from Home Assistant have no preview.
- Fix: the advertised image index is the storage slot itself, not slot minus one (verified on two 7.1-inch frames).

# 0.7.2-beta.1-7in.9 (fork) — 11 December 2026

- **Battery level** without connecting: the integration listens passively to the frame's Bluetooth advertisements (manufacturer ID 2409, same layout as pySwitchbot's Art Frame parsers) and publishes `sensor.<frame_id>_battery` (%) and `binary_sensor.<frame_id>_charging`. The status sensor gains `battery`, `battery_charging` and `displayed_slot`; the card shows the battery next to the connection mode. Verified on a 7.1-inch Frame 2: the advertised battery matches the service data. `displayed_slot` is informational and not yet verified.

# 0.7.2-beta.1-7in.8 (fork) — 11 December 2026

- **Previous / Next** buttons in the card for an AI Art Frame 2: show a picture already stored on the frame over Bluetooth, without uploading anything. They step through pictures sent from Home Assistant, wrap around and skip the notification picture. New `step_image` action (`direction: previous|next`, `scope: uploads|all`) returns the position and slot.

# 0.7.2-beta.1-7in.7 (fork) — 11 December 2026

- The card names every step of a Bluetooth delivery ("Step 3 of 5 · Checking the frame is ready (check 3 of 8)"), so the wait before sending is no longer silent: connecting, preparing (rich) colours, checking the frame is idle, sending with percentage, storing and selecting. New `delivery_step` status attribute.

# 0.7.2-beta.1-7in.6 (fork) — 11 December 2026

- Fix: unexpected failures told the user to "check Home Assistant logs" but were never logged. They are now logged at ERROR level with a traceback.

# 0.7.2-beta.1-7in.5 (fork) — 11 December 2026

- Optional per-frame **Rich colours** switch for the AI Art Frame 2 (card, and `set_colour_mode` action). It uses the recovered app pipeline already used for the 31.5-inch original: HSV saturation boost and black offset, then Stucki dithering against the measured ink colours. Default stays `standard`. Applies to the next picture sent; preparation takes a few seconds longer.

# 0.7.2-beta.1-7in.4 (fork) — 10 December 2026

- Fix: Bluetooth transfers were cut off at a fixed 180 s. Over a ~3 KB/s link (ESPHome proxy) that stopped every 960 KB Frame 2 upload at 54% while the frame was still acknowledging blocks. The limit now scales with image size (10 s per 8 KB block, minimum 180 s).
- The dashboard card shows real Bluetooth progress: percentage, attempt number, speed and estimated time left.
- Debug logging of every transfer block and the frame's reply.

# 0.7.2-beta.1-7in.1 (fork) — 10 December 2026

- Add the 7.1-inch AI Art Frame 2 as a selectable size. It has the same 1600x1200 resolution and 960,000-byte buffer as the 13.3-inch.
- Add a `panel_layout` option (Configure): `split` (default, the verified 13.3-inch two-half layout) or `linear` (plain scanlines). Switch to `linear` if a picture on the 7.1-inch frame comes out scrambled.

# 0.7.2-beta.1 — 20 November 2026

- Optional original 31.5-inch Wi-Fi library sends now save the source and return pending before image preparation, registration and delivery waits. A bounded background worker resumes after restart and retries the same registration without creating another album entry.
- Persist command intent, identity and attempt budgets; verify storage before selection and confirmation before previous-picture cleanup. Uncertain registration stops for reconciliation.
- Animated send progress bar; completed green bar/check only for confirmed device storage and selection. Errors stay readable, with previous-picture cleanup separate.
- Historical generic controller failures appear in collapsed, timestamped diagnostics instead of looking like new errors when opening the dashboard. Current action/delivery errors remain visible.
- Collapsed private gallery with full-resolution download, recoverable trash and undo. Preserve optional bin-reminder on/off controls and bundled bin artwork import.
- Clarify advanced mounting calibration; preserve multi-frame setup, regions, bin reminders and existing Frame 2 Bluetooth behavior.
- No automatic first-run collection purge. Original-frame Wi-Fi transfer still requires SwitchBot cloud. This remains a beta.

# 0.7.1-beta.1 — 18 November 2026

- Optional upload-first private library for original 31.5-inch frames in Wi-Fi mode. Back up the cloud originals, upload and confirm/select the new artwork, then archive/remove only the eligible previous picture in the background.
- Persist each cleanup independently; an older deletion timeout no longer blocks new sends when device and cloud capacity remain available.
- Reconcile already-absent pictures after restart without issuing another deletion. Release the frame lock between cleanup polls.
- Keep current selection, notification/restore references and verified private gallery originals protected. No automatic first-run purge or migration is enabled.
- Preserve public multi-frame onboarding, account regions, local Frame 2 behaviour and optional bin reminders.

# 0.7.0-beta.1

- Private HA artwork gallery: save uploads/generated art, select previews and send to any configured destination; automation action included.
- Optional bin fan artwork, imported only on request.
- Optional original 31.5-inch Wi-Fi bin reminder: user-supplied calendar or Erewash UPRN, reminder weekday, 16:00 display and 19:30 restore/purge.
- Persist restoration intent across restarts; verify device-local notification removal before clearing it.
- Original-frame cache release/download checks, bounded retry and diagnostic stages; stored-picture Sync avoids altering static schedules.
- Retain public multi-frame routing, account-region handling and Frame 2 local controls.

# Changelog

## 0.6.0-beta.1 — 9 November 2026

First public beta, packaged independently from the development installation.

- Guided app-account sign-in, frame discovery and per-frame connection setup.
- Optional discard of cloud credentials after obtaining a local Bluetooth key.
- Multiple frame entries with isolated image tracking and explicit routing.
- Bundled dashboard for upload, generation preview, orientation, connection mode and confirmed oldest-picture replacement.
- Authenticated large-source preparation and private replaced-picture backups.
- Existing tested Frame2 local transport and original-frame cloud transport profiles, including improved31.5-inch colour conversion.
- Optional notification switch and opt-in example picture; retained local notification copy excluded from normal rotation.
- Own-account optional Cloudflare configuration.
- Synthetic tests, isolated Home Assistant API smoke tests, public-file checks and release hash manifest.

This beta does not claim every firmware, region, proxy or Frame2 size is supported. See README and docs/VALIDATION.md before installing.
