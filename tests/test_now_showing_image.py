import sys,tempfile,time,unittest
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent.parent))
try:
 from homeassistant.core import HomeAssistant
except ImportError:HomeAssistant=None

@unittest.skipIf(HomeAssistant is None,'Install Home Assistant to run integration tests')
class NowShowingImageTests(unittest.IsolatedAsyncioTestCase):
 async def asyncSetUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.hass=HomeAssistant(self.tmp.name)
 async def asyncTearDown(self):
  await self.hass.async_stop(force=True);self.tmp.cleanup()
 def manager(self):
  from custom_components.switchbot_frame_control import Manager
  m=object.__new__(Manager);m.hass=self.hass;m.frame_id='frame_example';m.name='Example frame'
  m.config={'model':'frame2','panel_size':'7.1'};m.data={'shown_index':4084};m.advert=None;m.preview_slots=set()
  return m
 async def test_image_follows_the_slot_on_screen_and_serves_its_rendering(self):
  from custom_components.switchbot_frame_control.image import NowShowingImage
  m=self.manager();m.notify_showing()
  image=NowShowingImage(self.hass,m)
  self.assertEqual(image.unique_id,'frame_example_now_showing')
  self.assertIsNone(await image.async_image());self.assertFalse(image.extra_state_attributes['has_preview'])
  path=m.preview_path(4084);path.parent.mkdir(parents=True);path.write_bytes(b'\x89PNG preview')
  m.preview_slots={4084}
  seen=[];remove=m.add_showing_listener(lambda:seen.append(m.showing_changed))
  first=m.showing_changed;m.notify_showing()
  self.assertEqual(len(seen),1);self.assertNotEqual(m.showing_changed,first)
  self.assertEqual(await image.async_image(),b'\x89PNG preview')
  m.notify_showing();self.assertEqual(len(seen),1)  # nothing changed: no update
  m.advert={'displayed_slot':4090,'seen':time.time()};m.notify_showing();self.assertEqual(len(seen),2)
  self.assertIsNone(await image.async_image());self.assertEqual(image.extra_state_attributes['slot'],4090)
  remove();m.advert={'displayed_slot':4084,'seen':time.time()};m.notify_showing();self.assertEqual(len(seen),2)
