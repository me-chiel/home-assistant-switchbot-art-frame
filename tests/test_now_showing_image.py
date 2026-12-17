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

 async def test_previous_and_next_predict_what_the_arrows_select(self):
  from custom_components.switchbot_frame_control.image import NowShowingImage
  m=self.manager();m.data={'shown_index':4091,'baby_indices':[4093],'local_art_uploads':{'a':4090,'b':4091,'c':4092,'d':4093}}
  self.assertEqual((m.neighbour_slot('previous'),m.neighbour_slot('next')),(4090,4092))
  m.data['shown_index']=4092;self.assertEqual(m.neighbour_slot('next'),4090)  # wraps, skips the notification picture
  m.data['shown_index']=4000;self.assertEqual((m.neighbour_slot('previous'),m.neighbour_slot('next')),(4092,4090))
  m.data={'shown_index':1};self.assertIsNone(m.neighbour_slot('next'))
  m.data={'shown_index':4090,'local_art_uploads':{'a':4090,'b':4091}};m.notify_showing()
  nxt=NowShowingImage(self.hass,m,'next');prev=NowShowingImage(self.hass,m,'previous')
  self.assertEqual((nxt.unique_id,prev.unique_id),('frame_example_next_picture','frame_example_previous_picture'))
  self.assertEqual((nxt.extra_state_attributes['slot'],nxt.extra_state_attributes['source']),(4091,'predicted'))
  path=m.preview_path(4091);path.parent.mkdir(parents=True);path.write_bytes(b'next')
  seen=[];m.add_showing_listener(lambda:seen.append(1))
  m.preview_slots={4091};m.notify_showing();self.assertEqual(len(seen),1)  # a neighbour's rendering arrived
  self.assertEqual(await nxt.async_image(),b'next');self.assertEqual(await prev.async_image(),b'next')

 def test_browse_order_lists_uploads_in_step_order_without_the_notification_picture(self):
  m=self.manager();m.data={'baby_indices':[4093],'local_art_uploads':{'a':4092,'b':4084,'c':4093}}
  self.assertEqual(m.browse_order(),[4084,4092]);m.data={};self.assertEqual(m.browse_order(),[])

 def test_a_stale_advertisement_does_not_hide_the_picture_home_assistant_just_selected(self):
  m=self.manager();m.data={'shown_index':4083};m.advert={'displayed_slot':4083,'seen':time.time(),'changed':time.time()-60}
  self.assertEqual(m.showing_slot(),(4083,'frame'))
  m.mark_shown(4080);self.assertEqual(m.showing_slot(),(4080,'home_assistant'),'the old advertisement must not win')
  m.advert={'displayed_slot':4083,'seen':time.time(),'changed':m._shown_at-1};self.assertEqual(m.showing_slot()[0],4080)
  m.advert={'displayed_slot':4091,'seen':time.time(),'changed':time.time()+1};self.assertEqual(m.showing_slot(),(4091,'frame'),'a later change on the frame wins')
