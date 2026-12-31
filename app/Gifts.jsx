import {useEffect,useRef,useState} from "react"

const collections=[
 [
  [7,"Đơm chồi","Hộp đỏ","Hai cánh cửa son gặp nhau ở chiếc khóa tròn. Chim và hoa nép giữa những lớp mây xanh, gợi lời chúc đầu năm vạn vật đâm chồi."],
  [0,"Thủy đình","Bát giác","Trên nắp hộp xanh ngọc, những chiếc thuyền nhỏ len giữa núi vàng và mây đỏ. Tám cạnh hộp gợi dáng một thủy đình giữa hồ."],
  [3,"Nhã sắc giao hòa","Lam ngọc","Dải lụa vàng nối những họa tiết rực rỡ trên nền lam đậm. Bên trong là từng hộp nhỏ màu ngọc, đỏ son và vàng nhạt xếp cạnh một chai quà."],
  [9,"Khổng tước","Dạ lam","Họa tiết đuôi công xòe thành một đóa hoa ánh kim trên nền xanh đêm. Một món quà nhỏ để chúc nhau một năm rực rỡ."],
  [10,"Phượng ngọc","Tủ quà","Sáu ngăn kéo nhỏ ôm lấy hình chim công giữa tủ xanh. Mỗi ngăn mở ra là một bất ngờ để cả nhà cùng khám phá."]
 ],
 [
  ["loc-xuan-0","Mai vàng","Trà xuân","Hai hộp trà bên bộ ấm chén men ngà. Nhành mai vàng chạy từ nắp hộp xuống từng chén nhỏ, như một cành xuân trên bàn trà."],
  ["loc-xuan-1","Ngũ vị","Mứt Tết","Mở nắp hộp bát giác xanh ngọc, từng múi quất, lát gừng và sợi dừa xếp quanh nhụy sen trắng như những cánh hoa."],
  ["loc-xuan-2","Sơn thủy","Hạt rang","Sau dãy núi nét vàng là bốn hũ hạt điều, hạnh nhân, hồ trăn và óc chó. Một món nhâm nhi cho những ván cờ đầu năm."],
  ["loc-xuan-3","Về nhà","Giỏ mây","Chiếc giỏ đan cài nơ đỏ gói ghém bánh lá, quýt tươi và một bình trà cho chuyến về nhà ngày cuối năm."]
 ]
]
const photo=id=>"/"+(typeof id==="number"?"tet-"+id:id)+".webp"

export function CloudBand(){
 return <div className="cloud-band" aria-hidden="true"><div><i/><i/></div></div>
}
export default function Gifts(){
 const [[line,index,inside],select]=useState([0,0,false])
 // This panel waits off to the side, where lazy images would only start loading mid-glide.
 const panel=useRef(), [near,setNear]=useState(false)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect()}},{rootMargin:"1600px"})
  observer.observe(panel.current.closest(".journey"))
  return ()=>observer.disconnect()
 },[])
 const loading=near?"eager":"lazy"

 const gifts=collections[line]
 const [id,title,type,copy]=gifts[index]
 const pair=interiors[id]
 const [front,back]=pair?.[2]||["Vỏ hộp","Bên trong"]
 const current=inside&&pair?pair[0]:id
 const image=<img src={photo(current)} width="623" height="623" loading={loading} decoding="async" alt={title+" · "+(inside?back:type)}/>
 function flip(){select([line,index,!inside])}
 return <section ref={panel} className="gift-panel" aria-label="Hộp quà Tết">
  <div className="tet-gifts">
   <div className="gift-gallery">
    {pair?<button className="gift-print" onClick={flip} aria-label={"Xem "+(inside?front:back).toLowerCase()}>{image}</button>:<div className="gift-print">{image}</div>}
    {pair&&<div className="gift-views" role="group" aria-label="Góc xem hộp quà">
     <button aria-pressed={!inside} onClick={()=>select([line,index,false])}><img src={photo(id)} loading={loading} alt=""/>{front}</button>
     <button aria-pressed={inside} onClick={()=>select([line,index,true])}><img src={photo(pair[0])} loading={loading} alt=""/>{back}</button>
    </div>}
   </div>
   <div className="gift-details">
    <div className="eyebrow">Hộp quà Tết</div>
    <div className="gift-tabs">{["Sắc Việt","Vị Tết"].map((label,i)=><button key={label} aria-pressed={line===i} onClick={()=>select([i,0,false])}>{label}</button>)}</div>
    <div className="gift-text">
     <div aria-live="polite" aria-atomic="true"><h2>{title}</h2><p>{inside&&pair?pair[1]:copy}</p></div>
     {/* Reserve room for the longest gift, so choosing one never moves the buttons or the page. */}
     {collections.flat().map(([key,name,,text])=><div className="gift-room" aria-hidden="true" key={key}><h2>{name}</h2><p>{text}</p>{interiors[key]&&<p>{interiors[key][1]}</p>}</div>)}
    </div>
    <div className="gift-picker" role="group" aria-label="Chọn hộp quà">
     {gifts.map(([key,name,label],i)=><button key={name} aria-label={name} aria-pressed={i===index} onClick={()=>select([line,i,false])}>
      <img src={photo(key)} loading={loading} width="74" height="74" alt=""/>{label}
     </button>)}
    </div>
    <a href="#don-loc" className="open-art">Mở quà tranh gỗ</a>
   </div>
  </div>
 </section>
}

const interiors={
 7:[5,"Hai cánh mở sang hai bên, để lộ một chai ở giữa và hai hàng hộp nhỏ đối xứng."],
 0:[1,"Sáu hộp mứt, trà và ô mai bao quanh một hộp vuông đỏ trong khay xanh bát giác."],
 3:[2,"Một chai đặt dọc bên trái khay xanh. Các hộp nhỏ bên phải xếp thành từng hàng, phối màu hồng, ngọc và vàng nhạt."],
 9:[10,"Mở hai cánh xanh đêm là chiếc tủ màu ngọc: sáu ngăn kéo nhỏ, bức chim công ở giữa và một chai quà nằm phía trước."],
 10:[11,"Bánh nướng, hạt sen và ấm trà hoa cho buổi quây quần đầu năm.",["Tủ quà","Bánh và trà"]]
}
