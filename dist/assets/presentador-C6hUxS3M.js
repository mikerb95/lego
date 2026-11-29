import{c as K,l as D,b as V,d as B,r as T,p as N,e as r,a as O,m as _}from"./registro-BTr-LvWE.js";const{taller:i,deprueba:z}=K(),G={taller:i,presentador:!0},x=i.escenas.length,j="lego-taller-inicio",A=[];i.escenas.reduce((t,a,e)=>(A[e]=t,t+a.minutos),0);const P=i.minutosTotales||i.escenas.reduce((t,a)=>t+a.minutos,0),I=document.getElementById("app");I.className="pr";I.innerHTML=`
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
  </main>`;function C(t){const a=[];return t.split(/(`[^`\n]+`)/).forEach(e=>{if(/^`[^`\n]+`$/.test(e))return void a.push(r("code","pr-code",e.slice(1,-1)));e.split(/(\*\*[^*\n]+?\*\*)/).forEach(o=>{/^\*\*[^*\n]+?\*\*$/.test(o)?a.push(r("strong","",o.slice(2,-2))):o&&a.push(document.createTextNode(o))})}),a}const n=t=>I.querySelector(t);n("h1").textContent=i.titulo;z&&(n("[data-aviso]").hidden=!1,n("[data-aviso]").textContent="Taller de prueba del motor: todavía no existe src/contenido/taller.ts.");const J=D(n("[data-mini-actual]")),Q=D(n("[data-mini-sig]"));let l=0,u=0,$=Date.now(),b=Number(localStorage.getItem(j)||0),v=null,L=null;const w=(t,a,e)=>{if((e==null?void 0:e.k)===a)return e;if(e==null||e.m.salir(),t.replaceChildren(),a>=x)return t.append(r("div","pr-fin","Fin del taller")),null;const o=_(i.escenas[a],G);return t.append(o.el),o.paso(0,!1),{k:a,m:o}};function k(){var h;const t=i.escenas[l],a=N(t);v=w(J,l,v),v==null||v.m.paso(u,!1),L=w(Q,l+1,L),n("[data-kicker]").textContent=t.kicker,n("[data-titulo]").textContent=t.titulo,n("[data-meta]").textContent=`Escena ${l+1} de ${x} · ${a?`paso ${u} de ${a}`:"sin pasos"} · ${t.minutos} min planeados · ${t.datos.tipo}`;const e=n("[data-notas]"),o=t.notas.length===a+1;e.replaceChildren(...t.notas.map((s,p)=>{const c=r("li",o?p<u?"ya":p===u?"ahora":"":"");return c.append(...C(s)),c})),(h=e.querySelector(".ahora"))==null||h.scrollIntoView({block:"nearest"});const g=t.siPreguntan??[];n("[data-preguntan]").hidden=!g.length,n("[data-preguntan-lista]").replaceChildren(...g.map(({p:s,r:p})=>{const c=r("details"),y=r("summary");y.append(...C(s));const q=r("p");return q.append(...C(p)),c.append(y,q),c}));const m=t.tecnico??[];n("[data-tecnico]").hidden=!m.length,n("[data-tecnico-lista]").replaceChildren(...m.map(({termino:s,texto:p})=>{const c=r("li");return s&&c.append(r("b","",`${s}: `)),c.append(...C(p)),c}));const d=i.escenas[l+1];n("[data-sig-titulo]").textContent=d?d.titulo:"Fin del taller",n("[data-sig-meta]").textContent=d?`${d.kicker} · ${d.minutos} min`:"";const f=i.bloques.findIndex(s=>s.id===t.bloque);n("[data-bloques]").replaceChildren(...i.bloques.map((s,p)=>{const c=r("li",p===f?"on":p<f?"hecho":"");return c.append(r("span","",s.titulo),r("span","",`${s.minutos} min`)),c})),n("[data-plan-escena]").textContent=`de ${t.minutos} min`,n("[data-plan-total]").textContent=`de ${P} min`,M()}function M(){const t=i.escenas[l],a=Date.now(),e=a-$,o=n("[data-escena]");o.textContent=T(e),o.classList.toggle("tarde",e>t.minutos*6e4);const g=n("[data-total]"),m=n("[data-ritmo]");if(!b){g.textContent="00:00",m.textContent="-",m.className="",n("[data-ritmo-txt]").textContent="sin iniciar";return}const d=a-b;g.textContent=T(d),g.classList.toggle("tarde",d>P*6e4);const f=(A[l]+Math.min(t.minutos,e/6e4))*6e4,h=d-f,s=Math.round(Math.abs(h)/6e4);m.textContent=s===0?"al día":`${h>0?"+":"-"}${s} min`,m.className=s===0?"antes":h>0?"tarde":"antes",n("[data-ritmo-txt]").textContent=s===0?"según el plan":h>0?"atrasado":"adelantado"}setInterval(M,500);const R=V(t=>{t.tipo==="ir"&&(t.i!==l&&($=Date.now()),l=Math.max(0,Math.min(x-1,t.i)),u=t.paso,k())});function E(t,a){t=Math.max(0,Math.min(x-1,t)),a=Math.max(0,Math.min(N(i.escenas[t]),a)),t!==l&&($=Date.now()),l=t,u=a,k(),R({tipo:"ir",i:l,paso:u})}const S=t=>{const[a,e]=O(i,l,u,t);E(a,e)};n("[data-siguiente]").addEventListener("click",()=>S(1));n("[data-anterior]").addEventListener("click",()=>S(-1));const F=n("[data-iniciar]"),H=()=>F.textContent=b?"Reiniciar cronómetro":"Iniciar cronómetro";F.addEventListener("click",()=>{b=Date.now(),$=b,localStorage.setItem(j,String(b)),H(),M()});H();addEventListener("keydown",t=>{const a=B(t);a?(t.preventDefault(),S(a)):t.key==="Home"&&!t.ctrlKey?E(0,0):t.key==="End"&&!t.ctrlKey&&E(x-1,0)});k();R({tipo:"hola"});
