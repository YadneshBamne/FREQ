'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Moon, Sun, X } from 'lucide-react';
import { artworks, money, minimumBid, validateBid } from './artworks';
const STORE = 'freq-demo-bids-v1';
function readBids() {
  try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(STORE) || '{}')).filter(([id, bid]) => artworks.some(a => a.id === Number(id)) && Number.isSafeInteger(bid?.amount) && bid.amount > 0)); } catch { return {}; }
}
function Dialog({ children, onClose, label, className = '' }) {
  const ref = useRef(null);
  useEffect(() => { const previous = document.activeElement; const overflow = document.body.style.overflow; ref.current.showModal(); document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = overflow; previous?.focus?.(); }; }, []);
  return <dialog ref={ref} className={className} aria-label={label} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}><button className="icon close" aria-label="Close dialog" onClick={onClose}><X size={20}/></button>{children}</dialog>;
}
function Gallery({ onOpen, selected, onClose, detail }) {
  const selection=useRef(selected), lastSelection=useRef(null); selection.current=selected; if(selected) lastSelection.current=selected;
  const focal=useRef(Array(10).fill(0)), progress=useRef(0), galleryElement=useRef(null);
  const stage = useRef(null), intro = useRef(null), cards = useRef([]), drag = useRef(null), active = useRef(0);
  const [, setIndex] = useState(0);
  const go = delta => { progress.current += delta; };
  useEffect(() => {
    let frame, current = progress.current, px = 0, py = 0, tx = 0, ty = 0, opening = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; };
    const key = e => { if (selection.current || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } };
    function render() {
      const w = innerWidth, h = innerHeight, mobile = w < 760, target = progress.current;
      current += (target - current) * (reduced ? 1 : .075); px += (tx-px)*.045; py += (ty-py)*.045;
      opening += ((selection.current ? 1 : 0)-opening)*(reduced ? 1 : .065);
      const cw = mobile ? w*1.14 : Math.min(w*.56, 1000), ch = cw*941/1672;
      stage.current.style.perspective = `${h*(mobile ? .56 : .75)}px`; stage.current.style.perspectiveOrigin = mobile ? '74% 25%' : '67% 30%';
      cards.current.forEach((el, i) => { if (!el) return; const offset = ((i-current+2)%10+10)%10-2;
        const x = w*(mobile ? -.38 : -.073) + offset*w*(mobile ? .178 : .147) + (reduced ? 0 : px*16);
        const y = h*(mobile ? .86 : .90) + offset*h*(mobile ? -.118 : -.139) + (reduced ? 0 : py*12);
        const chosen=lastSelection.current?.id===artworks[i].id; focal.current[i]+=((selection.current?.id===artworks[i].id?1:0)-focal.current[i])*(reduced?1:.065); const t=focal.current[i];
        const finalWidth=mobile?w-32:Math.min(w*.64,(h-170)*1672/941,1600), finalHeight=finalWidth*941/1672;
        const finalX=mobile?16:w-finalWidth-w*.035, finalY=mobile?112:(h-finalHeight)/2;
        el.style.width = `${cw+(finalWidth-cw)*t}px`; el.style.height = `${ch+(finalHeight-ch)*t}px`;
        el.style.transform = `translate3d(${x+(finalX-x)*t}px,${y+(finalY-y)*t}px,${-(offset+1)*(mobile?30:16)*(1-t)}px) rotateY(${-24*(1-t)}deg) rotateZ(${3*(1-t)}deg)`;
        el.style.boxShadow=`${t*8}px ${28+t*18}px ${70-t*4}px ${-33+t*21}px rgba(0,0,0,${.3+t*.24}),${t*3}px ${3+t*11}px ${12+t*8}px ${-t*5}px rgba(0,0,0,${.06+t*.28}),0 ${t*2}px ${t*4}px rgba(0,0,0,${t*.24})`; el.style.opacity=chosen?1:1-opening;el.style.pointerEvents=selection.current?'none':'auto';
        el.style.setProperty('--edge', `${cw*.008*(1-t)}px`); el.style.setProperty('--shade', Math.min(.18, Math.max(0,offset)*.018)*(1-t));

      });
      intro.current.style.opacity = 1-opening; intro.current.style.transform = `translateY(${-opening*12}px)`;
      const next = ((Math.round(target)%10)+10)%10; if (active.current !== next) { active.current = next; setIndex(next); } frame = requestAnimationFrame(render);
    }
    const el = galleryElement.current;
    const wheel=e=>{if(selection.current || document.querySelector('dialog[open]'))return;if(e.target.closest('.gallery-controls'))return;e.preventDefault();progress.current+=(e.deltaY+e.deltaX)*.0025;};
    el.addEventListener('wheel',wheel,{passive:false});
    frame = requestAnimationFrame(render); addEventListener('pointermove', pointer); addEventListener('keydown', key);
    return () => { cancelAnimationFrame(frame); el.removeEventListener('wheel',wheel); removeEventListener('pointermove', pointer); removeEventListener('keydown', key); };
  }, []);
  return <section className="gallery-track" id="top" aria-label="Spatial art exhibition"><div ref={galleryElement} className={`gallery ${selected?'is-open':''}`} onPointerDown={e => { if (!selection.current && !e.target.closest('.gallery-controls') && e.button === 0) drag.current = { x:e.clientX,y:e.clientY,scroll:progress.current,moved:false }; }} onPointerMove={e => { const d=drag.current; if (!d) return; const dx=e.clientX-d.x,dy=e.clientY-d.y; if (Math.abs(dx)+Math.abs(dy)>8) d.moved=true; if (d.moved) progress.current=d.scroll-(dx+dy)*.004; }} onPointerUp={() => setTimeout(() => { drag.current=null; },0)} onPointerLeave={() => { drag.current=null; }}>
    <div className="gallery-frame"/><div ref={intro} className="intro"><h1>FREQ</h1><p>The ordinary, rearranged</p><span className="scroll-note">Scroll or drag to explore <span>↓</span></span></div>
    <div ref={stage} className="art-stage" inert={!!selected}>{artworks.map((art,i) => <button key={art.id} ref={el => { cards.current[i]=el; }} className="art-plane" onMouseDown={e=>e.preventDefault()} aria-label={`View lot ${art.lot}: ${art.title}`} onClick={() => { if (!drag.current?.moved) onOpen(art); }}><img src={art.image} alt={art.title} draggable="false" fetchPriority={i<4?'high':'auto'}/><span className="plane-label"><span>{art.lot} / {art.title}</span><ArrowUpRight size={16}/></span></button>)}</div>
    {selected&&<section className="scene-detail" aria-label="Artwork details"><button className="text-button scene-back" autoFocus onClick={onClose}><ArrowLeft size={16}/> Back to the exhibition</button>{detail}</section>}

  </div></section>;
}
function ArtworkDetail({ art, onChange, bids, onBid }) {
  const [bidding,setBidding]=useState(false),[amount,setAmount]=useState(''),[error,setError]=useState(''),[success,setSuccess]=useState(false);
  const [notesOpen,setNotesOpen]=useState(false);
  const minimum=minimumBid(art,bids);
  useEffect(() => { setBidding(false);setAmount('');setError('');setSuccess(false);setNotesOpen(false); },[art.id]);
  function submit(e) { e.preventDefault(); const issue=validateBid(amount,minimum,art.step); if(issue){setError(issue);return;} if(!onBid(art.id,Number(amount))){setError('This browser could not save your bid. Please try again.');return;}setBidding(false);setSuccess(true); }
  return <div className="art-info"><h2>{art.title}</h2><p className="artist">By {art.artist}</p><p className="description">{art.description.split(". ")[0]}.</p><div className={`work-notes ${notesOpen?'expanded':'collapsed'}`}><button className="notes-toggle" aria-expanded={notesOpen} aria-controls={`work-notes-${art.id}`} onClick={()=>setNotesOpen(!notesOpen)}>About the work</button><div className="notes-reveal" id={`work-notes-${art.id}`} inert={!notesOpen} aria-hidden={!notesOpen}><div className="notes-content"><p>{art.description}</p><dl><div><dt>Technique</dt><dd>{art.technique}</dd></div><div><dt>Palette</dt><dd>{art.palette}</dd></div></dl><p>{art.note}</p></div></div></div><div className="auction"><div className="auction-heading"><div><span>{bids[art.id]?'Your latest bid':'Starting bid'}</span><strong>{money(bids[art.id]?.amount||art.start)}</strong></div></div>{success?<div className="bid-success" role="status"><Check size={18}/><div><strong>Your bid is in</strong><p>Saved in this browser. No payment is taken.</p></div></div>:null}{bidding?<form onSubmit={submit}><label htmlFor="bid-amount">Your bid in USD</label><div className="amount-input"><span>$</span><input id="bid-amount" type="number" inputMode="numeric" min={minimum} step={art.step} value={amount} onChange={e=>{setAmount(e.target.value);setError('');}} required autoFocus aria-describedby="bid-help bid-error"/></div><p id="bid-help" className="small">Minimum {money(minimum)} · {money(art.step)} increments</p><p className="small">Saved only in this browser. No payment is taken.</p>{error&&<p id="bid-error" className="error" role="alert">{error}</p>}<button className="primary" type="submit">Place bid <ArrowRight size={17}/></button><button className="text-button" type="button" onClick={()=>setBidding(false)}>Cancel</button></form>:<button className="primary" onClick={()=>{setBidding(true);setSuccess(false);setAmount(String(minimum));}}>{bids[art.id]?'Raise your bid':'Take part in the auction'}<ArrowUpRight size={18}/></button>}</div><div className="detail-actions"><div><button className="icon" aria-label="Previous work" onClick={()=>onChange(-1)}><ArrowLeft size={18}/></button><span>{art.lot} / 10</span><button className="icon" aria-label="Next work" onClick={()=>onChange(1)}><ArrowRight size={18}/></button></div></div></div>;
}
export function App() {
  const [selected,setSelected]=useState(null),[about,setAbout]=useState(false),[dark,setDark]=useState(false),[bids,setBids]=useState({});
  useEffect(()=>{setBids(readBids());},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';},[dark]);
  const returnPosition=useRef(null);
  function openArt(art) { if(scrollY>=innerHeight*.8){returnPosition.current=scrollY;window.scrollTo({top:0,behavior:'instant'});} setSelected(art); }
  function closeArt(){setSelected(null);if(returnPosition.current!==null){const position=returnPosition.current;returnPosition.current=null;setTimeout(()=>window.scrollTo({top:position,behavior:'instant'}),450);}}
  useEffect(()=>{if(!selected)return;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';const escape=e=>{if(e.key==='Escape')closeArt();};addEventListener('keydown',escape);return()=>{document.body.style.overflow=overflow;removeEventListener('keydown',escape);};},[!!selected]); // eslint-disable-line react-hooks/exhaustive-deps
  function saveBid(id,amount) {const next={...bids,[id]:{amount,date:new Date().toISOString()}};try{localStorage.setItem(STORE,JSON.stringify(next));setBids(next);return true;}catch{return false;}}
  const detail=selected?<ArtworkDetail art={selected} onChange={delta=>setSelected(artworks[(artworks.findIndex(a=>a.id===selected.id)+delta+10)%10])} bids={bids} onBid={saveBid}/>:null;
  return <><header className="site-header"><a href="/" className="wordmark" aria-label="FREQ home">FREQ</a><nav aria-label="Main navigation"><a href="#top" onClick={closeArt}>Exhibition</a><button onClick={()=>setAbout(true)}>Our story</button><button className="icon theme-toggle" aria-label={dark?'Switch to light theme':'Switch to dark theme'} onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button></nav></header><main><Gallery onOpen={openArt} selected={selected} onClose={closeArt} detail={detail}/></main> {about&&<Dialog onClose={()=>setAbout(false)} label="About FREQ" className="about-dialog"><div className="eyebrow">An independent virtual exhibition</div><h2>The world is strange<br/>Look a little closer</h2><p>FREQ collects the moments when ordinary life slips out of character. A god plays pool. A duck sits for a state portrait. A small worker takes on an impossibly large wall.</p><p>These ten AI-generated works belong to one imagined exhibition. Their artist identities, stories and prices are fictional; technique notes describe the visual treatment, not physical materials.</p><div className="about-note"><strong>A little rehearsal for collecting</strong><p>Explore a work or place a bid. Bids are stored only in your browser. There are no payments, competing bidders, or transfers of ownership.</p></div><button className="primary" onClick={()=>{setAbout(false);window.scrollTo({top:0,behavior:'instant'});}}>Meet the collection <ArrowRight size={18}/></button></Dialog>}</>;
}
