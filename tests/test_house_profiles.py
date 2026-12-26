import hashlib,io,unittest
from PIL import Image
from test_controller import native
from test_fully_local import picture
from test_multiframe import environment
class Tests(unittest.TestCase):
 def test_large_scanlines_match_captured_switchbot_app_reference(self):
  # Expected digest was produced independently by running changeBinData31
  # from app-image-conversion.js against this deterministic packed input.
  packed=bytes((i*13+((i>>5)*7))&255 for i in range(1843200))
  self.assertEqual(hashlib.sha256(native['original_large_scanlines'](packed)).hexdigest(),'74cad8ab901b1b28407b018d7766d5cfc663942ea22b624c190de6a075fd83f2')
 def test_house_cloud_assets_use_their_native_dimensions_and_lengths(self):
  for size,dimensions,length in [('13.3',(1600,1200),960000),('31.5',(2560,1440),1843200)]:
   main,thumb,buffer=native['cloud_assets'](picture(),'frame1',size)
   with Image.open(io.BytesIO(main)) as im:self.assertEqual(im.size,dimensions)
   self.assertEqual(len(buffer),length)
 def test_four_frame_destination_profiles_are_separate(self):
  env=environment();configs=env['frame_configs']({'frames':[
   {'id':fid,'device_id':fid,'model':model,'panel_size':size,'connection_mode':mode,'local_key_file':fid+'.json'}
   for fid,model,size,mode in [('main_frame','frame2','13.3','local'),('small_frame','frame1','7.3','hybrid'),('large_frame','frame1','31.5','wifi'),('medium_frame','frame1','13.3','wifi')]]})
  self.assertEqual([(x['id'],x['panel_size'],x['connection_mode']) for x in configs[-2:]],[('large_frame','31.5','wifi'),('medium_frame','13.3','wifi')])
 def test_frame2_does_not_accept_unvalidated_size(self):
  with self.assertRaises(ValueError):native['cloud_assets'](picture(),'frame2','7.3')
  with self.assertRaises(ValueError):native['cloud_assets'](picture(),'frame1','7.1')
 def test_frame2_small_profile_uses_full_resolution_buffer(self):
  main,thumb,split=native['cloud_assets'](picture(),'frame2','7.1')
  with Image.open(io.BytesIO(main)) as im:self.assertEqual(im.size,(1600,1200))
  self.assertEqual(len(split),960000)
  # Default split layout is byte-identical to the verified 13.3-inch buffer.
  self.assertEqual(split,native['panel_bytes'](main))
  linear=native['panel_bytes'](main,'linear')
  self.assertEqual(len(linear),960000);self.assertEqual(sorted(split),sorted(linear))
  with self.assertRaises(ValueError):native['panel_bytes'](main,'other')
 def test_frame2_large_profile_uses_the_original_large_layout(self):
  main,thumb,split=native['cloud_assets'](picture(),'frame2','31.5')
  with Image.open(io.BytesIO(main)) as im:self.assertEqual(im.size,(2560,1440))
  self.assertEqual(len(split),1843200)
  linear=native['cloud_assets'](picture(),'frame2','31.5','linear')[2]
  self.assertEqual(split,native['original_large_scanlines'](linear))
  # The Frame 2 panel is mounted upside down: the picture's top left is the buffer's last pixel.
  image=Image.new('RGB',(2560,1440),'white');image.paste('red',(0,0,320,180));out=io.BytesIO();image.save(out,'PNG')
  packed=native['panel_bytes'](out.getvalue(),'linear',size='31.5')
  self.assertEqual((packed[0],packed[-1]),(0x11,0x33))
 def test_large_strip_layout_has_an_exact_inverse(self):
  packed=bytes((i*13+((i>>5)*7))&255 for i in range(1843200))
  self.assertEqual(native['large_packed_rows'](native['original_large_scanlines'](packed)),packed)

class TransferTimeoutTests(unittest.TestCase):
 def test_whole_transfer_limit_scales_with_slow_links(self):
  from test_controller import Manager
  limit=Manager.native_transfer_timeout(bytes(960000))
  # 118 blocks at the observed 2.7 s each must fit; the old fixed 180 s did not.
  self.assertGreater(limit,118*2.7);self.assertEqual(limit,1180)
  self.assertEqual(Manager.native_transfer_timeout(bytes(8192)),180)

class RichColourTests(unittest.IsolatedAsyncioTestCase):
 def test_rich_colour_buffer_is_valid_and_differs_from_standard(self):
  from test_fully_local import picture
  out=io.BytesIO();Image.open(io.BytesIO(picture())).convert('RGB').resize((1600,1200)).save(out,'JPEG');raw=out.getvalue()
  standard=native['panel_bytes'](raw,'split','standard');rich=native['panel_bytes'](raw,'split','rich')
  self.assertEqual(len(rich),960000);self.assertNotEqual(rich,standard)
  # Only the six Spectra 6 ink codes may appear in either nibble.
  inks={0,1,2,3,5,6};self.assertTrue({b>>4 for b in rich}<=inks and {b&15 for b in rich}<=inks)
  self.assertEqual(native['panel_bytes'](raw),standard)
  with self.assertRaises(ValueError):native['panel_bytes'](raw,'split','vivid')
 async def test_colour_mode_is_saved_per_frame_and_frame2_only(self):
  from unittest.mock import AsyncMock
  from test_controller import manager,FrameError
  m=manager();m.config['model']='frame2';m.save_verified=AsyncMock()
  self.assertEqual(m.colour_mode(),'standard')
  self.assertEqual(await m.set_colour_mode('rich'),'rich');self.assertEqual(m.data['colour_mode'],'rich');m.save_verified.assert_awaited()
  with self.assertRaises(FrameError):await m.set_colour_mode('vivid')
  m.config['model']='frame1'
  with self.assertRaises(FrameError):await m.set_colour_mode('standard')
 async def test_failed_save_restores_previous_colour_mode(self):
  from unittest.mock import AsyncMock
  from test_controller import manager
  m=manager();m.config['model']='frame2';m.save_verified=AsyncMock(side_effect=OSError('disk'))
  with self.assertRaises(OSError):await m.set_colour_mode('rich')
  self.assertEqual(m.colour_mode(),'standard');self.assertNotIn('colour_mode',m.data)

class FailureLoggingTests(unittest.IsolatedAsyncioTestCase):
 async def test_unexpected_failure_is_logged_with_traceback(self):
  from test_controller import manager,FrameError
  m=manager()
  try:raise KeyError('missing')
  except KeyError as error:failure=error
  with self.assertLogs('custom_components.switchbot_frame_control',level='ERROR') as logs:await m.report_failure(failure)
  self.assertIn('KeyError',logs.output[0]);self.assertIn('Traceback',logs.output[0])
  self.assertEqual(m.error if hasattr(m,'error') else None,'Frame operation failed; check Home Assistant logs')
 async def test_expected_frame_error_is_not_logged_as_crash(self):
  from test_controller import manager,FrameError
  m=manager()
  with self.assertNoLogs('custom_components.switchbot_frame_control',level='ERROR'):await m.report_failure(FrameError('Choose a frame'))
