import React from 'react';
import type {StudioNewsSummary,StudioNewsAppearance} from './studioApi';
export const newsAppearances: {id:StudioNewsAppearance;label:string;color:string;ink:string}[]=[
 {id:'dark',label:'Oscuro · dorado champagne',color:'#29231F',ink:'#E4C687'},
 {id:'taupe',label:'Taupe cálido',color:'#B8AA9E',ink:'#302720'},
 {id:'cream',label:'Crema luminosa',color:'#F4EBDD',ink:'#513B28'},
 {id:'chocolate',label:'Chocolate',color:'#4B3026',ink:'#F0CE91'},
];
export function newsStyle(value?:StudioNewsAppearance):StudioNewsAppearance{return newsAppearances.some(x=>x.id===value)?value!:'dark';}
export function NewsStylePicker({value,onChange}:{value?:StudioNewsAppearance;onChange:(value:StudioNewsAppearance)=>void}){
 return <div className="lst-news-style-picker"><label>Estilo de la publicación<select value={newsStyle(value)} onChange={e=>onChange(newsStyle(e.target.value as StudioNewsAppearance))}>{newsAppearances.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label><div className="lst-news-style-swatches" aria-label="Elegir fondo">{newsAppearances.map(x=><button type="button" key={x.id} aria-label={x.label} aria-pressed={newsStyle(value)===x.id} onClick={()=>onChange(x.id)} style={{background:x.color,color:x.ink}}>{x.id==='dark'?'Oscuro':x.id==='cream'?'Crema':x.id==='taupe'?'Taupe':'Chocolate'}</button>)}</div><small>El estilo se guarda con esta publicación y se muestra igual en el portal.</small></div>;
}
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
// Only turn explicitly stated closing dates into cards. Publication visibility dates are not closure dates.
export function closureDates(item:Pick<StudioNewsSummary,'summary'|'category'>){
 if(item.category!=='avisos')return null;
 const match=item.summary.trim().match(/^Los días (\d{1,2}) y (\d{1,2}) de ([a-záéíóú]+), (?:L[’']Studio Ana|el Studio) permanecerá cerrado por descanso\.?$/i);
 if(!match)return null;
 const month=match[3].toLowerCase(),index=months.indexOf(month),days=[Number(match[1]),Number(match[2])];
 if(index<0||days[0]===days[1]||days.some(d=>d<1||d>new Date(2028,index+1,0).getDate()))return null;
 return {month,days};
}
export function NewsSummary({item}:{item:Pick<StudioNewsSummary,'summary'|'category'>}){
 const dates=closureDates(item);
 if(!dates)return <p className="lst-news-lead">{item.summary}</p>;
 return <div className="lst-news-closure"><p className="lst-news-closure-label">Cerrado por descanso</p><div className="lst-news-dates-editorial">{dates.days.map(day=><div key={day} className="lst-news-date-editorial"><strong>{String(day).padStart(2,'0')}</strong><span>{dates.month}</span><small>Cerrado</small></div>)}</div></div>;
}
export function NewsBody({body}:{body:string}){
 const match=body.match(/(?:^|\n\s*\n)(Con cariño,\s*\n[^\n]+)\s*$/i);
 if(!match||match.index===undefined)return <p className="lst-news-body">{body}</p>;
 const content=body.slice(0,match.index).trim();
 return <>{content&&<p className="lst-news-body">{content}</p>}<p className="lst-news-signature">{match[1]}</p></>;
}
