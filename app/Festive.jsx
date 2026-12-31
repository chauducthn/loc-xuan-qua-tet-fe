import {useLoader} from "@react-three/fiber"
import {TextureLoader,SRGBColorSpace} from "three"

export default function Festive({size}){
 const map=useLoader(TextureLoader,"/qua-xuan.webp")
 map.colorSpace=SRGBColorSpace
 const sx=size.width/1672, sy=size.height/941
 const slim=size.width<size.height
 const width=Math.min(sx*(slim?6.5:5.05),sy*5.6)
 return <mesh position={[0,(slim?-.64:-1.55)*sy,2.5*Math.min(sx,sy)]}>
  <planeGeometry args={[width,width/1.5]}/>
  <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false}/>
 </mesh>
}
