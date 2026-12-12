import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

test('dust sleeps with its stage and resumes on tab return without a scroll',()=>{
  let paused=false, serial=0, onIntersection, onPause, onMotion;
  const frames=new Map(), events={};
  const canvas=()=>({
    style:{},getBoundingClientRect:()=>({width:400,height:300}),
    getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){},clearRect(){},drawImage(){}})
  });
  const stage={dataset:{},querySelector:canvas,classList:{contains:()=>paused}};
  const motion={matches:false,addEventListener:(type,fn)=>onMotion=fn};
  const document={hidden:false,createElement:canvas,querySelectorAll:()=>[stage],
    addEventListener:(type,fn)=>events[type]=fn};
  vm.runInNewContext(readFileSync(new URL('../src/atmosphere.js',import.meta.url),'utf8'),{
    document,devicePixelRatio:1,matchMedia:()=>motion,getComputedStyle:()=>({getPropertyValue:()=>''}),
    ResizeObserver:class{observe(){}},
    MutationObserver:class{constructor(fn){onPause=fn;} observe(){}},
    IntersectionObserver:class{constructor(fn){onIntersection=fn;} observe(){}},
    requestAnimationFrame:fn=>{frames.set(++serial,fn);return serial;},cancelAnimationFrame:id=>frames.delete(id)
  });
  const hide=value=>{document.hidden=value;events.visibilitychange();};
  onIntersection([{isIntersecting:true}]);assert.equal(frames.size,1);
  hide(true);assert.equal(frames.size,0);hide(false);assert.equal(frames.size,1);
  paused=true;onPause();assert.equal(frames.size,0);hide(false);assert.equal(frames.size,0);
  paused=false;onPause();assert.equal(frames.size,1);
  motion.matches=true;onMotion();assert.equal(frames.size,0);
  onIntersection([{isIntersecting:false}]);motion.matches=false;onMotion();assert.equal(frames.size,0);
});
