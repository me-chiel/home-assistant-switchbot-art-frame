# To do

- [x] **Dashboard progress bar with real percentage.** (done in 0.7.2-beta.1-7in.3) The upload card's bar is indeterminate (an animated sliding fill). The control sensor already reports progress in `last_action` ("Sending artwork locally: 34%"). Expose it as a numeric attribute and let `frame-upload-card.js` fill the bar to that percentage, with the number and an estimated time remaining next to it.
- [ ] Verify the 7.1-inch Frame 2 panel layout (`split` vs `linear`) on hardware, then make the correct one the only default.
- [ ] Open a pull request upstream (PaulHibbertMasterOfTheUniverse/home-assistant-switchbot-art-frame) for 7.1-inch support once verified.
