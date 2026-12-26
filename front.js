(()=>{const root=document.documentElement,live=root.classList.contains('js')&&window.gsap&&window.ScrollTrigger&&window.SplitText;if(!live)root.classList.remove('js');const $=s=>document.querySelector(s),ask=$('.ask'),pin=$('.ask-pin'),li=[...document.querySelectorAll('.qs li')],now=$('[data-now]');
const tick=()=>{const r=ask.getBoundingClientRect(),h=innerHeight,k=(h*.55-r.top)/(r.height-h*.45);li.forEach((e,i)=>e.classList.toggle('in',k>.04+i*.075));const on=k>.6;if(on!==pin.classList.contains('on')){pin.classList.toggle('on',on);now.textContent=on?'With the answers on your site':'Today';
 document.querySelectorAll('.ask-t .a').forEach(e=>e.setAttribute('aria-hidden',on));document.querySelectorAll('.ask-t .b').forEach(e=>e.setAttribute('aria-hidden',!on))}};
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);tick();
if(live){gsap.registerPlugin(ScrollTrigger,SplitText);
 if(window.Lenis&&matchMedia('(hover:hover) and (pointer:fine)').matches){const l=window.__lenis=new Lenis({lerp:.115,anchors:true});l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000))}else root.style.scrollBehavior='smooth';gsap.ticker.lagSmoothing(0);
 document.fonts.ready.then(()=>document.querySelectorAll('h2[data-l]').forEach(h=>{SplitText.create(h,{type:'lines',mask:'lines',linesClass:'sl',autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:112,duration:1.1,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 88%',once:true}})});h.classList.add('ok')}))}
// the demo films play only while they are on screen
const slow=navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType||''));
if(live&&!slow){const io=new IntersectionObserver(es=>es.forEach(e=>{const x=e.target;if(e.isIntersecting){if(!x.src)x.src=x.dataset.v;const p=x.play();p&&p.then(()=>x.classList.add('playing')).catch(()=>{})}else if(x.src)x.pause()}),{rootMargin:'10% 0px',threshold:.15});document.querySelectorAll('.pic video').forEach(x=>io.observe(x))}
const v=$('#v'),n=$('#n');let c='£';const money=x=>c+Math.round(x).toLocaleString('en-GB');
const steps=[];for(let i=0;i<=100;i++){const x=20*Math.pow(2500,i/100),m=Math.pow(10,Math.floor(Math.log10(x))-1)*(x<100?1:5);steps.push(Math.max(20,Math.round(x/m)*m))}
let was=0,tw;const show=t=>{if(tw)tw.kill();if(!live||!was){was=t;$('#r').textContent=money(t);return}const o={v:was};tw=gsap.to(o,{v:t,duration:.45,ease:'power3.out',onUpdate:()=>{was=o.v;$('#r').textContent=money(o.v)},onComplete:()=>{was=t;$('#r').textContent=money(t)}})};
const calc=()=>{const s=steps[v.value],k=+n.value,t=s*k,p=c==='£'?600:750;$('#vo').value=money(s);$('#no').value=k;show(t);v.setAttribute('aria-valuetext',money(s));
 v.style.setProperty('--f',v.value+'%');n.style.setProperty('--f',(k-1)/23*100+'%');const w=Math.ceil(p/s);
 $('#r2').textContent=w===1?`One sale covers the ${money(p)} it costs to build.`:`${w} sales cover the ${money(p)} it costs to build.`};
v.oninput=n.oninput=calc;document.querySelectorAll('.cur button').forEach(b=>b.onclick=()=>{c=b.dataset.c;document.querySelectorAll('.cur button').forEach(x=>x.setAttribute('aria-pressed',x===b));calc()});calc();
})();
