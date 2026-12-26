(()=>{const root=document.documentElement,live=root.classList.contains('js')&&window.gsap&&window.ScrollTrigger&&window.SplitText;if(!live)root.classList.remove('js');const $=s=>document.querySelector(s),ask=$('.ask'),pin=$('.ask-pin'),li=[...document.querySelectorAll('.qs li')],now=$('[data-now]');
// the inbox fills up by itself, then turns into one complete enquiry. It runs while it is on screen
const at=[.4,1.2,2,2.9,4],SW=6.6,pp=ask.querySelector('.pp'),still=root.classList.contains('calm');let clk=still?5:0,seen=false,held=still,was0=0;
const say=k=>{ask.dataset.film=k;pp.setAttribute('aria-label',{play:'Pause',stop:'Play',end:'Play it again'}[k])};
const put=()=>{li.forEach((e,i)=>e.classList.toggle('in',clk>=at[i]));const on=clk>=SW;if(on!==pin.classList.contains('on')){pin.classList.toggle('on',on);now.textContent=on?'With the answers on your site':'Today';
 document.querySelectorAll('.ask-t .a').forEach(e=>e.setAttribute('aria-hidden',on));document.querySelectorAll('.ask-t .b').forEach(e=>e.setAttribute('aria-hidden',!on))}};
const step=t=>{if(!seen)return;requestAnimationFrame(step);const d=Math.min(.1,(t-was0)/1000);was0=t;if(!held&&clk<SW+.6){clk+=d;put();if(clk>=SW+.6)say('end')}};
pp.onclick=()=>{if(still){clk=clk>=SW?5:SW;put();return}if(clk>=SW+.6){clk=0;held=false}else held=!held;put();say(held?'stop':'play')};say(still?'stop':'play');put();
new IntersectionObserver(e=>{const v=e[e.length-1].intersectionRatio>.55;if(v&&!seen){seen=true;was0=performance.now();requestAnimationFrame(step)}else if(!v)seen=false},{threshold:[0,.54,.56,1]}).observe(pin);
// stop scrolling with the inbox almost in place, and it eases the last bit into view
if(!still){let id,down=false,was=scrollY,dir=1;const rest=()=>{clearTimeout(id);id=setTimeout(()=>{const t=ask.getBoundingClientRect().top;if(!down&&dir>0&&t>2&&t<innerHeight*.42){const l=window.__lenis;l?l.scrollTo(ask,{duration:1.2}):scrollTo({top:t+scrollY,behavior:'smooth'})}},190)};
 addEventListener('scroll',()=>{if(scrollY!=was)dir=scrollY-was;was=scrollY;rest()},{passive:true});addEventListener('touchstart',()=>{down=true},{passive:true});for(const e of['touchend','touchcancel'])addEventListener(e,()=>{down=false;rest()},{passive:true})}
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
