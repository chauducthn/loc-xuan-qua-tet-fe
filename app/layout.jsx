import "@fontsource/dancing-script/700.css";
import "@fontsource-variable/montserrat";
import "./style.css";

export const metadata = {
  title: "Lộc Xuân — Lì xì và hộp quà Tết Đinh Mùi 2027",
  description: "Khám phá phong bao lì xì, hộp quà Tết Việt và viết lời chúc đầu xuân cho người thương.",
};
// The curtain plays once per visit, so only that visit fetches the silk early.
const curtain=`try{if(sessionStorage.getItem("loc-xuan:intro")!=="seen"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var l=document.createElement("link");l.rel="preload";l.as="fetch";l.href="/silk-nhe.glb";l.crossOrigin="anonymous";document.head.append(l)}}catch(e){}`
export default function Layout({children}) {
  return <html lang="vi"><head><link rel="preload" as="image" href="/loading-dinh-mui-fast.webp" fetchPriority="high"/><link rel="preload" as="fetch" href="/spring-nhe.glb" crossOrigin="anonymous"/><script dangerouslySetInnerHTML={{__html:curtain}}/></head><body><noscript><style>{".curtain{display:none}"}</style></noscript>{children}</body></html>
}


