import sys,unittest
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent.parent))
try:
 import homeassistant  # noqa: F401
except ImportError:homeassistant=None

# Synthetic advertisement in the Art Frame 2 layout: MAC, seq, battery 56%, image index 4088, flags.
FRAME2=bytes.fromhex('aabbccddee01'+'0c'+'38'+'f80f'+'10')

class ParserTests(unittest.TestCase):
 def setUp(self):
  import importlib.util
  path=Path(__file__).parent.parent/'custom_components/switchbot_frame_control/advertisement.py'
  spec=importlib.util.spec_from_file_location('advertisement',path);self.m=importlib.util.module_from_spec(spec);spec.loader.exec_module(self.m)
 def test_frame2_battery_charging_and_slot(self):
  r=self.m.parse_frame_advertisement(FRAME2,'frame2')
  self.assertEqual((r['battery'],r['battery_charging'],r['image_index'],r['displayed_slot']),(56,False,4088,4088))
 def test_charging_bit_is_separate_from_level(self):
  r=self.m.parse_frame_advertisement(FRAME2[:7]+bytes([0x80|97])+FRAME2[8:],'frame2')
  self.assertEqual((r['battery'],r['battery_charging']),(97,True))
 def test_original_frame_uses_one_byte_index_and_no_slot(self):
  r=self.m.parse_frame_advertisement(bytes.fromhex('aabbccddee01'+'01'+'50'+'07'+'20'),'frame1')
  self.assertEqual((r['battery'],r['image_index']),(80,7));self.assertNotIn('displayed_slot',r)
 def test_short_or_impossible_data_is_ignored(self):
  self.assertIsNone(self.m.parse_frame_advertisement(FRAME2[:10],'frame2'))
  self.assertIsNone(self.m.parse_frame_advertisement(FRAME2[:7]+bytes([0x7f])+FRAME2[8:],'frame2'))
  self.assertIsNone(self.m.parse_frame_advertisement(None,'frame2'))

@unittest.skipIf(homeassistant is None,'Install Home Assistant to run integration tests')
class ManagerAdvertisementTests(unittest.TestCase):
 def manager(self):
  from custom_components.switchbot_frame_control import Manager
  m=object.__new__(Manager);states={}
  m.hass=SimpleNamespace(states=SimpleNamespace(async_set=lambda e,s,a=None:states.__setitem__(e,(s,a))))
  m.config={'model':'frame2'};m.frame_id='frame_example';m.name='Example frame';m.advert=None;m.error=None
  m.published=[];m.publish=lambda status=None,error=None:m.published.append(status)
  return m,states
 def test_battery_and_charging_entities_are_published_on_change_only(self):
  m,states=self.manager()
  self.assertTrue(m.apply_advertisement(FRAME2,-67))
  self.assertEqual(states['sensor.frame_example_battery'][0],56)
  self.assertEqual(states['sensor.frame_example_battery'][1]['device_class'],'battery')
  self.assertEqual(states['binary_sensor.frame_example_charging'][0],'off')
  self.assertFalse(m.apply_advertisement(FRAME2,-70));self.assertEqual(len(m.published),1)
  self.assertEqual(m.advert['displayed_slot'],4088)
 def test_garbage_advertisement_changes_nothing(self):
  m,states=self.manager()
  self.assertFalse(m.apply_advertisement(b'\x00\x01',-60));self.assertEqual(states,{})

class PreviewTests(unittest.TestCase):
 def load(self,name):
  import importlib.util
  path=Path(__file__).parent.parent/f'custom_components/switchbot_frame_control/{name}.py'
  spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
 def composed(self,size):
  # Red block at the composed top-left, blue at bottom-right.
  import io
  from PIL import Image,ImageDraw
  w,h=size;im=Image.new('RGB',size,'white');d=ImageDraw.Draw(im)
  d.rectangle((0,0,w//8,h//8),fill=(255,0,0));d.rectangle((w-w//8,h-h//8,w-1,h-1),fill=(0,0,255))
  b=io.BytesIO();im.save(b,'PNG');return b.getvalue()
 def corners(self,image):
  rgb=image.convert('RGB');w,h=rgb.size
  return rgb.getpixel((w//32,h//32)),rgb.getpixel((w-1-w//32,h-1-h//32)),rgb.getpixel((w//2,h//2))
 def test_rendering_is_the_exact_inverse_of_the_panel_buffer(self):
  native=self.load('native_image');raw=self.composed((1600,1200))
  for layout in ('split','linear'):
   data=native.panel_bytes(raw,layout);image=native.panel_preview(data,layout)
   self.assertEqual(image.size,(1600,1200));self.assertEqual(image.mode,'P')
   self.assertEqual(self.corners(image),((159,0,0),(0,0,255),(255,255,255)))
   self.assertEqual(len(set(image.getdata())),3)
 def test_large_rendering_is_the_exact_inverse_of_the_panel_buffer(self):
  native=self.load('native_image');raw=self.composed((2560,1440))
  for layout in ('split','linear'):
   image=native.panel_preview(native.panel_bytes(raw,layout,size='31.5'),layout)
   self.assertEqual(image.size,(2560,1440));self.assertEqual(self.corners(image),((159,0,0),(0,0,255),(255,255,255)))
   self.assertEqual(len(set(image.getdata())),3)
 @unittest.skipIf(homeassistant is None,'Install Home Assistant to load the card rotation path')
 def test_portrait_and_flipped_frames_render_upright_as_composed(self):
  from custom_components.switchbot_frame_control.gallery import prepare_transport
  native=self.load('native_image')
  for flipped in (False,True):
   layout={'orientation':'portrait','flipped':flipped}
   transport=prepare_transport(self.composed((1200,1600)),layout,'7.1')
   image=native.panel_preview(native.panel_bytes(transport),'split',layout)
   self.assertEqual(image.size,(1200,1600));self.assertEqual(self.corners(image)[:2],((159,0,0),(0,0,255)))
   transport=prepare_transport(self.composed((1440,2560)),layout,'31.5')
   image=native.panel_preview(native.panel_bytes(transport,size='31.5'),'split',layout)
   self.assertEqual(image.size,(1440,2560));self.assertEqual(self.corners(image)[:2],((159,0,0),(0,0,255)))
 def test_rejects_wrong_buffer(self):
  native=self.load('native_image')
  with self.assertRaises(ValueError):native.panel_preview(b'\x11'*10)
  with self.assertRaises(ValueError):native.panel_preview(b'\x11'*960000,'diagonal')

@unittest.skipIf(homeassistant is None,'Install Home Assistant to run integration tests')
class ShowingTests(unittest.IsolatedAsyncioTestCase):
 def manager(self,tmp):
  import time
  from custom_components.switchbot_frame_control import Manager
  m=object.__new__(Manager);m.frame_id='frame_example';m.config={'model':'frame2'};m.data={'layout':{'orientation':'landscape','flipped':False}};m.advert=None
  async def job(fn,*a):return fn(*a)
  m.hass=SimpleNamespace(config=SimpleNamespace(path=lambda *p:str(Path(tmp,*p))),async_add_executor_job=job)
  return m
 async def test_preview_is_stored_privately_and_frame_report_wins(self):
  import tempfile,time,os
  native=__import__('importlib').util
  with tempfile.TemporaryDirectory() as tmp:
   m=self.manager(tmp);data=bytes([0x11])*960000
   await m.store_preview(4086,data)
   path=m.preview_path(4086);self.assertTrue(path.is_file());self.assertEqual(oct(os.stat(path).st_mode&0o777),'0o600')
   self.assertEqual(m.showing_slot(),(4086,'home_assistant'))
   self.assertEqual(m.preview_slots,{4086});await m.load_previews();self.assertEqual(m.preview_slots,{4086})
   m.advert={'displayed_slot':4093,'seen':time.time(),'changed':time.time()+1};self.assertEqual(m.showing_slot(),(4093,'frame'))
   m.advert={'displayed_slot':4093,'seen':time.time()-7*3600,'changed':time.time()+1};self.assertEqual(m.showing_slot(),(4086,'home_assistant'))
 async def test_bad_buffer_never_fails_delivery(self):
  import tempfile
  with tempfile.TemporaryDirectory() as tmp:
   m=self.manager(tmp)
   with self.assertLogs('custom_components.switchbot_frame_control',level='WARNING'):await m.store_preview(5,b'short')
   self.assertFalse(m.preview_path(5).exists());self.assertNotIn('shown_index',m.data)
