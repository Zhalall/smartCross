/* =====================================================================
 * ЧАСТЬ 2 · ФОН СТРАНИЦЫ (Участник 2)
 * Звёздное небо, луна, снежные горы и огни ночного города (SVG).
 * Рисуется один раз в <div id="sky">.
 * ===================================================================== */
{
  const R=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(23);
  const W=1600,H=900;let s='';
  s+='<defs><linearGradient id="skg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040714"/><stop offset=".5" stop-color="#0c1638"/><stop offset=".8" stop-color="#2a2a5e"/><stop offset="1" stop-color="#5a3a66"/></linearGradient>'
    +'<radialGradient id="mg"><stop offset="0" stop-color="#fff4d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5c" stop-opacity="0"/><stop offset="1" stop-color="#ff9a5c" stop-opacity=".35"/></linearGradient></defs>';
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#skg)"/>';
  for(let i=0;i<170;i++){const x=R()*W,y=R()*H*.55,r=R()<.12?1.6:.5+R()*.7;s+='<circle class="st" cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="'+r.toFixed(1)+'" fill="#fff" style="animation-delay:'+(R()*4).toFixed(1)+'s;opacity:'+(.4+R()*.6).toFixed(2)+'"/>';}
  s+='<circle cx="1330" cy="150" r="120" fill="url(#mg)"/><circle cx="1330" cy="150" r="34" fill="#fff2d0"/><circle cx="1318" cy="140" r="6" fill="#e9dcb6"/><circle cx="1342" cy="162" r="4" fill="#e9dcb6"/>';
  const ridge=(base,amp,step,seed)=>{const p=[];for(let x=-40;x<=W+40;x+=step){p.push([x,base-amp*(.35+.65*Math.abs(Math.sin(x*.0042+seed)))*(.6+.4*R())]);}return p;};
  const layer=(pts,fill,snow,snowLine)=>{
    let d='M'+pts.map(p=>p[0]+' '+p[1].toFixed(0)).join(' L')+' L'+(W+40)+' '+H+' L-40 '+H+'Z';
    let o='<path d="'+d+'" fill="'+fill+'"/>';
    if(snow){for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i];if(y<snowLine&&y<pts[i-1][1]&&y<pts[i+1][1]){const dx=pts[i][0]-pts[i-1][0],h=Math.min(snowLine-y+12,50);
      const l=[x-(dx*h/(pts[i-1][1]-y+1e-3))*.9,y+h],r=[x+(dx*h/(pts[i+1][1]-y+1e-3))*.9,y+h];
      o+='<path d="M'+x+' '+y.toFixed(0)+' L'+Math.min(r[0],x+dx).toFixed(0)+' '+Math.min(r[1],pts[i+1][1]).toFixed(0)+' L'+(x+dx*.2).toFixed(0)+' '+(y+h*.7).toFixed(0)+' L'+(x-dx*.25).toFixed(0)+' '+(y+h*.85).toFixed(0)+' L'+Math.max(l[0],x-dx).toFixed(0)+' '+Math.min(l[1],pts[i-1][1]).toFixed(0)+'Z" fill="#dfe8ff" opacity=".85"/>';}}}
    return o;};
  s+=layer(ridge(560,300,70,1.2),'#26305a',true,420);
  s+=layer(ridge(640,170,55,3.1),'#1a2144',true,520);
  s+='<rect x="0" y="560" width="'+W+'" height="340" fill="url(#cg)"/>';
  let x=0;const bl=[];while(x<W){const w=30+R()*70,h=60+R()*180;bl.push([x,w,h]);x+=w+2+R()*6;}
  s+='<g fill="#090c1a">'+bl.map(([x,w,h])=>'<rect x="'+x.toFixed(0)+'" y="'+(H-h).toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'"/>').join('')+'</g>';
  let wn='';for(const [bx,w,h] of bl){for(let y=H-h+10;y<H-8;y+=13)for(let xx=bx+6;xx<bx+w-8;xx+=11){const v=R();if(v<.22)wn+='<rect x="'+xx.toFixed(0)+'" y="'+y.toFixed(0)+'" width="5" height="6" fill="'+(v<.05?'#ffd27a':v<.13?'#b9893e':'#5f7fbf')+'"/>';}}
  s+='<g opacity=".85">'+wn+'</g>';
  const el=document.getElementById('sky');
  if(el)el.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice">'+s+'</svg>';
}
