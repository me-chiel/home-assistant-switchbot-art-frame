# To do

- [x] **Dashboard progress bar with real percentage.** (done in 0.7.2-beta.1-7in.3)
- [x] Verify the 7.1-inch Frame 2 panel layout on hardware: `split` (same as the 13.3-inch) is correct. Verified 11 December 2026 with a photo; the picture appeared complete and upright.
- [ ] **Richer Frame 2 colours.** Photos come out pale and yellow-green with plain Floyd-Steinberg dithering. A per-frame **Rich colours** switch in the card now uses the recovered vendor pipeline (`vendor_adjust` + `stucki`). Compare both on hardware before deciding on a default.
- [x] Verify the 31.5-inch Frame 2 Bluetooth transfer and `split` panel layout on hardware (firmware 2.2, 26 December 2026).
- [x] Verify the 31.5-inch Frame 2 180-degree correction in portrait and landscape, and Rich colours, on hardware (26 December 2026).
- [ ] Keep the `linear` panel-layout option for now (maintainer decision); revisit after more Frame 2 sizes are tested.
- [ ] Open a pull request upstream (PaulHibbertMasterOfTheUniverse/home-assistant-switchbot-art-frame) with the 7.1-inch profile and the transfer-timeout fix.
- [x] Advertised image index = selected storage slot (verified on two 7.1-inch frames, 11 December 2026). Used for **Now showing**.
- [ ] Let Previous/Next start from the advertised slot instead of the frame's selection report.
