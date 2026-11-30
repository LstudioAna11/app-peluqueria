import { useState, type CSSProperties } from 'react';

// Los números locales de nueve cifras se tratan como españoles, igual que el servidor.
export function internationalPhone(value: string | null | undefined): string {
  const raw = String(value ?? '').trim();
  if (!/^[+\d\s().-]+$/.test(raw)) return raw;
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return '+' + digits;
  if (digits.startsWith('00')) return '+' + digits.slice(2);
  if (digits.length === 9) return '+34' + digits;
  if (digits.length === 11 && digits.startsWith('34')) return '+' + digits;
  return raw; // No adivinar el país de un número antiguo ambiguo.
}
export function phoneDigits(value: string | null | undefined): string {
  const number = internationalPhone(value);
  if (!/^\+[1-9]\d{8,14}$/.test(number)) return '';
  if (number.startsWith('+34') && number.length !== 12) return '';
  if (number.startsWith('+1') && number.length !== 12) return '';
  return number.slice(1);
}
export function optionalPhoneValid(value: string): boolean {
  return !value.trim() || /^no facilitado$/i.test(value.trim()) || !!phoneDigits(value);
}
const countries = [
  ['34','España'],['44','Reino Unido'],['33','Francia'],['49','Alemania'],['31','Países Bajos'],['32','Bélgica'],['39','Italia'],['351','Portugal'],['353','Irlanda'],['41','Suiza'],['43','Austria'],['45','Dinamarca'],['46','Suecia'],['47','Noruega'],['358','Finlandia'],['48','Polonia'],['40','Rumanía'],['380','Ucrania'],['7','Rusia / Kazajistán'],['420','Chequia'],['421','Eslovaquia'],['36','Hungría'],['30','Grecia'],['359','Bulgaria'],['370','Lituania'],['371','Letonia'],['372','Estonia'],['352','Luxemburgo'],['212','Marruecos'],['213','Argelia'],['216','Túnez'],['1','EE. UU. / Canadá / Caribe'],['52','México'],['54','Argentina'],['57','Colombia'],['56','Chile'],['51','Perú'],['58','Venezuela'],['593','Ecuador'],['591','Bolivia'],['598','Uruguay'],['595','Paraguay'],['55','Brasil'],['53','Cuba'],['502','Guatemala'],['503','El Salvador'],['504','Honduras'],['505','Nicaragua'],['506','Costa Rica'],['507','Panamá'],['86','China'],['91','India'],['90','Turquía'],['61','Australia'],['64','Nueva Zelanda'],['63','Filipinas']
];
const fieldStyle: CSSProperties = {background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6,padding:10,minHeight:44,fontSize:13,boxSizing:'border-box'};
export default function PhoneField({value,onChange,style}: {value:string;onChange:(value:string)=>void;style?:CSSProperties}) {
  const [emptyPrefix,setEmptyPrefix] = useState('34');
  const [manual,setManual] = useState(false);
  const raw = String(value ?? '').trim();
  const normalized = internationalPhone(raw);
  const missing = !raw || /^no facilitado$/i.test(raw);
  const match = !missing && normalized.startsWith('+') ? [...countries].sort((a,b)=>b[0].length-a[0].length).find(([code])=>normalized.startsWith('+'+code)) : undefined;
  const prefix = manual ? 'other' : missing ? emptyPrefix : match?.[0] || 'other';
  const national = missing ? '' : prefix !== 'other' && match ? normalized.slice(match[0].length+1) : normalized;
  return <span style={{display:'grid',gap:5,minWidth:0,width:'100%',boxSizing:'border-box'}}>
    <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>
      <select aria-label="Prefijo internacional del teléfono" value={prefix} style={{...fieldStyle,flex:'0 1 150px',maxWidth:'100%'}} onChange={e=>{
        const next=e.target.value;setEmptyPrefix(next);setManual(next==='other');
        if(!national){onChange('');return;}
        if(next==='other'){onChange(normalized);return;}
        const local=match ? normalized.slice(match[0].length+1) : normalized.startsWith('+') ? '' : national;
        const digits=local.replace(/\D/g,'');
        onChange(digits?'+'+next+digits:'');
      }}>
        {countries.map(([code,name])=><option key={code} value={code}>{name} (+{code})</option>)}
        <option value="other">Otro / número completo</option>
      </select>
      <input aria-label="Número de teléfono" type="tel" inputMode="tel" autoComplete="tel" value={national} placeholder={prefix==='other'?'+ código de país y número':'Número de teléfono'} style={{...fieldStyle,...style,flex:'1 1 140px',width:'auto',minWidth:0,marginTop:0}} onChange={e=>{
        const text=e.target.value.trimStart();
        if(!text){setEmptyPrefix(prefix);onChange('');return;}
        if(text.startsWith('+')||text.startsWith('00')){setManual(true);onChange(text.startsWith('00')?'+'+text.slice(2).replace(/\D/g,''):'+'+text.slice(1).replace(/\D/g,''));return;}
        if(prefix==='other'){onChange(text);return;}
        const digits=text.replace(/\D/g,'');onChange(digits?'+'+prefix+digits:'');
      }}/>
    </span>
    {prefix==='other' && <small style={{color:'#D6CBB8'}}>Escribe el número completo con + y el código del país. Si ya estaba guardado, comprueba el prefijo.</small>}
    {prefix!=='other' && prefix!=='34' && <small style={{color:'#D6CBB8'}}>Introduce el número nacional sin el prefijo internacional ni el cero de marcación nacional, si corresponde.</small>}
  </span>;
}
