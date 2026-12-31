"use client";
import {useEffect, useRef, useState} from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Chapter,{shoots} from "./Chapter"
import SpringCards,{cards,face} from "./SpringCards"
import Curtain from "./Curtain";
import Petals from "./Petals";
import Gifts, {CloudBand} from "./Gifts";

const Garden = dynamic(()=>import("./Garden"), {ssr:false});
const Canh = dynamic(()=>import("./Canh"), {ssr:false, loading:()=><section className="canh"/>});
const items=[
 ["30b0","Lộc nở hoa","Chúc bạn một năm vun gì được nấy, để từng ước mơ nhỏ đều có ngày nở hoa."],
 ["1059","Tam dương","Chúc nhà mình lúc nào cũng rộn tiếng cười, bữa cơm nào cũng đủ mặt người thương."],
 ["42ca","Dương khí","Chúc bạn vững bước trên con đường mình chọn, đi thật xa mà lòng vẫn thảnh thơi."],
 ["8e5d","Kim dương","Chúc năm mới làm ăn thuận lợi, lộc đầy tay và niềm vui đầy nhà."],
 ["ec7e","Đón nắng","Chúc mỗi sớm mai thức dậy, bạn đều có một điều thật vui để mong chờ."],
 ["79b3","Đinh Mùi","Chúc một năm Đinh Mùi bình an, gặp nhiều duyên lành, vạn sự như ý."]];
const blessings=[
 "Chúc bạn đón xuân rộn ràng, mở cửa gặp may, bước ra đường gặp lộc.",
 "Chúc năm mới của bạn khởi đầu thuận lợi, cả nhà an vui, công việc hanh thông.",
 "Chúc bạn một năm sung túc, trong nhà ấm áp, trong lòng thảnh thơi.",
 "Chúc gia đình mình năm mới mạnh khỏe, có thật nhiều dịp quây quần bên nhau.",
 "Chúc bạn năm mới làm ăn thuận lợi, lộc đến quanh năm.",
 "Chúc bạn năm nay gặp nhiều điều lành, mọi dự định đều thành như ý.",
 "Chúc bạn vững bước trên đường mình chọn, nỗ lực hôm nay sớm đơm hoa kết trái.",
 "Chúc bạn và người thương một năm đầy ắp tiếng cười và những ngày bình yên."
]
const templates=[
 ...items.map(([,name,text],i)=>({name,text,image:"/studio-nhe/"+shoots[i][0][0]+".webp"})),
 ...cards.map(([name],i)=>({name,text:blessings[i],image:face(i,"front")})),
 {name:"Dê vàng đón lộc",text:"Chúc bạn một năm ngẩng đầu là thấy hoa, đưa tay là chạm lộc.",image:"/diorama/de.webp"},
 {name:"Trao lộc đầu năm",text:"Chúc bạn năm Đinh Mùi bình an, đi đâu cũng gặp người thương, về nhà luôn có tiếng cười.",image:"/trao-loc.webp"}
]
const links=[["trang-chu","Trang chủ"],["bo-suu-tap","Lì xì"],["hop-qua","Hộp quà Tết"],["don-loc","Tranh gỗ"],["cau-chuyen","Câu chuyện"]];
import Flower from "./Flower"
function Arrow({angle=0}){
 return <svg width="22" height="22" viewBox="0 0 24 24" style={{transform:'rotate('+angle+'deg)'}} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
}
function Mail(){
 return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>
}
export default function Home(){
 const [current,select]=useState(0), [active,setActive]=useState(0), [open,toggle]=useState(false);
 const [shareable,enableShare]=useState(false); const [wish,write]=useState(""), [status,notify]=useState("");
 const dialog=useRef();
 const [studioFrame,setStudioFrame]=useState(0);
 const [ready,setReady]=useState(false);
 const [selected,setSelected]=useState(null)
 const [template,setTemplate]=useState(0)
 const [entered,setEntered]=useState(false)
 const [near,setNear]=useState(false)
 const drafts=useRef({})
 const [undo,setUndo]=useState(null)
 function quote(id){
  try{return drafts.current[id]??sessionStorage.getItem("loc-xuan:"+id)??templates[id].text}
  catch{return drafts.current[id]??templates[id].text}
 }
 async function download(){
  try{
   const {saveCard}=await import("./saveCard")
   await saveCard(templates[template],wish)
   notify("Đã tạo thiệp PNG. Hãy xem mục tải xuống.")
  }catch{notify("Chưa tạo được thiệp. Hãy thử lại hoặc sao chép lời chúc.")}
 }
 const menu=useRef()
 const rail=useRef()
 function choose(id){
  setTemplate(id)
  setUndo(null)
  write(quote(id))
  notify("")
 }
 function save(text){
  write(text);notify("")
  drafts.current[template]=text
  try{sessionStorage.setItem("loc-xuan:"+template,text)}catch{}
 }
 function greet(id){
  enableShare(!!navigator.share);toggle(false)
  choose(typeof id==="number"?id:links[active][0]==="don-loc"?14:current)
  dialog.current.showModal()
 }
 function jump(i){
  const el=document.querySelector("#studio-sequence")
  const header=document.querySelector("header").offsetHeight
  scrollTo({top:el.getBoundingClientRect().top+scrollY-header+el.offsetHeight*(2*i+.35)/12,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})
 }
 useEffect(()=>{
  if(!open)return
  document.querySelector("header nav a")?.focus()
  function escape(e){if(e.key==="Escape"){toggle(false);menu.current.focus()}}
  document.addEventListener("keydown",escape)
  return ()=>document.removeEventListener("keydown",escape)
 },[open])
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect()}},{rootMargin:"280px"})
  observer.observe(document.querySelector("#studio-sequence"))
  return ()=>observer.disconnect()
 },[])
 async function send(){
  try{
   if(navigator.share){await navigator.share({text:wish}); notify("Đã chuyển lời chúc sang ứng dụng chia sẻ.")}
   else {await navigator.clipboard.writeText(wish); notify("Đã sao chép lời chúc")}
  }catch(e){if(e.name!=="AbortError")notify("Hãy chọn và sao chép lời chúc trong ô trên.")}
 }
 
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  // The stage stays pinned by CSS while the page scrolls past the markers.
  // Crossing a marker plays one eased glide, so wheel notches never drive the x position.
  media.add("(prefers-reduced-motion: no-preference)",()=>{
   const root=document.querySelector(".journey")
   const stage=root.querySelector(".journey-stage"), track=root.querySelector(".journey-track")
   const gift=root.querySelector(".tet-gifts")
   const marks=[root,document.querySelector("#hop-qua"),document.querySelector("#don-loc")]
   const panels=[root.querySelector(".farewell"),root.querySelector(".gift-panel"),root.querySelector(".art-panel")]
   const header=document.querySelector("header")
   let panel=-1, extra=0
   function follow(immediate){
    const h=stage.offsetHeight, head=header.offsetHeight
    const past=marks.map(mark=>head-mark.getBoundingClientRect().top)
    // Go forward shortly before a marker; go back only after leaving it by a clear margin.
    const reached=i=>past[i]>=-h*(panel>=i?.18:.08)
    const next=reached(2)?2:reached(1)?1:0
    // A gift panel taller than the screen scrolls inside the pinned stage.
    gift.style.translate="0 "+-Math.min(extra,Math.max(0,past[1]-h*.08))+"px"
    if(next===panel)return
    panel=next
    // A CSS transition runs on the compositor, so decoding the next panel cannot make it skip.
    track.style.transition=immediate===true?"none":""
    track.style.transform="translate3d("+-100*panel+"%,0,0)"
   }
   function measure(){
    const before=extra
    extra=Math.max(0,gift.offsetHeight-stage.offsetHeight)
    root.style.setProperty("--gift-extra",extra+"px")
    follow(panel<0)
    if(extra!==before)ScrollTrigger.refresh()
   }
   const reveal=e=>{
    const i=panels.findIndex(el=>el.contains(e.target))
    if(i>=0&&i!==panel)scrollTo({top:marks[i].getBoundingClientRect().top+scrollY-header.offsetHeight,behavior:"instant"})
   }
   const scroll=()=>follow()
   measure()
   window.addEventListener("scroll",scroll,{passive:true})
   root.addEventListener("focusin",reveal)
   const observer=new ResizeObserver(measure)
   observer.observe(gift);observer.observe(stage)
   return ()=>{observer.disconnect();window.removeEventListener("scroll",scroll);root.removeEventListener("focusin",reveal);track.style.transform=track.style.transition="";gift.style.translate="";root.style.removeProperty("--gift-extra")}
  })
  const ctx=gsap.context(()=>{
   const track=()=>{let index=0;links.forEach(([id],i)=>{if(document.getElementById(id)?.getBoundingClientRect().top<=innerHeight*.45) index=i});setActive(index)}
   ScrollTrigger.create({start:0,end:"max",onUpdate:track,onRefresh:track});track()
   ScrollTrigger.create({trigger:"#studio-sequence",start:"top 58%",end:"bottom 40%",
    onToggle:self=>setEntered(self.isActive),onRefresh:self=>setEntered(self.isActive)})
   const syncStudio = trigger => {
    const frame = Math.min(items.length * 2 - 1, Math.floor(trigger.progress * items.length * 2));
    setStudioFrame(frame);
    if (trigger.isActive && !dialog.current?.open) select(Math.floor(frame / 2));
   };
   ScrollTrigger.create({
    trigger:"#studio-sequence",
    start:() => "top top+=" + document.querySelector("header").offsetHeight,
    end:() => "+=" + document.querySelector("#studio-sequence").offsetHeight,
    onUpdate:syncStudio, onRefresh:syncStudio
   });
   media.add("(prefers-reduced-motion: no-preference)",()=>{


    gsap.utils.toArray(".appear").forEach(el=>gsap.from(el,{y:45,opacity:0,duration:1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 94%"}}));
   });
  });
  return ()=>{media.revert();ctx.revert()}
 },[]);
 useEffect(()=>{
  // Smooth scrolling is on only while a link on the page is being followed. Left on,
  // iOS animates ScrollTrigger's own reset to the top each time it re-measures.
  const root=document.documentElement
  let timer
  const rest=()=>{clearTimeout(timer);timer=setTimeout(()=>root.classList.remove("gliding"),260)}
  const follow=()=>{if(root.classList.contains("gliding"))rest()}
  const click=e=>{if(e.target.closest?.('a[href^="#"]')){root.classList.add("gliding");rest()}}
  document.addEventListener("click",click,true)
  window.addEventListener("scroll",follow,{passive:true})
  return ()=>{clearTimeout(timer);root.classList.remove("gliding");document.removeEventListener("click",click,true);window.removeEventListener("scroll",follow)}
 },[]);
 return <>
  <Curtain ready={ready}/>
  <Petals section={links[active][0]}/>
  <header>
    <a className="brand" href="#trang-chu" onClick={()=>toggle(false)}><Flower/>Lộc Xuân</a>
    <nav id="sections" className={open?"open":""}>{links.map(([id,label],i)=><a key={id} href={"#"+id} aria-current={active===i?"location":undefined} onClick={()=>toggle(false)}>{label}</a>)}</nav>
    <button className="outline" onClick={greet}><Mail/>Gửi lời chúc</button>
    <button ref={menu} aria-controls="sections" className="menu" onClick={()=>toggle(!open)} aria-expanded={open} aria-label="Danh mục">{open?"×":"☰"}</button>
  </header>
  <main>
   <section id="trang-chu" className="hero">
    <div className="scene"><img src="/stage-nhe.webp" fetchPriority="high" alt="Dê gỗ bên phong bao lì xì và Tháp Rùa"/><Garden onReady={setReady}/></div>
    <div className="lead">
     <div className="eyebrow">Tết Việt 2027</div>
     <h1>Quà Tết Đinh Mùi</h1>
     <div className="gift-links"><a href="#bo-suu-tap"><Mail/>Xem lì xì</a><a href="#hop-qua"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C1 9 4-3 12 8c8-11 11 1 0 0Z"/></svg>Hộp quà Tết</a></div>
    </div>
   </section>
   <CloudBand/>
   <section id="bo-suu-tap" className="collection">
    <div className="collection-opening">
     <div>
      <h2>Sắc xuân Đinh Mùi</h2>
      <p>Sáu phong bao, sáu lời chúc đầu năm. Cuộn xuống để xem từng mẫu ở hai góc chụp.</p>
      <div className="shortcuts"><a href="#tam-loi-chuc">Tám lời chúc</a><a href="#hop-qua">Hộp quà Tết</a></div>
     </div>
     <img src="/studio-cover-nhe.webp" width="1400" height="1120" loading="lazy" alt="Sáu phong bao trong bộ Sắc xuân Đinh Mùi" />
    </div>
    <CloudBand/>
    <div id="studio-sequence" className="studio-sequence" style={{"--frames":items.length * 2}}>
     <div className="studio-stage">
      <div className="rail" role="group" aria-label="Chọn mẫu lì xì" ref={rail}>
       {items.map(([,name],i)=><button key={name} aria-label={name} aria-current={Math.floor(studioFrame/2)===i?"step":undefined} onClick={()=>jump(i)}
        onKeyDown={e=>{const step={ArrowLeft:-1,ArrowUp:-1,ArrowDown:1,ArrowRight:1}[e.key];if(step){e.preventDefault();const next=(i+step+6)%6;rail.current.children[next].focus({preventScroll:true});jump(next)}}}>
        {Math.floor(studioFrame/2)===i?<Flower/>:<i/>}<span>{name}</span></button>)}
      </div>
      {items.map((item,i)=><Chapter entered={entered} load={(entered||near||studioFrame>0)&&Math.abs(Math.floor(studioFrame/2)-i)<=1} key={item[0]} item={item} index={i}
       visible={Math.floor(studioFrame / 2)===i} past={studioFrame>=2*i+2} second={studioFrame>=2*i+1}
       greet={()=>{select(i);greet(i)}}/>)}
     </div>
    </div>
    <CloudBand/>
    <SpringCards quote={quote} selected={selected} select={i=>{setSelected(i);select(i===null?5:i+6)}} greet={greet}/>
   </section>
   <CloudBand/>
   <div className="journey">
    <div id="hop-qua" className="journey-mark"/>
    <div id="don-loc" className="journey-mark"/>
    <div className="journey-stage"><div className="journey-track">
   <section className="farewell">
    <img src="/trao-loc.webp" loading="lazy" alt="Bàn tay rút phong bao dê vàng từ túi áo vest đen"/>
    <div className="farewell-text">
     <div className="eyebrow">Tết Đinh Mùi 2027</div>
     <h2>Trao lộc đầu năm</h2>
     <button className="primary" onClick={()=>greet(15)}><Mail/>Gửi lời chúc</button>
    </div>
   </section>
   <Gifts/>
   <div className="art-panel"><Canh greet={()=>greet(14)}/></div>
    </div></div>
   </div>
   <CloudBand/>
   <section id="cau-chuyen" className="story">
    <Garden story/>
    <div className="appear">
     <div className="eyebrow">Câu chuyện</div>
     <h2>Gói một mùa xuân</h2>
     <p>Ngày bé, ta chờ Tết để mở lì xì. Lớn lên, ta ngồi lựa từng chiếc bao, nghĩ xem ai sẽ mỉm cười khi nhận được.</p>
     <p>Xuân Đinh Mùi, đôi sừng cong hóa thành mây, đôi dê gỗ đón nắng bên Hồ Gươm. Mỗi phong bao dành một chỗ cho lời chúc của riêng bạn.</p>
     <button className="primary" onClick={greet}><Mail/>Viết lời chúc</button>
    </div>
   </section>
   <CloudBand/>
  </main>
  <footer><a className="brand" href="#trang-chu"><Flower/>Lộc Xuân</a><a href="#trang-chu">Về đầu trang <Arrow angle={270}/></a></footer>
  <dialog ref={dialog} aria-labelledby="greeting" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div className="letter">
    <button className="close" aria-label="Đóng" onClick={()=>dialog.current.close()}>×</button>
    <div className="eyebrow">Đinh Mùi 2027</div>
    <h2 id="greeting">Lời chúc đầu năm</h2>
    <label className="template"><img loading="lazy" src={templates[template].image} alt=""/>
     <select aria-label="Chọn mẫu lời chúc" value={template} onChange={e=>{const id=Number(e.target.value);choose(id);select(id);setSelected(id>=6&&id<14?id-6:null)}}>{[["Sắc xuân Đinh Mùi",0,6],["Tám lời chúc",6,14],["Tranh và quà Tết",14,16]].map(([label,start,end])=><optgroup key={label} label={label}>{templates.slice(start,end).map(({name},i)=><option value={start+i} key={name}>{name}</option>)}</optgroup>)}</select>
    </label>
    <textarea aria-label="Lời chúc" value={wish} maxLength={600} onChange={e=>{setUndo(null);save(e.target.value)}}/>
    {undo!==null?<button className="restore" onClick={()=>{save(undo);setUndo(null)}}>Hoàn tác khôi phục</button>:
     <button className="restore" disabled={wish===templates[template].text} onClick={()=>{setUndo(wish);save(templates[template].text)}}>Khôi phục lời gốc</button>}
    <div className="wish-actions">
     <button className="primary" disabled={!wish.trim()} onClick={download}>Tải thiệp PNG</button>
     <button disabled={!wish.trim()} onClick={send}>{shareable?"Chia sẻ lời chúc":"Sao chép lời chúc"}</button>
    </div>
    <div className="wish-note">Thiệp gồm ảnh và lời chúc. {shareable?"Chia sẻ":"Sao chép"} chỉ gồm chữ.</div>
    <div role="status">{status}</div>
   </div>
  </dialog>
 </>
}








