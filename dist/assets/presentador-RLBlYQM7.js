import{c as R,l as L,b as z,d as F,r as S,p as T,e as c,a as H,m as K}from"./registro-CdpRzrvo.js";const{taller:i,deprueba:V}=R(),B={taller:i,presentador:!0},x=i.escenas.length,w="lego-taller-inicio",D=[];i.escenas.reduce((t,n,e)=>(D[e]=t,t+n.minutos),0);const j=i.minutosTotales||i.escenas.reduce((t,n)=>t+n.minutos,0),E=document.getElementById("app");E.className="pr";E.innerHTML=`
  <header class="pr-top">
    <div class="pr-id">
      <span class="pr-kicker">Presentador</span>
      <h1></h1>
    </div>
    <div class="pr-relojes">
      <div><span>Total</span><b data-total>00:00</b><small data-plan-total></small></div>
      <div><span>En escena</span><b data-escena>00:00</b><small data-plan-escena></small></div>
      <div><span>Ritmo</span><b data-ritmo>-</b><small data-ritmo-txt></small></div>
    </div>
    <div class="pr-acciones">
      <button class="pr-btn sec" data-iniciar>Iniciar cronómetro</button>
      <button class="pr-btn sec" data-anterior aria-label="Anterior">Anterior</button>
      <button class="pr-btn" data-siguiente aria-label="Siguiente">Siguiente</button>
    </div>
  </header>
  <p class="pr-aviso" data-aviso hidden></p>
  <main class="pr-main">
    <section class="pr-col">
      <div class="pr-mini pr-mini-actual" data-mini-actual></div>
      <div class="pr-sig">
        <div class="pr-mini pr-mini-sig" data-mini-sig></div>
        <div class="pr-sig-txt">
          <span class="pr-etq">Siguiente</span>
          <b data-sig-titulo></b>
          <small data-sig-meta></small>
        </div>
      </div>
      <ol class="pr-bloques" data-bloques></ol>
    </section>
    <section class="pr-col pr-texto">
      <div class="pr-cab">
        <span class="pr-kicker" data-kicker></span>
        <h2 data-titulo></h2>
        <p class="pr-meta" data-meta></p>
      </div>
      <ol class="pr-notas" data-notas></ol>
      <div class="pr-caja" data-preguntan hidden>
        <h3>Si preguntan</h3>
        <div data-preguntan-lista></div>
      </div>
      <div class="pr-caja" data-tecnico hidden>
        <h3>Técnico</h3>
        <ul data-tecnico-lista></ul>
      </div>
    </section>
  </main>`;const a=t=>E.querySelector(t);a("h1").textContent=i.titulo;V&&(a("[data-aviso]").hidden=!1,a("[data-aviso]").textContent="Taller de prueba del motor: todavía no existe src/contenido/taller.ts.");const O=L(a("[data-mini-actual]")),_=L(a("[data-mini-sig]"));let o=0,m=0,f=Date.now(),b=Number(localStorage.getItem(w)||0),v=null,y=null;const q=(t,n,e)=>{if((e==null?void 0:e.k)===n)return e;if(e==null||e.m.salir(),t.replaceChildren(),n>=x)return t.append(c("div","pr-fin","Fin del taller")),null;const p=K(i.escenas[n],B);return t.append(p.el),p.paso(0,!1),{k:n,m:p}};function I(){var h;const t=i.escenas[o],n=T(t);v=q(O,o,v),v==null||v.m.paso(m,!1),y=q(_,o+1,y),a("[data-kicker]").textContent=t.kicker,a("[data-titulo]").textContent=t.titulo,a("[data-meta]").textContent=`Escena ${o+1} de ${x} · ${n?`paso ${m} de ${n}`:"sin pasos"} · ${t.minutos} min planeados · ${t.datos.tipo}`;const e=a("[data-notas]"),p=t.notas.length===n+1;e.replaceChildren(...t.notas.map((s,d)=>c("li",p?d<m?"ya":d===m?"ahora":"":"",s))),(h=e.querySelector(".ahora"))==null||h.scrollIntoView({block:"nearest"});const g=t.siPreguntan??[];a("[data-preguntan]").hidden=!g.length,a("[data-preguntan-lista]").replaceChildren(...g.map(({p:s,r:d})=>{const l=c("details");return l.append(c("summary","",s),c("p","",d)),l}));const u=t.tecnico??[];a("[data-tecnico]").hidden=!u.length,a("[data-tecnico-lista]").replaceChildren(...u.map(({termino:s,texto:d})=>{const l=c("li");return s&&l.append(c("b","",`${s}: `)),l.append(d),l}));const r=i.escenas[o+1];a("[data-sig-titulo]").textContent=r?r.titulo:"Fin del taller",a("[data-sig-meta]").textContent=r?`${r.kicker} · ${r.minutos} min`:"";const C=i.bloques.findIndex(s=>s.id===t.bloque);a("[data-bloques]").replaceChildren(...i.bloques.map((s,d)=>{const l=c("li",d===C?"on":d<C?"hecho":"");return l.append(c("span","",s.titulo),c("span","",`${s.minutos} min`)),l})),a("[data-plan-escena]").textContent=`de ${t.minutos} min`,a("[data-plan-total]").textContent=`de ${j} min`,k()}function k(){const t=i.escenas[o],n=Date.now(),e=n-f,p=a("[data-escena]");p.textContent=S(e),p.classList.toggle("tarde",e>t.minutos*6e4);const g=a("[data-total]"),u=a("[data-ritmo]");if(!b){g.textContent="00:00",u.textContent="-",u.className="",a("[data-ritmo-txt]").textContent="sin iniciar";return}const r=n-b;g.textContent=S(r),g.classList.toggle("tarde",r>j*6e4);const C=(D[o]+Math.min(t.minutos,e/6e4))*6e4,h=r-C,s=Math.round(Math.abs(h)/6e4);u.textContent=s===0?"al día":`${h>0?"+":"-"}${s} min`,u.className=s===0?"antes":h>0?"tarde":"antes",a("[data-ritmo-txt]").textContent=s===0?"según el plan":h>0?"atrasado":"adelantado"}setInterval(k,500);const N=z(t=>{t.tipo==="ir"&&(t.i!==o&&(f=Date.now()),o=Math.max(0,Math.min(x-1,t.i)),m=t.paso,I())});function $(t,n){t=Math.max(0,Math.min(x-1,t)),n=Math.max(0,Math.min(T(i.escenas[t]),n)),t!==o&&(f=Date.now()),o=t,m=n,I(),N({tipo:"ir",i:o,paso:m})}const M=t=>{const[n,e]=H(i,o,m,t);$(n,e)};a("[data-siguiente]").addEventListener("click",()=>M(1));a("[data-anterior]").addEventListener("click",()=>M(-1));const A=a("[data-iniciar]"),P=()=>A.textContent=b?"Reiniciar cronómetro":"Iniciar cronómetro";A.addEventListener("click",()=>{b=Date.now(),f=b,localStorage.setItem(w,String(b)),P(),k()});P();addEventListener("keydown",t=>{const n=F(t);n?(t.preventDefault(),M(n)):t.key==="Home"&&!t.ctrlKey?$(0,0):t.key==="End"&&!t.ctrlKey&&$(x-1,0)});I();N({tipo:"hola"});
