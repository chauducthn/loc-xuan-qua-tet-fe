import Flower from "./Flower"
import {useLayoutEffect,useRef,useState} from "react"
import gsap from "gsap"
import {ScrollTrigger} from "gsap/ScrollTrigger"
import layers from "./diorama.json"

const entrance = [
 {name:"nui",from:{yPercent:32,scale:.92},lift:7,time:.65},
 {name:"may",from:{xPercent:11,yPercent:8,scale:.94},lift:5,time:.9},
 {name:"song",from:{yPercent:76},lift:9,time:1},
 {name:"cay",from:{xPercent:-9,yPercent:12,rotation:-6},lift:4,time:1.02},
 {name:"vang",from:{yPercent:55,scale:.82},lift:8,time:1.65},
 {name:"hoa",from:{yPercent:18,scale:.92},lift:6,time:1.48}
]

const carvedLayers=new Set(["de","nui","may","song","cay","hoa","vang"])

function PaintedLayer({load,layer:{name,x,y,w,h}}){
 const photo="/diorama/"+name+".webp"
 return <div className={carvedLayers.has(name)?"manh-khac co-vien":"manh-khac"} data-layer={name}
  style={{left:x+"%",top:y+"%",width:w+"%",height:h+"%","--hinh-lop":load?"url("+photo+")":"none"}}>
  {load&&<img src={photo} alt="" decoding="async"/>}
 </div>
}

function GiftBox(){
 return <div className="hop-tet" aria-hidden="true">
  <div className="day-hop">
   <span className="canh-hop canh-hop-tren"/>
   <span className="canh-hop canh-hop-phai"/>
  </div>
  <div className="giay-hop giay-trai"/>
  <div className="giay-hop giay-phai"/>
 </div>
}

export default function Canh({greet}){
 const section=useRef()
 const [load,setLoad]=useState(false)
 useLayoutEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setLoad(true);observer.disconnect()}},{rootMargin:"1200px"})
  observer.observe(document.querySelector("#don-loc"))
  return ()=>observer.disconnect()
 },[])
 const [still,setStill]=useState(false)
 const [opened,setOpened]=useState(false)
 useLayoutEffect(()=>{
  gsap.registerPlugin(ScrollTrigger)
  const root=section.current
  const media=gsap.matchMedia()
  media.add("(prefers-reduced-motion: reduce)",()=>{
   setStill(true)
   return ()=>setStill(false)
  })
  media.add({
   animate:"(prefers-reduced-motion: no-preference)",
   mobile:"(max-aspect-ratio: 1/1)"
  },({conditions})=>{
   if(!conditions.animate)return
   const mobile=conditions.mobile
   const frame=root.querySelector(".tranh-cat")
   const select=name=>root.querySelector('[data-layer="'+name+'"]')
   const goat=select("de")
   const gift=root.querySelector(".hop-tet")
   const scene=root.querySelector(".tranh-lop")
   const timeline=gsap.timeline({
    defaults:{ease:"sine.inOut"},
    scrollTrigger:{trigger:"#don-loc",start:()=>"top top+="+document.querySelector("header").offsetHeight,end:"bottom bottom",scrub:.65,invalidateOnRefresh:true}
   })
   const reveal=1.55
   timeline
    .fromTo(frame,{xPercent:mobile?0:()=>innerWidth*15/frame.offsetWidth,yPercent:mobile?16:0},
      {xPercent:0,yPercent:0,duration:1.75},0)
    .to(root.querySelector(".canh-mo"),{autoAlpha:0,y:-18,duration:.65},.27)
    .to(frame,{scale:mobile?.96:.92,duration:.85},.08)
    .to(frame,{scale:1,duration:.78},1.1)
    .to(gift.querySelector(".giay-trai"),{rotationY:-105,duration:.94,ease:"power2.inOut"},.48)
    .to(gift.querySelector(".giay-phai"),{rotationY:103,duration:.94,ease:"power2.inOut"},.56)
    .to(gift.querySelector(".day-hop"),{autoAlpha:0,duration:.26},.55)
    .to(gift,{autoAlpha:0,z:-15,duration:.36},1.25)
    .fromTo(scene,{autoAlpha:0},{autoAlpha:1,duration:.28},.52)
    .fromTo(frame,{rotationY:0,rotationX:0},
      {rotationY:mobile?4:10,rotationX:4,duration:1.52},.18)
    .to(frame,{rotationY:mobile?-2:-6,rotationX:1,duration:1.55},reveal+1.75)
    .to(frame,{rotationY:0,rotationX:0,duration:1},reveal+3.3)

   for(const {name,from,lift,time} of entrance){
    const layer=select(name)
    timeline.fromTo(layer,{autoAlpha:0,z:-12,...from},{
      autoAlpha:1,xPercent:0,yPercent:-lift,z:12,scale:1,rotation:0,
      duration:.55,ease:"power2.out"
    },reveal+time).to(layer,{yPercent:0,z:0,duration:.6,ease:"bounce.out"},reveal+time+.55)
   }

   // The clean cutout moves as one piece so the red legs and patterned saddle stay aligned.
   timeline.set(goat,{xPercent:-158,yPercent:5,rotation:-6,autoAlpha:1},0)
    .to(goat,{xPercent:-109,yPercent:-9,rotation:-12,duration:.36,ease:"sine.out" },reveal+1.72)
    .to(goat,{xPercent:-77,yPercent:3,rotation:4,duration:.32,ease:"sine.in" },reveal+2.08)
    .to(goat,{xPercent:-43,yPercent:-12,rotation:-10,duration:.34,ease:"sine.out" },reveal+2.4)
    .to(goat,{xPercent:-19,yPercent:2,rotation:3,duration:.32,ease:"sine.in" },reveal+2.74)
    .to(goat,{xPercent:-7,yPercent:-6,rotation:-5,duration:.24,ease:"sine.out" },reveal+3.06)
    .to(goat,{xPercent:0,yPercent:0,rotation:0,duration:.39,ease:"power2.out" },reveal+3.3)
    .fromTo(root.querySelector(".tranh-phang"),{autoAlpha:0},{autoAlpha:1,duration:.22},reveal+3.69)
    .to(frame,{scale:mobile?1:()=>Math.min(1.08,innerWidth*.59/frame.offsetWidth),xPercent:mobile?0:()=>innerWidth*15/frame.offsetWidth,yPercent:mobile?()=>-Math.min(35,13500/frame.offsetHeight):0,duration:1.55 },reveal+4.45)
    .fromTo(root.querySelector(".canh-loi"),{autoAlpha:0,y:24},
     {autoAlpha:1,y:0,duration:.75 },reveal+5.2)
    .to({},{duration:.55})
  })
  return ()=>media.revert()
 },[])

 return <section aria-label="Tranh gỗ" ref={section} className={"canh canh-asset "+(still?"canh-tinh":"")+(load||still?" da-tai":"")+(opened?" da-mo-qua":"")}>
  <div className="canh-san">
   <div className="canh-khung">
    <div className="tranh-boc">
     <div className="tranh-cat">
      <GiftBox/>
     <div className="tranh-phoi" role="img" aria-label="Dê gỗ ngẩng đầu đón lộc giữa cành mai, mây, núi và sóng">
      <img className="tranh-phang" src="/diorama/tranh-nhe.webp" alt="" loading="lazy" width="1402" height="1122"/>
      <div className="tranh-lop" aria-hidden="true">
       <div className="tranh-long-khung">
        {layers.filter(layer=>layer.name!=="khung").map(layer=><PaintedLayer load={load||still} key={layer.name} layer={layer}/>)}
       </div>
       <PaintedLayer load={load||still} layer={layers.find(layer=>layer.name==="khung")}/>
      </div>
     </div>
     </div>
    </div>
   </div>
   <div className="canh-mo">
    <div className="eyebrow">Tranh gỗ Đinh Mùi</div>
    <h2>Dê vàng đón lộc</h2>
    <p>{still?"Dưới cội mai già, chú dê ngẩng đầu đón thỏi vàng đầu năm.":"Cuộn xuống để mở gói quà Tết."}</p>
    {still && <button className="outline mo-qua-tinh" onClick={()=>setOpened(value=>!value)}>{opened?"Đóng quà":"Mở quà"}</button>}
   </div>
   <div className="canh-loi">
    <h3>Ngẩng đầu gặp lộc</h3>
    <p>Chúc bạn một năm ngẩng đầu là thấy hoa, đưa tay là chạm lộc.</p>
    <button className="primary" onClick={()=>greet("Chúc bạn một năm ngẩng đầu là thấy hoa, đưa tay là chạm lộc.")}>Gửi lời chúc này <Flower/></button>
   </div>
  </div>
 </section>
}
