import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {AudioManager,BGM_TRACKS} from '../js/audio.js';

test('demo BGM uses the supplied file, loops, respects settings and switches to battle music',()=>{
 const saved=globalThis.Audio;
 globalThis.Audio=class {addEventListener(){}pause(){this.paused=true;}play(){this.paused=false;return Promise.resolve();}};
 try{
  assert.equal(BGM_TRACKS.demo,"assets/bgm/The Organ's Prank.wav");assert(existsSync(BGM_TRACKS.demo));
  const audio=new AudioManager();audio.setVolume(.2);audio.mute(true);audio.playDemo();
  assert.equal(audio.audio.src,BGM_TRACKS.demo);assert(audio.audio.loop);
  assert.equal(audio.audio.volume,.2);assert(audio.audio.muted);assert(!audio.audio.paused);
  audio.play('maki');assert.equal(audio.audio.src,BGM_TRACKS.maki);assert(!audio.audio.paused);
  audio.playDemo();audio.stopBGM();assert(audio.audio.paused);
 }finally{if(saved===undefined)delete globalThis.Audio;else globalThis.Audio=saved;}
});
