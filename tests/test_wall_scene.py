import asyncio,base64,sys,unittest
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).parent.parent))
try:
 import custom_components.switchbot_frame_control as integration
except ImportError:integration=None

class FakeRequest(dict):
 def __init__(self,body,admin=True):super().__init__(hass_user=SimpleNamespace(is_admin=admin));self.body=body;self.content_length=100
 async def json(self):return self.body

@unittest.skipIf(integration is None,'Install Home Assistant to run integration tests')
class WallSceneTests(unittest.IsolatedAsyncioTestCase):
 def setup_frames(self,fail=None):
  loop=asyncio.get_running_loop();calls=[];hass=SimpleNamespace(async_create_background_task=lambda c,name:loop.create_task(c))
  def manager(fid):
   m=SimpleNamespace(frame_id=fid,hass=hass,error=None,wall_part=None,history=[])
   m.publish=lambda error=None:m.history.append(dict(m.wall_part) if m.wall_part else None)
   async def upload(raw,expected_layout=None):
    calls.append((fid,raw,expected_layout))
    if fid==fail:raise integration.FrameError('Bluetooth image transfer failed')
    return {}
   async def report_failure(e):pass
   m.upload=upload;m.report_failure=report_failure;return m
  frames={'a':manager('a'),'b':manager('b')}
  registry=SimpleNamespace(select=lambda fid:frames[fid] if fid in frames else (_ for _ in ()).throw(integration.FrameError('Unknown frame')))
  return integration.WallView(registry),frames,calls
 def body(self,*ids):
  return {'parts':[{'frame_id':i,'image':base64.b64encode(i.encode()*4).decode(),'layout':{'orientation':'portrait','flipped':False}} for i in ids]}
 async def test_parts_are_sent_one_after_another_in_the_background(self):
  view,frames,calls=self.setup_frames()
  response=await view.post(FakeRequest(self.body('a','b')));self.assertEqual(response.status,200)
  self.assertEqual(frames['b'].wall_part['state'],'waiting')
  await view.task
  self.assertEqual([c[0] for c in calls],['a','b']);self.assertEqual(calls[0][1],b'aaaa')
  self.assertEqual(frames['a'].wall_part['state'],'done');self.assertEqual(frames['b'].wall_part,{'state':'done','position':2,'count':2,'error':None})
  self.assertEqual([h['state'] for h in frames['b'].history],['waiting','sending','done'])
 async def test_a_failing_frame_is_reported_and_the_others_still_get_their_part(self):
  view,frames,calls=self.setup_frames(fail='a')
  await view.post(FakeRequest(self.body('a','b')));await view.task
  self.assertEqual(frames['a'].wall_part['state'],'error');self.assertIn('Bluetooth',frames['a'].wall_part['error'])
  self.assertEqual(frames['b'].wall_part['state'],'done')
 async def test_invalid_scenes_are_refused_before_anything_is_sent(self):
  view,frames,calls=self.setup_frames()
  for body in ({'parts':[]},self.body('a','a'),{'parts':[{'frame_id':'a','image':'x','layout':{'orientation':'up','flipped':False}}]},self.body('zz')):
   self.assertEqual((await view.post(FakeRequest(body))).status,400)
  self.assertEqual((await view.post(FakeRequest(self.body('a'),admin=False))).status,403)
  self.assertEqual(calls,[]);self.assertIsNone(frames['a'].wall_part)
 async def test_a_second_scene_waits_for_the_first(self):
  view,frames,calls=self.setup_frames()
  await view.post(FakeRequest(self.body('a','b')))
  self.assertEqual((await view.post(FakeRequest(self.body('a')))).status,409);await view.task
