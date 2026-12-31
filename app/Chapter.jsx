import Flower from "./Flower"

export const shoots=[
 [["30b0",1750],["2438",1770]],
 [["1059",1915],["9fab",1750]],
 [["42ca",1686],["e592",1686]],
 [["8e5d",1120],["02e6",998]],
 [["ec7e",1120],["82a0",1061]],
 [["79b3",1750],["a80e",1674]]
]
// Registration points for the foil and sleeve, in percent of each studio shot.
const outlines=[
 "polygon(33.3% 25%,33.6% 21.5%,35% 18.8%,37.5% 16.6%,40.5% 15%,44% 14.4%,47% 14.3%,50.5% 14.8%,54% 15.7%,57% 17.2%,59.5% 19.8%,61% 22.2%,62% 25.5%,70.6% 74.2%,41% 74.8%)",
 "polygon(12% 28%,11% 25%,10.7% 21%,11.9% 17.4%,14.3% 14.2%,17.9% 11.7%,22.3% 10.1%,27% 9.1%,32% 9.1%,37% 10%,41% 12%,44.7% 15%,48% 19%,84% 76%,50% 89%)",
 "polygon(30.7% 28%,31.3% 25.3%,32.6% 23%,35.2% 20.5%,38.2% 18.8%,42% 17.5%,46% 17%,51% 17.1%,55% 18%,59% 19.3%,62% 21.5%,64.7% 24.5%,65.7% 28%,69.6% 80%,34.5% 81%)",
 "polygon(49% 23%,51% 19%,53% 16.6%,56% 14.6%,59% 13.3%,63% 12.5%,67% 12.7%,70% 13.2%,73% 14.1%,75% 15.5%,76.7% 17.7%,77.4% 20.8%,77% 24.5%,55% 73%,27.5% 66%)",
 "polygon(37% 26%,37% 26%,37% 26%,37% 26%,37% 26%,37% 26%,37% 26%,37% 26%,37% 26%,40% 21%,53% 21%,67% 22%,69% 27%,59% 81%,27% 79%)",
 "polygon(28% 25%,28% 25%,28% 25%,28% 25%,28% 25%,28% 25%,28% 25%,28% 25%,28% 25%,30% 19%,46% 19%,60% 19%,64% 24%,77% 83%,42% 86%)",
 "polygon(24% 22%,24% 22%,24% 22%,24% 22%,24% 22%,24% 22%,24% 22%,24% 22%,24% 22%,40% 27%,56% 32%,70% 36%,87% 41%,79% 78%,15% 56%)",
 "polygon(56% 17%,56% 17%,56% 17%,56% 17%,56% 17%,56% 17%,56% 17%,56% 17%,56% 17%,66% 25%,75% 33%,85% 41%,93% 49%,82% 74%,46% 43%)",
 "polygon(16% 39%,16% 39%,16% 39%,16% 39%,16% 39%,16% 39%,16% 39%,16% 39%,16% 39%,31% 35%,45% 31%,59% 28%,73% 25%,84% 59%,26% 75%)",
 "polygon(31% 31%,31% 31%,31% 31%,31% 31%,31% 31%,31% 31%,31% 31%,31% 31%,31% 31%,42% 35%,55% 38%,67% 42%,79% 46%,70% 76%,25% 58%)",
 "polygon(31% 24%,31% 24%,31% 24%,31% 24%,31% 24%,31% 24%,31% 24%,31% 24%,31% 24%,33% 19%,49% 19%,67% 19%,69% 24%,69% 87%,31% 86%)",
 "polygon(30% 44%,30% 44%,30% 44%,30% 44%,30% 44%,30% 44%,30% 44%,30% 44%,30% 44%,32% 39%,39% 39%,46% 39%,47% 44%,47% 70%,30% 70%)"
]
export default function Chapter({item:[,name,line],index,load,entered,greet,visible,past,second}){
 return <article className={visible ? "chapter visible" : past ? "chapter past" : "chapter"} inert={!visible} id={"mau-"+(index+1)}>
  <div className="spread">
  <div className="copy">
   <div className="eyebrow">Lì xì · 0{index+1} / 06</div>
   <h2>{name}</h2>
   <p>{line}</p>
   <button className="outline" onClick={greet}>Gửi lời chúc này <Flower/></button>
  </div>
  <div className={second ? "photos second" : "photos"}>
   {shoots[index].map(([id,h],i)=>
    <div key={id} inert={i !== Number(second)} className="studio-shot" style={{"--image":"url(/studio-nhe/"+id+".webp)"}}>
     <button className={"product"+(entered&&visible&&second===Boolean(i)?" withdraw":"")}
      onPointerMove={event=>{
       const rect=event.currentTarget.getBoundingClientRect()
       event.currentTarget.style.setProperty("--glint",100-(event.clientX-rect.left)/rect.width*100+"%")
      }}
      onPointerLeave={event=>event.currentTarget.style.removeProperty("--glint")} onClick={greet} aria-label={"Viết lời chúc · "+name+" · ảnh "+(i+1)}
      style={{"--outline":outlines[index*2+i],aspectRatio:1400/h,width:"min(100%, "+(140000/h)+"cqh)"}}>
      {load && <img src={"/studio-nhe/"+id+".webp"} loading={visible ? "eager" : "lazy"} decoding="async" alt={"Phong bao "+name} width={1400} height={h}/> }
     </button>
    </div>
   )}
  </div>
  </div>
 </article>
}
