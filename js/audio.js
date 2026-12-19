// Character image paths are configured in characters.js; audio assets are mapped below.
export const BGM_TRACKS = {
 ecstasy:'assets/bgm/Ecstasy of Order.wav',
 sacred:'assets/bgm/Sacred Tournament.wav',
 serenity:'assets/bgm/Serenity of Order.wav',
 carnival:"assets/bgm/The Organ's Carnival.wav",
 mizumi:'assets/bgm/Lustful Amen.wav',
 samina:'assets/bgm/Scornful Amen.wav',
 hakuto:'assets/bgm/Drunken Amen.wav',
 hisado:'assets/bgm/Smoky Amen.wav',
 maki:'assets/bgm/Ecstatic Amen.wav',
 asin:'assets/bgm/Amen.wav',
 demo:"assets/bgm/The Organ's Prank.wav"
};
export const SE_TRACKS = {restrict:'assets/se/restrict.mp3',draw:'assets/se/draw.mp3',play:'assets/se/play.mp3',attack:'assets/se/attack.mp3',ko:'assets/se/K.O..mp3',damage:'assets/se/damage.mp3',magic:'assets/se/magic.mp3',fire:'assets/se/fire.mp3'};
export class AudioManager {
 constructor(){this.audio=new Audio();this.audio.loop=true;this.audio.volume=.35;this.audio.addEventListener('error',()=>{});this.effects=new Set();}
 play(character){this.stop();const track=BGM_TRACKS[character];if(!track){this.audio.removeAttribute('src');return;}this.audio.src=track;this.audio.play().catch(()=>{});}
 playDemo(){this.play('demo');}
 playSE(name){const path=SE_TRACKS[name];if(!path)return;const sound=new Audio(path);sound.volume=this.audio.volume;sound.muted=this.audio.muted;this.effects.add(sound);const release=()=>this.effects.delete(sound);sound.addEventListener('ended',release,{once:true});sound.addEventListener('error',release,{once:true});sound.play().catch(release);}
 stop(){this.audio.pause();for(const sound of this.effects)sound.pause();this.effects.clear();}
 stopBGM(){this.audio.pause();}
 setVolume(value){this.audio.volume=Number(value);for(const sound of this.effects)sound.volume=this.audio.volume;}
 mute(value){this.audio.muted=value;for(const sound of this.effects)sound.muted=value;}
}
