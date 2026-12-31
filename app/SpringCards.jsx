import {useRef,useState,useEffect} from "react"

export const cards = [
  ["Nghinh xuân đón lộc", "Cành đào, đồng tiền và linh vật Đinh Mùi gửi lời chúc đón xuân nhiều may mắn."],
  ["Tam dương khai thái", "Ba linh vật quây quần trong họa tiết tròn, gửi lời chúc một năm khởi đầu thuận lợi."],
  ["Phú quý cát tường", "Linh vật trong trang phục lễ hội gửi lời chúc đủ đầy và gặp nhiều điều lành."],
  ["An khang sum vầy", "Trăng treo trên nền xanh thẫm gợi một buổi tối Tết bình yên bên gia đình."],
  ["Phát tài phát lộc", "Sắc đỏ và vàng rực rỡ gửi lời chúc công việc thuận lợi, tài lộc dồi dào."],
  ["Vạn sự như ý", "Khung hoa dịu mắt dành cho lời chúc mọi dự định trong năm đều suôn sẻ."],
  ["Công thành danh toại", "Dáng dê vươn bước gửi lời chúc bền chí và gặt hái thành quả."],
  ["Vẹn tròn hạnh phúc", "Đôi linh vật bên nhau gửi lời chúc những người thương luôn có dịp sum họp."]
]

export function face(index, side) {
  return `/tam-loi-chuc/${String(index + 1).padStart(2, "0")}-${side}.webp`
}

export default function SpringCards({selected,select,greet,quote}) {
  const preview=useRef(null)
  const [near,load]=useState(false)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){load(true);observer.disconnect()}
    },{rootMargin:"1800px"})
    observer.observe(preview.current)
    return ()=>observer.disconnect()
  },[])
  const [back, showBack] = useState(false)

  function toggle(index) {
    select(selected === index ? null : index)
    showBack(false)

    if(index!==selected && matchMedia("(max-width:850px)").matches) requestAnimationFrame(()=>preview.current?.scrollIntoView({block:"center"}))
  }

  return <section className="spring-cards" id="tam-loi-chuc" aria-label="Tám lời chúc xuân">
    <div className="card-fan">
      {cards.map(([name], index) => <button key={name} type="button" className="fan-card"
        aria-pressed={selected === index} aria-controls="card-preview" aria-label={name}
        onClick={() => toggle(index)}>
        <img src={face(index, "front")} alt="" width="375" height="750" loading={near?"eager":"lazy"} />
        <span className="fan-hint" aria-hidden="true">{selected === index ? "Về bộ sưu tập" : "Xem chi tiết"}</span>
      </button>)}
    </div>
    <div ref={preview} className="card-preview" id="card-preview">
      {selected === null ? <>
        <h2>Tám lời chúc xuân</h2>
        <p>Tám phong bao Đinh Mùi, từ lộc đầu năm đến niềm vui sum vầy. Chọn một mẫu để xem trọn hai mặt.</p>
      </> : <>
        <button key={selected} className="preview-turn" type="button" onPointerEnter={event => {
          if(event.pointerType==="mouse"){showBack(previous=>!previous)}
        }} onClick={()=>showBack(previous=>!previous)}
          aria-label={back ? "Xem mặt trước" : "Xem mặt sau"}>
          <span className={back ? "card-turn-inner flipped" : "card-turn-inner"}>
            <img src={face(selected, "front")} alt="" width="375" height="750" />
            <img src={face(selected, "back")} alt="" width="375" height="750" />
          </span>
        </button>
        <button className="flip-label" onClick={()=>showBack(!back)}>{back?"Xem mặt trước":"Xem mặt sau"}</button>
        <div aria-live="polite">
          <h3>{cards[selected][0]}</h3>
          <p className="card-quote">“{quote(selected+6)}”</p>
          <details><summary>Ý nghĩa họa tiết</summary><p>{cards[selected][1]}</p></details>
          <button className="outline" onClick={()=>greet(selected+6)}>Gửi lời chúc này</button>
          <button className="fan-return" onClick={()=>{toggle(selected);document.querySelectorAll(".fan-card")[selected].focus()}}>Xem lại cả bộ</button>
        </div>
      </>}
    </div>
  </section>
}
