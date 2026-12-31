export default function Flower(){
 return <svg viewBox="-25 -25 50 50" aria-hidden="true">{[0,72,144,216,288].map(a=><g key={a} transform={'rotate('+a+')'}><path fill="currentColor" d="M0 -4C-20 -17 -6 -26 0 -21C6 -26 20 -17 0 -4Z"/><path stroke="#9b1514" fill="none" d="M0 -4V-14M0 -6L-4 -11M0 -6L4 -11"/></g>)}<circle r="3" fill="currentColor"/></svg>
}
