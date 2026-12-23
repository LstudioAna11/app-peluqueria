import {ShopProductCopyDetails} from './ShopProductCopyFields';
import {useEffect,useLayoutEffect,useId,useRef,useState,type PointerEvent as ReactPointerEvent} from 'react';
import {createPortal} from 'react-dom';
import {X,ZoomIn,ZoomOut,RotateCcw,Plus,Package,Maximize2,Info} from 'lucide-react';
import './shop-product-details.css';

type ProductDetailsProps={
 productId:string;name:string;brand:string;description:string;imageUrl:string|null;price:string;
 max:number;quantity:number;disabled:boolean;initialMode:'photo'|'details';
 onAdd:()=>void;onClose:()=>void;
};
type Point={x:number;y:number};
const clampZoom=(n:number)=>Math.max(1,Math.min(4,n));
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export default function ShopProductDetails({productId,name,brand,description,imageUrl,price,max,quantity,disabled,initialMode,onAdd,onClose}:ProductDetailsProps){
 const titleId=useId(),mount=useRef<HTMLSpanElement>(null),dialog=useRef<HTMLDivElement>(null),viewport=useRef<HTMLDivElement>(null);
 const [host,setHost]=useState<HTMLElement|null>(null);
 const [photoShape,setPhotoShape]=useState<{src:string;width:number;height:number}|null>(null);
 const [mode,setMode]=useState(initialMode),[zoom,setZoom]=useState(1),[failed,setFailed]=useState(false);
 const zoomRef=useRef(1),points=useRef(new Map<number,Point>()),anchor=useRef<{x:number;y:number}|null>(null);
 const imageAvailable=Boolean(imageUrl&&!failed);
 const photoRatio=imageAvailable&&photoShape&&photoShape.src===imageUrl?`${photoShape.width} / ${photoShape.height}`:'1 / 1';
 function changeZoom(next:number,point?:Point){
  const element=viewport.current;
  const old=zoomRef.current,updated=clampZoom(next);
  if(updated===old)return;
  if(element){
   const bounds=element.getBoundingClientRect();
   const x=point?point.x-bounds.left:element.clientWidth/2;
   const y=point?point.y-bounds.top:element.clientHeight/2;
   anchor.current={x:(element.scrollLeft+x)/old*updated-x,y:(element.scrollTop+y)/old*updated-y};
  }
  zoomRef.current=updated;setZoom(updated);
 }
 useLayoutEffect(()=>{
  const el=mount.current;if(!el)return;
  setHost(el.closest<HTMLDialogElement>('dialog[open]')??document.body);
 },[]);
 useLayoutEffect(()=>{
  if(!host||!dialog.current)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  dialog.current.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
  return()=>{if(previous?.isConnected)previous.focus({preventScroll:true});};
 },[host]);
 useEffect(()=>{
  if(!host)return;
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();onClose();}
   if(e.key==='Tab'&&dialog.current){
    const focusable=Array.from(dialog.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href], [tabindex="0"]'));
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
   }
  };
  document.addEventListener('keydown',key,true);
  return()=>document.removeEventListener('keydown',key,true);
 },[host,onClose]);
 useEffect(()=>{
  const el=viewport.current;if(!el||!anchor.current)return;
  el.scrollLeft=anchor.current.x;el.scrollTop=anchor.current.y;anchor.current=null;
 },[zoom]);
 useEffect(()=>{
  const el=viewport.current;if(!el||!imageAvailable)return;
  const wheel=(event:WheelEvent)=>{event.preventDefault();changeZoom(zoomRef.current*Math.exp(-event.deltaY*0.002),{x:event.clientX,y:event.clientY});};
  el.addEventListener('wheel',wheel,{passive:false});
  return()=>el.removeEventListener('wheel',wheel);
 },[imageAvailable,host]);
 function down(e:ReactPointerEvent<HTMLDivElement>){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.currentTarget.setPointerCapture(e.pointerId);
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  const previous=points.current.get(e.pointerId);if(!previous)return;
  const next={x:e.clientX,y:e.clientY};
  const other=[...points.current].find(([id])=>id!==e.pointerId)?.[1];
  points.current.set(e.pointerId,next);
  if(other){const before=distance(previous,other);if(before>0)changeZoom(zoomRef.current*distance(next,other)/before,{x:(next.x+other.x)/2,y:(next.y+other.y)/2});}
  else if(zoomRef.current>1&&viewport.current){viewport.current.scrollLeft-=next.x-previous.x;viewport.current.scrollTop-=next.y-previous.y;}
 }
 function up(e:ReactPointerEvent<HTMLDivElement>){points.current.delete(e.pointerId);}
 function switchMode(next:'photo'|'details'){changeZoom(1);setMode(next);}
 return <><span ref={mount} hidden/>{host&&createPortal(<div ref={dialog} role="dialog" aria-modal="true" className={'lst-product-overlay '+(mode==='photo'?'lst-product-photo-mode':'lst-product-detail-mode')} aria-labelledby={titleId}
  onClick={event=>{event.stopPropagation();if(event.target===event.currentTarget)onClose();}}>
  <section className="lst-product-panel">
   <header className="lst-product-dialog-header"><h2 id={titleId}>{mode==='photo'?name:'Ficha del producto'}</h2><button className="lst-product-icon" type="button" aria-label="Cerrar ficha del producto" onClick={onClose}><X size={23}/></button></header>
   <div className="lst-product-dialog-scroll">
    <div className="lst-product-layout">
     <div className="lst-product-visual">
      <div className="lst-product-photo-frame" style={{aspectRatio:photoRatio}}>
      <div className="lst-product-viewport" ref={viewport} tabIndex={imageAvailable?0:undefined} aria-label="Fotografía ampliable. Usa los botones, la rueda o dos dedos para ampliar."
       style={{cursor:imageAvailable&&zoom>1?'grab':undefined}}
       onPointerDown={imageAvailable?down:undefined} onPointerMove={imageAvailable?move:undefined}
       onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
       onKeyDown={e=>{if(!imageAvailable)return;if(e.key==='+'||e.key==='='){e.preventDefault();changeZoom(zoom+.5);}else if(e.key==='-'){e.preventDefault();changeZoom(zoom-.5);}else if(e.key==='0'){e.preventDefault();changeZoom(1);}}}>
       {imageAvailable?<img className="lst-product-full-image" src={imageUrl!} alt={name} style={{width:`${zoom*100}%`}} onLoad={event=>{const {naturalWidth,naturalHeight}=event.currentTarget;if(imageUrl&&naturalWidth>0&&naturalHeight>0)setPhotoShape({src:imageUrl,width:naturalWidth,height:naturalHeight});}} onError={()=>setFailed(true)} draggable={false}/>:<div className="lst-product-image-empty"><Package size={32}/><span>Fotografía no disponible</span></div>}
      </div>
      </div>
      {imageAvailable&&<><div className="lst-product-zoom-controls"><button type="button" className="lst-product-icon" disabled={zoom<=1} aria-label="Reducir fotografía" onClick={()=>changeZoom(zoom-.5)}><ZoomOut size={21}/></button><output aria-live="polite">{Math.round(zoom*100)} %</output><button type="button" className="lst-product-icon" disabled={zoom>=4} aria-label="Ampliar fotografía" onClick={()=>changeZoom(zoom+.5)}><ZoomIn size={21}/></button><button type="button" className="lst-product-icon" disabled={zoom===1} aria-label="Restablecer zoom" onClick={()=>changeZoom(1)}><RotateCcw size={19}/></button></div><p className="lst-product-hint">Amplía con dos dedos o con la rueda. Arrastra para recorrer la imagen.</p></>}
      {imageUrl&&<a className="lst-product-original" href={imageUrl} target="_blank" rel="noopener noreferrer">Abrir fotografía original</a>}
      <button type="button" className="lst-product-secondary" onClick={()=>switchMode(mode==='photo'?'details':'photo')}>{mode==='photo'?<><Info size={17}/> Ver ficha completa</>:<><Maximize2 size={17}/> Ver solo fotografía</>}</button>
     </div>
     {mode==='details'&&<section className="lst-product-info"><span className="lst-product-brand">{brand}</span><h3>{name}</h3>{description.trim()?<p className="lst-product-description">{description}</p>:<p className="lst-product-description">Descripción no disponible.</p>}<ShopProductCopyDetails productId={productId}/><strong className="lst-product-price">{price}</strong><button className="lst-product-add" type="button" disabled={disabled||max===0||quantity>=max} onClick={onAdd}>{max===0?'Agotado':quantity>=max?'Máximo disponible':<><Plus size={19}/> Añadir a la cesta{quantity>0?' · '+quantity:''}</>}</button></section>}
    </div>
   </div>
  </section>
 </div>,host)}</>;
}

// lst-shop-copy-fields-v1
// lst-photo-native-ratio-v1
