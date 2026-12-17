/* =====================================================================
 * ЧАСТЬ 3 · ВЫБОР ПЕРЕКРЁСТКА НА ЧУЙ (Участник 3)
 * Кнопки перекрёстков и ссылки на Google Maps / OpenStreetMap / 2GIS.
 * Название улицы отправляется в сцену событием 'cross'.
 * ===================================================================== */
(function(){
  const $=id=>document.getElementById(id);
  const PL=[['Ибраимова','ул. Ибраимова'],['Курманжан Датка','ул. Курманжан Датка'],['Тоголок Молдо','ул. Тоголок Молдо'],['Манаса','пр. Манаса']];
  const pick=$('mapSel'),lk=$('mapLinks');
  if(!pick||!lk)return;
  let cur=0;
  function render(){
    pick.innerHTML='';
    PL.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent='Чуй — '+p[0];b.setAttribute('aria-pressed',String(i===cur));b.addEventListener('click',()=>{cur=i;render();});pick.appendChild(b);});
    const q='проспект Чуй и '+PL[cur][0]+', Бишкек';
    lk.innerHTML='';
    [['Открыть в Google Maps','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)],
     ['Открыть в OpenStreetMap','https://www.openstreetmap.org/search?query='+encodeURIComponent(q)],
     ['Открыть в 2GIS','https://2gis.kg/bishkek/search/'+encodeURIComponent('Чуй '+PL[cur][0])]].forEach(([t,h])=>{
      const a=document.createElement('a');a.textContent=t;a.href=h;a.target='_blank';a.rel='noopener noreferrer';
      a.style.cssText='font-size:14px;color:var(--smart);padding:6px 11px;border:1px solid var(--line);border-radius:8px;text-decoration:none;min-height:34px;display:inline-flex;align-items:center';
      lk.appendChild(a);
    });
    window.dispatchEvent(new CustomEvent('cross',{detail:PL[cur][1]}));
  }
  render();
})();
