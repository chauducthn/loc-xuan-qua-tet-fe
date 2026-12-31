import {Component,Suspense,useEffect,useRef,useState} from "react"
import {Canvas,useLoader,useThree} from "@react-three/fiber"
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js"
import {NoToneMapping} from "three"
import gsap from "gsap"
class SilkFallback extends Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.control.current=null;this.props.failed.current=true}
 render(){return this.state.failed?null:this.props.children}
}
function Drapes({control}){
 const {scene}=useLoader(GLTFLoader,"/silk-nhe.glb")
 const {viewport,invalidate}=useThree()
 useEffect(()=>{
  control.current=p=>{
   scene.children.forEach((o,i)=>{
    o.morphTargetInfluences[0]=p
    o.position.x=(i?1:-1)*.19*p**4
   })
   invalidate()
  }
  control.current(0)
 },[scene,control,invalidate])
 return <primitive object={scene} scale={[viewport.width/2,viewport.height/2,viewport.width/2]}/>
}
export default function Curtain({ready}){
 const control=useRef(null),failed=useRef(false),curtain=useRef(),loaded=useRef(ready)
 const [closed,setClosed]=useState(true)
 useEffect(()=>{loaded.current=ready},[ready])
 useEffect(()=>{
  if(!closed)return
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){setClosed(false);return}
  let repeat=false
  try{repeat=sessionStorage.getItem("loc-xuan:intro")==="seen"}catch{}
  if(repeat){setClosed(false);return}
  const progress={p:0}
  let pull
  let delay
  const t=gsap.timeline({paused:true,onComplete:finish})
  const root=curtain.current
  t.fromTo(root.querySelector(".ink"),{clipPath:"inset(100% 0 0)",opacity:.25},{clipPath:"inset(0% 0 0)",opacity:1,duration:.78})
   .addPause()
   .to(root.querySelector(".badge"),{autoAlpha:0,scale:1.04,duration:.22,delay:.06})
   .call(()=>{pull=control.current;if(pull)root.style.background="transparent"})
   .to(progress,{p:1,duration:1.06,ease:"power3.inOut",onUpdate:()=>{
     if(pull)pull(progress.p)
     else root.style.opacity=1-progress.p
   }})
  
  let active=true
  const emblem=new Image()
  emblem.src="/loading-dinh-mui-fast.webp"
  Promise.race([emblem.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1800))]).then(()=>{if(active)t.play()})
  const began=performance.now()
  let backgroundReady=false
  Promise.allSettled([document.fonts.ready,document.querySelector(".scene>img")?.decode()]).then(()=>{backgroundReady=true})
  delay=setInterval(()=>{
   if(t.time()>=.77&&t.paused()&&(((loaded.current||performance.now()-began>1150)&&backgroundReady&&(control.current||failed.current))||performance.now()-began>1900)){
    clearInterval(delay);t.play()
   }
  },32)
  return ()=>{active=false;clearInterval(delay);t.kill()}
 },[closed])
 function finish(){
  try{sessionStorage.setItem("loc-xuan:intro","seen")}catch{}
  setClosed(false)
 }
 if(!closed)return null
 return <div ref={curtain} className="curtain">
  <SilkFallback control={control} failed={failed}><Canvas orthographic frameloop="demand" gl={{alpha:true,toneMapping:NoToneMapping}} camera={{zoom:100,position:[0,0,30]}} dpr={[1,1.25]} fallback={null}>
   <hemisphereLight intensity={1.08} color="#ffe1c9" groundColor="#ffbba8"/>
   <directionalLight intensity={2.25} position={[1,4,6]}/>
   <directionalLight intensity={.68} position={[-4,1,4]}/>
   <Suspense fallback={null}><Drapes control={control}/></Suspense>
  </Canvas></SilkFallback>
  <svg aria-hidden="true" className="badge" viewBox="0 0 800 800">
   <image href="/loading-dinh-mui-fast.webp" width="800" height="800" opacity=".14"/>
   <image href="/loading-dinh-mui-fast.webp" width="800" height="800" className="ink"/>
  </svg>
  <button className="skip-intro" onClick={finish}>Bỏ qua</button>
 </div>
}

