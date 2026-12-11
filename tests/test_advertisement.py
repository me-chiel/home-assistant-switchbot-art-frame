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
  self.assertEqual((r['battery'],r['battery_charging'],r['image_index'],r['displayed_slot']),(56,False,4088,4089))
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
  self.assertEqual(m.advert['displayed_slot'],4089)
 def test_garbage_advertisement_changes_nothing(self):
  m,states=self.manager()
  self.assertFalse(m.apply_advertisement(b'\x00\x01',-60));self.assertEqual(states,{})
