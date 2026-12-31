import {Canvas,useLoader,useThree} from "@react-three/fiber"
import {Component,useRef,useState,useEffect,useMemo,Suspense} from "react"
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js"
import {NoToneMapping, Vector3, Group, Scene, HemisphereLight, DirectionalLight} from "three"
import Festive from "./Festive"
import gsap from "gsap"
import {DRACOLoader} from "three/examples/jsm/loaders/DRACOLoader.js"
const decoder=new DRACOLoader().setDecoderPath("/draco/").setWorkerLimit(2)
const configure=loader=>loader.setDRACOLoader(decoder)

function finish(o){
 if(!o.isMesh)return
 const m=o.material=o.material.clone()
 const carved=!/^(Post|Gift)/.test(o.name)
 const paper=o.name.startsWith("Gift"),foil=o.name.endsWith("Emboss")
 m.roughness=foil?.51:.84
 m.color.setScalar(carved?1:foil?1.18:paper?.86:.93)
 // Grain follows local cuts, including the edges and backs of objects.
 m.onBeforeCompile=s=>{
  s.vertexShader="varying vec3 timber;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ntimber=position;")
  s.fragmentShader="varying vec3 timber;\n"+s.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec3 q=timber;
   float fiber=sin(dot(floor(q*610.),vec3(13.19,53.27,29.71))*16.37);
   float axis=${o.name.startsWith("Post")?"q.x":"q.y+.21*q.x"}+.12*q.z;
   float t=axis*226.+sin(q.x*7.2+q.y*9.)*2.+sin(43.*axis+q.z*2.)*.88;
   float wood=.982+.026*sin(t)+.039*sin(2.31*t)+.026*sin(4.7*t)+.018*sin(.21*t);
   diffuseColor.rgb*=${paper?"1.+fiber*.074":"wood+fiber*.043"};
  `)
 }
 if(carved){
  const grain=m.onBeforeCompile
  m.onBeforeCompile=s=>{
   grain(s)
   s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>",`
    outgoingLight=mix(diffuseColor.rgb,outgoingLight,.225);
    #include <opaque_fragment>
   `)
  }
 }
 m.customProgramCacheKey=()=>carved?"chisel":paper?"paper":o.name.startsWith("Post")?"post":"maple"
}

function Carvings({story,still,onReady,near}){
 const {scene}=useLoader(GLTFLoader,"/spring-nhe.glb",configure)
 const {size,camera,gl,invalidate}=useThree()
 const playing=useRef(new Map()), hovered=useRef(null)
 const {main,front,gifts}=useMemo(()=>{
  const main=scene.clone(),front=new Scene()
  const key=new DirectionalLight(0xfff2e6,1.5)
  key.position.set(4,6,7)
  front.add(key,new HemisphereLight(0xfff9ec,0xffd4bd,2.05))
  const stage={Mother:[-1.43,-1.84,1,1.01],Cloud07:[-.91,-1.92,3,.63],Cloud11:[1.03,-2.01,3.71,.57],Cloud08:[-.02,-2.36,2.42,.64],Cloud09:[.33,-2.42,3.94,.48],Leaves:[-2.12,-2.04,3.92,.32],Buds:[2.09,-2.17,3.92,.29]}
  for(const o of [...main.children]){
   if(story&&!stage[o.name]){main.remove(o);continue}
   o.traverse(finish)
   if(o.name.startsWith("Gift")){
    const frame=new Group()
    frame.name="Frame"+o.name
    main.add(frame)
    frame.add(o)
    o.position.set(0,0,0)
    // Keep the artwork and paper together under an independent local pivot.
    const pivot=new Group()
    pivot.name="Tilt"+o.name
    pivot.add(...o.children)
    o.add(pivot)
   }
   if(story){
    const [x,y,z,k]=stage[o.name]
    o.position.set(x,y,z);o.scale.set(Math.sign(o.scale.x)*k,k,k)
   }else if(o.name.startsWith("Near"))front.add(o)
  }
  return {main,front,gifts:main.children.filter(o=>o.name.startsWith("Frame")).map(frame=>frame.children[0])}
 },[scene,story])
 useEffect(()=>{
  const sx=size.width/(story?620:1672),sy=size.height/(story?620:941)
  const k=Math.min(sx,sy)
  main.scale.set(sx,sy,k)
  if(!story){
   const mobile=window.innerWidth<=600&&window.innerHeight>window.innerWidth
   for(const [name,x,f] of [["Mother",-6.48,1.02],["Kid",6.02,.89]]){
    const o=main.getObjectByName(name)
    const scale=f*(mobile?1.12:1)
    o.scale.set(scale*k/sx,scale*k/sy,scale)
    o.position.x=x+(name==="Mother"?1:-1)*1.36*(1-k/sx)
   }
   
   main.getObjectByName("Apricot").visible=!mobile
   const layout=[[-2.32,.12,.88],[2.36,.06,.85],[-3.12,-2.08,.82],[3.12,-2.09,.82]]
   gifts.forEach((o,i)=>{
    const [x,y,f]=layout[i]
    o.parent.position.set(mobile?[-2.95,2.95,-4.05,4.05][i]:x,mobile?[1.65,1.54,-.9,-1.08][i]:y,1.74+.1*i)
    o.parent.rotation.set(.1,i%2?-.24:.23,i%2?-.04:.05);o.parent.scale.setScalar(f*(mobile?1.48:1));o.parent.scale.x*=k/sx;o.parent.scale.y*=k/sy
   })
   main.getObjectByName("Cloud07").position.y=mobile?-4.4:-4.1
   main.getObjectByName("Cloud11").position.y=mobile?-4.68:-4.5
   main.getObjectByName("Cloud12").position.y=mobile?-4.37:-4.14
   main.getObjectByName("Cloud08").position.y=-4.49
   front.scale.copy(main.scale)
   const layer=near.current
   if(layer&&gl.domElement.width&&gl.domElement.height){
    camera.updateProjectionMatrix()
    gl.render(front,camera)
    layer.width=size.width;layer.height=size.height
    layer.getContext("2d").drawImage(gl.domElement,0,0,layer.width,layer.height)
   }
   invalidate()
   let id=requestAnimationFrame(()=>{id=requestAnimationFrame(()=>onReady(true))})
   return ()=>cancelAnimationFrame(id)
  }
  invalidate()
 },[size,main,story,gifts,front,camera,gl,invalidate,onReady,near])
 useEffect(()=>{
  if(still||story)return
  let entrance
  let visible=true
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   if(visible)entrance?.resume()
   else entrance?.pause()
  })
  const start=()=>{
   if(!visible||document.querySelector(".curtain"))return
   clearInterval(timer)
   entrance=gsap.timeline({onUpdate:invalidate})
   gifts.forEach((o,i)=>{
    const target=o.position.clone(),angle=o.rotation.z
    const sign=i%2?1:-1,time=[.28,.48,0,.13][i]
    // Start below the desktop headline, growing into the fall as the paper turns.
    const narrow=window.matchMedia("(max-width:600px) and (orientation:portrait)").matches
    if(!narrow) entrance.fromTo(o.scale,{x:0,y:0,z:0},{x:o.scale.x,y:o.scale.y,z:o.scale.z,duration:.84,ease:"power2.out"},time)
    entrance.fromTo(o.position,{x:target.x-.7*sign,y:narrow?7+i*.6:target.y+(i<2?1.16:2.7)},{x:target.x,y:target.y,duration:1.85,ease:"power3.out"},time)
     .fromTo(o.rotation,{y:sign*1.18,z:angle+sign*.88},{z:angle,y:0,duration:1.82,ease:"back.out(1.45)"},time)
     .to(o.position,{y:target.y+.094,x:target.x+.064*sign,repeat:-1,yoyo:true,ease:"sine.inOut",duration:2.1+i*.29},time+1.86)
     .to(o.rotation,{z:angle+.061*sign,y:sign*.13,repeat:-1,yoyo:true,ease:"sine.inOut",duration:2.8-i*.17},time+1.86)
   })
  }
  for(const o of gifts)o.visible=false
  const timer=setInterval(()=>{start();if(entrance)for(const o of gifts)o.visible=true},45)
  observer.observe(gl.domElement)
  return ()=>{clearInterval(timer);observer.disconnect();entrance?.revert();for(const o of gifts)o.visible=true}
 },[still,story,gifts,gl,invalidate])
 useEffect(()=>()=>{playing.current.forEach(t=>t.kill());playing.current.clear()},[])
 useEffect(()=>{
  if(still)return
  if(story){
   const clouds=["Cloud07","Cloud11","Cloud08","Cloud09"].map(name=>main.getObjectByName(name))
   const angles=clouds.map(cloud=>cloud.rotation.z)
   const waves=clouds.map((cloud,i)=>gsap.to(cloud.position,{
    x:i%2?"-=.094":"+=.11",y:i%2?"+=.086":"+=.118",duration:2.55+i*.32,
    ease:"sine.inOut",yoyo:true,repeat:-1,onUpdate:invalidate
   }))
   const canvas=gl.domElement
   const tip=amount=>clouds.forEach((cloud,i)=>gsap.to(cloud.rotation,{
    z:angles[i]+amount*(i%2?-.8:1),duration:.55,ease:"sine.out",overwrite:true,onUpdate:invalidate
   }))
   const move=event=>{
    if(event.pointerType!=="mouse")return
    const {left,width}=canvas.getBoundingClientRect()
    tip(((event.clientX-left)/width-.5)*.10)
   }
   const reset=()=>tip(0)
   canvas.addEventListener("pointermove",move)
   canvas.addEventListener("pointerleave",reset)
   const observer=new IntersectionObserver(([entry])=>waves.forEach(t=>t.paused(!entry.isIntersecting)))
   observer.observe(canvas)
   return ()=>{
    canvas.removeEventListener("pointermove",move)
    canvas.removeEventListener("pointerleave",reset)
    observer.disconnect()
    waves.forEach(t=>t.revert())
    clouds.forEach((cloud,i)=>{gsap.killTweensOf(cloud.rotation);cloud.rotation.z=angles[i]})
   }
  }
  // Paper is a stable hit area even when the raised foil crosses the cursor.
  const pivots=gifts.map(gift=>gift.children[0])
  const reset=()=>{
   const o=hovered.current
   if(!o)return
   hovered.current=null
   gsap.to(o.rotation,{x:0,y:0,z:0,duration:.58,overwrite:true,ease:"power3.out",onUpdate:invalidate})
   gsap.to(o.scale,{x:1,y:1,z:1,duration:.52,overwrite:true,ease:"power3.out",onUpdate:invalidate})
  }
  const move=event=>{
   if(event.pointerType==="touch")return
   const rect=gl.domElement.getBoundingClientRect()
   const point=new Vector3((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2,0).unproject(camera)
   for(const pivot of pivots){
    const gift=pivot.parent
    if(!gift.visible)continue
    const center=gift.getWorldPosition(new Vector3())
    const p=gift.worldToLocal(point.clone().setZ(center.z))
    const limit=pivot===hovered.current?1.09:1
    if(Math.abs(p.x)*2>limit||Math.abs(p.y)>limit)continue
    if(hovered.current!==pivot){
     reset()
     hovered.current=pivot
     gsap.to(pivot.scale,{x:1.095,y:1.095,z:1.095,duration:.42,overwrite:true,ease:"power3.out",onUpdate:invalidate})
    }
    gsap.to(pivot.rotation,{x:-p.y*.14,y:p.x*.37,z:-p.x*.112,duration:.35,overwrite:true,ease:"power3.out",onUpdate:invalidate})
    return
   }
   reset()
  }
  const canvas=gl.domElement
  canvas.addEventListener("pointermove",move)
  canvas.addEventListener("pointerleave",reset)
  window.addEventListener("scroll",reset)
  return ()=>{
   canvas.removeEventListener("pointermove",move)
   canvas.removeEventListener("pointerleave",reset)
   window.removeEventListener("scroll",reset)
   hovered.current=null
   pivots.forEach(p=>{gsap.killTweensOf([p.rotation,p.scale]);p.rotation.set(0,0,0);p.scale.setScalar(1)})
  }
 },[main,gl,camera,story,still,gifts,invalidate])
 function touch(e){
  const name=e.object.name.match(/^(Kid|Mother)/)?.[0]
  if(!name||still||playing.current.has(name))return
  const joint=suffix=>main.getObjectByName(name+suffix)
  const chest=joint("Chest"),head=joint("Head")
  const front=[joint("Front1"),joint("Front-1")]
  const rear=[joint("Rear1"),joint("Rear-1")]
  const kid=name==="Kid",sign=kid?-1:1
  const phase={time:0}
  // Smooth, bounded arcs. Both hips travel with the torso. The forefeet
  // leave first and the hind feet return before the shoulders settle.
  function pose(){
   const pulse=(begin,end)=>{
    const u=(phase.time-begin)/(end-begin)
    return u<=0||u>=1?0:Math.sin(Math.PI*u)**2
   }
   const crouch=pulse(0,.25),flight=pulse(.14,.81),land=pulse(.715,1.02)
   const tilt=pulse(.11,.92)
   chest.position.y=(kid?.234:.205)*flight
   chest.position.x=sign*.053*flight
   chest.scale.y=1-.043*crouch-.028*land
   chest.rotation.z=sign*((kid?.178:.134)*tilt-.012*crouch-.008*land)
   rear.forEach((leg,i)=>{
    const curl=pulse(.17+i*.037,.79+i*.03)
    leg.rotation.z=sign*(-.142*tilt+.124*curl*(i?1:-1)+.042*(crouch+land))
   })
   front.forEach((leg,i)=>{
    leg.rotation.z=sign*(.262*pulse(.09+i*.038,.878+i*.038)-.036*(crouch+land))
   })
   head.rotation.z=sign*(.079*pulse(.08,.58)-.064*pulse(.4,.97)+.015*pulse(.83,1.13))
   head.rotation.y=-.095*pulse(.1,.61)+.067*pulse(.5,1.09)
   invalidate()
  }
  const tween=gsap.to(phase,{time:1.13,duration:1.13,ease:"none",onUpdate:pose,
   onComplete:()=>playing.current.delete(name),
   onInterrupt:()=>{phase.time=0;pose()}
  })
  playing.current.set(name,tween)
 }
 return <><primitive object={main} onPointerOver={touch} onPointerDown={touch}/>{!story&&<Festive size={size}/>}</>
}
class GardenFallback extends Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onReady?.(true)}
 render(){return this.state.failed?this.props.poster:this.props.children}
}

export default function Garden({story=false,onReady}){
 const near=useRef(),wrap=useRef()
 const [mode,setMode]=useState(null)
 useEffect(()=>{
  const query=matchMedia("(prefers-reduced-motion: reduce)")
  const probe=document.createElement("canvas").getContext("webgl2")
  const update=()=>setMode(!probe?"fallback":query.matches?"still":"animate")
  const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){update();observer.disconnect()}},{rootMargin:"450px"})
  observer.observe(wrap.current)
  if(!probe)onReady?.(true)
  probe?.getExtension("WEBGL_lose_context")?.loseContext()
  query.addEventListener("change",update)
  return ()=>{observer.disconnect();query.removeEventListener("change",update)}
 },[onReady])
 const [pending,setPending]=useState(false)
 const [painted,setPainted]=useState(false)
 const markReady=useMemo(()=>()=>{setPainted(true);onReady?.(true)},[onReady])
 useEffect(()=>{
  if(story||painted||mode==="fallback")return
  const timer=setTimeout(()=>setPending(true),450)
  return ()=>clearTimeout(timer)
 },[story,painted,mode])
 const poster=<img className="fallback" src={story?"/wood-poster.webp":"/qua-poster-nhe.webp"} alt="Phong bao Tết giữa mây xuân"/>
 return <div ref={wrap} className={story?"model":"diorama"} aria-hidden="true">
  {mode==="fallback"?poster:mode&&<GardenFallback poster={poster} onReady={onReady}>
   {pending&&!painted&&<img className="fallback" style={{position:"absolute",inset:0}} src={story?"/wood-poster.webp":"/qua-poster-nhe.webp"} alt=""/>}
   <Canvas orthographic frameloop="demand" gl={{alpha:true,antialias:true,toneMapping:NoToneMapping}} fallback={poster} dpr={[1.4,2]} camera={{position:[0,0,2400],zoom:100,near:.1,far:6000}}>
    <hemisphereLight intensity={1.87} color="#fffbf5" groundColor="#ffce9c"/>
    <directionalLight intensity={1.96} position={[6,11,9]} shadow-mapSize={[2048,2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-camera-far={45} shadow-normalBias={.012} shadow-bias={-.00032} shadow-radius={4}/>
    <Suspense fallback={null}><Carvings story={story} still={mode==="still"} onReady={markReady} near={near}/></Suspense>
  </Canvas></GardenFallback>}
  {!story&&<canvas className="foreground" ref={near}/>}
 </div>
}







