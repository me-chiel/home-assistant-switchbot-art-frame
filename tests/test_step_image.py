import unittest
from unittest.mock import AsyncMock
from test_controller import manager,FrameError
from test_local_mode import Frame

def mode(index):return '0100'+index.to_bytes(2,'little').hex()+'00000000'

def setup(present,current,uploads=(4089,4091,4093),baby=()):
 m=manager();m.config['model']='frame2';m.local_key={'key':'private'}
 m.data['baby_indices']=list(baby);m.data['local_art_uploads']={f'sha{i}':i for i in uploads}
 f=Frame(present,mode(current));m.local_connection=AsyncMock(return_value=f)
 def show(index):f.mode_info.return_value=mode(index)
 f.show=AsyncMock(side_effect=show);return m,f

class StepImageTests(unittest.IsolatedAsyncioTestCase):
 async def test_next_and_previous_step_through_uploads_and_wrap(self):
  m,f=setup([3,4089,4091,4093],4091)
  self.assertEqual((await m.step_image('next'))['index'],4093)
  self.assertEqual((await m.step_image('next'))['index'],4089)
  r=await m.step_image('previous');self.assertEqual(r['index'],4093);self.assertEqual((r['position'],r['count']),(3,3))
  self.assertEqual(m.status,'art_selected');self.assertEqual(m.last_action,'Showing stored picture 3 of 3')
 async def test_scope_all_includes_pictures_not_sent_from_home_assistant(self):
  m,f=setup([3,4089,4091,4093],4093)
  self.assertEqual((await m.step_image('next','all'))['index'],3)
 async def test_notification_picture_and_deleted_slots_are_skipped(self):
  m,f=setup([4089,4092,4093],4089,uploads=(4089,4091,4092,4093),baby=(4092,))
  self.assertEqual((await m.step_image('next'))['index'],4093)
 async def test_unknown_current_picture_starts_at_first_or_last(self):
  m,f=setup([4089,4091,4093],12)
  self.assertEqual((await m.step_image('next'))['index'],4089)
  m,f=setup([4089,4091,4093],12)
  self.assertEqual((await m.step_image('previous'))['index'],4093)
 async def test_unconfirmed_selection_is_an_error(self):
  m,f=setup([4089,4093],4089);f.show=AsyncMock()
  with self.assertRaisesRegex(FrameError,'did not confirm'):await m.step_image('next')
 async def test_rejects_without_pictures_original_frame_or_bad_input(self):
  m,f=setup([3],3)
  with self.assertRaisesRegex(FrameError,'No pictures sent from Home Assistant'):await m.step_image('next')
  with self.assertRaises(FrameError):await m.step_image('sideways')
  m.config['model']='frame1'
  with self.assertRaises(FrameError):await m.step_image('next')
  f.show.assert_not_awaited()
 async def test_selection_is_saved_for_now_showing_after_restart(self):
  m,f=setup([4089,4091,4093],4089);m.save=AsyncMock()
  await m.step_image('next')
  self.assertEqual(m.data['shown_index'],4091);m.save.assert_awaited()
