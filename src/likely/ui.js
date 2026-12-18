// The page around the dice: the menu, the o-to-die letters, line-by-line reveals, counters and the histogram simulator.
(function(){
  var root=document.documentElement, hero=document.querySelector('.hero');
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

  /* ---- left edge of the second headline line: the paragraph and the menu line up with its ink ---- */
  function measureRx(){
    var b=$('#rline'), fs=parseFloat(getComputedStyle(b).fontSize), bearing=0;
    try{var g=document.createElement('canvas').getContext('2d');g.font='400 '+fs+'px "Instrument Sans"';bearing=-g.measureText('o').actualBoundingBoxLeft||0}catch(e){}
    hero.style.setProperty('--rx',(b.getBoundingClientRect().left-hero.getBoundingClientRect().left+bearing).toFixed(1)+'px');
  }
  measureRx(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measureRx();splitAll()});

  /* ---- menu ---- */
  var mb=$('#menuBtn');
  function setMenu(o){hero.classList.toggle('menu-open',o);mb.setAttribute('aria-expanded',o);mb.lastElementChild.textContent=o?'Close':'Menu';mb.firstElementChild.textContent=o?'×':'≈'}
  mb.addEventListener('click',function(){setMenu(!hero.classList.contains('menu-open'))});
  $$('#menu a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

  /* ---- o -> die on hover ---- */
  var P={1:[[50,50]],2:[[27,27],[73,73]],3:[[27,27],[50,50],[73,73]],4:[[27,27],[73,27],[27,73],[73,73]],5:[[27,27],[73,27],[50,50],[27,73],[73,73]],6:[[27,24],[73,24],[27,50],[73,50],[27,76],[73,76]]};
  function pips(v){return '<svg viewBox="0 0 100 100">'+P[v].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="8.8" fill="#000"/>'}).join('')+'</svg>'}
  $$('.o').forEach(function(o,i){
    var d=$('.od',o), last=0; d.innerHTML=pips(i+3);
    o.addEventListener('pointerenter',function(){var v;do{v=1+Math.floor(Math.random()*6)}while(v===last);last=v;d.innerHTML=pips(v)});
  });

  /* ---- line splitting ---- */
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function split(el){
    if(el.__src==null)el.__src=el.innerHTML;
    el.innerHTML=el.__src;
    var words=[];
    (function walk(node,tag){[].forEach.call(node.childNodes,function(n){
      if(n.nodeType===3)n.textContent.split(/\s+/).filter(Boolean).forEach(function(w){words.push({w:w,tag:tag})});
      else if(n.nodeName==='BR')words.push({br:1});
      else walk(n,n.nodeName.toLowerCase());
    })})(el,'');
    el.innerHTML='';
    words.forEach(function(o){if(o.br){el.appendChild(document.createElement('br'));return}var s=document.createElement('span');s.style.display='inline-block';s.textContent=o.w;el.appendChild(s);el.appendChild(document.createTextNode(' '));o.el=s});
    var lines=[],top=null,force=true;
    words.forEach(function(o){
      if(o.br){force=true;return}
      var t=o.el.offsetTop;
      if(force||t!==top){lines.push([]);top=t;force=false}
      lines[lines.length-1].push(o);
    });
    el.innerHTML=lines.map(function(ws,l){return '<span class="ln"><span class="ln-i" style="--l:'+l+'">'+ws.map(function(o){return o.tag?'<'+o.tag+'>'+esc(o.w)+'</'+o.tag+'>':esc(o.w)}).join(' ')+'</span></span>'}).join('');
  }
  function splitAll(){$$('[data-lines]').forEach(split)}
  splitAll();
  var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){measureRx();splitAll()},150)});

  /* ---- counters ---- */
  function countUp(el,ms){
    var to=+el.dataset.count,pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=performance.now(),dur=ms||1300;
    (function f(now){var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=pre+Math.round(to*e).toLocaleString('en-US')+suf;if(p<1)requestAnimationFrame(f)})(t0);
  }
  window.__countUp=countUp;

  /* ---- reveal on scroll ---- */
  var reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!reduced&&'IntersectionObserver' in window){
    root.classList.add('anim');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return; io.unobserve(e.target); e.target.classList.add('in');
      $$('[data-count]',e.target).forEach(function(c){c.textContent=(c.dataset.pre||'')+'0'+(c.dataset.suf||'');setTimeout(function(){countUp(c)},+c.dataset.cd||0)});
    })},{threshold:.25});
    $$('.io').forEach(function(el){io.observe(el)});
  }

  /* ---- simulator ---- */
  var COLORS=['#ff35e3','#b6adff','#ff4e52','#ffb923','#ff98e7'];
  var hist=$('#hist'),axis=$('#axis'),sim=$('.sim');
  var n=2,counts=[],total=0,sum=0,bars=[],pcs=[],queue=0;
  function build(){
    hist.innerHTML='';axis.innerHTML='';bars=[];pcs=[];counts=[];total=0;sum=0;queue=0;
    for(var s=n;s<=6*n;s++){
      counts.push(0);
      var col=document.createElement('div');col.className='col';
      var pc=document.createElement('span');pc.className='pc';
      var bar=document.createElement('div');bar.className='bar';bar.style.background=COLORS[(s-n)%COLORS.length];
      col.appendChild(pc);col.appendChild(bar);hist.appendChild(col);bars.push(bar);pcs.push(pc);
      var a=document.createElement('span');a.textContent=s;axis.appendChild(a);
    }
    draw();
  }
  function roll(k){for(var i=0;i<k;i++){var t=0;for(var d=0;d<n;d++)t+=1+Math.floor(Math.random()*6);counts[t-n]++;total++;sum+=t}}
  function draw(){
    var max=Math.max.apply(null,counts)||1,mode=0;
    for(var i=0;i<counts.length;i++){
      if(counts[i]>counts[mode])mode=i;
      bars[i].style.height=(counts[i]/max*88)+'%';
      pcs[i].textContent=total?(counts[i]/total*100).toFixed(1)+'%':'';
    }
    $('#rRolls').textContent=total.toLocaleString('en-US');
    $('#rMode').textContent=total?(mode+n)+' · '+(counts[mode]/total*100).toFixed(1)+'%':'—';
    $('#rMean').textContent=total?(sum/total).toFixed(2):'—';
  }
  function pump(){if(queue>0){var k=Math.min(queue,Math.max(1,Math.ceil(queue/30)));roll(k);queue-=k;draw();requestAnimationFrame(pump)}}
  function add(k){var idle=queue<=0;queue+=k;if(idle)requestAnimationFrame(pump)}
  $$('[data-n]').forEach(function(b){b.addEventListener('click',function(){n=+b.dataset.n;$$('[data-n]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});build();add(600)})});
  $$('[data-roll]').forEach(function(b){b.addEventListener('click',function(){var k=+b.dataset.roll;if(k===0)build();else if(k===1){roll(1);draw()}else add(k)})});
  build();

  /* the white container grows to full size as it scrolls in, then its content plays */
  var simIn=false;
  function simScroll(){
    var p=Math.max(0,Math.min(1,(innerHeight-(sim.offsetTop-scrollY))/(innerHeight*.8)));
    var e=1-Math.pow(1-p,3);
    if(root.classList.contains('anim'))sim.style.transform=p<1?'scale('+(.6+.4*e).toFixed(4)+')':'none';
    if(p>=.3&&!simIn){simIn=true;sim.classList.add('in');setTimeout(function(){add(1200)},700)}
  }
  addEventListener('scroll',simScroll,{passive:true});addEventListener('resize',simScroll);simScroll();
})();
