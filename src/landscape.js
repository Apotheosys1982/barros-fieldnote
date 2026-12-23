// A stack of contour lines, sampled once at high resolution.
const c=document.querySelector('canvas').getContext('2d')
const scale=Math.max(.4,c.canvas.clientWidth/1020*(devicePixelRatio||1))
c.canvas.width=Math.round(scale*1020)
c.canvas.height=Math.round(scale*204)
c.scale(scale,scale)
const bell=(x,u,s)=>Math.exp(-(((x-u)/s)**2))
const sun=c.createLinearGradient(0,36,0,133)
sun.addColorStop(0,'#ffad77');sun.addColorStop(1,'#ffdbac')
c.fillStyle=sun;c.beginPath();c.arc(598,80,49,0,Math.PI*2);c.fill()
for(let n=0;n<40;n++){
  const y=110+2.12*n
  c.beginPath()
  for(let x=0;x<=1020;x+=2){
    const t=x+8*Math.sin(x/25+n*.16)+2*Math.sin(x/7+n*.1)
    const depth=bell(n,3,16)
    const left=bell(t,310+n*2.45,103)*104*depth
    const right=bell(t,697-n,85)*68*bell(n,5,14)
    const waves=(Math.sin(x/37+n*.22)+Math.sin(x/59-n*.28)+.35*Math.cos(x/16+n*.28))*6
    const ridge=bell(t,510,126)*37*bell(n,0,12)+bell(t,371,78)*26*bell(n,27,6)+bell(t,669,77)*32*bell(n,30,9)+bell(t,170,74)*23*bell(n,22,8)
    c.lineTo(x,y-left-right-ridge+waves)
  }
  c.lineWidth=scale<.6?2.1:1.48;c.strokeStyle='rgba(9,91,67,'+(.83-n*.013)+')';
  c.lineTo(1020,210);c.lineTo(0,210);c.fillStyle='#fcf8f0';c.fill();c.stroke()
}
c.globalCompositeOperation='destination-in'
for(const [w,h,stops] of [[1020,0,[0,.16,.84,1]],[0,204,[0,.45,.61,1]]]){
  const g=c.createLinearGradient(0,0,w,h)
  stops.forEach((s,i)=>g.addColorStop(s,i===3||(!i&&w)?'transparent':'black'))
  c.fillStyle=g;c.fillRect(0,0,1020,204)
}
