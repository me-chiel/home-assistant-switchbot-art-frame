"""Now showing: a Home Assistant image entity per Frame 2.

Home Assistant serves the picture itself (image proxy with its own access
token and caching), so it shows on any dashboard, in the mobile app and in
notifications without custom fetching code in a card.
"""

from homeassistant.components.image import ImageEntity
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo

DOMAIN = 'switchbot_frame_control'


async def async_setup_entry(hass, entry, async_add_entities):
    manager = entry.runtime_data
    if manager.config.get('model', 'frame2') != 'frame2':
        return
    async_add_entities([NowShowingImage(hass, manager)])


class NowShowingImage(ImageEntity):
    """Exact e-ink rendering of the slot the frame shows."""

    _attr_has_entity_name = True
    _attr_name = 'Now showing'
    _attr_icon = 'mdi:image-frame'
    _attr_content_type = 'image/png'

    def __init__(self, hass, manager):
        super().__init__(hass)
        self.manager = manager
        self._attr_unique_id = f'{manager.frame_id}_now_showing'
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, manager.frame_id)},
            name=manager.name,
            manufacturer='SwitchBot',
            model='AI Art Frame 2' + (f" {manager.config['panel_size']}-inch" if manager.config.get('panel_size') else ''),
        )
        self._attr_image_last_updated = manager.showing_changed

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(self.manager.add_showing_listener(self._showing_changed))

    @callback
    def _showing_changed(self):
        self._attr_image_last_updated = self.manager.showing_changed
        # A new image_last_updated makes Home Assistant hand out a fresh picture URL.
        self._cached_image = None
        self.async_write_ha_state()

    @property
    def available(self):
        return True

    @property
    def extra_state_attributes(self):
        slot, source = self.manager.showing_slot()
        return {
            'slot': slot,
            'source': source,
            'has_preview': slot in (getattr(self.manager, 'preview_slots', None) or ()),
            'frame_id': self.manager.frame_id,
        }

    async def async_image(self):
        slot, _source = self.manager.showing_slot()
        if slot is None or slot not in (getattr(self.manager, 'preview_slots', None) or ()):
            return None
        path = self.manager.preview_path(slot)
        return await self.manager.hass.async_add_executor_job(
            lambda: path.read_bytes() if path.is_file() else None)
