# To do

- [x] **Dashboard progress bar with real percentage.** (done in 0.7.2-beta.1-7in.3)
- [x] Verify the 7.1-inch Frame 2 panel layout on hardware: `split` (same as the 13.3-inch) is correct. Verified 11 December 2026 with a photo; the picture appeared complete and upright.
- [ ] **Richer Frame 2 colours.** Photos come out pale and yellow-green because Frame 2 uses plain Floyd-Steinberg dithering. Try the recovered vendor pipeline already used for the 31.5-inch original (`vendor_adjust` + `stucki` in `native_image.py`) for Frame 2 as well, and compare on the 7.1-inch.
- [ ] Remove the `linear` panel-layout option once the 13.3-inch Frame 2 has been confirmed on the same build (it is no longer needed for the 7.1-inch).
- [ ] Open a pull request upstream (PaulHibbertMasterOfTheUniverse/home-assistant-switchbot-art-frame) with the 7.1-inch profile and the transfer-timeout fix.
