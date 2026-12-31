export async function saveCard({image,name},text){
 const art=new Image()
 art.src=image
 const body='500 39px "Montserrat Variable",sans-serif'
 const title='700 84px "Dancing Script",serif'
 await Promise.all([art.decode(),document.fonts.load(body,text),document.fonts.load(title,name)])
 const canvas=document.createElement("canvas")
 const ctx=canvas.getContext("2d")
 ctx.font=body
 const lines=[]
 for(const paragraph of text.trim().replace(/\n{3,}/g,"\n\n").split("\n")){
  let row=""
  for(const word of paragraph.split(/\s+/)){
   if(row && ctx.measureText(row+" "+word).width>890){lines.push(row);row=""}
   if(row)row+=" "
   for(const char of word){
    if(ctx.measureText(row+char).width>890){lines.push(row);row=""}
    row+=char
   }
  }
  lines.push(row)
 }
 canvas.width=1080
 canvas.height=1140+lines.length*60
 ctx.fillStyle="#590c10";ctx.fillRect(0,0,1080,canvas.height)
 ctx.strokeStyle="#eab968";ctx.lineWidth=3
 for(const inset of [26,37])ctx.strokeRect(inset,inset,1080-2*inset,canvas.height-2*inset)
 ctx.textAlign="center";ctx.fillStyle="#ffe8b6";ctx.font=title
 ctx.fillText(name,540,155,900)
 const scale=Math.min(900/art.width,720/art.height)
 ctx.drawImage(art,540-art.width*scale/2,560-art.height*scale/2,art.width*scale,art.height*scale)
 ctx.fillStyle="#fff2de";ctx.font=body
 lines.forEach((line,i)=>ctx.fillText(line,540,1008+i*60))
 ctx.font='500 28px "Montserrat Variable"';ctx.fillStyle="#eab968"
 ctx.fillText("LỘC XUÂN    ·    ĐINH MÙI 2027",540,canvas.height-84)
 const file=await new Promise(resolve=>canvas.toBlob(resolve))
 const link=document.createElement("a")
 link.href=URL.createObjectURL(file);link.download=name+".png";link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
