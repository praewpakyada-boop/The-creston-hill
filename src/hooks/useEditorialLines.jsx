import {useEffect} from 'react';
export default function useEditorialLines(root){
 useEffect(()=>{let context;let cancelled=false;let cleanup=()=>{};
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([g,s])=>{if(cancelled)return;const gsap=g.gsap||g.default;gsap.registerPlugin(s.ScrollTrigger);context=gsap.context(()=>{for(const line of root.current?.querySelectorAll('[data-editorial-line]')||[]){gsap.fromTo(line,{scaleX:0,transformOrigin:'left'},{scaleX:1,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:line,start:'top 92%',once:true}})}},root);cleanup=()=>context?.revert()});
 return()=>{cancelled=true;cleanup()};
 },[root]);
}
