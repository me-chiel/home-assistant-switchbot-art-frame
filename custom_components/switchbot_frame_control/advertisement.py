"""Decode SwitchBot Art Frame Bluetooth advertisements (passive, no connection).

Layout follows pySwitchbot's ``process_image_frame`` (Art Frame 2) and
``process_art_frame`` (original Art Frame): manufacturer ID 2409, bytes 0-5 the
MAC, 6 a sequence number, 7 battery (bit 7 = charging), then the shown image.
"""

SWITCHBOT_MANUFACTURER_ID = 2409


def parse_frame_advertisement(mfr_data, model='frame2'):
    """Return battery, charging and the shown image slot, or None if unusable."""
    if not isinstance(mfr_data, (bytes, bytearray)):
        return None
    if model == 'frame2':
        if len(mfr_data) < 11:
            return None
        image_index = int.from_bytes(mfr_data[8:10], 'little')
        flags = mfr_data[10]
    else:
        if len(mfr_data) < 10:
            return None
        image_index = mfr_data[8]
        flags = mfr_data[9]
    battery = mfr_data[7] & 0x7F
    if battery > 100:
        return None
    result = {
        'battery': battery,
        'battery_charging': bool(mfr_data[7] & 0x80),
        'image_index': image_index,
        'display_size': flags >> 4,
    }
    if model == 'frame2':
        # The advertised index is the selected local storage slot itself, in the
        # same little-endian form the frame reports for its selection. Verified
        # on two 7.1-inch Frame 2s against the slots Home Assistant selected.
        result['displayed_slot'] = image_index
    return result
