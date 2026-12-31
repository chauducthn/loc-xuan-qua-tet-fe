import {useEffect,useRef} from "react"

const words="main :is(h1,h2,h3,p,a,button,summary,.eyebrow)"
// Buttons that are pictures: petals may drift across them.
const pictures=".product,.gift-print,.fan-card,.preview-turn"
const room=14, ahead=34

// Petals fade out just before they reach words or buttons and return once past them.
export default function Petals({section}){
 const rain=useRef()
 useEffect(()=>{
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
  const petals=[...rain.current.children]
  const visible={opacityProperty:true,visibilityProperty:true}
  let timer
  function look(){
   timer=setTimeout(look,130)
   if(document.hidden||!rain.current?.offsetParent&&getComputedStyle(rain.current).display==="none")return
   const text=[]
   for(const el of document.querySelectorAll(words)){
    if(el.matches(pictures))continue
    const r=el.getBoundingClientRect()
    if(!r.width||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue
    if(el.checkVisibility&&!el.checkVisibility(visible))continue
    text.push(r)
   }
   // Read every position first, then write, so the layout is computed once.
   const hidden=petals.map(petal=>{
    const p=petal.getBoundingClientRect()
    return text.some(r=>p.right>r.left-room&&p.left<r.right+room&&p.bottom>r.top-ahead&&p.top<r.bottom+room)
   })
   petals.forEach((petal,i)=>petal.classList.toggle("aside",hidden[i]))
  }
  look()
  return ()=>clearTimeout(timer)
 },[])
 return <div ref={rain} className="petal-rain" data-section={section} aria-hidden="true">{Array.from({length:19},(_,i)=><i key={i} style={{left:((i*37)%101)+"%",animationDelay:(-i*2.3)+"s",animationDuration:(12+i%7*1.8)+"s"}}/>)}</div>
}
