import ShopComingSoon from './ShopComingSoon'; // lst-shop-coming-soon-v1
// lst-prefijos-internacionales-v1
import PhoneField, { internationalPhone, phoneDigits, optionalPhoneValid } from './PhoneField';
import {bookingDigest,portalSendKey,readPortalSend,writePortalSend,clearPortalSend,type PortalSendMarker} from './portalBookingRecovery';
// lst-hide-two-consultation-reference-lines-v1
import {StraighteningProductPicker,isStraightening,isStraighteningSupplement,straighteningProductError} from './StraighteningProduct'; // lst-straightening-product-v1
// lst-service-order-controls-v1
// lst-highlights-comparison-save-v1
import {HighlightOptions} from './HighlightOptions'; // lst-soft-full-length-picker-v1
// lst-opinion-experiencia-v1
import {matchCatalogService} from './catalogServiceSearch'; // lst-catalog-search-identity-v1
// lst-quick-open-direct-v1
import PushSetupHelp from './PushSetupHelp'; // lst-push-help-all-v1
import './detalle-cita-ordenado.css';
import ParkingPanel from './ParkingPanel'; // lst-parking-admin-v1
import {useClientAppointmentRefresh} from './useClientAppointmentRefresh';
import AgendaStateLegend from './AgendaStateLegend';
import AppointmentRepeatCard from './AppointmentRepeatCard';
import SearchAnswers from './SearchAnswers';
import {searchHelpTopics} from './portalSearchHelp';
import StudioVisitLinks from './StudioVisitLinks';
import StudioPortalNews from './StudioPortalNews';
import StudioReviewsCard from './StudioReviewsCard';
import './portal-bonos-nav.css';
import {useLostDemand} from './useLostDemand';
import { SlotAlertRequest } from './SlotAlerts';
import {depositMoney} from './serviceDeposits';
import {studioDayRanges,studioWeekErrors,studioScheduleLabel,STUDIO_WEEK_DAYS,type StudioWeek} from './weeklyHours';
import {appointmentDiscountDepositLimit,clearAppointmentDiscount,type AppointmentDiscount} from './appointmentDiscounts';
import {useAppAudience} from './appAudience';
import type {AdvisorResult} from './serviceAdvisor';
import {usePortalTranslations,portalLanguageCodes} from './portalLanguages';
import {ClientPhotoGallery,StudioNews,VoucherHub,VoucherPanel,BookingVoucher,AppointmentVoucherTools,ClientProfileCompact} from './DeferredFeatures';
import {voucherServiceOptions,voucherMoney,voucherToken,type RepeatPortalDraft} from './portalFeatureData';
import {AppointmentCountdown} from './AppointmentCountdown';
import MaintenancePortal from './MaintenancePortal';
import {TimeClockEntry} from './TimeClockEntry';
import {PrivacyPermissionsEntry,RegistrationPrivacyNotice} from './ClientPermissions';
import {SocialBookingEntry} from './BookingLinks';
import {markOfflineData, offlineConsultation, OFFLINE_EVENT} from './offlineSession';
// lst-online-booking-alerts-v1
import {useOnlineBookingAlerts,OnlineBookingBadge} from './OnlineBookingAlerts';
import {privateStorage, PrivateSessionGate, ensureAdminPrivateSession, clearStudioSession, flushPrivateCache} from './PrivateSessionGate';
import PinRecovery, { pinRecoveryCopy } from './PinRecovery';
import { calculateServiceDeposit, validateServiceDeposit, type ServiceDepositPolicy } from './serviceDeposits';
import { rememberCatalogPhoto, restoreCatalogPhotos, clearCatalogPhotos, forgetCatalogPhoto, verifyCatalogPhotoUrl } from './catalogPhotoDrafts';
import { prepareCatalogImage, catalogImageSizeMessage } from './catalogImage';
import type {createClient} from '@supabase/supabase-js';
import { AddonChoices, addonError, addonOptionIsStyling, type AddonGroup } from './ServiceAddons';
import QuickEmailPreview from './QuickEmailPreview'; // lst-quick-email-preview-v1
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Bell, Home, Scissors, CalendarDays, User, LogOut, BookOpen, ArrowRight, ArrowLeft, UserRoundSearch, Sparkles, Info, ChevronLeft, ChevronRight, ChevronDown, ImagePlus, Trash2, Globe, MapPin, MessageCircle, Clock3, Instagram, Facebook, Music2 } from 'lucide-react';
import './catalog.css';
import { PromotionsPortalButton } from './PromotionsView';
import type { Promotion } from './promotions';
import { promotionServiceIds } from './promotions';
import { calculatePromotionDiscount, exactPrice } from './promotionPricing';
import { cashQuickServices } from './cashQuickServices';
import {MethodLinkAdmin} from './MethodPortal';
import { HairAssessmentEditor } from './HairAssessment';
import type { PromotionDiscount } from './promotionPricing';
import { getBookingName, getAppointmentServiceNames, compactServiceText } from './serviceNames';
import { hideServicePriceText } from './portalPrivatePriceText'; // lst-private-price-text-v1
import { catalogServiceCopy, catalogVariantCopy, sameCatalogText, serviceCardLabel } from './portalServiceCopy';
import { catalogLabel, catalogPrice, experienceCopy } from './portalCatalogLabels';
import * as studioApi from './studioApi';
import ClientFamilyEditor from './ClientFamilyEditor'; // lst-edit-family-v1
function clientDisplayNumber(client: {registroId?: string} | null | undefined): string {
  const match = /^LSTUDIO-(\d+)$/.exec(client?.registroId || '');
  return match ? String(Number(match[1])) : 'Pendiente';
}
// JSONB may reorder object keys. Compare data values while retaining array order.
function catalogValuesMatch(left:unknown,right:unknown):boolean {
  if(left===right)return true;
  if(left===null||right===null||typeof left!=='object'||typeof right!=='object')return false;
  if(Array.isArray(left)||Array.isArray(right))return Array.isArray(left)&&Array.isArray(right)&&left.length===right.length&&left.every((value,index)=>catalogValuesMatch(value,right[index]));
  const a=left as Record<string,unknown>,b=right as Record<string,unknown>;
  const keys=Object.keys(a).filter(key=>a[key]!==undefined),other=Object.keys(b).filter(key=>b[key]!==undefined);
  return keys.length===other.length&&keys.every(key=>Object.prototype.hasOwnProperty.call(b,key)&&catalogValuesMatch(a[key],b[key]));
}

// Confirm edits from an authoritative read. Retrying a lost response must not
// repeat the same write or discard server-only snapshot fields.
export async function persistVerifiedAppointmentEdit(token: string, patch: studioApi.ServerAppointmentPatch): Promise<Record<string, any>> {
  const load = async () => {
    const data = await studioApi.syncAll<{appointments?: Record<string, any>[]}>(token, ['appointments']);
    if (studioApi.currentToken() !== token || studioApi.storedRole() !== 'admin') throw new Error('La sesión ha cambiado. Vuelve a entrar en la intranet.');
    if (!Array.isArray(data.appointments)) throw new Error('No se pudo comprobar la cita en el servidor. Conservamos el formulario.');
    const row = data.appointments.find(item => item.id === patch.id || String(item.source_legacy_id || '') === patch.id);
    if (!row) throw new Error('La cita ya no aparece en el servidor. Actualiza la agenda antes de reintentar.');
    return row;
  };
  const matches = (row: Record<string, any>) => {
    if (patch.waiveDeposit !== undefined && (row.client_snapshot?.depositWaiver?.reason==='trusted_client')!==patch.waiveDeposit) return false;
    if (patch.waiveDeposit===true && row.deposit_status!=='not_required') return false;
    if (patch.services !== undefined && !catalogValuesMatch(row.services, patch.services)) return false;
    if (patch.durationMinutes !== undefined && Number(row.duration_minutes) !== patch.durationMinutes) return false;
    if (patch.clientSnapshot && typeof patch.clientSnapshot === 'object') {
      for (const [key, value] of Object.entries(patch.clientSnapshot)) {
        if (!catalogValuesMatch(row.client_snapshot?.[key] ?? null, value ?? null)) return false;
      }
    }
    if (patch.approval && (row.approval_status !== patch.approval.status || (row.approval_reason || null) !== (patch.approval.reason || null))) return false;
    if (patch.advancePayment && (row.deposit_status !== patch.advancePayment.status || Number(row.deposit_amount || 0) !== Number(patch.advancePayment.amount || 0))) return false;
    return true;
  };
  const current = await load();
  if (matches(current)) return current;
  const request = {...patch, id: current.id, clientSnapshot: {
    ...(current.client_snapshot || {}), ...((patch.clientSnapshot || {}) as Record<string, unknown>),
  }};
  try {
    const result = await studioApi.updateAppointmentOnServer(token, request);
    if (!result?.ok) throw new Error('El servidor no ha confirmado el cambio.');
  } catch (error) {
    try { const recovered = await load(); if (matches(recovered)) return recovered; } catch { /* Keep the original failure and the form. */ }
    throw error;
  }
  const saved = await load();
  if (!matches(saved)) throw new Error('No se han conservado todos los cambios. Mantén el formulario abierto y comprueba la agenda antes de reintentar.');
  return saved;
}

export type StudioTimeBlock = {id:string;serverId?:string;dateKey:string;time:string;durationMinutes:number;reason:string;pendingSync?:boolean;invalidInterval?:boolean};
export function mapServerTimeBlock(row: Record<string, any>): StudioTimeBlock {
  const iso = String(row.starts_at || '');
  const instant = (value: unknown) => {const text=String(value||'');return Date.parse(/(Z|[+-]\d{2}(?::?\d{2})?)$/i.test(text)?text:text+'Z');};
  const duration = (instant(row.ends_at) - instant(row.starts_at)) / 60000;
  const valid = Number.isInteger(duration) && duration >= 5 && duration <= 720 && String(row.ends_at||'').slice(0,10)===iso.slice(0,10);
  return {id:String(row.id),serverId:String(row.id),dateKey:iso.slice(0,10),time:iso.slice(11,16),durationMinutes:valid?duration:30,reason:String(row.reason||'Tiempo reservado'),invalidInterval:!valid};
}
export function mergeServerTimeBlocks(previous: StudioTimeBlock[], rows: Record<string,any>[], admin: boolean): StudioTimeBlock[] {
  const saved = rows.map(mapServerTimeBlock).map(block=>{const old=previous.find(item=>item.id===block.id);return block.invalidInterval&&old&&old.durationMinutes>=5&&old.durationMinutes<=720?{...block,durationMinutes:old.durationMinutes}:block;});
  // Never silently discard historical blocks which were only stored locally.
  return admin ? [...previous.filter(item => !item.serverId && !saved.some(block => block.id === item.id)).map(item=>({...item,pendingSync:true})), ...saved] : saved.filter(item=>!item.invalidInterval);
}

function portalActionErrorKey(error: unknown, fallback: string): string {
  const message = typeof error === 'string' ? error : error instanceof Error ? error.message : '';
  const status = error instanceof studioApi.StudioApiError ? error.status : undefined;
  if (status === 402) return 'portalErrorUnavailable';
  if (status === 429) return 'portalErrorRate';
  if (status === 401 || /^(Falta autenticación|Sesión caducada|La sesión ha cambiado|Inicia sesión en el portal)/i.test(message)) {
    return 'portalErrorSession';
  }
  if (message === CANCELLATION_NOTICE) return 'appointmentManageContact';
  if (/^(Ese hueco acaba de ocuparse|Ese periodo está bloqueado|La cita coincide con un periodo bloqueado|El cambio coincide con un periodo bloqueado)/i.test(message)) {
    return 'portalErrorSlot';
  }
  return fallback;
}

export type PortalBusy = {start:string;end:string};
export type PortalAvailability = {token:string;startDate:string;endDate:string;busy:PortalBusy[];loading:boolean;error:string;errorKey?:string;excludeAppointmentId?:string|null};
export async function fetchPortalAvailability(token:string,startDate:string,endDate:string,signal:AbortSignal,excludeAppointmentId:string|null=null):Promise<{busy:PortalBusy[]}> {
  const root=String(import.meta.env.VITE_SUPABASE_URL||'');
  const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||'');
  const response=await fetch(root+'/functions/v1/studio-api/availability',{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+token},body:JSON.stringify({startDate,endDate,...(excludeAppointmentId?{excludeAppointmentId}:{})}),signal,cache:'no-store'});
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new studioApi.StudioApiError(data?.error || 'No se pudo comprobar la disponibilidad.', response.status);
  }
  const data = await response.json();
  if(data.startDate!==startDate||data.endDate!==endDate||(data.excludeAppointmentId||null)!==excludeAppointmentId||!Array.isArray(data.busy)||data.busy.some((slot:any)=>!Number.isFinite(Date.parse(slot?.start))||!Number.isFinite(Date.parse(slot?.end))||Date.parse(slot.end)<=Date.parse(slot.start)))throw new Error('La respuesta de horarios no es válida. Reintenta.');
  return {busy:data.busy.map((slot:any)=>({start:slot.start,end:slot.end}))};
}
export function portalIntervalReady(feed:PortalAvailability|null,token:string|null,dateKey:string,excludeAppointmentId:string|null=null):boolean {
  return !!feed&&!feed.loading&&!feed.error&&!!token&&feed.token===token&&(feed.excludeAppointmentId||null)===excludeAppointmentId&&dateKey>=feed.startDate&&dateKey<=feed.endDate;
}
export function portalIntervalOccupied(busy:PortalBusy[],dateKey:string,time:string,duration:number):boolean {
  const start=Date.parse(dateKey+'T'+time+':00Z'),end=start+duration*60000;
  return busy.some(slot=>start<Date.parse(slot.end)&&end>Date.parse(slot.start));
}

export async function persistVerifiedAppointmentMove(token:string,reference:string,dateKey:string,time:string,dayName:string):Promise<Record<string,any>> {
  const load=async()=>{
    const data=await studioApi.syncAll<{appointments?:Record<string,any>[]}>(token,['appointments']);
    if(studioApi.currentToken()!==token)throw new Error('La sesión ha cambiado. Vuelve a acceder.');
    if(!Array.isArray(data.appointments))throw new Error('No se pudo comprobar la cita.');
    const row=data.appointments.find(item=>item.id===reference||String(item.source_legacy_id||'')===reference);
    if(!row)throw new Error('La cita no aparece en esta sesión. Actualiza antes de reintentar.');
    return row;
  };
  const matches=(row:Record<string,any>)=>String(row.starts_at||'').slice(0,10)===dateKey&&String(row.starts_at||'').slice(11,16)===time;
  const before=await load();if(matches(before))return before;
  try{
    const result=await studioApi.updateAppointmentOnServer(token,{id:before.id,dateKey,time,dayName,durationMinutes:before.duration_minutes||45});
    if(!result?.ok)throw new Error('El servidor no ha confirmado el cambio.');
  }catch(error){try{const saved=await load();if(matches(saved))return saved;}catch{/* Keep the original error and the form. */}throw error;}
  const saved=await load();if(!matches(saved))throw new Error('No se ha confirmado la nueva fecha. Conservamos la selección para reintentar.');return saved;
}

function NextVisitEditor({value,onChange,visits}:{value:string;onChange:(value:string)=>void;visits:ClientRecord["pastVisits"]}){
  const iso=(v:string)=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());const d=m?m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):v.slice(0,10);const parsed=new Date(d+"T12:00:00Z");return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===d?d:"";};
  const old=/^Del (\d{2}\/\d{2}\/\d{4}) al (\d{2}\/\d{2}\/\d{4})\nServicio: ([^\n]+)(?:\nObjetivo: ([\s\S]*))?$/.exec(value);
  const [from,setFrom]=useState(old?iso(old[1]):"");
  const [to,setTo]=useState(old?iso(old[2]):"");
  const [service,setService]=useState(old?.[3]||"");
  const [reason,setReason]=useState(old?.[4]||"");
  const [message,setMessage]=useState("");
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const last=(visits||[]).filter(v=>String(v.service||"").trim()).map(v=>iso(String(v.date||""))).filter(d=>d&&d<=today).sort().pop();
  const add=(day:string,weeks:number)=>{const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+weeks*7);return d.toISOString().slice(0,10);};
  const field:React.CSSProperties={display:"block",width:"100%",boxSizing:"border-box",padding:10,marginTop:5,border:"1px solid #8C6A4B",borderRadius:6,background:"#29231F",color:"#FFF8EE",fontSize:14,colorScheme:"dark"};
  const btn:React.CSSProperties={padding:"10px 12px",border:"1px solid #C5A059",borderRadius:6,background:"transparent",color:"#E4C687",cursor:"pointer"};
  const valid=!!iso(from)&&!!iso(to)&&from<=to&&!!service.trim();
  return <section style={{border:"1px solid #8C6A4B",borderRadius:10,padding:14,marginBottom:16,display:"grid",gap:10}}>
    <h4 style={{margin:0,color:"#E4C687"}}>Próxima visita recomendada</h4>
    <small>Seguimiento personalizado, con o sin METHOD. Esta recomendación será visible para la persona.</small>
    {last&&<><small>Intervalo desde la última visita registrada: {last.split("-").reverse().join("/")}</small><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{[[3,4],[4,6],[6,8],[8,12],[12,16],[20,24]].map(([a,b])=><button key={a} type="button" style={btn} onClick={()=>{setFrom(add(last,a));setTo(add(last,b));setMessage("");}}>{a}–{b} semanas</button>)}</div></>}
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}><label>Desde<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setMessage("");}} style={field}/></label><label>Hasta<input type="date" min={from||undefined} value={to} onChange={e=>{setTo(e.target.value);setMessage("");}} style={field}/></label></div>
    <label>Servicio recomendado<input value={service} maxLength={150} onChange={e=>{setService(e.target.value);setMessage("");}} placeholder="Mantenimiento del color" style={field}/></label>
    <label>Motivo de la recomendación<textarea rows={2} maxLength={500} value={reason} onChange={e=>{setReason(e.target.value);setMessage("");}} placeholder="Preservar la luminosidad y belleza del color." style={field}/></label>
    <button type="button" disabled={!valid} style={{...btn,opacity:valid?1:0.5}} onClick={()=>{const format=(d:string)=>d.split("-").reverse().join("/");onChange("Del "+format(from)+" al "+format(to)+"\nServicio: "+service.trim()+(reason.trim()?"\nObjetivo: "+reason.trim():""));setMessage("Recomendación preparada. Pulsa Guardar pasaporte para publicarla.");}}>Preparar recomendación</button>
    <label>Texto visible para la persona<textarea value={value||""} onChange={e=>{onChange(e.target.value);setMessage("");}} rows={4} style={field} placeholder="Sin recomendación. Puedes escribir una manualmente."/></label>
    {message&&<small role="status" style={{color:"#E4C687"}}>{message}</small>}
    <small>Para retirar una recomendación, vacía el texto visible y guarda el pasaporte.</small>
  </section>;
}

export type PassportState={revision:string;passport:Record<string,any>|null;visits:Record<string,any>[]};
export async function fetchPassportState(token:string,clientId:string):Promise<PassportState>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL)+'/functions/v1/studio-api/passport-state',{method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},body:JSON.stringify({clientId}),signal:controller.signal,cache:'no-store'});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'No se pudo abrir el pasaporte.');
    if(studioApi.currentToken()!==token||!data.state?.revision||!Array.isArray(data.state.visits))throw new Error('No se pudo verificar el pasaporte de esta sesión.');return data.state;
  }finally{clearTimeout(timer);}
}
export function applyPassportState(client:ClientRecord,state:PassportState):ClientRecord{
  return {...client,diagnostico:state.passport?.hair_diagnosis||'Diagnóstico inicial pendiente',dniCapilar:state.passport?.hair_diagnosis||'',prescripcionCasa:state.passport?.home_care||'',ultimaVisita:state.passport?.last_visit_text||'',proximaVisitaSugerida:state.passport?.next_visit_text||'',pastVisits:state.visits.map(v=>({id:v.id,date:v.visit_date||'',service:v.service||'',stylist:v.stylist||'',notes:v.shared_notes||'',sourceAppointmentId:v.source_appointment_id||undefined}))};
}
export async function persistVerifiedCompletion(token:string,reference:string):Promise<{appointment:Record<string,any>;client:Record<string,any>}>{
  const load=async()=>{
    const data=await studioApi.syncAll<{appointments?:Record<string,any>[];clients?:Record<string,any>[]}>(token,['appointments','clients']);
    if(studioApi.currentToken()!==token||studioApi.storedRole()!=='admin')throw new Error('La sesión ha cambiado.');
    const appointment=data.appointments?.find(row=>row.id===reference||String(row.source_legacy_id||'')===reference);
    if(!appointment)throw new Error('No se encontró la cita en el servidor.');
    const client=data.clients?.find(row=>row.id===appointment.client_id);
    return {appointment,client};
  };
  const complete=(data:Awaited<ReturnType<typeof load>>)=>!!data.appointment.completed_at&&!!data.client?.visits?.some((v:any)=>v.source_appointment_id===data.appointment.id);
  const before=await load();if(complete(before))return before as {appointment:Record<string,any>;client:Record<string,any>};
  try{const result=await studioApi.updateAppointmentOnServer(token,{id:before.appointment.id,completedAt:new Date().toISOString()});if(!result?.ok)throw new Error('El servidor no confirmó la finalización.');}
  catch(error){try{const saved=await load();if(complete(saved))return saved as {appointment:Record<string,any>;client:Record<string,any>};}catch{}throw error;}
  const saved=await load();if(!complete(saved))throw new Error('No se ha podido comprobar la cita y su visita. Conservamos la ventana para reintentar.');return saved as {appointment:Record<string,any>;client:Record<string,any>};
}

const CANCELLATION_HOURS = 24;
const CANCELLATION_NOTICE = 'Para cambiar o cancelar tu cita con menos de 24 horas de antelación, contacta directamente con L’Studio Ana.';
// The existing database stores appointment wall-clock values as ISO UTC text.
function appointmentPolicyInstant(wallIso: string): number {
  const target=Date.parse(wallIso.slice(0,19)+'Z');
  if(!Number.isFinite(target))return NaN;
  let guess=target;
  for(let i=0;i<4;i++){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(guess));
    const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
    const represented=Date.parse(`${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}Z`);
    const adjustment=target-represented;if(!adjustment)return guess;guess+=adjustment;
  }
  return NaN;
}
function canChangePortalAppointment(appointment:{dateKey:string;time:string},now=Date.now()):boolean {
  const start=appointmentPolicyInstant(`${appointment.dateKey}T${appointment.time}:00`);
  return Number.isFinite(start)&&start-now>=CANCELLATION_HOURS*3600000;
}

function canOfferCourtesyMessage(appointment: {dateKey:string;time:string;lifecycleStatus?:string;completedAt?:string},now=Date.now()):boolean {
  if(appointment.lifecycleStatus!=='cancelled'||appointment.completedAt)return false;
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
  const start=appointmentPolicyInstant(`${appointment.dateKey}T${appointment.time}:00`);
  return appointment.dateKey===today&&Number.isFinite(start)&&now-start>=15*60000;
}

export {ClientPhotoGallery,StudioNews,VoucherHub,VoucherPanel,BookingVoucher} from './DeferredFeatures';
export {voucherServiceOptions,deleteTestVoucher} from './portalFeatureData';

function appointmentLinkTarget():string|null{
 const value=new URLSearchParams(window.location.search).get('cita');
 return value&&/^[A-Za-z0-9_-]{1,64}$/.test(value)?value:null;
}
function usePortalEntry(options:{screen:string;recoveryOpen:boolean;syncSession:()=>Promise<Record<string,any>|null>;onClient:()=>void;onAdmin:()=>void;onExpired:()=>void;onAppointment:(data:{role:string;rows:Record<string,any>[];appointment:Record<string,any>|null})=>void}){
 const latest=useRef(options);latest.current=options;
 const [target,setTarget]=useState<string|null>(appointmentLinkTarget);
 const [restoring,setRestoring]=useState(()=>!!(studioApi.serverConfigured&&studioApi.currentToken()&&!new URLSearchParams(window.location.hash.slice(1)).has('recuperar')&&(studioApi.storedRole()==='client'||appointmentLinkTarget())));
 const [linkBusy,setLinkBusy]=useState(false),[message,setMessage]=useState(''),[retryable,setRetryable]=useState(false),[retry,setRetry]=useState(0);
 const mounted=useRef(false),restoreGeneration=useRef(0),restoreLock=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;restoreGeneration.current++;restoreLock.current=false;};},[]);
 const validRun=(run:number,token:string)=>mounted.current&&run===restoreGeneration.current&&studioApi.currentToken()===token;
 const invalidSession=(error:unknown)=>[401,403].includes(Number((error as {status?:number})?.status));
 const restore=async()=>{
  if(restoreLock.current)return;
  const token=studioApi.currentToken();
  if(!studioApi.serverConfigured||!token||latest.current.recoveryOpen){setRestoring(false);return;}
  const shouldNavigate=['client','admin'].includes(String(studioApi.storedRole()))||!!target;
  const run=++restoreGeneration.current;restoreLock.current=true;setRestoring(shouldNavigate);setMessage('');setRetryable(false);
  try{
   const data=await statusWithTimeout(latest.current.syncSession());
   if(!validRun(run,token))return;
   if(data?.role==='client'&&data.me?.id&&shouldNavigate)latest.current.onClient();
   else if(data?.role==='admin'&&shouldNavigate)latest.current.onAdmin();
   else if(data?.role!=='admin'&&shouldNavigate)throw new Error('No se pudo comprobar la ficha de esta sesión.');
  }catch(error){
   if(!validRun(run,token))return;
   if(invalidSession(error)){clearStudioSession();latest.current.onExpired();setMessage('La sesión anterior ha caducado. Entra con tu PIN para continuar.');setRetryable(false);}
   else{setMessage('No se pudo recuperar la sesión por un problema de conexión. Puedes reintentar o entrar con tu PIN.');setRetryable(true);}
  }finally{if(run===restoreGeneration.current){restoreLock.current=false;if(mounted.current)setRestoring(false);}}
 };
 const token=studioApi.currentToken();
 useEffect(()=>{
  if(!target||!token||options.recoveryOpen||!['clientPortal','myAppointmentsPage','adminPanel'].includes(options.screen)){setLinkBusy(false);return;}
  let cancelled=false;setLinkBusy(true);setMessage('');setRetryable(false);
  const consume=()=>{
   try{const url=new URL(window.location.href);if(url.searchParams.get('cita')===target){url.searchParams.delete('cita');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);}}catch{/* The validated in-memory target is still cleared. */}
   setTarget(null);
  };
  (async()=>{
   try{
    // Only fresh server-scoped rows may open an email/push link. Never use browser caches here.
    const data=await statusWithTimeout(studioApi.syncAll<Record<string,any>>(token,['appointments']));
    if(cancelled||!mounted.current||studioApi.currentToken()!==token)return;
    if(!data||!Array.isArray(data.appointments)||!['client','admin'].includes(String(data.role)))throw new Error('Respuesta de citas no válida.');
    const role=String(data.role),owner=String(data.clientId||'');
    if(role==='client'&&!owner)throw new Error('No se pudo comprobar la ficha de la sesión.');
    const rows=(data.appointments as Record<string,any>[]).filter(row=>role==='admin'||row.client_id===owner);
    const appointment=rows.find(row=>row.id===target||String(row.source_legacy_id||'')===target)||null;
    consume();latest.current.onAppointment({role,rows,appointment});
    if(!appointment)setMessage('No encontramos esa cita en esta sesión. Consulta tus citas o accede con la ficha a la que pertenece.');
   }catch(error){
    if(cancelled||!mounted.current||studioApi.currentToken()!==token)return;
    if(invalidSession(error)){clearStudioSession();latest.current.onExpired();setMessage('La sesión ha caducado. Entra con tu PIN y abriremos la cita del enlace.');setRetryable(false);}
    else{setMessage('No se pudo cargar la cita del enlace. Conservamos el enlace para reintentar.');setRetryable(true);}
   }finally{if(!cancelled&&mounted.current)setLinkBusy(false);}
  })();
  return()=>{cancelled=true;};
 },[options.screen,options.recoveryOpen,target,token,retry]);
 const retryEntry=()=>{if(target&&studioApi.currentToken()&&['clientPortal','myAppointmentsPage','adminPanel'].includes(latest.current.screen))setRetry(value=>value+1);else void restore();};
 const label=restoring?'Recuperando tu sesión…':linkBusy?'Abriendo tu cita…':message||(target&&options.screen==='clientPin'&&!options.recoveryOpen?'Entra con tu PIN para abrir la cita del email.':'');
 return {restoring,linkBusy,label,retryable,restore,retryEntry};
}

const LazyAppointmentDiscountEditor=React.lazy(()=>import('./AppointmentDiscountEditor'));
const LazyClubClient=React.lazy(()=>import('./ClubClient'));
const LazyAdminPanelView = React.lazy(() => import('./AdminPanelView'));
const LazyAppointmentCashDialog = React.lazy(() =>
  import('./CashRegister').then(module => ({ default: module.AppointmentCashDialog })),
);
// Optimized copies of bundled photos only; custom uploads remain unchanged.
const FAST_PHOTO_URLS: Readonly<Record<string,string>> = {
  "/s1.webp": "/s1-fast.webp",
  "/s2.webp": "/s2-fast.webp",
  "/s3.webp": "/s3-fast.webp",
  "/s4.webp": "/s4-fast.webp",
  "/s5.webp": "/s5-fast.webp",
  "/s6.webp": "/s6-fast.webp",
  "/s7.webp": "/s7-fast.webp",
  "/s8.webp": "/s8-fast.webp",
  "/s9.webp": "/s9-fast.webp",
  "/Salon_elegante_con_luz_calida.png": "/salon-inicio-fast.webp"
};
function normalizeServiceSearch(value: string): string {
  const plurals: Record<string, string> = { raices: 'raiz', cortes: 'corte', peinados: 'peinado', mechas: 'mecha', rubios: 'rubio', colores: 'color', tratamientos: 'tratamiento' };
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).map(word => plurals[word] || word).join(' ');
}

function optimizedImageUrl(source: string | undefined | null): string {
 return source ? FAST_PHOTO_URLS[source] || source : '';
}



// Prepara el aviso; el envío se confirma manualmente en WhatsApp.
function delayWhatsAppUrl(phone: string): string | null {
  const number = phoneDigits(phone);
  if (!/^[1-9]\d{8,14}$/.test(number)) return null;
  const message = "Hola, te escribo desde L'STUDIO ANA 🌿.\n\nVeo que tu cita comenzaba hace 10 minutos y todavía no has llegado al estudio.\n\nTe escribo para recordarte que, para no retrasar los servicios de las siguientes citas, el tiempo máximo de cortesía es de 15 minutos.⏳\n\nSi crees que vas a tardar más, por favor avísame ahora mismo para ver si podemos reajustar tu servicio o si debemos agendarlo para otro momento. ¡Muchas gracias!";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function cancelledWhatsAppUrl(phone: string): string | null {
  const number = phoneDigits(phone);
  if (!/^[1-9]\d{8,14}$/.test(number)) return null;
  const message = "Hola, te escribo desde L'STUDIO ANA 🌿.\n\nSiento informarte que, al haber transcurrido los 15 minutos de cortesía sin haber recibido noticias tuyas, me veo en la necesidad de cancelar tu cita de hoy para no perjudicar el horario de las siguientes clientas.\n\nComo profesional, cuido mucho el tiempo de cada servicio para daros la mejor calidad. ⏳✨\n\nPuedes volver a consultar mis huecos disponibles y reservar una nueva cita aquí:\n\n🗓️ RESERVA ONLINE: https://studio-ana-hair-expe-jwal.bolt.host/\n\n¡Espero verte en otra ocasión!";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const DEFAULT_HEADER_LOGO = '/studio-header-default.webp';


// Consultas de estado acotadas: nunca crean citas ni reenvían notificaciones.
function statusWithTimeout<T>(request: Promise<T>, milliseconds = 15000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('El servidor no ha respondido en 15 segundos. Vuelve a consultar; si persiste, revisa la función studio-api y el servicio de notificaciones.')), milliseconds);
    request.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
  });
}

// ======
// CONFIGURACIÓN DE L'STUDIO ANA
// ======
export type StudioEmployee = { id: string; name: string; role: string; photo: string; status: 'active' | 'future' | 'inactive' };

export interface BusinessConfig {
  promotions?: Promotion[];
  brandLogoUrl?: string;
  headerLogoUrl?: string;
  showPrices?: boolean;
  employees?: StudioEmployee[];
  advancePaymentEnabled: boolean;
  advancePaymentThresholdMinutes: number;
  saturdayApprovalEnabled: boolean;
  studioEmail: string;
  studioWhatsapp: string;
  reminderHours: number;
  cancellationHours: number;
  name: string;
  subtitle: string;
  location: string;
  phone: string;
  description: string;
  weeklyHours?: StudioWeek;
  scheduleMonday: string;
  scheduleTueWed: string;
  scheduleThuFri: string;
  scheduleSaturday: string;
  welcomeMessage: string;
  masterPin: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  googleMapsUrl: string;
  googleReviewUrl: string;
  minAdvanceDays: number;
  maxBookingMonths: number;
  slotIntervalMinutes: number;
  bizumNumber: string;
  depositAmount: string;
  saturdayNoticeMessage: string;
  saturdayPolicyEnabled?: boolean;
  whatsappTemplate: string;
  homeHeroImage: string;
  homeHeroImagePosition: { x: number; y: number };
}

const INITIAL_BUSINESS_CONFIG: BusinessConfig = {
  showPrices: false,
  employees: [],
  advancePaymentEnabled: true,
  advancePaymentThresholdMinutes: 120,
  saturdayApprovalEnabled: true,
  studioEmail: 'lstudioana@gmail.com',
  studioWhatsapp: '672163485',
  reminderHours: 24,
  cancellationHours: 24,
  name: "L'Studio Ana",
  subtitle: "PORTAL PRIVADO DE CLIENTES",
  location: "Carrer Porta d'Alacant 11, Bajo, 03202 Elx (Alicante), España",
  phone: "672163485",
  description: "L'Studio Ana - Hair Experience es una peluquería premium en el centro de Elche, especializada en Balayage de Autor, mechas personalizadas, Babylights, coloración personalizada, técnicas de iluminación y terapias orgánicas.",
  scheduleMonday: "10:00h a 13:30h",
  scheduleTueWed: "10:00h a 18:00h",
  scheduleThuFri: "10:00h a 19:00h",
  scheduleSaturday: "09:00h a 13:00h",
  welcomeMessage: "¡Te damos la bienvenida!",
  masterPin: "0000",
  instagramUrl: "https://instagram.com",
  facebookUrl: "https://facebook.com",
  tiktokUrl: "https://tiktok.com",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Carrer+Porta+d%27Alacant+11+03202+Elx+Alicante+Espa%C3%B1a",
  googleReviewUrl: "https://g.page/r/CRLx1fxwpIAYEBM/review",
  minAdvanceDays: 2,
  maxBookingMonths: 3,
  slotIntervalMinutes: 15,
  bizumNumber: "672163485",
  depositAmount: "60 €",
  saturdayPolicyEnabled: true,
  saturdayNoticeMessage: "En L’Studio Ana abrimos los sábados exclusivamente bajo demanda anticipada para servicios de eventos y trabajos técnicos de larga duración.\n\nCada solicitud está sujeta a disponibilidad y confirmación de Ana. Si no hay reservas previamente confirmadas, el Studio permanecerá cerrado.",
  whatsappTemplate: "Hola {nombre}. Te recordamos tu cita en L’Studio Ana el {fecha} a las {hora}. ¡Te esperamos en el Studio!",
  homeHeroImage: '/Salon_elegante_con_luz_calida.png',
  homeHeroImagePosition: { x: 50, y: 62 }
};

// ======
// DICCIONARIO MULTIIDIOMA GLOBAL Y COMPLETO
// ======
const DEFAULT_BRAND_LOGO = '/studio-brand-default.webp';

export interface ServiceVariant {
  description?: string;
  translations?: Record<string, { name?: string; description?: string }>; 
  id: string;
  name: string;
  price: string;
  duration: string;
}

export interface Appointment {
  clientNote?: string;
  depositWaived?: boolean;
  voucherId?: string | null;
  voucher?: studioApi.VoucherQuote;
  promotionOrigin?: { id: string; title: string };
  promotion?: PromotionDiscount;
  clientId?: string | null;
  bookingChannel?: 'portal' | 'admin';
  bookingCreatedAt?: string;
  lifecycleStatus?: 'cancelled' | 'no_show';
  statusChangedAt?: string;
  internalNotes?: string;
  completedAt?: string;
  id: string;
  serverId?: string | null;
  dateKey: string;
  dayName: string;
  time: string;
  durationMinutes?: number;
  saturdayApproval?: { status: 'pending' | 'accepted' | 'rejected'; reference: string; reason?: 'saturday' | 'assessment' | 'both' };
  advancePayment?: { amount: number; reference: string; status: 'pending' | 'confirmed' };
  clientName: string;
  phone: string;
  email: string;
  serviceCategory: string;
  serviceSubcategory: string;
  selectedVariant?: ServiceVariant | null;
  services?: { categoryId: string; categoryName: string; sub: SubService; variant: ServiceVariant | null; appointmentDiscount?:AppointmentDiscount }[];
  remindersStatus: {
    email48h: boolean;
    whatsapp48h: boolean;
    whatsapp24h: boolean;
    whatsapp2h: boolean;
  };
  professionalId?: string | null;
  professionalName?: string | null;
}

function quickAppointmentPricesMatch(draft: Appointment, saved: Appointment): boolean {
  const prices = (appointment: Appointment) => (appointment.services || [])
    .filter(item => item.appointmentDiscount?.kind === 'price')
    .map(item => [item.sub.id, item.variant?.id || null, exactPrice(item.variant?.price ?? item.sub.price)]);
  return JSON.stringify(prices(draft)) === JSON.stringify(prices(saved));
}

function appointmentCashPrice(appointment: Appointment): number | null {
  const voucher = appointment.voucher;
  if (voucher && (voucher.state === 'held' || voucher.state === 'consumed') && Number.isSafeInteger(voucher.totalCents)) {
    return voucher.totalCents;
  }
  if (!appointment.services?.length) return null;
  if (appointment.promotion) {
    const { totalAfter, orientative } = appointment.promotion;
    return totalAfter === null || orientative ? null : Math.round(totalAfter * 100);
  }
  let totalCents = 0;
  for (const item of appointment.services) {
    const price = exactPrice(item.variant?.price ?? item.sub.price);
    if (price === null || (item.sub.priceType && item.sub.priceType !== 'fijo')) return null;
    totalCents += Math.round(price * 100);
  }
  return totalCents;
}

const isActiveAppointment = (appointment: Appointment) =>
  appointment.lifecycleStatus !== 'cancelled' && appointment.lifecycleStatus !== 'no_show';

export type StylingPolicy = 'included' | 'required' | 'optional' | 'not_applicable';
export type FinishKind = 'styling' | 'toner';
const FINISH_COPY: Record<StylingPolicy, string> = {
  included: 'Forma parte del precio y del tiempo del servicio. No se cobra de nuevo.',
  required: 'La persona debe elegir un complemento compatible. Se suman su precio y duración.',
  optional: 'La persona puede añadirlo o continuar sin él. Si lo añade, se suman precio y duración.',
  not_applicable: 'Este servicio no necesita este complemento. No impide reservarlo con otros servicios.'
};

export type ServiceTranslation = Partial<Pick<SubService, 'bookingName' | 'name' | 'slogan' | 'description' | 'includesText' | 'achievedText' | 'forWhomText' | 'conditionsText' | 'alertText'>>;

export interface SubService {
  staffSupplementFor?: string;

  highlightComparison?: {soft?:string;full?:string};

  addonGroups?: AddonGroup[];
  bookingName?: string;
  consultationPhotoVersion?: number;
  cutPhotoVersion?: number;
  imageCredit?: string;
  slogan?: string;
  translations?: Record<string, ServiceTranslation>;
  imageUrl?: string;
  imageIsAiPlaceholder?: boolean;
  imagePosition?: { x: number; y: number };
  active?: boolean;
  requiresAssessment?: boolean;
  tonerPolicy?: StylingPolicy;
  isTonerService?: boolean;
  stylingPolicy?: StylingPolicy;
  stylingAllowedIds?: string[];
  tonerAllowedIds?: string[];
  stylingMessage?: string;
  tonerMessage?: string;
  allowCutGo?: boolean;
  isCutGoService?: boolean;
  isStylingService?: boolean;
  id: string;
  name: string;
  description: string;
  duration: string;
  price: string;
  bufferTime?: string;
  bufferMinutes?: number;
  bizumPolicy?: ServiceDepositPolicy;
  bizumAmount?: number;
  includesText?: string;
  achievedText?: string;
  forWhomText?: string;
  conditionsText?: string;
  cutAllowedIds?: string[];
  priceType?: 'desde' | 'aprox' | 'fijo' | 'consultar';
  hasVariants?: boolean;
  variants?: ServiceVariant[];
  showAlertBadge?: boolean;
  alertText?: string;
}

export interface CatalogCategory {
  portalTitle?: string;
  slogan?: string;
  translations?: Record<string, { title?: string; slogan?: string }>;
  id: string;
  code: string;
  title: string;
  icon?: string;
  imageUrl?: string;
  imageIsAiPlaceholder?: boolean;
  imagePosition?: { x: number; y: number };
  subservices: SubService[];
}

export interface ClientRecord {
  archivedAt?: string | null;
  createdAt?: string;
  serverId?: string;
  emailHolderId?: string | null;
  familyRelationship?: string | null;
  relatedClientId?: string | null;
  relatedRelationship?: string | null;
  idNum: number;
  registroId: string;
  nombre: string;
  apellidos: string;
  fechaNacimiento: string;
  telefono: string;
  email: string;
  pinAcceso: string;
  diagnostico: string;
  ultimaVisita: string;
  proximaVisitaSugerida: string;
  formulasAplicadas: string;
  dniCapilar?: string;
  prescripcionCasa?: string;
  pastVisits?: { id?:string; date: string; service: string; stylist: string; notes: string; sourceAppointmentId?: string }[];
}

export interface LostDemandRecord {
  observedAt?: string;
  desiredDate?: string;
  clientEmail?: string;
  recoveredAt?: string;
  contactedAt?: string;
  id: string;
  date: string;
  clientName: string;
  serviceName: string;
  potentialValue: number;
  reason: 'sin_disponibilidad' | 'abandono_sin_servicio' | 'intento_fallido' | 'otro';
  clientNote: string;
  phone: string;
}

export type FeedbackGroup='all'|'detractor'|'passive'|'promoter'|'legacy';
export type NpsPeriod='30d'|'90d'|'all';
export function feedbackGroup(value:{rating:number;ratingScale?:number}):Exclude<FeedbackGroup,'all'>{
  if(value.ratingScale!==10||!Number.isInteger(value.rating)||value.rating<0||value.rating>10)return 'legacy';
  return value.rating<=6?'detractor':value.rating<=8?'passive':'promoter';
}
export function feedbackGroupLabel(value:{rating:number;ratingScale?:number}):string{
  return ({detractor:'Detractor',passive:'Pasivo',promoter:'Promotor',legacy:'Histórico · fuera del NPS'})[feedbackGroup(value)];
}
export function feedbackPeriodBounds(period:NpsPeriod,now=Date.now()):{from:string|null;to:string|null}{
  if(period==='all')return {from:null,to:null};
  const to=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
  const from=new Date(to+'T12:00:00Z');from.setUTCDate(from.getUTCDate()-(period==='30d'?29:89));
  return {from:from.toISOString().slice(0,10),to};
}
export function feedbackInPeriod(value:{createdAt?:string;date:string},period:NpsPeriod):boolean{
  if(period==='all')return true;
  const bounds=feedbackPeriodBounds(period);let day='';
  if(value.createdAt&&Number.isFinite(Date.parse(value.createdAt)))day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value.createdAt));
  else {const text=String(value.date||'');const match=text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(match)day=match[3]+'-'+match[2].padStart(2,'0')+'-'+match[1].padStart(2,'0');else if(/^\d{4}-\d{2}-\d{2}/.test(text))day=text.slice(0,10);}
  return !!day&&day>=bounds.from!&&day<=bounds.to!;
}
function feedbackRecordType(value:{rating:number;ratingScale?:number}):FeedbackRecord['type']{
  const group=feedbackGroup(value);
  return group==='legacy'?(value.rating<=2?'detractor':value.rating===3?'neutral':'promoter'):group==='passive'?'neutral':group;
}
async function submitNpsFeedback(token:string,details:{id:string;rating:number;comment:string}):Promise<{feedback:{id:string;rating:number;rating_scale:number;comment:string;created_at:string};replayed?:boolean}>{
  const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL||'')+'/functions/v1/studio-api/feedback',{
    method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},
    body:JSON.stringify({...details,ratingScale:10}),signal:AbortSignal.timeout(15000),cache:'no-store',
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'No se pudo guardar tu valoración.');
  if(data?.feedback?.id!==details.id||data.feedback.rating_scale!==10||!Number.isInteger(data.feedback.rating)||data.feedback.rating<0||data.feedback.rating>10||typeof data.feedback.comment!=='string'||!Number.isFinite(Date.parse(data.feedback.created_at)))throw new Error('No se pudo confirmar el guardado. Conservamos tu respuesta para reintentar.');
  return data;
}
export function NpsSummary({period,onPeriodChange}:{period:NpsPeriod;onPeriodChange:(value:NpsPeriod)=>void}){
  type Summary={period:NpsPeriod;total:number;detractors:number;passives:number;promoters:number;score:number|null};
  const [data,setData]=useState<Summary|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
  useEffect(()=>{
    let live=true;const control=new AbortController(),timeout=setTimeout(()=>control.abort(),15000);const token=studioApi.currentToken();
    setBusy(true);setError('');
    void(async()=>{
      try{
        if(!token||studioApi.storedRole()!=='admin')throw new Error('Vuelve a entrar en la intranet.');
        const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL||'')+'/functions/v1/studio-api/nps-summary',{
          method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},body:JSON.stringify({period}),signal:control.signal,cache:'no-store',
        });const result=await response.json().catch(()=>null);
        if(!response.ok)throw new Error(response.status===401||response.status===403?'Vuelve a entrar en la intranet.':response.status===404?'Falta actualizar la función de Opiniones en Supabase.':result?.code==='NPS_SETUP_REQUIRED'?'Falta completar la actualización SQL de Opiniones.':'No se pudo consultar el NPS. Pulsa Actualizar.');
        if(!result||result.period!==period||!['total','detractors','passives','promoters'].every(k=>Number.isSafeInteger(result[k])&&result[k]>=0)||result.total!==result.detractors+result.passives+result.promoters||!(result.score===null&&result.total===0||typeof result.score==='number'&&Number.isFinite(result.score)&&result.score>=-100&&result.score<=100&&result.total>0))throw new Error('El resumen recibido no es válido. Pulsa Actualizar.');
        if(live&&studioApi.currentToken()===token&&studioApi.storedRole()==='admin')setData(result);
      }catch(value){if(live){setData(null);setError(value instanceof Error&&value.name==='AbortError'?'La consulta ha tardado demasiado. Pulsa Actualizar.':value instanceof Error?value.message:'No se pudo consultar el NPS.');}}
      finally{clearTimeout(timeout);if(live)setBusy(false);}
    })();
    return()=>{live=false;clearTimeout(timeout);control.abort();};
  },[period,refresh]);
  const active=data?.period===period?data:null;
  return <section aria-label="Medición NPS" style={{border:'1px solid #655039',borderRadius:12,padding:16,color:'#FFF8EE',background:'#29231F',display:'grid',gap:12}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}>
      <div><small style={{color:'#E4C687'}}>NPS · Recomendación</small><strong style={{display:'block',fontSize:30,color:'#E4C687'}}>{active?.score===null?'Sin respuestas':active?((active.score!>0?'+':'')+active.score):'—'}</strong><span style={{fontSize:13,color:'#D6CBB8'}}>{busy?'Consultando…':active?active.total+' respuestas':'Sin datos confirmados'}</span></div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><label style={{fontSize:13,color:'#D6CBB8'}}>Periodo<select aria-label="Periodo NPS" value={period} onChange={e=>onPeriodChange(e.target.value as NpsPeriod)} style={{display:'block',minHeight:44,padding:8,background:'#322A25',color:'#E4C687',border:'1px solid #846A45',borderRadius:7}}><option value="30d">Últimos 30 días</option><option value="90d">Últimos 90 días</option><option value="all">Todo el histórico</option></select></label><button type="button" disabled={busy} onClick={()=>setRefresh(v=>v+1)} style={{minHeight:44,padding:'9px 14px',alignSelf:'end',background:'transparent',color:'#E4C687',border:'1px solid #846A45',borderRadius:7,cursor:'pointer'}}>Actualizar</button></div>
    </div>
    {error&&<p role="alert" style={{fontSize:13,color:'#FFC3B0',margin:0}}>{error}</p>}
    <details><summary style={{cursor:'pointer',fontSize:13,color:'#D6CBB8'}}>Ver desglose y cálculo</summary>
      <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:12,fontSize:13,color:'#D6CBB8'}}>{([{key:'detractors',label:'Detractores · 0–6'},{key:'passives',label:'Pasivos · 7–8'},{key:'promoters',label:'Promotores · 9–10'}] as const).map(group=><span key={group.key}>{group.label}: <strong>{active?active[group.key]:'—'}</strong></span>)}</div>
      <p style={{fontSize:12,lineHeight:1.6,color:'#D6CBB8',marginBottom:0}}>% promotores − % detractores, de −100 a +100. Incluye todas las respuestas NPS del periodo, también las resueltas. Las valoraciones antiguas de 1 a 5 quedan fuera del cálculo. Los filtros del buzón se aplican a las opiniones cargadas; las reseñas de Google se gestionan en Google.</p>
    </details>
  </section>;
}

function NpsFeedbackForm({score,comment,saving,error,submitted,googleUrl,contactUrl,onScore,onComment,onSubmit,onRestart,t,locale}:{t:(key:string)=>string;locale:string;score:number|null;comment:string;saving:boolean;error:string;submitted:boolean;googleUrl:string;contactUrl:string|null;onScore:(score:number)=>void;onComment:(comment:string)=>void;onSubmit:(event:React.FormEvent)=>void;onRestart?:()=>void}){
  const linkStyle:React.CSSProperties={display:'inline-flex',alignItems:'center',justifyContent:'center',minHeight:44,padding:'11px 15px',border:'1px solid #B9955F',borderRadius:7,color:'#E4C687',textDecoration:'none',fontSize:13};
  return <details id="studio-nps-survey" style={{background:'linear-gradient(160deg,#221D19,#322A25)',border:'1px solid #846A45',borderRadius:12,padding:16}} open>
    <summary style={{color:'#E4C687',fontSize:15,cursor:'pointer',fontFamily:'Georgia,serif'}}>{t('reviewsPrivateTitle')}</summary>
    <div style={{paddingTop:14,display:'grid',gap:12}}>

      {submitted?<section aria-label={t('feedbackThanks')} style={{display:'grid',gap:12}}>
        <h3 style={{color:'#E4C687',fontFamily:'Georgia,serif',fontWeight:400,fontSize:20,margin:0}}>{t('feedbackThanks')}</h3>
        <p style={{color:'#FFF8EE',fontSize:13,lineHeight:1.7,margin:0}}>{t('feedbackSaved').replace('{score}',score?.toLocaleString(locale)??'')}</p>
        <p style={{color:'#D6CBB8',fontSize:12,lineHeight:1.7,margin:0}}>{t('feedbackOptions')}</p>
        <div style={{display:'flex',gap:9,flexWrap:'wrap'}}>{googleUrl&&<a href={googleUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>{t('reviewsWrite')} ↗</a>}{contactUrl&&<a href={contactUrl} target="_blank" rel="noopener noreferrer" style={linkStyle}>{t('feedbackContact')} ↗</a>}</div>
      {onRestart&&<button type="button" disabled={saving} onClick={onRestart} style={{minHeight:44,padding:9,background:'transparent',color:'#D6CBB8',border:'1px solid #846A45',borderRadius:6,fontSize:12}}>{t('feedbackAnother')}</button>}
      </section>:<>
        <form onSubmit={onSubmit} style={{display:'grid',gap:13}}>
          <p id="nps-question" style={{fontSize:15,lineHeight:1.6,color:'#FFF8EE',margin:0}}>{t('feedbackQuestion')}</p>
          <div role="group" aria-labelledby="nps-question" className="sr-score-grid" style={{display:'grid',gap:6}}>{Array.from({length:11},(_,value)=><button key={value} type="button" disabled={saving} aria-pressed={score===value} aria-label={value.toLocaleString(locale)+' / 10'} onClick={()=>onScore(value)} style={{minHeight:44,padding:'8px 4px',border:'1px solid #9A7C50',borderRadius:6,background:score===value?'#D0AA71':'#302820',color:score===value?'#29231F':'#F4EADB',fontSize:14,fontWeight:score===value?600:400}}>{value}</button>)}</div>
          <div style={{display:'flex',justifyContent:'space-between',gap:12,fontSize:11,color:'#C9B79D'}}><span>0 · {t('feedbackUnlikely')}</span><span>10 · {t('feedbackLikely')}</span></div>
          <label style={{display:'grid',gap:7,color:'#E4C687',fontSize:13}}>{t('reviewsShare')} <span style={{fontSize:11,color:'#C9B79D'}}>{t('bookingOptional')}</span><textarea maxLength={3000} disabled={saving} value={comment} onChange={event=>onComment(event.target.value)} rows={3} placeholder={t('feedbackPlaceholder')} style={{width:'100%',boxSizing:'border-box',resize:'vertical',padding:11,background:'#302820',color:'#FFF8EE',border:'1px solid #846A45',borderRadius:8,fontSize:13,lineHeight:1.6}}/></label>
          {error&&<p role="alert" style={{fontSize:12,color:'#FFC3B0',margin:0}}>{locale==='es-ES'?error:t('feedbackError')}</p>}
          <button type="submit" disabled={saving} style={{minHeight:46,padding:12,border:0,borderRadius:7,background:'#C99E52',color:'#29231F',fontSize:13,fontWeight:600}}>{saving?t('portalSaving'):t('sendReview')}</button>
        </form>
        {googleUrl&&<a href={googleUrl} target="_blank" rel="noopener noreferrer" style={{color:'#D6CBB8',fontSize:12,minHeight:44,display:'flex',alignItems:'center'}}>{t('reviewsWrite')} ↗</a>}
      </>}
    </div>
  </details>;
}

export interface FeedbackRecord {
  ratingScale?:number;
  createdAt?:string;
  id: string;
  date: string;
  clientName: string;
  rating: number;
  comment: string;
  type: 'detractor' | 'neutral' | 'promoter';
  serverStored?: boolean;
  resolvedAt?: string;
}

export interface HolidayBlock {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
  type: 'vacaciones' | 'festivo';
}

const CONSULTATION_PHOTOS = {"strand": "/test-viabilidad.png", "visagism": "/consulta-visagismo.png"};

// Apply once per matched service. Later manual uploads keep the version marker.
const CUT_SERVICE_PHOTOS = {"trend": "/corte-tendencia.png", "ends": "/mantenimiento-puntas.png"};
function withConsultationPhoto(sub: SubService): SubService {
  // Uploaded/server pictures always take precedence over bundled suggestions.
  if (/^(https?:|data:)/i.test(sub.imageUrl || '')) return sub;


  const name = sub.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const trendCut = /corte/.test(name) && /cambio.*look|tendencia/.test(name);
  const endsCut = /corte/.test(name) && /mantenimiento.*puntas|puntas.*mantenimiento/.test(name);
  if ((trendCut || endsCut) && !(sub.cutPhotoVersion === 1 && sub.imageUrl)) {
    return { ...sub, cutPhotoVersion: 1, imageUrl: trendCut ? CUT_SERVICE_PHOTOS.trend : CUT_SERVICE_PHOTOS.ends, imageIsAiPlaceholder: true, imagePosition: { x: 50, y: trendCut ? 45 : 60 }, imageCredit: 'Imagen ilustrativa creada con IA para L’Studio Ana' };
  }
  const exactTechnicalTest = name.replace(/\s+/g, ' ').trim() === 'test de viabilidad tecnica & resistencia';
  const strand = exactTechnicalTest || /hasta\s+donde.*(?:cabello|pelo)/.test(name) || /viabilidad|test.*mechon|prueba.*mechon|antes del gran cambio/.test(name);
  const visagism = !/corte|dni|microcamara/.test(name) && (/visagismo/.test(name) && /consulta|estudio|asesor/.test(name) || /tu look,? con sentido/.test(name));
  if (!strand && !visagism) return sub;
  const photoVersion = strand ? 5 : 1;
  if (sub.consultationPhotoVersion === photoVersion && sub.imageUrl) return sub;
  return { ...sub, consultationPhotoVersion: photoVersion, imageUrl: strand ? CONSULTATION_PHOTOS.strand : CONSULTATION_PHOTOS.visagism, imageIsAiPlaceholder: strand, imagePosition: { x: 50, y: 45 }, imageCredit: strand ? 'Imagen ilustrativa creada con IA para L’Studio Ana' : undefined };
}

const INITIAL_CATALOG: CatalogCategory[] = [
  {
    id: 'c1',
    code: '0.1',
    title: 'VISAGISMO & DIAGNÓSTICO',
    icon: '✨',
    subservices: [
      {
        id: 's1',
        name: 'DNI Capilar & Estudio Facial',
        description: 'Análisis minucioso de la salud capilar y proporciones del rostro para visagismo.',
        duration: '30 min',
        price: 'Desde 30 €',
        bufferTime: '10 min prep',
        includesText: 'Escaneo capilar digital, test de porosidad y estudio de visagismo facial.',
        achievedText: 'Obtienes tu DNI capilar personalizado y la pauta exacta de cuidado y corte adaptada a tus facciones.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  },
  {
    id: 'c2',
    code: '0.2',
    title: 'VISAGISMO & CORTE',
    icon: '✂️',
    subservices: [
      {
        id: 's2',
        name: 'Corte de Autor & Visagismo',
        description: 'Corte arquitectónico adaptado a la morfología y estilo de vida.',
        duration: '60 min',
        price: 'Desde 45 €',
        bufferTime: '10 min prep',
        includesText: 'Lavado sensorial, asesoría de visagismo, corte técnico arquitectónico y acabado profesional.',
        achievedText: 'Un estilo único que realza tus facciones y facilita el mantenimiento diario en casa.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  },
  {
    id: 'c3',
    code: '0.3',
    title: 'STYLING & ACABADO',
    icon: '🌟',
    subservices: [
      {
        id: 's3',
        name: 'Peinado & Styling de Alta Gama',
        description: 'Secado y acabado con ondas o pulido perfecto.',
        duration: '45 min',
        price: 'Desde 35 €',
        bufferTime: '10 min prep',
        includesText: 'Lavado sensorial con champú orgánico, protector térmico y peinado pulido o de ondas de autor.',
        achievedText: 'Melena con brillo espejo, volumen controlado y duración prolongada.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  },
  {
    id: 'c4',
    code: '0.4',
    title: 'COLOR ATELIER',
    icon: '🎨',
    subservices: [
      {
        id: 's4',
        name: 'Coloración Global & Raíces',
        description: 'Técnica de color de alta precisión con pigmentos de autor.',
        duration: '90 min',
        price: 'Desde 55 €',
        bufferTime: '10 min prep',
        includesText: 'Diagnóstico de color, aplicación de pigmentos de alta fidelidad, emulsión y lavado protector.',
        achievedText: 'Color vibrante, cobertura perfecta y respeto absoluto de la fibra capilar.',
        priceType: 'desde',
        showAlertBadge: true,
        alertText: '⚠️ Recuerda añadir tu peinado para asegurar el tiempo exacto en agenda.'
      }
    ]
  },
  {
    id: 'c5',
    code: '0.5',
    title: 'MÉTODO DE AUTOR & ILUMINACIÓN',
    icon: '💫',
    subservices: [
      {
        id: 's5',
        name: 'Balayage & Melt & Lights',
        description: 'Fundidos de luz tridimensionales personalizados.',
        duration: '150 min',
        price: 'Consultar',
        bufferTime: '10 min prep',
        includesText: 'Diseño personalizado de mechas, técnica de fundido de luz, matizador dual y tratamiento sellador.',
        achievedText: 'Transiciones de luz naturales y tridimensionales sin efecto raíz marcado.',
        priceType: 'consultar',
        hasVariants: true,
        variants: [
          { id: 'v1', name: 'M', price: '244,00 €', duration: '150 min' },
          { id: 'v2', name: 'L', price: '274,00 €', duration: '180 min' },
          { id: 'v3', name: 'XL', price: '298,00 €', duration: '210 min' }
        ],
        showAlertBadge: true,
        alertText: '⚠️ Recuerda añadir tu peinado para asegurar el tiempo exacto en agenda.'
      }
    ]
  },
  {
    id: 'c6',
    code: '0.6',
    title: 'SALUD CAPILAR & RECONSTRUCCIÓN',
    icon: '🌿',
    subservices: [
      {
        id: 's6',
        name: 'Protocolo Revivre / Reconstrucción',
        description: 'Tratamiento profundo de nutrición y salud capilar.',
        duration: '60 min',
        price: 'Desde 50 €',
        bufferTime: '10 min prep',
        includesText: 'Baño purificante, infusión de principios activos Revivre y masaje relajante de absorción profunda.',
        achievedText: 'Recuperación de la elasticidad, cuerpo, nutrición y brillo extremo en cabellos castigados.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  },
  {
    id: 'c7',
    code: '0.7',
    title: 'TEXTURA & MOLDEADO ORGÁNICO',
    icon: '🌊',
    subservices: [
      {
        id: 's7',
        name: 'Moldeado u Ondeado Orgánico',
        description: 'Texturización respetuosa con la fibra capilar.',
        duration: '120 min',
        price: 'Desde 80 €',
        bufferTime: '10 min prep',
        includesText: 'Preparación de la fibra, moldeado orgánico sin amoníaco y fijación con tratamiento de hidratación.',
        achievedText: 'Ondas elásticas, definidas y con movimiento natural sin encrespamiento.',
        priceType: 'desde',
        showAlertBadge: true,
        alertText: '⚠️ Recuerda añadir tu peinado para asegurar el tiempo exacto en agenda.'
      }
    ]
  },
  {
    id: 'c8',
    code: '0.8',
    title: 'GROOMING & MAN',
    icon: '💈',
    subservices: [
      {
        id: 's8',
        name: 'Corte & Estilismo Masculino',
        description: 'Corte de precisión y acabado para hombre.',
        duration: '40 min',
        price: 'Desde 28 €',
        bufferTime: '10 min prep',
        includesText: 'Lavado vigorizante, corte a tijera/máquina adaptado y acabado con productos de barbería de autor.',
        achievedText: 'Look pulcro, fácil mantenimiento y definición impecable.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  },
  {
    id: 'c9',
    code: '0.9',
    title: 'ADD-ONS & COMPLEMENTOS',
    icon: '💎',
    subservices: [
      {
        id: 's9',
        name: 'Gloss / Baño de Brillo Exprés',
        description: 'Matizador o brillo instantáneo para sellar cutícula.',
        duration: '20 min',
        price: 'Desde 20 €',
        bufferTime: '10 min prep',
        includesText: 'Aplicación rápida de baño de brillo o matiz en lavacabezas con tiempo de exposición exprés.',
        achievedText: 'Revitalización instantánea del reflejo y sellado de cutícula para un brillo espejo.',
        priceType: 'desde',
        showAlertBadge: false,
        alertText: ''
      }
    ]
  }
];

const SERVICE_AI_IMAGES: Record<string, { imageUrl: string; imageIsAiPlaceholder: boolean; imagePosition: { x: number; y: number } }> = {
  s1: { imageUrl: '/s1.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 30 } },
  s2: { imageUrl: '/s2.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 30 } },
  s3: { imageUrl: '/s3.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 30 } },
  s4: { imageUrl: '/s4.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 35 } },
  s5: { imageUrl: '/s5.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 30 } },
  s6: { imageUrl: '/s6.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 40 } },
  s7: { imageUrl: '/s7.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 35 } },
  s8: { imageUrl: '/s8.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 30 } },
  s9: { imageUrl: '/s9.webp', imageIsAiPlaceholder: true, imagePosition: { x: 50, y: 35 } }
};

const formatDateKey = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: '1', dateKey: '2026-10-07', dayName: 'Miércoles', time: '10:00', durationMinutes: 90, clientName: 'Flora Harutyunyan', phone: '600000000', email: 'flora@gmail.com', serviceCategory: '0.1 < TEST', serviceSubcategory: 'RESERVADO A.M. M.', remindersStatus: { email48h: true, whatsapp48h: true, whatsapp24h: false, whatsapp2h: false } },
  { id: '2', dateKey: '2026-10-06', dayName: 'Martes', time: '10:00', durationMinutes: 210, clientName: 'Balayage experience', phone: '611222333', email: 'balayage@gmail.com', serviceCategory: '0.5 < MÉTODO', serviceSubcategory: 'RESERVADO Balayage (XL)', remindersStatus: { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false } },
  { id: '3', dateKey: '2026-10-08', dayName: 'Jueves', time: '10:00', durationMinutes: 60, clientName: 'Susi Cayuelas', phone: '633444555', email: 'susi@gmail.com', serviceCategory: '0.2 < CORTE', serviceSubcategory: 'RESERVADO Susi C.', remindersStatus: { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false } }
];


const normalizeOpeningHours = (config: BusinessConfig): BusinessConfig => {
  if(config.weeklyHours !== undefined)return config;
  // No reescribe los horarios escritos: solo añade la hora de apertura si el texto no contiene ninguna.
  const opening = (schedule: string, time: string) =>
    /\d{1,2}(?::\d{2}|h(?:\s*\d{2})?)/i.test(schedule) ? schedule : (schedule.trim() ? `${schedule.trim()} ${time}` : schedule);
  return { ...config,
    scheduleMonday: opening(config.scheduleMonday, '10:00'),
    scheduleTueWed: opening(config.scheduleTueWed, '10:00'),
    scheduleThuFri: opening(config.scheduleThuFri, '10:00'),
    scheduleSaturday: opening(config.scheduleSaturday, '09:00') };
};

const normalizeEmail = (value: unknown): string =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

const safeText = (value: unknown): string =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';

function readStoredValue(key: string, raw: string): any {
  // Conservar el original antes de normalizar o recuperar datos antiguos.
  try {
    const backupKey = key + '_original_before_access_fix';
    if (privateStorage.getItem(backupKey) === null) privateStorage.setItem(backupKey, raw);
  } catch { /* La falta de espacio no debe impedir leer los datos. */ }
  let value: any;
  try { value = JSON.parse(raw); } catch {
    return key === 'lst_business_config' ? {} : [];
  }
  if (key === 'lst_business_config') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const config: any = { ...INITIAL_BUSINESS_CONFIG, ...value };
    Object.entries(INITIAL_BUSINESS_CONFIG).forEach(([field, fallback]) => {
      if (typeof config[field] !== typeof fallback ||
          (typeof fallback === 'number' && !Number.isFinite(config[field]))) {
        config[field] = fallback;
      }
    });
    return normalizeOpeningHours(config);
  }
  if (!Array.isArray(value)) return [];
  const records = value.filter(item => item && typeof item === 'object' && !Array.isArray(item));
  if (key === 'lst_studio_clientes_ids') return records.map((item, index) => {
    const client = { ...item };
    ['registroId', 'nombre', 'apellidos', 'fechaNacimiento', 'telefono', 'email',
     'pinAcceso', 'diagnostico', 'ultimaVisita', 'proximaVisitaSugerida',
     'formulasAplicadas', 'dniCapilar', 'prescripcionCasa'].forEach(field => {
      client[field] = safeText(client[field]);
    });
    client.idNum = Number.isFinite(Number(item.idNum)) && Number(item.idNum) > 0 ? Number(item.idNum) : index + 1;
    client.pastVisits = Array.isArray(item.pastVisits) ? item.pastVisits
      .filter((visit: any) => visit && typeof visit === 'object')
      .map((visit: any) => ({ ...visit, date: safeText(visit.date), service: safeText(visit.service),
        stylist: safeText(visit.stylist), notes: safeText(visit.notes) })) : [];
    return client;
  });
  if (key === 'lst_studio_appointments') return records.map(item => ({
    ...item, id: safeText(item.id), dateKey: safeText(item.dateKey),
    dayName: safeText(item.dayName), time: safeText(item.time),
    clientName: safeText(item.clientName), phone: safeText(item.phone),
    email: safeText(item.email), serviceCategory: safeText(item.serviceCategory),
    serviceSubcategory: safeText(item.serviceSubcategory),
    remindersStatus: { email48h: false, whatsapp48h: false, whatsapp24h: false,
      whatsapp2h: false, ...(item.remindersStatus || {}) }
  }));
  if (key === 'lst_master_catalog') return records.map(category => ({
    ...category, id: safeText(category.id), code: safeText(category.code),
    title: safeText(category.title), portalTitle: safeText(category.portalTitle), slogan: safeText(category.slogan),
    subservices: (Array.isArray(category.subservices) ? category.subservices : [])
      .filter((sub: any) => sub && typeof sub === 'object').map((sub: any) => ({
        ...sub, id: safeText(sub.id), name: safeText(sub.name), bookingName: safeText(sub.bookingName),
        slogan: safeText(sub.slogan), description: safeText(sub.description), duration: safeText(sub.duration),
        price: safeText(sub.price),
        variants: (Array.isArray(sub.variants) ? sub.variants : [])
          .filter((variant: any) => variant && typeof variant === 'object')
          .map((variant: any) => ({ ...variant, id: safeText(variant.id),
            name: safeText(variant.name), price: safeText(variant.price),
            duration: safeText(variant.duration) }))
      }))
  }));
  return records;
}

const AGENDA_SWATCHES = [
  { id: 'champagne', label: 'Champán', panel: '#322A25', soft: '#3E342C', border: '#3A312A' },
  { id: 'sage', label: 'Salvia', panel: '#C2CDBD', soft: '#D6DECE', border: '#9DAD93' },
  { id: 'terracotta', label: 'Terracota', panel: '#D9A98A', soft: '#E8C4A8', border: '#C08B65' },
  { id: 'blush', label: 'Rosa tostado', panel: '#DCB4A4', soft: '#EBCFC3', border: '#C69785' },
  { id: 'stone', label: 'Piedra', panel: '#CFC8BC', soft: '#E0DAD0', border: '#B0A899' },
] as const;

class PortalErrorBoundary extends React.Component<
  { children: React.ReactNode }, { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Error en el portal de L’Studio Ana:', error, info.componentStack);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main style={{ minHeight: '100vh', background: '#29231F', color: '#FFF8EE',
      display: 'grid', placeContent: 'center', padding: '24px', textAlign: 'center' }}>
      <h1 style={{ fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', color: '#C99E52' }}>L’Studio Ana</h1>
      <p>No hemos podido abrir el portal. Tus datos guardados se conservan.</p>
      <button type="button" onClick={() => window.location.reload()}
        style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', border: 0, padding: '14px', cursor: 'pointer' }}>
        Volver al acceso
      </button>
    </main>;
  }
}

function ClientAppointmentDetail({title,date,time,status,services,promotion,canModify,policy,onChange,onCancel,onClose}: {
  title:string;date:string;time:string;status:string;services:React.ReactNode;promotion:React.ReactNode;
  canModify:boolean;policy:React.ReactNode;onChange:()=>void;onCancel:()=>void;onClose:()=>void;
}) {
  const dialog=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
    dialog.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return()=>{document.body.style.overflow=overflow;previous?.focus();};
  },[]);
  return <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="client-appointment-title"
    onKeyDown={event=>{
      if(event.key==='Escape'){event.stopPropagation();onClose();}
      if(event.key==='Tab'){
        const items=Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')||[]);
        const first=items[0],last=items[items.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    }}
    style={{background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:16,padding:22,maxWidth:480,width:'100%',boxSizing:'border-box',maxHeight:'85dvh',overflowY:'auto',display:'flex',flexDirection:'column',gap:16}}>
    <header style={{display:'flex',gap:12,justifyContent:'space-between',alignItems:'start'}}>
      <div><p style={{color:'#E4C687',fontSize:10,letterSpacing:2,margin:'0 0 8px'}}>L’STUDIO ANA</p>
        <h3 id="client-appointment-title" style={{fontSize:23,fontWeight:400,fontFamily:'Georgia,serif',margin:0}}>{title}</h3></div>
      <button type="button" aria-label="Cerrar detalle de mi cita" onClick={onClose} style={{background:'transparent',border:'1px solid #655039',borderRadius:8,color:'#FFF8EE',minWidth:44,minHeight:44,cursor:'pointer'}}>✕</button>
    </header>
    <div style={{background:'#29231F',borderRadius:10,padding:16}}>
      <p style={{fontSize:18,margin:'0 0 8px',color:'#E4C687'}}>{date} · {time}</p>
      <span style={{fontSize:12,color:'#E0E8D9'}}>{status}</span>
    </div>
    {promotion}
    <section aria-label="Servicios de mi cita"><h4 style={{fontSize:13,color:'#E4C687',margin:'0 0 10px'}}>Servicios reservados</h4>{services}</section>
    {canModify?<>
      <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6,margin:0}}>Puedes cambiar el día o la hora y cancelar con un mínimo de 24 horas de antelación.</p>
      <button type="button" onClick={onChange} style={{background:'#D2B17B',color:'#29231F',border:0,borderRadius:8,padding:12,minHeight:44,fontWeight:600,cursor:'pointer'}}>Cambiar día u hora</button>
      <button type="button" onClick={onCancel} style={{background:'transparent',color:'#FFC4B5',border:'1px solid #A76C5F',borderRadius:8,padding:12,minHeight:44,cursor:'pointer'}}>Cancelar cita</button>
    </>:policy}
  </div>;
}


const LazyClientAccessStats=React.lazy(()=>import('./ClientAccessStats'));
export function AppUsageStats(){return <React.Suspense fallback={<p style={{color:'#D6CBB8',fontSize:13}}>Preparando uso de la app…</p>}><LazyClientAccessStats/></React.Suspense>;}

function AppointmentArrivalTools({id,onCancel}:{id:string;onCancel:()=>void}){
  type State={id:string;now:string;startsAt:string;endsAt:string;arrivedAt:string|null;adaptedAt:string|null;enabled:boolean;confirmed:boolean;statuses:Record<string,number>};
  const [data,setData]=useState<State|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[,setTick]=useState(0),[confirmAdapt,setConfirmAdapt]=useState(false);
  const mounted=useRef(false),lock=useRef(false),offset=useRef(0);
  const request=async(operation:'state'|'arrived'|'adapted'|'enabled'='state',enabled?:boolean)=>{
    if(lock.current)return;lock.current=true;setBusy(true);setError('');
    const token=studioApi.currentToken();
    try{
      if(!token||studioApi.storedRole()!=='admin')throw new Error('Entra en la intranet para gestionar la llegada.');
      const response=await fetch(String(import.meta.env.VITE_SUPABASE_URL||'')+'/functions/v1/studio-api/appointment-arrival',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY||''),Authorization:'Bearer '+token},
        body:JSON.stringify({id,operation,...(operation==='enabled'?{enabled}:{})}),signal:AbortSignal.timeout(15000),cache:'no-store',
      });
      const result=await response.json();
      if(!response.ok||result.ok!==true||result.id!==id||!Number.isFinite(Date.parse(result.now))||!Number.isFinite(Date.parse(result.startsAt))||!Number.isFinite(Date.parse(result.endsAt)))throw new Error(result.error||'No se pudo confirmar el estado de la llegada.');
      if(mounted.current&&studioApi.currentToken()===token&&studioApi.storedRole()==='admin'){
        offset.current=Date.parse(result.now)-Date.now();setData(result);setConfirmAdapt(false);
      }
    }catch(value){if(mounted.current)setError((value as Error)?.message||'No se pudo guardar. Pulsa Actualizar estado antes de reintentar.');}
    finally{lock.current=false;if(mounted.current)setBusy(false);}
  };
  useEffect(()=>{mounted.current=true;void request();const timer=setInterval(()=>setTick(n=>n+1),30000);return()=>{mounted.current=false;clearInterval(timer);};},[id]);
  const now=Date.now()+offset.current,late=!!data&&now>=Date.parse(data.startsAt)+15*60000,
    open=!!data&&data.confirmed&&now<Date.parse(data.endsAt),canArrive=open&&now>=Date.parse(data!.startsAt)-2*3600000;
  return <section aria-label="Llegada y cortesía" className="lst-arrival-compact" style={{padding:10,border:'1px solid #8C6A4B',borderRadius:8,margin:0,color:'#FFF8EE'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
      <strong style={{fontSize:12,color:'#E4C687'}}>Llegada de la persona</strong>
      {data&&!data.arrivedAt&&canArrive&&<button type="button" disabled={busy} onClick={()=>void request('arrived')} style={{minHeight:44,padding:'9px 12px',background:'#C99E52',color:'#29231F',border:0,borderRadius:6,fontWeight:600,fontSize:12}}>Llegada registrada</button>}
    </div>
    {data&&<>
      <p style={{fontSize:12,margin:'5px 0',color:'#D6CBB8'}}>{data.arrivedAt?'Llegada registrada · '+new Date(data.arrivedAt).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}):'Llegada sin registrar'}</p>
      <details className="lst-arrival-options" open={open&&late&&!data.adaptedAt&&(!data.arrivedAt||Date.parse(data.arrivedAt)>=Date.parse(data.startsAt)+15*60000)}><summary>Aviso y cortesía</summary><div>
        <button type="button" disabled={busy} onClick={()=>void request()} style={{minHeight:44,padding:8,background:'transparent',color:'#E4C687',border:'1px solid #8C6A4B',borderRadius:6}}>{busy?'Consultando…':'Actualizar estado'}</button>
      {!data.arrivedAt&&data.confirmed&&<label style={{display:'flex',gap:8,alignItems:'center',fontSize:12}}><input type="checkbox" disabled={busy} checked={data.enabled} onChange={event=>void request('enabled',event.target.checked)}/>Aviso push si no llega: a partir de los 10 minutos</label>}
      <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6}}>{(data.statuses.sent||0)>0?'Aviso enviado a '+data.statuses.sent+' dispositivo(s).':(data.statuses.sending||0)>0?'Aviso en proceso de envío.':(data.statuses.failed||0)>0?'Hay un envío pendiente de revisión.':(data.statuses.scheduled||0)>0?'Aviso programado para '+data.statuses.scheduled+' dispositivo(s).':data.arrivedAt?'Aviso de retraso anulado al registrar la llegada.':!data.enabled?'Aviso desactivado para esta cita.':!data.confirmed?'El aviso solo se programa para citas confirmadas.':(data.statuses.skipped||0)>0?'Aviso anulado o fuera de plazo.':'Sin dispositivos programados. La persona necesita tener las notificaciones activadas.'}</p>
      {!data.arrivedAt&&data.confirmed&&!canArrive&&<p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6}}>{now>=Date.parse(data.endsAt)?'El horario previsto de esta cita ya ha terminado. La llegada se registra antes de su hora de finalización.':'El botón «Llegada registrada» estará disponible desde dos horas antes de la cita.'}</p>}

      {open&&late&&!data.adaptedAt&&(!data.arrivedAt||Date.parse(data.arrivedAt)>=Date.parse(data.startsAt)+15*60000)&&<div style={{marginTop:12,padding:12,border:'1px solid #C99E52',borderRadius:7}}>
        <p style={{fontSize:13,lineHeight:1.6,marginTop:0}}>Han pasado los 15 minutos de cortesía. Decide si puedes atenderla manteniendo la finalización prevista a las {new Date(data.endsAt).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'})} o si debes cancelar.</p>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" disabled={busy} onClick={()=>setConfirmAdapt(true)} style={{minHeight:44,padding:10,borderRadius:6}}>Atender con el tiempo restante</button><button type="button" disabled={busy} onClick={onCancel} style={{minHeight:44,padding:10,borderRadius:6}}>Cancelar por retraso</button></div>
        {confirmAdapt&&<div role="alert" style={{marginTop:12,fontSize:12}}><p>Confirma que el servicio puede adaptarse al tiempo restante. La hora final y el precio reservado se mantienen; revisa manualmente el precio si corresponde.</p><button type="button" disabled={busy} onClick={()=>void request('adapted')} style={{minHeight:44}}>Confirmar atención adaptada</button><button type="button" disabled={busy} onClick={()=>setConfirmAdapt(false)} style={{minHeight:44,marginLeft:8}}>Volver</button></div>}
      </div>}
      {data.adaptedAt&&<p style={{fontSize:12,color:'#E4C687'}}>Atención adaptada registrada. Se mantiene la hora de finalización prevista.</p>}
      </div></details>
    </>}
    {!data&&<button type="button" disabled={busy} onClick={()=>void request()} style={{minHeight:44,fontSize:12}}>{busy?'Consultando…':'Reintentar'}</button>}
    {error&&<p role="alert" style={{color:'#FFB4A9',fontSize:12}}>{error}</p>}
  </section>;
}

export default function App() {
  return <TimeClockEntry><SocialBookingEntry><PrivateSessionGate><PortalErrorBoundary><StudioApp /></PortalErrorBoundary></PrivateSessionGate></SocialBookingEntry></TimeClockEntry>;
}

const categoryLocaleKey = (title: string) => title.normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const catalogCategoryLabels: Record<string, string> = {
  DIAGNOSTICOASESORIA: 'categoryDiagnosis', VISAGISMODIAGNOSTICO: 'categoryDiagnosis',
  CORTESLSTUDIO: 'categoryCuts', VISAGISMOCORTE: 'categoryCuts',
  STYLINGACABADO: 'categoryStyling', STYLYNGACABADO: 'categoryStyling',
  COLORATELIER: 'categoryColor', COLORCOLLECTIONLSTUDIO: 'categoryColor', COLORLSTUDIOCOLLECTION: 'categoryColor',
  METODODEAUTORILUMINACION: 'categoryBlond', MECHASBLONDCOLLECTIONLSTUDIO: 'categoryBlond', MECHASLSTUDIOBLONDCOLLECTION: 'categoryBlond',
  SALUDCAPILARRECONSTRUCCION: 'categoryHealth',
  TEXTURAMOLDEADOORGANICO: 'categoryTexture',
  GROOMINGMAN: 'categoryMen',
  ADDONSCOMPLEMENTOS: 'categoryExtras',
};

const catalogCategorySlogans: Record<string, string> = {
  ANTESDECAMBIARTUCABELLOVAMOSACONOCERLO: 'categorySloganDiagnosis',
  TUCOLORDESIEMPRENOTIENEPORQUESERPARASIEMPRE: 'categorySloganColor',
  NOESSERRUBIAESSERESARUBIA: 'categorySloganBlond',
  TUPELOTIENEPLANESYPIENSADESTACAR: 'categorySloganStyling',
};

function localizedCategoryTitle(category: CatalogCategory, language: string, t: (key: string) => string) {
  const portalTitle = category.portalTitle?.trim();
  const original = portalTitle || category.title;
  const custom = category.translations?.[language]?.title?.trim();
  if (custom) return custom;
  if (language === 'es') return original;
  const key = catalogCategoryLabels[categoryLocaleKey(original)] || catalogCategoryLabels[categoryLocaleKey(category.title)];
  return key ? t(key) : original;
}

function localizedCategorySlogan(category: CatalogCategory, language: string, t: (key: string) => string) {
  const custom = category.translations?.[language]?.slogan?.trim();
  if (custom) return custom;
  const original = category.slogan?.trim() || '';
  if (language === 'es') return original;
  const key = catalogCategorySlogans[categoryLocaleKey(original)];
  return key ? t(key) : original;
}

function StudioApp() {
  const [consultationMode,setConsultationMode]=useState(offlineConsultation);
  useEffect(()=>{const changed=()=>setConsultationMode(offlineConsultation());window.addEventListener(OFFLINE_EVENT,changed);return()=>window.removeEventListener(OFFLINE_EVENT,changed);},[]);
  const [currentScreen, setCurrentScreen] = useState<'clientPin' | 'clientRegistration' | 'clientPortal' | 'myAppointmentsPage' | 'catalogBooking' | 'categoryScreen' | 'serviceDetail' | 'visualAgenda' | 'clientHistoryPage' | 'adminLogin' | 'adminPanel' | 'clientVouchersPage'>('clientPin');
  
  const [socialBookingPending,setSocialBookingPending]=useState(()=>new URLSearchParams(window.location.search).get('iniciarReserva')==='1');
  useAppAudience(currentScreen);
  const [currentLang, setCurrentLang] = useState<string>(() => { const saved = privateStorage.getItem('lst_portal_language'); return saved && portalLanguageCodes.includes(saved) ? saved : 'es'; });
  const {translations:TRANSLATIONS,languageError,retryLanguage}=usePortalTranslations(currentLang);
  useEffect(() => { privateStorage.setItem('lst_portal_language', currentLang); }, [currentLang]);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const portalLocale = ({ es: 'es-ES', en: 'en-GB', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT', de: 'de-DE', nl: 'nl-NL', pl: 'pl-PL', cs: 'cs-CZ', nb: 'nb-NO', sv: 'sv-SE', ar: 'ar-MA' } as Record<string, string>)[currentLang] || 'es-ES';
  const t = (key: string) => TRANSLATIONS[currentScreen === 'adminPanel' || currentScreen === 'adminLogin' ? 'es' : currentLang]?.[key] || TRANSLATIONS['es'][key] || key;
  const localActionError = (error: unknown, fallback: string, key = portalActionErrorKey(error, fallback)) => {
    if ((currentLang === 'es' && key === fallback) || currentScreen === 'adminPanel' || currentScreen === 'adminLogin') {
      const message = typeof error === 'string' ? error : error instanceof Error ? error.message : '';
      if (message) return message;
    }
    return t(key);
  };
  const tf = (key: string, values: Record<string, string | number | undefined>) => t(key).replace(/\{(\w+)\}/g, (token, name: string) => values[name] === undefined ? token : String(values[name]));
  const [recoveryToken,setRecoveryToken]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('recuperar')||'');
  const [recoveryOpen,setRecoveryOpen]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).has('recuperar'));
  useEffect(()=>{
    const fragment=new URLSearchParams(window.location.hash.slice(1));
    if(!fragment.has('recuperar'))return;
    fragment.delete('recuperar');
    window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search+(fragment.toString()?'#'+fragment.toString():''));
  },[]);
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<boolean>(false);
  const [currentClientRecord, setCurrentClientRecord] = useState<ClientRecord | null>(null);
  const [regNombre, setRegNombre] = useState("");
  const [regApellidos, setRegApellidos] = useState("");
  const [regNacimiento, setRegNacimiento] = useState("");
  const [regTelefono, setRegTelefono] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPin, setRegPin] = useState("");
  const [previewServiceId, setPreviewServiceId] = useState<string | null>(null);
  const [previewVariantId, setPreviewVariantId] = useState<string>('');
  const [selectedServicesToBook, setSelectedServicesToBook] = useState<{ sub: SubService; variant: ServiceVariant | null }[]>([]);
  const [repeatPortalDraft,setRepeatPortalDraft]=useState<RepeatPortalDraft|null>(null);
  const [repeatPortalNotice,setRepeatPortalNotice]=useState('');
  const [selectedProfessionalId, setSelectedProfessionalId] = useState<string | null>(null);
  const [detailAddonTab, setDetailAddonTab] = useState<'styling' | 'cut' | 'toner'>('styling');
  const [viewServiceDetail, setViewServiceDetail] = useState<{ cat: CatalogCategory; sub: SubService } | null>(null);
  const [activeCatalogTab, setActiveCatalogTab] = useState<string>('');
  const carouselScrollerRef = useRef<HTMLDivElement | null>(null);
  const carouselPosRef = useRef<Record<string, number>>({});
  const scrollCarousel = (dir: number) => {
    const el = carouselScrollerRef.current;
    if (!el) return;
    const card = el.querySelector('.lst-c-card') as HTMLElement | null;
    const step = card ? card.offsetWidth + 14 : 260;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [expandedSubDetails, setExpandedSubDetails] = useState<{ [key: string]: boolean }>({});
  const [expandedCategories, setExpandedCategories] = useState<{ [key: string]: boolean }>({});
  const [bookingClientNote,setBookingClientNote]=useState('');
  useEffect(()=>{setBookingClientNote('');},[currentClientRecord?.serverId||currentClientRecord?.email||'']);
  const [selectedVisualTime, setSelectedVisualTime] = useState<string>('');
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);
  const [selectedPromotionOrigin, setSelectedPromotionOrigin] = useState<{ id: string; title: string } | null>(null);
  const [selectedPromotionId, setSelectedPromotionId] = useState<string | null>(null);
  const [selectedVoucherId,setSelectedVoucherId]=useState<string|null>(null);
  const [visualBookingBusy, setVisualBookingBusy] = useState(false);
  const [visualBookingError, setVisualBookingError] = useState('');
  const visualBookingBusyRef = useRef(false);
  const visualBookingAttemptRef = useRef<{ signature: string; draft: Appointment } | null>(null);
  // lst-portal-booking-recovery-v1
  const [portalSendMarker,setPortalSendMarker]=useState<PortalSendMarker|null>(null);
  const [portalSendChecking,setPortalSendChecking]=useState(false);
  const [portalSendMessage,setPortalSendMessage]=useState('');
  const portalSendCheckLock=useRef(false);
  useEffect(()=>{
    let live=true;setPortalSendMarker(null);setPortalSendMessage('');
    const clientId=currentClientRecord?.serverId;
    if(clientId&&studioApi.storedRole()==='client')void portalSendKey(clientId).then(key=>{if(live)setPortalSendMarker(readPortalSend(key));}).catch(()=>{});
    return()=>{live=false;};
  },[currentClientRecord?.serverId]);


  const [editProximaVisita, setEditProximaVisita] = useState("");
  const [editFormulas, setEditFormulas] = useState("");
  const [editMsg, setEditMsg] = useState<string | null>(null);
  const [clientWishText, setClientWishText] = useState("");
  const [aiRecommendation, setAiRecommendation] = useState<AdvisorResult | null>(null);
  const [advisorBusy,setAdvisorBusy]=useState(false);
  const advisorRequest=useRef(0);
  useEffect(()=>()=>{advisorRequest.current++;},[]);
  const [logoClicks, setLogoClicks] = useState<number>(0);
  const [adminPin, setAdminPin] = useState<string>("");
  const [adminLoginBusy, setAdminLoginBusy] = useState(false);
  const [adminLoginMessage, setAdminLoginMessage] = useState('');
  const [adminError, setAdminError] = useState<boolean>(false);
  const [adminTab, setAdminTab] = useState<'agenda' | 'config' | 'catalog' | 'clients' | 'detractors' | 'crm' | 'demands' | 'holidays' | 'news' | 'vouchers' | 'club' | 'cash' | 'products' | 'shop'>('agenda');
  const [configSubTab, setConfigSubTab] = useState<'marca' | 'general' | 'schedule' | 'reservas' | 'anticipada' | 'avisos' | 'backup' | 'precios' | 'empleados' | 'enlaces' | 'fichajes' | 'holidays' | 'maintenance' | 'control'>('marca');
  const [adminCatalogStatus, setAdminCatalogStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [adminCatalogSearch, setAdminCatalogSearch] = useState('');
  const normalizeCatalogSearch = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const [catalogSavedMsg, setCatalogSavedMsg] = useState<string | null>(null);
  const [catalogEditorId, setCatalogEditorId] = useState<string | null>(null);
  const [catalogEditorTab, setCatalogEditorTab] = useState<'data' | 'options' | 'booking' | 'languages'>('data');

  const [enableOutOfHours, setEnableOutOfHours] = useState<boolean>(false);
  const [enableDoubleBooking, setEnableDoubleBooking] = useState<boolean>(false);
  
  // NUEVO ESTADO: VISTA DE AGENDA MAESTRA ('week' | 'day')
  const [agendaViewMode, setAgendaViewMode] = useState<'week' | 'day'>(() => window.matchMedia('(max-width: 700px)').matches ? 'day' : 'week');
  const [agendaSwatch, setAgendaSwatch] = useState<'champagne' | 'sage' | 'terracotta' | 'blush' | 'stone'>('champagne');
  const agendaLayoutRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = agendaLayoutRef.current;
    if (!root) return;
    const target = AGENDA_SWATCHES.find(s => s.id === agendaSwatch) ?? AGENDA_SWATCHES[0];
    const toRgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; };
    const map = new Map<string, string>();
    for (const p of AGENDA_SWATCHES) {
      map.set(toRgb(p.panel), toRgb(target.panel));
      map.set(toRgb(p.soft), toRgb(target.soft));
      map.set(toRgb(p.border), toRgb(target.border));
    }
    const tint = () => {
      for (const el of Array.from(root.querySelectorAll<HTMLElement>('*'))) {
        const bg = el.style.backgroundColor;
        if (bg && map.has(bg)) el.style.backgroundColor = map.get(bg)!;
        const bc = el.style.borderColor;
        if (bc && map.has(bc)) el.style.borderColor = map.get(bc)!;
      }
    };
    tint();
    const observer = new MutationObserver(tint);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [agendaSwatch]);
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [agendaSidePanel, setAgendaSidePanel] = useState<'day' | 'pending' | null>(null);
  const [pendingPanelFilter, setPendingPanelFilter] = useState<'all' | 'approval' | 'payment'>('all');
  const [returnToAppointmentId, setReturnToAppointmentId] = useState<string | null>(null);

  const [agendaExpanded, setAgendaExpanded] = useState(false);
  const [compactAgenda, setCompactAgenda] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setCompactAgenda(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  // lst-agenda-pantalla-v1 — una única altura para la rejilla, el arrastre y el ajuste de duración.
  // lst-agenda-fija-lateral-v2
  // lst-agenda-fixed-v3
  // lst-agenda-normal-15-v1: nueva preferencia, normal por defecto; no recuperar el modo fijo anterior.
  const [agendaDensity,setAgendaDensity]=useState<'fit'|'compact'|'normal'|'large'>(()=>{try{const v=localStorage.getItem('lst-agenda-normal-15-v1');return v==='compact'||v==='large'||v==='normal'?v:'normal';}catch{return 'normal';}});
  useEffect(()=>{try{localStorage.setItem('lst-agenda-normal-15-v1',agendaDensity==='fit'?'normal':agendaDensity);}catch{}},[agendaDensity]);
  const [,setAgendaFitRow]=useState(12);
  const agendaRowHeight = compactAgenda ? 44 : agendaDensity==='compact' ? 23 : agendaDensity==='large' ? 40 : 30;

  const [agendaNow, setAgendaNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setAgendaNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const appointmentSearchQuery = appointmentSearch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  
  const [googleCalendarSyncActive, setGoogleCalendarSyncActive] = useState<boolean>(true);
  const [googleCalendarConnected, setGoogleCalendarConnected] = useState<boolean>(true);
  const [bizConfig, setBizConfig] = useState<BusinessConfig>(() => {
    const saved = privateStorage.getItem('lst_business_config');
    return saved ? { ...INITIAL_BUSINESS_CONFIG, ...readStoredValue('lst_business_config', saved) } : INITIAL_BUSINESS_CONFIG;
  });
  const brandLogoSrc = bizConfig.brandLogoUrl || DEFAULT_BRAND_LOGO;
  const headerLogoSrc = bizConfig.headerLogoUrl || DEFAULT_HEADER_LOGO;
  const [logoUploadBusy, setLogoUploadBusy] = useState<'brandLogoUrl' | 'headerLogoUrl' | null>(null);
  const logoUploadRef = useRef(false);
  const [logoUploadMessage, setLogoUploadMessage] = useState('');
  const fallbackBrandLogo = (event: React.SyntheticEvent<HTMLImageElement>) => { if (!event.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO)) event.currentTarget.src = DEFAULT_BRAND_LOGO; };
  const fallbackHeaderLogo = (event: React.SyntheticEvent<HTMLImageElement>) => { if (!event.currentTarget.src.endsWith(DEFAULT_HEADER_LOGO)) event.currentTarget.src = DEFAULT_HEADER_LOGO; };
  useEffect(() => {
    if (!studioApi.serverConfigured) return;
    let cancelled = false;
    const initialBrandLogo = bizConfig.brandLogoUrl;
    const initialHeaderLogo = bizConfig.headerLogoUrl;
    void statusWithTimeout(studioApi.fetchPublicBranding()).then(branding => {
      if (cancelled) return;
      setBizConfig(previous => previous.brandLogoUrl !== initialBrandLogo || previous.headerLogoUrl !== initialHeaderLogo ? previous : ({ ...previous, brandLogoUrl: branding.brandLogoUrl || undefined, headerLogoUrl: branding.headerLogoUrl || undefined }));
    }).catch(() => { /* Saved/default logos remain available if the connection fails. */ });
    return () => { cancelled = true; };
  }, []);
  const uploadStudioLogo = async (key: 'brandLogoUrl' | 'headerLogoUrl', file: File) => {
    if (logoUploadRef.current) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setLogoUploadMessage('Elige una imagen PNG, JPG o WebP.'); return; }
    if (file.size > 12 * 1024 * 1024) { setLogoUploadMessage('La imagen original debe pesar menos de 12 MB.'); return; }
    const token = studioApi.currentToken();
    if (!token || studioApi.storedRole() !== 'admin' || !studioApi.serverConfigured) { setLogoUploadMessage('Inicia sesión en la intranet para subir el logo.'); return; }
    logoUploadRef.current = true; setLogoUploadBusy(key); setLogoUploadMessage('Optimizando y subiendo el logo…');
    let objectUrl = '';
    try {
      objectUrl = URL.createObjectURL(file);
      const image = new Image();
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('No se pudo leer esta imagen.')); image.src = objectUrl; });
      if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 30000000) throw new Error('La imagen tiene demasiada resolución. Usa una versión más pequeña.');
      const scale = Math.min(1, 1024 / image.naturalWidth, 1024 / image.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d'); if (!context) throw new Error('El navegador no puede preparar la imagen.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('No se pudo optimizar la imagen.')), 'image/webp', 0.92));
      if (blob.size > 1024 * 1024) throw new Error('El logo sigue pesando más de 1 MB. Elige una imagen más sencilla.');
      const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('No se pudo preparar la subida.')); reader.readAsDataURL(blob); });
      const uploaded = await studioApi.uploadServiceImage(token, dataUrl);
      if (!uploaded.url) throw new Error('No se recibió el enlace del logo.');
      setTempConfig(previous => ({ ...previous, [key]: uploaded.url }));
      setLogoUploadMessage(`Logo preparado (${Math.ceil(blob.size / 1024)} KB). Pulsa Guardar cambios para publicarlo.`);
    } catch (error) { setLogoUploadMessage(error instanceof Error ? error.message : 'No se pudo subir el logo.'); }
    finally { if (objectUrl) URL.revokeObjectURL(objectUrl); logoUploadRef.current = false; setLogoUploadBusy(null); }
  };
  const [reservationPolicyOpen, setReservationPolicyOpen] = useState(false);
  const [reservationPolicyChecked, setReservationPolicyChecked] = useState(false);
  const [acceptedSaturdayPolicy, setAcceptedSaturdayPolicy] = useState('');
  const reservationPolicyDialog = useRef<HTMLDialogElement>(null);
  const portalDateInputRef = useRef<HTMLInputElement>(null);
  const bookingDateTouchedRef=useRef(false);
  const [bookingDate, setBookingDate] = useState<Date>(() => { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() + Math.max(0,Math.floor(Number(bizConfig.minAdvanceDays)||0))); return date; });
  // The server configuration can arrive after useState has used the fallback settings.
  // Refresh automatic dates on entry too, but keep every date chosen by the client.
  useEffect(()=>{
    if(bookingDateTouchedRef.current)return;
    const date=new Date();date.setHours(12,0,0,0);
    date.setDate(date.getDate()+Math.max(0,Math.floor(Number(bizConfig.minAdvanceDays)||0)));
    if(bookingDate.getFullYear()!==date.getFullYear()||bookingDate.getMonth()!==date.getMonth()||bookingDate.getDate()!==date.getDate()){
      setBookingDate(date);setSelectedVisualTime('');
    }
  },[bizConfig.minAdvanceDays,currentScreen]);

  const [tempConfig, setTempConfigState] = useState<BusinessConfig>(() => structuredClone(bizConfig));
  const [employeePhotoBusy, setEmployeePhotoBusy] = useState<string | null>(null);
  const employeePhotoBusyRef = useRef(false);
  // lst-portal-price-policy-v1: never trust cached or default prices in the portal.
  // lst-portal-low-egress-v1: hidden prices use a slower foreground-only check.
  const [portalPricePolicy, setPortalPricePolicy] = useState<{screen: string; visible: boolean} | null>(null);
  const portalShowsPrices = portalPricePolicy?.screen === currentScreen && portalPricePolicy.visible === true;
  useEffect(() => {
    if (!studioApi.serverConfigured || currentScreen === 'adminPanel' || currentScreen === 'adminLogin') return;
    let disposed = false;
    let generation = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const eligible = () => !disposed && document.visibilityState !== 'hidden' && navigator.onLine;
    const stop = () => { clearTimeout(timer); timer = undefined; };
    const hide = () => { stop(); generation++; if (!disposed) setPortalPricePolicy(null); };
    const schedule = (delay: number) => {
      stop();
      if (eligible()) timer = setTimeout(refresh, delay);
    };
    const refresh = () => {
      stop();
      if (!eligible()) { hide(); return; }
      const request = ++generation;
      void statusWithTimeout(studioApi.fetchPublicBranding()).then(result => {
        if (disposed || request !== generation) return;
        if (!eligible()) { hide(); return; }
        const visible = result.showPrices === true;
        setPortalPricePolicy({screen: currentScreen, visible});
        schedule(visible ? 30000 : 120000);
      }).catch(() => {
        if (disposed || request !== generation) return;
        hide();
        schedule(30000);
      });
    };
    const resume = () => { hide(); schedule(150); };
    const visibility = () => { if (eligible()) resume(); else hide(); };
    refresh();
    window.addEventListener('focus', resume);
    window.addEventListener('online', resume);
    window.addEventListener('offline', hide);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true; generation++; stop();
      window.removeEventListener('focus', resume);
      window.removeEventListener('online', resume);
      window.removeEventListener('offline', hide);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [currentScreen]);
  const [professionalsLoading, setProfessionalsLoading] = useState(false);
  const [professionalsError, setProfessionalsError] = useState('');
  const [professionalsReload, setProfessionalsReload] = useState(0);
  const activeEmployees = (bizConfig.employees || []).filter(e => e.status === 'active' && e.name.trim());

  // Fetch independently of saved sessions whenever the booking agenda opens.
  useEffect(() => {
    if (currentScreen !== 'visualAgenda' || !studioApi.serverConfigured) return;
    let cancelled = false;
    setProfessionalsLoading(true);
    setProfessionalsError('');
    void statusWithTimeout(studioApi.fetchPublicProfessionals<{ employees?: StudioEmployee[] }>())
      .then(data => {
        if (cancelled) return;
        if (!Array.isArray(data.employees)) throw new Error('missing employees');
        const employees = data.employees.filter(employee =>
          employee && typeof employee.id === 'string' &&
          typeof employee.name === 'string' && employee.name.trim() && employee.status === 'active');
        setBizConfig(previous => {
          const next = { ...previous, employees };
          bizConfigRef.current = next;
          return next;
        });
        setSelectedProfessionalId(previous => employees.some(employee => employee.id === previous)
          ? previous : employees.length === 1 ? employees[0].id : null);
      })
      .catch(() => {
        if (!cancelled) setProfessionalsError('No hemos podido consultar los profesionales. Pulsa Reintentar.');
      })
      .finally(() => { if (!cancelled) setProfessionalsLoading(false); });
    return () => { cancelled = true; };
  }, [currentScreen, professionalsReload]);
  useEffect(() => {
    if (activeEmployees.length === 1) setSelectedProfessionalId(activeEmployees[0].id);
    else if (activeEmployees.length === 0) setSelectedProfessionalId(null);
  }, [activeEmployees.length]);
  const catalogLanguage = currentScreen === 'adminPanel' || currentScreen === 'adminLogin' ? 'es' : currentLang;
  const catalogUi = (key: Parameters<typeof catalogLabel>[1]) => catalogLabel(catalogLanguage, key);
  const clientPrice = (price: string | undefined) => portalShowsPrices ? catalogPrice(price || '', catalogLanguage) : '';
  const updateEmployee = (id: string, patch: Partial<StudioEmployee>) => setTempConfig(previous => ({ ...previous, employees: (previous.employees || []).map(employee => employee.id === id ? { ...employee, ...patch } : employee) }));
  const uploadEmployeePhoto = async (id: string, file?: File) => {
    if (!file || employeePhotoBusyRef.current) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) { alert('Elige una foto JPG, PNG o WebP de hasta 8 MB.'); return; }
    const token = studioApi.currentToken();
    if (!token || studioApi.storedRole() !== 'admin') { alert('Inicia sesión como administradora para subir la foto.'); return; }
    employeePhotoBusyRef.current = true; setEmployeePhotoBusy(id);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('No se pudo leer la imagen.')); reader.readAsDataURL(file); });
      const uploaded = await studioApi.uploadServiceImage(token, dataUrl);
      updateEmployee(id, { photo: uploaded.url });
    } catch (error) { alert(error instanceof Error ? error.message : 'No se pudo subir la foto.'); }
    finally { employeePhotoBusyRef.current = false; setEmployeePhotoBusy(null); }
  };
  const configDraftRef = useRef(tempConfig);
  const configBaselineRef = useRef(structuredClone(bizConfig));
  const configSavingRef = useRef(false);
  const configEqual = (left: unknown, right: unknown): boolean => {
    const canonical = (value: any): any => Array.isArray(value) ? value.map(canonical)
      : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
    return JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
  };
  const setTempConfig: React.Dispatch<React.SetStateAction<BusinessConfig>> = update => {
    const next = typeof update === 'function' ? update(configDraftRef.current) : update;
    configDraftRef.current = structuredClone(next);
    setTempConfigState(configDraftRef.current);
    setSaveState('idle');
    setSaveErrorMsg(null);
    setSavedMsg(null);
  };
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveErrorMsg, setSaveErrorMsg] = useState<string | null>(null);

  const bizConfigRef = useRef(bizConfig);
  useEffect(() => {
    bizConfigRef.current = bizConfig;
  }, [bizConfig]);

  // CATÁLOGO UNIFICADO Y SINCRONIZADO EN TIEMPO REAL
  const [catalog, setCatalog] = useState<CatalogCategory[]>(() => {
    const saved = privateStorage.getItem('lst_master_catalog');
    const parsed = saved ? readStoredValue('lst_master_catalog', saved) : INITIAL_CATALOG;
    // Añadir fotos iniciales solo a servicios sin foto propia guardada.
    return parsed.map((category: CatalogCategory) => ({
      ...category,
      subservices: category.subservices.map(sub => {
        const seed = SERVICE_AI_IMAGES[sub.id];
        if (!seed) return withConsultationPhoto(sub);
        return withConsultationPhoto({
          ...seed,
          ...sub,
          imageIsAiPlaceholder: sub.imageUrl && sub.imageUrl !== seed.imageUrl ? sub.imageIsAiPlaceholder : seed.imageIsAiPlaceholder
        });
      })
    }));
  });

  const bookingName = (sub: SubService) => getBookingName(sub, catalog);
  const visibleServiceText = (text: string) => currentScreen === 'adminPanel' || portalShowsPrices ? text : hideServicePriceText(text);
  const appointmentServiceNames = (appointment: Appointment) => visibleServiceText(getAppointmentServiceNames(appointment, catalog));
  const compactVisitText = (text: string) => visibleServiceText(compactServiceText(text, catalog));

  const [savedCatalogSnapshot, setSavedCatalogSnapshot] = useState(() => JSON.stringify(catalog));
  const catalogHasChanges = JSON.stringify(catalog) !== savedCatalogSnapshot;

  const [photoUploadBusy, setPhotoUploadBusy] = useState(false);
  const photoUploadBusyRef = useRef(false);
  const updateSubserviceField = (categoryId: string, subId: string, patch: Partial<SubService>) => {
    setCatalog(previous => previous.map(c => c.id !== categoryId ? c : {
      ...c,
      subservices: c.subservices.map(s => s.id !== subId ? s : { ...s, ...patch })
    }));
  };
  const handleServicePhotoSelect = async (categoryId: string, subId: string, file: File | undefined) => {
    if (!file || photoUploadBusyRef.current) return;
    if (!studioApi.serverConfigured || studioApi.storedRole() !== 'admin' || !studioApi.currentToken()) {
      setCatalogSavedMsg('Para subir la foto, vuelve a entrar en la intranet.'); return;
    }
    photoUploadBusyRef.current = true;
    setPhotoUploadBusy(true);
    setCatalogSavedMsg('Preparando y subiendo la foto…');
    try {
      const prepared = await prepareCatalogImage(file);
      const {dataUrl} = prepared;
      const uploaded = await studioApi.uploadServiceImage(studioApi.currentToken()!, dataUrl);
      if (!uploaded?.ok || typeof uploaded.url !== 'string' || !uploaded.url.startsWith('https://')) throw new Error('No se recibió una dirección válida para la foto.');
      await verifyCatalogPhotoUrl(uploaded.url);
      rememberCatalogPhoto(categoryId,subId,uploaded.url);
      updateSubserviceField(categoryId, subId, { imageUrl: uploaded.url, imageIsAiPlaceholder: false });
      setCatalogSavedMsg(catalogImageSizeMessage(prepared) + ' Pulsa "Guardar catálogo" para hacerla visible en el portal de clientes.');
    } catch (error) {
      setCatalogSavedMsg(error instanceof Error ? error.message : 'No se pudo subir la foto.');
    } finally {
      photoUploadBusyRef.current = false;
      setPhotoUploadBusy(false);
    }
  };
  const storagePathFromUrl = (url: string | undefined) =>
    (/^https:\/\/.+\/storage\/v1\/object\/public\/service-images\/(.+)$/.exec(url || '') || [])[1];
  const handleCategoryPhotoSelect = async (catId: string, file: File | undefined) => {
    if (!file || photoUploadBusyRef.current) return;
    if (!studioApi.serverConfigured || studioApi.storedRole() !== 'admin' || !studioApi.currentToken()) {
      setCatalogSavedMsg('Para subir la foto, vuelve a entrar en la intranet.'); return;
    }
    photoUploadBusyRef.current = true;
    setPhotoUploadBusy(true);
    setCatalogSavedMsg('Preparando y subiendo la foto…');
    try {
      const prepared = await prepareCatalogImage(file);
      const {dataUrl} = prepared;
      const uploaded = await studioApi.uploadServiceImage(studioApi.currentToken()!, dataUrl);
      if (!uploaded?.ok || typeof uploaded.url !== 'string' || !uploaded.url.startsWith('https://')) {
        throw new Error('El servidor no devolvió una dirección válida para la foto. La imagen anterior se conserva.');
      }
      await verifyCatalogPhotoUrl(uploaded.url);
      rememberCatalogPhoto(catId,undefined,uploaded.url);
      setCatalog(previous => previous.map(c => c.id !== catId ? c : { ...c, imageUrl: uploaded.url, imageIsAiPlaceholder: false }));
      setCatalogSavedMsg(catalogImageSizeMessage(prepared) + ' Pulsa "Guardar catálogo" para hacerla visible en el portal de clientes.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo subir la foto.';
      setCatalogSavedMsg(message.includes('publicUrl')
        ? 'La función de subida del servidor necesita la corrección de publicUrl. La foto anterior se conserva. Actualiza y despliega studio-api antes de reintentar.'
        : message);
    } finally {
      photoUploadBusyRef.current = false;
      setPhotoUploadBusy(false);
    }
  };
  const handleCategoryPhotoDelete = async (catId: string) => {
    if (!window.confirm('¿Eliminar la fotografía de esta categoría? Volverá a mostrarse la foto de su primer servicio.')) return;
    if (!studioApi.serverConfigured || studioApi.storedRole() !== 'admin' || !studioApi.currentToken()) {
      alert('Para gestionar fotografías necesitas entrar en 360studio con el PIN maestro.'); return;
    }
    setPhotoUploadBusy(true);
    try {
      const marker = storagePathFromUrl(catalog.find(c => c.id === catId)?.imageUrl);
      if (marker) await studioApi.deleteServiceImage(studioApi.currentToken()!, marker);
      forgetCatalogPhoto(catId);
      const updated = catalog.map(c => c.id !== catId ? c : { ...c, imageUrl: undefined, imageIsAiPlaceholder: false });
      setCatalog(updated);
      privateStorage.setItem('lst_master_catalog', JSON.stringify(updated));
      setSavedCatalogSnapshot(JSON.stringify(updated));
      if (studioApi.serverConfigured && studioApi.storedRole() === 'admin') {
        studioApi.pushCatalog(studioApi.currentToken()!, updated).catch(() => {
          setCatalogSavedMsg('Guardado en este dispositivo. No se pudo sincronizar con el servidor: revisa tu conexión e inténtalo de nuevo.');
        });
      }
      alert('Fotografía de la categoría eliminada y guardada.');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'No se pudo eliminar la foto.');
    } finally {
      setPhotoUploadBusy(false);
    }
  };
  const handleServicePhotoDelete = async (categoryId: string, subId: string) => {
    const sub = catalog.find(c => c.id === categoryId)?.subservices.find(s => s.id === subId);
    if (!sub) return;
    if (!window.confirm('¿Eliminar la fotografía de este servicio? El portal mostrará el marcador de marca hasta que subas otra.')) return;
    if (!studioApi.serverConfigured || studioApi.storedRole() !== 'admin' || !studioApi.currentToken()) {
      alert('Para gestionar fotografías necesitas entrar en 360studio con el PIN maestro.'); return;
    }
    setPhotoUploadBusy(true);
    try {
      const marker = /^https:\/\/.+\/storage\/v1\/object\/public\/service-images\/(.+)$/.exec(sub.imageUrl || '');
      if (marker) await studioApi.deleteServiceImage(studioApi.currentToken()!, marker[1]);
      forgetCatalogPhoto(categoryId,subId);
      const updated = catalog.map(c => c.id !== categoryId ? c : {
        ...c,
        subservices: c.subservices.map(s => s.id !== subId ? s : { ...s, imageUrl: undefined, imageIsAiPlaceholder: false })
      });
      setCatalog(updated);
      privateStorage.setItem('lst_master_catalog', JSON.stringify(updated));
      setSavedCatalogSnapshot(JSON.stringify(updated));
      if (studioApi.serverConfigured && studioApi.storedRole() === 'admin') {
        studioApi.pushCatalog(studioApi.currentToken()!, updated).catch(() => {
          setCatalogSavedMsg('Guardado en este dispositivo. No se pudo sincronizar con el servidor: revisa tu conexión e inténtalo de nuevo.');
        });
      }
      alert('Fotografía eliminada y guardada. El portal mostrará el marcador de marca.');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'No se pudo eliminar la foto.');
    } finally {
      setPhotoUploadBusy(false);
    }
  };

  const catalogSavingRef = useRef(false);
  const handleSaveCatalogMaster = async () => {
    if (catalogSavingRef.current || photoUploadBusy) return;
    catalogSavingRef.current = true;
    const invalidAddon = catalog.flatMap(c=>c.subservices).find(sub=>sub.addonGroups?.some(g=>!g.title.trim() || (g.mode!=='included'&&!g.serviceIds.some(id=>catalog.some(c=>c.subservices.some(s=>s.id===id&&s.id!==sub.id&&s.active!==false))))));
    if(invalidAddon){catalogSavingRef.current=false;setCatalogSavedMsg('Revisa los complementos de '+bookingName(invalidAddon)+': cada grupo necesita nombre y opciones activas, salvo los incluidos en el pack.');return;}
    const invalidDeposit=catalog.flatMap(category=>category.subservices).find(sub=>validateServiceDeposit(sub));
    if(invalidDeposit){catalogSavingRef.current=false;setCatalogSavedMsg(bookingName(invalidDeposit)+': '+validateServiceDeposit(invalidDeposit));return;}
    const submitted = structuredClone(catalog);
    setCatalogSavedMsg('Guardando catálogo…');
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') {
        throw new Error('Necesitas una sesión de administración y conexión con el servidor para guardar el catálogo.');
      }
      await studioApi.pushCatalog(token, submitted);
      const verify = await studioApi.syncAll<{ catalog?: { category?: CatalogCategory }[] }>(token, ['catalog']);
      const categories = verify?.catalog?.map(row => row.category).filter(Boolean) as CatalogCategory[] | undefined;
      const differences:string[]=[];
      if(!categories)throw new Error('No se pudo comprobar el catálogo guardado. Tus cambios siguen pendientes.');
      for(const category of submitted){
        const stored=categories.find(item=>item.id===category.id);
        if(!stored){differences.push(category.title+': categoría no encontrada');continue;}
        if(!catalogValuesMatch((stored.subservices||[]).map(item=>item.id),category.subservices.map(item=>item.id)))differences.push(category.title+': orden de servicios');
        if(stored.title!==category.title)differences.push(category.title+': nombre de categoría');
        for(const field of ['portalTitle','slogan','imageUrl'] as const)if((stored[field]||'')!==(category[field]||''))differences.push(category.title+': '+field);
        const keys = ['highlightComparison', 'name', 'bookingName', 'imageUrl', 'imageIsAiPlaceholder', 'includesText', 'achievedText', 'forWhomText', 'conditionsText', 'cutAllowedIds', 'addonGroups', 'bufferMinutes', 'bizumPolicy', 'bizumAmount', 'slogan', 'tonerPolicy', 'stylingPolicy', 'tonerAllowedIds', 'stylingAllowedIds', 'tonerMessage', 'stylingMessage', 'allowCutGo', 'isCutGoService', 'isStylingService', 'isTonerService', 'requiresAssessment',"staffSupplementFor","variants","active","price","priceType"] as const;
        for(const service of category.subservices){
          const saved=stored.subservices?.find(item=>item.id===service.id);
          if(!saved){differences.push(bookingName(service)+': servicio no encontrado');continue;}
          for(const key of keys)if(!catalogValuesMatch(saved[key]??null,service[key]??null))differences.push(bookingName(service)+': '+key);
        }
      }
      if(differences.length)throw new Error('No se ha podido verificar todo el catálogo. Revisa '+differences.slice(0,4).join('; ')+(differences.length>4?' y '+(differences.length-4)+' campos más.':'.')+' Los cambios se conservan para reintentar.');
      clearCatalogPhotos();
      setSavedCatalogSnapshot(JSON.stringify(submitted));
      try { privateStorage.setItem('lst_master_catalog', JSON.stringify(submitted)); } catch { /* optional cache */ }
      setCatalogSavedMsg('Catálogo guardado. Fotos y condiciones de reserva comprobadas en el servidor.');
    } catch (error) {
      setCatalogSavedMsg(error instanceof Error ? error.message : 'No se pudo guardar. Los cambios se conservan para reintentar.');
    } finally {
      catalogSavingRef.current = false;
    }
  };

  const [holidaysList, setHolidaysList] = useState<HolidayBlock[]>(() => {
    const saved = privateStorage.getItem('lst_holidays_list');
    return saved ? readStoredValue('lst_holidays_list', saved) : [
      { id: 'h1', startDate: '2026-12-24', endDate: '2026-12-26', reason: 'Navidad / Festivo local', type: 'festivo' },
      { id: 'h2', startDate: '2026-08-01', endDate: '2026-08-20', reason: 'Vacaciones de Verano', type: 'vacaciones' }
    ];
  });

  useEffect(() => {
    privateStorage.setItem('lst_holidays_list', JSON.stringify(holidaysList));
  }, [holidaysList]);

  const [newHolidayStart, setNewHolidayStart] = useState("");
  const [newHolidayEnd, setNewHolidayEnd] = useState("");
  const [newHolidayReason, setNewHolidayReason] = useState("");
  const [newHolidayType, setNewHolidayType] = useState<'vacaciones' | 'festivo'>('vacaciones');

  const isDateBlockedByHoliday = (dateKey: string) => {
    return holidaysList.some(h => dateKey >= h.startDate && dateKey <= h.endDate);
  };

  const [newVariantName, setNewVariantName] = useState("");
  const [newVariantPrice, setNewVariantPrice] = useState("");
  const [newVariantDuration, setNewVariantDuration] = useState("");
  const [isAddingSub, setIsAddingSub] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState("");
  const [newSubDesc, setNewSubDesc] = useState("");
  const [newSubDur, setNewSubDur] = useState("");
  const [newSubPrice, setNewSubPrice] = useState("");
  const [newSubIncludes, setNewSubIncludes] = useState("");
  const [newSubAchieved, setNewSubAchieved] = useState("");
  const [newSubPriceType, setNewSubPriceType] = useState<'desde' | 'aprox' | 'fijo' | 'consultar'>('desde');
  const [newSubAlertBadge, setNewSubAlertBadge] = useState<boolean>(false);
  const [newSubAlertText, setNewSubAlertText] = useState<string>('⚠️ Recuerda añadir tu peinado.');
  const [isAddingCategory, setIsAddingCategory] = useState<boolean>(false);
  const [newCatCode, setNewCatCode] = useState("");
  const [newCatTitle, setNewCatTitle] = useState("");

  const [bookingAttempts, setBookingAttempts] = useState<{ id: string; email: string; name: string; services: string; date: string; time: string; step: string; updatedAt: string; registered?: boolean; contactedAt?: string; recoveredAt?: string; reachedDate?: boolean; reachedTime?: boolean }[]>(() => readStoredValue('lst_booking_attempts', privateStorage.getItem('lst_booking_attempts') || '[]'));
  const [attemptClock, setAttemptClock] = useState(Date.now());
  useEffect(() => { privateStorage.setItem('lst_booking_attempts', JSON.stringify(bookingAttempts)); }, [bookingAttempts]);
  useEffect(() => { const timer = window.setInterval(() => setAttemptClock(Date.now()), 60000); return () => window.clearInterval(timer); }, []);
  const [opportunityStatus, setOpportunityStatus] = useState<'pending' | 'contacted' | 'recovered' | 'all'>('pending');
  const [opportunitySearch, setOpportunitySearch] = useState('');
  const [opportunityPage, setOpportunityPage] = useState(1);
  const [demandFilter, setDemandFilter] = useState<'all' | 'no_slots' | 'unfinished' | 'contacted' | 'recovered'>('all');
  // Previous local traffic history is read only for administration. New analytics only use the optional device counter.
  const [trafficEvents]=useState<{id:string;type:string;visitor:string;session:string;at:string;source:string}[]>(()=>studioApi.storedRole()==='admin'?readStoredValue('lst_traffic_events',privateStorage.getItem('lst_traffic_events')||'[]'):[]);
  const trackTraffic=(_type:string)=>{};
  useEffect(()=>{try{sessionStorage.removeItem('lst_session_id');sessionStorage.removeItem('lst_visit_recorded');}catch{}},[]);
  const [compareStart, setCompareStart] = useState(() => { const date = new Date(); date.setDate(date.getDate() - 6); return formatDateKey(date); });
  const [compareEnd, setCompareEnd] = useState(() => formatDateKey(new Date()));
  const [crmView, setCrmView] = useState<'resumen' | 'clientas' | 'servicios' | 'informes'>('resumen');
  const [dashboardStart, setDashboardStart] = useState(() => { const date = new Date(); date.setDate(date.getDate() - 6); return formatDateKey(date); });
  const [dashboardEnd, setDashboardEnd] = useState(() => formatDateKey(new Date()));
  const [demandStart, setDemandStart] = useState('');
  const [demandEnd, setDemandEnd] = useState('');
  const [crmPeriod, setCrmPeriod] = useState<'hoy' | '7d' | '30d' | 'personalizado'>('7d');
  useEffect(() => { setOpportunityPage(1); }, [opportunityStatus, opportunitySearch, demandFilter, crmPeriod, demandStart, demandEnd]);
  const [lostDemandsList, setLostDemandsList] = useState<LostDemandRecord[]>(() => {
    const saved = privateStorage.getItem('lst_lost_demands_detailed');
    return saved ? readStoredValue('lst_lost_demands_detailed', saved) : studioApi.serverConfigured ? [] : [
      { id: '1', date: '22/09/2026', clientName: 'Sonsoles P.', serviceName: 'Balayage & Melt & Lights', potentialValue: 95, reason: 'sin_disponibilidad', clientNote: 'Buscaba hueco en sábado por la mañana pero estaba completo.', phone: '611222333' }
    ];
  });

  useEffect(() => {
    privateStorage.setItem('lst_lost_demands_detailed', JSON.stringify(lostDemandsList));
  }, [lostDemandsList]);

  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>(() => {
    const saved = privateStorage.getItem('lst_feedback_list');
    return saved ? readStoredValue('lst_feedback_list', saved) : [];
  });

  useEffect(() => {
    privateStorage.setItem('lst_feedback_list', JSON.stringify(feedbackList));
  }, [feedbackList]);

  const [detractorReplies, setDetractorReplies] = useState<{ [key: string]: string }>({});
  const [feedbackSaving, setFeedbackSaving] = useState(false);
  const feedbackSending = useRef(false);
  const feedbackRequestId = useRef<string | null>(null);
  const [feedbackError, setFeedbackError] = useState('');
  const [mailboxError, setMailboxError] = useState('');
  const [feedbackStatusBusy, setFeedbackStatusBusy] = useState<string | null>(null);
  const handleFeedbackResolution = async (fb: FeedbackRecord) => {
    if (feedbackStatusBusy) return;
    setMailboxError(''); setFeedbackStatusBusy(fb.id);
    try {
      let resolvedAt: string | undefined;
      if (fb.serverStored) {
        const token = studioApi.currentToken();
        if (!token) throw new Error('Vuelve a entrar en la intranet.');
        const result = await studioApi.updateFeedbackStatus(token, fb.id, !fb.resolvedAt);
        resolvedAt = result.resolvedAt || undefined;
      } else resolvedAt = fb.resolvedAt ? undefined : new Date().toISOString();
      setFeedbackList(previous => previous.map(item => item.id === fb.id ? { ...item, resolvedAt } : item));
    } catch (error) { setMailboxError(error instanceof Error ? error.message : 'No se pudo guardar el estado.'); }
    finally { setFeedbackStatusBusy(null); }
  };
  useEffect(() => {
    if (currentScreen !== 'adminPanel' || adminTab !== 'detractors' || !studioApi.serverConfigured || !studioApi.currentToken()) return;
    setMailboxError('');
    void syncFromServer().catch(() => setMailboxError('No se pudieron actualizar las opiniones. Vuelve a abrir el buzón.'));
  }, [currentScreen, adminTab]);

  const [feedbackRatingFilter, setFeedbackRatingFilter] = useState<FeedbackGroup>('all');
  const [mailboxFilter, setMailboxFilter] = useState<'pending' | 'all' | 'resolved'>('pending');
  const [selectedRating, setSelectedRating] = useState<number|null>(null);
  const [feedbackComment, setFeedbackComment] = useState<string>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [feedbackLinkPending,setFeedbackLinkPending]=useState(()=>new URLSearchParams(window.location.search).get('opinion')==='1');
  useEffect(()=>{
    if(!feedbackLinkPending||currentScreen!=='clientPortal'||studioApi.storedRole()!=='client')return;
    const survey=document.getElementById('studio-google-reviews');
    if(!survey)return;survey.focus({preventScroll:true});survey.scrollIntoView({behavior:'smooth',block:'center'});
    const url=new URL(window.location.href);url.searchParams.delete('opinion');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);setFeedbackLinkPending(false);
  },[feedbackLinkPending,currentScreen]);

  const handleRatingSelect = (rating: number) => {
    setSelectedRating(rating);

  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackSending.current) return;
    setFeedbackError('');
    const comment = feedbackComment.trim();
    if (typeof selectedRating!=='number' || !Number.isInteger(selectedRating) || selectedRating < 0 || selectedRating > 10 || comment.length > 3000) { setFeedbackError('Elige una puntuación del 0 al 10 y escribe como máximo 3000 caracteres.'); return; }
    const token = studioApi.currentToken();
    if (!studioApi.serverConfigured || !token) { setFeedbackError('Vuelve a acceder al portal para enviar tu opinión al Studio.'); return; }
    feedbackSending.current = true; setFeedbackSaving(true);
    if (!feedbackRequestId.current) feedbackRequestId.current = crypto.randomUUID();
    try {
      const result = await submitNpsFeedback(token, { id: feedbackRequestId.current, rating: selectedRating, comment });
      if(studioApi.currentToken()!==token||studioApi.storedRole()!=='client')throw new Error('La sesión ha cambiado. Vuelve a acceder a tu perfil.');
      setSelectedRating(result.feedback.rating);setFeedbackComment(result.feedback.comment);
      const newRecord: FeedbackRecord = {
        id: result.feedback.id, date: new Date(result.feedback.created_at).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}),
        clientName: currentClientRecord ? `${currentClientRecord.nombre} ${currentClientRecord.apellidos}`.trim() : 'Cliente',
        ratingScale:result.feedback.rating_scale,createdAt:result.feedback.created_at,
        rating: result.feedback.rating, comment: result.feedback.comment || '', serverStored: true,
        type: feedbackRecordType({rating:result.feedback.rating,ratingScale:result.feedback.rating_scale}),
      };
      setFeedbackList(previous => [newRecord, ...previous.filter(item => item.id !== newRecord.id)]);
      setFeedbackSubmitted(true); feedbackRequestId.current = null;
    } catch (error) { setFeedbackError(error instanceof Error ? error.message : 'No se pudo enviar tu opinión. Tu texto se conserva; inténtalo de nuevo.'); }
    finally { feedbackSending.current = false; setFeedbackSaving(false); }
  };

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = privateStorage.getItem('lst_studio_appointments');
    return saved ? readStoredValue('lst_studio_appointments', saved) : studioApi.serverConfigured ? [] : INITIAL_APPOINTMENTS;
  });

  useEffect(() => {
    privateStorage.setItem('lst_studio_appointments', JSON.stringify(appointments));
  }, [appointments]);

  const onlineBookingAlerts=useOnlineBookingAlerts(appointments,!consultationMode&&currentScreen==='adminPanel'&&studioApi.storedRole()==='admin');
  const appointmentSearchResults = appointmentSearchQuery ? appointments.filter(appointment => {
    const name = (appointment.clientName || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const phone = (appointment.phone || '').replace(/[^0-9]/g, '');
    const digits = appointmentSearchQuery.replace(/[^0-9]/g, '');
    return name.includes(appointmentSearchQuery) || (!!digits && /^[+()\s\d.-]+$/.test(appointmentSearchQuery) && phone.includes(digits));
  }).sort((left, right) => (right.dateKey + right.time).localeCompare(left.dateKey + left.time)) : [];

  const [registeredAppointment, setRegisteredAppointment] = useState<Appointment | null>(null);
  const knownAppointmentIds = useRef(new Set(appointments.map(appointment => appointment.id)));
  useEffect(() => {
    const added = appointments.filter(appointment => !knownAppointmentIds.current.has(appointment.id));
    knownAppointmentIds.current = new Set(appointments.map(appointment => appointment.id));
    if (added.length) setLostDemandsList(previous => previous.map(record => record.clientEmail && added.some(item => item.email.trim().toLowerCase() === record.clientEmail) ? { ...record, recoveredAt: record.recoveredAt || new Date().toISOString() } : record));
    if (added.length) { added.forEach(() => trackTraffic('booking')); }
    if (added.length) setBookingAttempts(previous => previous.map(attempt => added.some(item => item.email.trim().toLowerCase() === attempt.email) ? { ...attempt, registered: true, recoveredAt: new Date().toISOString() } : attempt));
    if (added.length) setRegisteredAppointment(added[added.length - 1]);
  }, [appointments]);

  const [listaClientes, setListaClientes] = useState<ClientRecord[]>(() => {
    const saved = privateStorage.getItem('lst_studio_clientes_ids');
    return saved ? readStoredValue('lst_studio_clientes_ids', saved) : [];
  });

  const [clientDetailsDraft, setClientDetailsDraft] = useState<ClientRecord | null>(null);
  const validateClientIdentity = (email: string, accessPin: string, excludeId?: number, familyOwnerId?: string) => {
    const normalizedEmail = normalizeEmail(email);
    const normalizedPin = accessPin.trim();
    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return 'Introduce un email válido.';
    if (!normalizedEmail && (familyOwnerId || excludeId !== undefined && !!listaClientes.find(c => c.idNum === excludeId)?.emailHolderId)) return 'La ficha familiar debe tener el correo del titular.';
    if (!/^\d{4}$/.test(normalizedPin)) return 'El PIN debe tener exactamente 4 números.';
    if (normalizedPin === bizConfig.masterPin) return 'El PIN de cliente no puede ser el PIN maestro.';
    const emailMatches = normalizedEmail ? listaClientes.filter(client => client.idNum !== excludeId && normalizeEmail(client.email) === normalizedEmail) : [];
    const originalIdentity=excludeId===undefined?undefined:listaClientes.find(c=>c.idNum===excludeId);
    const existingOwnerGroup=!!originalIdentity?.serverId&&!originalIdentity.emailHolderId&&normalizeEmail(originalIdentity.email)===normalizedEmail&&emailMatches.every(c=>c.emailHolderId===originalIdentity.serverId);
    if (emailMatches.length && !existingOwnerGroup && (!familyOwnerId || !emailMatches.some(client => client.serverId === familyOwnerId && !client.emailHolderId && !client.archivedAt)))
      return 'Este email ya existe. Para compartirlo, selecciona su titular y el parentesco.';
    if (listaClientes.some(client => client.idNum !== excludeId && String(client.pinAcceso).trim() === normalizedPin)) return 'Este PIN ya está asignado a otra persona. Elige otro.';
    return null;
  };
  const clientDetailsSavingRef = useRef(false);
  const saveClientDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!clientDetailsDraft) return;
    const original = listaClientes.find(client => client.idNum === clientDetailsDraft.idNum);
    if (!original) { alert('No encontramos la ficha original.'); return; }
    if (clientDetailsDraft.telefono !== original.telefono && !optionalPhoneValid(clientDetailsDraft.telefono)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }
    if (!clientDetailsDraft.nombre.trim()) { alert('Indica el nombre de la persona.'); return; }
    if(original.emailHolderId&&normalizeEmail(clientDetailsDraft.email)!==normalizeEmail(original.email)){alert('Modifica el correo compartido desde Parentesco y correo familiar.');return;}
    const error = validateClientIdentity(clientDetailsDraft.email, clientDetailsDraft.pinAcceso, original.idNum, original.emailHolderId||undefined);
    if (error) { alert(error); return; }
    const oldEmail = normalizeEmail(original.email);

    const updated = { ...original, nombre: clientDetailsDraft.nombre.trim(), apellidos: clientDetailsDraft.apellidos.trim(),
      telefono: internationalPhone(clientDetailsDraft.telefono), email: normalizeEmail(clientDetailsDraft.email),
      pinAcceso: clientDetailsDraft.pinAcceso.trim(), fechaNacimiento: clientDetailsDraft.fechaNacimiento.trim() };
    if(clientDetailsSavingRef.current)return;
    clientDetailsSavingRef.current=true;
    try {
      const token=studioApi.currentToken();
      if(!token||!original.serverId)throw new Error('La ficha debe estar sincronizada y la sesión de administración activa.');
      await studioApi.saveClientDetailsOnServer(token,original.serverId,updated);
    }catch(error){alert(error instanceof Error?error.message:'No se pudieron guardar los datos en el servidor.');return;}
    finally{clientDetailsSavingRef.current=false;}
    setListaClientes(previous => previous.map(client => client.idNum === original.idNum ? updated : client));
    if (original.serverId) setAppointments(previous => previous.map(appointment => appointment.clientId === original.serverId ? {
      ...appointment, email: updated.email, phone: updated.telefono, clientName: (updated.nombre + ' ' + updated.apellidos).trim()
    } : appointment));
    setBusquedaCliente(updated.registroId || updated.email); setClientDetailsDraft(null);
    alert('Datos y PIN guardados en el servidor. Ya puedes entrar al portal con este PIN.');
  };

  const [isAddingClient, setIsAddingClient] = useState(false);
  const [novoNombre, setNovoNombre] = useState("");
  const [novoApellidos, setNovoApellidos] = useState("");
  const [novoNacimiento, setNovoNacimiento] = useState("");
  const [novoTelefono, setNovoTelefono] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novoEmailMode, setNovoEmailMode] = useState<'own' | 'family' | 'none'>('own');
  const [novoTitularId, setNovoTitularId] = useState("");
  const [novoParentesco, setNovoParentesco] = useState("");
  const [novoPin, setNovoPin] = useState("");
  const [novoDiagnostico, setNovoDiagnostico] = useState("");
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [clientStatusFilter, setClientStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [expandedClientId, setExpandedClientId] = useState<number | null>(null);
  const [clientsPage, setClientsPage] = useState(1);
  const [clientStatusBusy, setClientStatusBusy] = useState<number | null>(null);
  const [clientStatusError, setClientStatusError] = useState('');
  const [clientForAppointment, setClientForAppointment] = useState<ClientRecord | null>(null);
  useEffect(() => { if (currentScreen !== 'adminPanel') setClientForAppointment(null); }, [currentScreen]);
  const startClientAppointment = (client: ClientRecord) => {
    setClientForAppointment(client); setAdminTab('agenda'); setViewApptModal(null);
  };
  const filteredClientRows = listaClientes.filter(client => {
    if (clientStatusFilter === 'active' && client.archivedAt) return false;
    if (clientStatusFilter === 'archived' && !client.archivedAt) return false;
    const query = busquedaCliente.trim().toLocaleLowerCase('es');
    return [client.nombre, client.apellidos, `${client.nombre} ${client.apellidos}`, client.email,
      client.telefono, client.registroId, String(client.idNum)].some(value => String(value || '').toLocaleLowerCase('es').includes(query));
  }).sort((left, right) => {
    const leftNumber = Number(clientDisplayNumber(left));
    const rightNumber = Number(clientDisplayNumber(right));
    const leftValid = Number.isFinite(leftNumber);
    const rightValid = Number.isFinite(rightNumber);
    if (leftValid && rightValid) return leftNumber - rightNumber;
    if (leftValid !== rightValid) return leftValid ? -1 : 1;
    return (left.nombre + ' ' + left.apellidos).localeCompare(right.nombre + ' ' + right.apellidos, 'es');
  });
  const clientsPageCount = Math.max(1, Math.ceil(filteredClientRows.length / 15));
  const effectiveClientsPage = Math.min(clientsPage, clientsPageCount);
  const visibleClientRows = filteredClientRows.slice((effectiveClientsPage - 1) * 15, effectiveClientsPage * 15);
  useEffect(() => { setClientsPage(1); setExpandedClientId(null); }, [busquedaCliente, clientStatusFilter]);

  const [passportDraft, setPassportDraft] = useState<ClientRecord | null>(null);
  const [passportSaving,setPassportSaving]=useState(false);
  const passportBusyRef=useRef(false),passportRevision=useRef(''),passportAttempt=useRef<{id:string;signature:string}|null>(null);
  const openPassportEditor = async (client:ClientRecord) => {
    if(passportBusyRef.current)return;
    const token=studioApi.currentToken();if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin'||!client.serverId){alert('Accede a la intranet y sincroniza esta ficha antes de editar.');return;}
    passportBusyRef.current=true;setPassportSaving(true);
    try{const state=await fetchPassportState(token,client.serverId);passportRevision.current=state.revision;passportAttempt.current=null;setPassportDraft(applyPassportState(client,state));}
    catch(error){alert(error instanceof Error?error.message:'No se pudo abrir el pasaporte.');}
    finally{passportBusyRef.current=false;setPassportSaving(false);}
  };
  const savePassport = async () => {
    if(!passportDraft||passportBusyRef.current)return;
    if((passportDraft.pastVisits||[]).some(v=>!v.date.trim()||!v.service.trim())){alert('Cada visita necesita fecha y servicio.');return;}
    const token=studioApi.currentToken();if(!token||studioApi.storedRole()!=='admin'||!passportDraft.serverId){alert('Vuelve a acceder a la intranet.');return;}
    const document={dniCapilar:passportDraft.dniCapilar,prescripcionCasa:passportDraft.prescripcionCasa,ultimaVisita:passportDraft.ultimaVisita,proximaVisitaSugerida:passportDraft.proximaVisitaSugerida,pastVisits:(passportDraft.pastVisits||[]).map(v=>({...v,id:v.id||crypto.randomUUID()}))};
    const signature=JSON.stringify(document);
    if(passportAttempt.current?.signature!==signature)passportAttempt.current={id:crypto.randomUUID(),signature};
    const requestId=passportAttempt.current.id;
    passportBusyRef.current=true;setPassportSaving(true);
    try{
      let failure:unknown=null;
      try{await studioApi.pushPassport(token,{clientId:passportDraft.serverId,expectedRevision:passportRevision.current,requestId,...document});}catch(error){failure=error;}
      const state=await fetchPassportState(token,passportDraft.serverId);
      if(state.passport?.last_edit_id!==requestId)throw failure||new Error('El servidor no ha confirmado estos cambios. Puede haber otra actualización; conserva el formulario.');
      setListaClientes(previous=>previous.map(client=>client.serverId===passportDraft.serverId?applyPassportState(client,state):client));
      setPassportDraft(null);passportAttempt.current=null;alert('Pasaporte e historial guardados y comprobados en el servidor.');
    }catch(error){alert((error instanceof Error?error.message:'No se pudo guardar el pasaporte.')+' Tus cambios siguen en el formulario.');}
    finally{passportBusyRef.current=false;setPassportSaving(false);}
  };
  const [cancelApptModal, setCancelApptModal] = useState<Appointment | null>(null);
  const [rescheduleModalAppt, setRescheduleModalAppt] = useState<Appointment | null>(null);
  const [repeatAppointmentMode, setRepeatAppointmentMode] = useState(false);
  const [newRescheduleTime, setNewRescheduleTime] = useState<string>('10:00');
  const [rescheduleSaving, setRescheduleSaving] = useState(false);
  const rescheduleSavingRef = useRef(false);
  const repeatDraftId = useRef('');
  useEffect(() => { repeatDraftId.current = ''; }, [rescheduleModalAppt?.id, repeatAppointmentMode]);
  const [rescheduleError, setRescheduleError] = useState('');
  useEffect(() => { setRescheduleError(''); }, [rescheduleModalAppt?.id]);
  const [newRescheduleDate, setNewRescheduleDate] = useState<string>(formatDateKey(new Date()));

  useEffect(() => {
    privateStorage.setItem('lst_studio_clientes_ids', JSON.stringify(listaClientes));
  }, [listaClientes]);

  useEffect(() => {
    if (currentClientRecord) {
      const updated = listaClientes.find(c => c.idNum === currentClientRecord.idNum);
      if (updated) {
        setCurrentClientRecord(updated);
        setEditProximaVisita(updated.proximaVisitaSugerida || "");
        setEditFormulas(updated.formulasAplicadas || "");
      }
    }
  }, [listaClientes]);

  const handleGuardarCambiosFichaClienta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClientRecord) return;
    const clienteActualizado: ClientRecord = {
      ...currentClientRecord,
      proximaVisitaSugerida: editProximaVisita,
      formulasAplicadas: editFormulas
    };
    const nuevaLista = listaClientes.map(c => c.idNum === clienteActualizado.idNum ? clienteActualizado : c);
    setListaClientes(nuevaLista);
    setCurrentClientRecord(clienteActualizado);
    setEditMsg('¡Fecha y datos guardados correctamente!');
    setTimeout(() => setEditMsg(null), 3000);
  };

  const saveClientNotes = (idNum: number, formulasAplicadas: string) => {
    setListaClientes(previous => previous.map(client => client.idNum === idNum
      ? { ...client, formulasAplicadas }
      : client));
  };

  const updateAdvisorQuestion=(value:string)=>{advisorRequest.current++;setClientWishText(value.slice(0,800));setAiRecommendation(null);setAdvisorBusy(false);};
  const handleRunAiRecommendation = async (event?:React.FormEvent,question=clientWishText) => {
    event?.preventDefault();if(!question.trim())return;
    const request=++advisorRequest.current;setAdvisorBusy(true);setAiRecommendation(null);
    try{
      const {recommendServices}=await import('./serviceAdvisor');
      const result=recommendServices(question,catalog.flatMap(category=>category.subservices.map(service=>({id:service.id,categoryId:category.id,name:bookingName(service),active:service.active!==false}))));
      if(request===advisorRequest.current)setAiRecommendation(result);
    }catch{if(request===advisorRequest.current)setAiRecommendation({message:'No se pudo abrir la orientación. Comprueba la conexión y vuelve a intentarlo.',suggestions:[]});}
    finally{if(request===advisorRequest.current)setAdvisorBusy(false);}
  };

  const clientCreationBusyRef = useRef(false);
  const persistNumberedClient = async (client: ClientRecord): Promise<ClientRecord> => {
    const token=studioApi.currentToken();
    if(!token||studioApi.storedRole()!=='admin')throw new Error('Accede a la intranet para crear la ficha.');
    const result=await studioApi.createClientOnServer(token,{...client,pin:client.pinAcceso,familyOwnerId:client.emailHolderId||undefined,familyRelation:client.familyRelationship||undefined});
    if(!result.id||!result.registrationId)throw new Error('No se confirmó el número de ficha. Actualiza Clientes antes de reintentar.');
    return {...client,serverId:result.id,idNum:result.legacyId,registroId:result.registrationId};
  };
  const handleGuardarNuevoCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoNombre.trim()) return;
    if (!optionalPhoneValid(novoTelefono)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }
    if (novoEmailMode === 'own' && !novoEmail.trim()) { alert('Introduce un email o selecciona «No tiene email».'); return; }
    if (novoEmailMode === 'family' && !novoTitularId) { alert('Selecciona al titular del email familiar.'); return; }
    const titular = listaClientes.find(client => client.serverId === novoTitularId);
    if (novoTitularId && (!titular || titular.archivedAt || titular.emailHolderId || normalizeEmail(titular.email) !== normalizeEmail(novoEmail))) {
      alert('Selecciona una ficha titular activa con el mismo email.'); return;
    }
    if (novoTitularId && !novoParentesco) { alert('Indica el parentesco con el titular.'); return; }
    const identityError = validateClientIdentity(novoEmailMode === 'none' ? '' : novoEmail, novoPin, undefined, novoEmailMode === 'family' ? novoTitularId : undefined);
    if (identityError) { alert(identityError); return; }
    const siguienteIdNum = listaClientes.length > 0 ? Math.max(...listaClientes.map(c => c.idNum || 0)) + 1 : 1;
    const idFormateado = `LSTUDIO-${String(siguienteIdNum).padStart(3, '0')}`;
    const nuevoCliente: ClientRecord = { createdAt: new Date().toISOString(),
      idNum: siguienteIdNum,
      registroId: idFormateado,
      nombre: novoNombre.trim(),
      apellidos: novoApellidos.trim() || 'Sin apellidos',
      fechaNacimiento: novoNacimiento.trim() || '01/01/1990',
      telefono: internationalPhone(novoTelefono) || 'No facilitado',
      email: novoEmailMode === 'none' ? '' : normalizeEmail(novoEmail),
      emailHolderId: novoEmailMode === 'family' ? novoTitularId : null,
      familyRelationship: novoEmailMode === 'family' ? novoParentesco : null,
      pinAcceso: novoPin.trim(),
      diagnostico: novoDiagnostico.trim() || 'Diagnóstico inicial pendiente',
      ultimaVisita: 'Nuevo registro',
      proximaVisitaSugerida: 'Pendiente de agendar',
      formulasAplicadas: 'Sin fórmulas registradas',
      dniCapilar: 'Porosidad: Pendiente | Hidratación: Pendiente',
      prescripcionCasa: 'Pendiente de recomendación'
    };
    if(clientCreationBusyRef.current)return;
    clientCreationBusyRef.current=true;
    try {
      const saved=await persistNumberedClient(nuevoCliente);
      setListaClientes(previous=>[...previous.filter(c=>c.serverId!==saved.serverId),saved]);
    } catch(error) { alert(error instanceof Error?error.message:'No se pudo guardar la ficha.');return; }
    finally {clientCreationBusyRef.current=false;}
    setNovoNombre(""); setNovoApellidos(""); setNovoNacimiento(""); setNovoTelefono(""); setNovoEmail(""); setNovoPin(""); setNovoDiagnostico(""); setNovoTitularId(""); setNovoParentesco(""); setNovoEmailMode('own');
    setIsAddingClient(false);
  };

  const [registrationBusy,setRegistrationBusy]=useState(false);
  const [registrationError,setRegistrationError]=useState('');
  const registrationBusyRef=useRef(false);
  const registrationRequest=useRef<{signature:string;id:string}|null>(null);
  const handleRegistroClientaPortalSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    if(registrationBusyRef.current)return;
    if (!optionalPhoneValid(regTelefono)) { setRegistrationError('Revisa el teléfono y su prefijo internacional.'); return; }
    const details={nombre:regNombre.trim(),apellidos:regApellidos.trim(),fechaNacimiento:regNacimiento.trim(),telefono:internationalPhone(regTelefono),email:normalizeEmail(regEmail),pin:regPin.trim()};
    if(!details.nombre||!details.email||!/^\d{4}$/.test(details.pin)){setRegistrationError('Completa nombre, email y un PIN de cuatro cifras.');return;}
    const signature=JSON.stringify(details);
    if(registrationRequest.current?.signature!==signature)registrationRequest.current={signature,id:crypto.randomUUID()};
    registrationBusyRef.current=true;setRegistrationBusy(true);setRegistrationError('');
    try{
      const result=await studioApi.registerPortalClient(details,registrationRequest.current!.id);
      const record:ClientRecord={serverId:result.clientId,idNum:Number(details.pin),registroId:result.registrationId,nombre:details.nombre,apellidos:details.apellidos,fechaNacimiento:details.fechaNacimiento,telefono:details.telefono,email:details.email,pinAcceso:details.pin,createdAt:result.createdAt,diagnostico:'Diagnóstico inicial pendiente',ultimaVisita:'Nuevo registro',proximaVisitaSugerida:'Pendiente',formulasAplicadas:'',dniCapilar:'',prescripcionCasa:'',pastVisits:[]};
      setListaClientes(previous=>[...previous.filter(c=>c.serverId!==record.serverId&&normalizeEmail(c.email)!==details.email),record]);
      setCurrentClientRecord(record);setFeedbackSubmitted(false);trackTraffic('registration');
      registrationRequest.current=null;setRegPin('');setCurrentScreen('clientPortal');
    }catch(error){setRegistrationError(error instanceof Error?error.message:'No se pudo crear la ficha. Conservamos tus datos para reintentar.');}
    finally{registrationBusyRef.current=false;setRegistrationBusy(false);}
  };

  const clientDeleteBusyRef = useRef(false);
  const handleDeleteClient = async (client: ClientRecord) => {
    if(clientDeleteBusyRef.current || clientStatusBusy!==null)return;
    clientDeleteBusyRef.current=true;setClientStatusBusy(client.idNum);setClientStatusError('');
    try{
      const token=studioApi.currentToken();
      if(!token||studioApi.storedRole()!=='admin'||!client.serverId)throw new Error('Necesitas una ficha sincronizada y sesión de administración.');
      const info=await studioApi.inspectClientDelete(token,client.serverId);
      if(!window.confirm(`¿Eliminar definitivamente a ${client.nombre} ${client.apellidos} (registro ${client.registroId||client.idNum})? Se borrarán ${info.appointments} citas, ${info.visits} visitas y ${info.feedback} opiniones, además de su ficha, pasaporte, fotos y accesos. No se puede deshacer.`))return;
      const result=await studioApi.deleteClientPermanently(token,client.serverId);
      if(!result.deleted)throw new Error('El servidor no confirmó la eliminación.');
      if(result.photoCleanupPending)setClientStatusError('Ficha eliminada. Queda pendiente la limpieza de algunos archivos de fotos; se reintentará en la siguiente gestión de fotos.');
      const removed = new Set((result as any).appointmentIds || []);
      setAppointments(previous=>previous.filter(item=>!item.serverId || !removed.has(item.serverId)));
      setListaClientes(previous=>previous.filter(item=>item.serverId!==client.serverId));
      setExpandedClientId(null);
    }catch(error){setClientStatusError(error instanceof Error?error.message:'No se pudo eliminar la ficha.');}
    finally{clientDeleteBusyRef.current=false;setClientStatusBusy(null);}
  };

  const handleClientStatus = async (client: ClientRecord) => {
    if (clientStatusBusy !== null) return;
    const archive = !client.archivedAt;
    const today = formatDateKey(new Date());
    const upcoming = appointments.filter(appointment => isActiveAppointment(appointment) && appointment.dateKey >= today &&
      (Boolean(normalizeEmail(client.email)) && normalizeEmail(appointment.email) === normalizeEmail(client.email))).length;
    const message = archive
      ? `¿Dar de baja a ${client.nombre} ${client.apellidos}? Se conservarán su ficha, citas e historial. La baja no bloquea su acceso al portal.${upcoming ? ` Tiene ${upcoming} citas futuras: NO se cancelarán.` : ''}`
      : `¿Reactivar a ${client.nombre} ${client.apellidos}? Volverá al listado de fichas activas.`;
    if (!window.confirm(message)) return;
    setClientStatusError('');
    setClientStatusBusy(client.idNum);
    try {
      let archivedAt: string | null = archive ? new Date().toISOString() : null;
      if (studioApi.serverConfigured) {
        const token = studioApi.currentToken();
        if (!token || studioApi.storedRole() !== 'admin' || !client.serverId) {
          throw new Error('La ficha debe estar sincronizada y debes acceder como administración. Vuelve a abrir Clientes e inténtalo de nuevo.');
        }
        const result = await studioApi.setClientArchived(token, client.serverId, archive);
        archivedAt = result.archivedAt;
      }
      setListaClientes(previous => previous.map(item => item.idNum === client.idNum ? { ...item, archivedAt } : item));
      setExpandedClientId(null);

    } catch (error) {
      setClientStatusError(error instanceof Error ? error.message : 'No se pudo guardar la baja. Inténtalo de nuevo.');
    } finally { setClientStatusBusy(null); }
  };

  const [timeBlocks, setTimeBlocks] = useState<StudioTimeBlock[]>(() => {
    try { const raw = privateStorage.getItem('lst_time_blocks'); const value = raw ? JSON.parse(raw) : [];
      return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && typeof item.dateKey === 'string' &&
        typeof item.time === 'string' && Number.isFinite(item.durationMinutes) && item.durationMinutes > 0) : [];
    } catch { return []; }
  });
  useEffect(() => { privateStorage.setItem('lst_time_blocks', JSON.stringify(timeBlocks)); }, [timeBlocks]);
  const [slotAction, setSlotAction] = useState<{ date: Date; day: string; time: string } | null>(null);
  const [blockDuration, setBlockDuration] = useState(30);
  const [blockReason, setBlockReason] = useState('');
  const [blockMode, setBlockMode] = useState(false);
  const [timeBlockSaving,setTimeBlockSaving] = useState(false);
  const timeBlockSavingRef = useRef(false), blockDraftId = useRef('');
  const [timeBlockError,setTimeBlockError] = useState('');
  const saveTimeBlock = async () => {
    if (!slotAction || timeBlockSavingRef.current) return;
    if (!Number.isInteger(blockDuration) || blockDuration<5 || blockDuration>720) {setTimeBlockError('Indica una duración entre 5 y 720 minutos.');return;}
    if (!isAgendaTimeWorking(slotAction.date,slotAction.time,blockDuration)) {setTimeBlockError('El bloqueo debe caber dentro del horario laboral.');return;}
    const id = blockDraftId.current || (blockDraftId.current=crypto.randomUUID());
    const dateKey=formatDateKey(slotAction.date), reason=blockReason.trim()||'Tiempo reservado';
    if (timeBlockConflict(dateKey,slotAction.time,blockDuration,id) || getRescheduleConflict({id:'',durationMinutes:blockDuration} as Appointment,dateKey,slotAction.time)) {setTimeBlockError('Este periodo coincide con una cita o con otro bloqueo.');return;}
    timeBlockSavingRef.current=true;setTimeBlockSaving(true);setTimeBlockError('');
    try {
      const token=studioApi.currentToken();
      if (!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin') throw new Error('Necesitas conexión y sesión de administración para guardar el bloqueo.');
      let writeError:unknown=null;
      try {await studioApi.createTimeBlock(token,{id,dateKey,time:slotAction.time,durationMinutes:blockDuration,reason});}catch(error){writeError=error;}
      const data=await studioApi.syncAll<{timeBlocks?:Record<string,any>[]}>(token,['timeBlocks']);
      if(studioApi.currentToken()!==token)throw new Error('La sesión ha cambiado.');
      const row=data.timeBlocks?.find(item=>item.id===id);
      const saved=row?mapServerTimeBlock(row):null;
      if (!saved||saved.invalidInterval||saved.dateKey!==dateKey||saved.time!==slotAction.time||saved.durationMinutes!==blockDuration||saved.reason!==reason) throw writeError||new Error('El servidor no ha confirmado todos los datos del bloqueo.');
      setTimeBlocks(previous=>[...previous.filter(item=>item.id!==id),saved]);
      blockDraftId.current='';setSlotAction(null);
    } catch(error) {setTimeBlockError((error instanceof Error?error.message:'No se pudo guardar el bloqueo.')+' Conservamos los datos para comprobar y reintentar.');}
    finally {timeBlockSavingRef.current=false;setTimeBlockSaving(false);}
  };
  const [editingBlock,setEditingBlock] = useState<StudioTimeBlock|null>(null);
  const [editingBlockDate,setEditingBlockDate] = useState('');
  const [editingBlockTime,setEditingBlockTime] = useState('');
  const [editingBlockDuration,setEditingBlockDuration] = useState(30);
  const [editingBlockReason,setEditingBlockReason] = useState('');
  const [editingBlockError,setEditingBlockError] = useState('');
  const [editingBlockBusy,setEditingBlockBusy] = useState(false);
  const editingBlockLock=useRef(false);
  const openBlockEditor=(block:StudioTimeBlock)=>{
    setEditingBlock(block);setEditingBlockDate(block.dateKey);setEditingBlockTime(block.time);
    setEditingBlockDuration(block.durationMinutes);setEditingBlockReason(block.reason);setEditingBlockError('');
  };
  const saveEditedBlock=async(block:StudioTimeBlock,dateKey:string,time:string,duration:number,reason:string):Promise<boolean>=>{
    if(editingBlockLock.current || timeBlockSavingRef.current)return false;
    const message=(value:string)=>{setEditingBlockError(value);window.alert(value);};
    const date=new Date(dateKey+'T12:00:00');
    const [h,m]=time.split(':').map(Number);const start=h*60+m;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)||formatDateKey(date)!==dateKey||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!Number.isInteger(duration)||duration<5||duration>720||start+duration>1440||!reason.trim()||reason.trim().length>240){message('Comprueba el día, la hora, el motivo y la duración (5–720 minutos).');return false;}
    if(isDateBlockedByHoliday(dateKey)){message('El día seleccionado está cerrado por festivo o vacaciones.');return false;}
    if(!enableOutOfHours&&!isAgendaTimeWorking(date,time,duration)){message('El bloqueo debe caber dentro del horario laboral.');return false;}
    if(timeBlockConflict(dateKey,time,duration,block.id)||getRescheduleConflict({id:'',durationMinutes:duration} as Appointment,dateKey,time)){message('El nuevo horario coincide con una cita o con otro bloqueo.');return false;}
    if(block.dateKey===dateKey&&block.time===time&&block.durationMinutes===duration&&block.reason===reason.trim()){setEditingBlock(null);return true;}
    editingBlockLock.current=true;setEditingBlockBusy(true);setEditingBlockError('');
    try{
      const token=studioApi.currentToken();
      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin'||!block.serverId||block.invalidInterval||block.pendingSync)throw new Error('El bloqueo debe estar sincronizado para poder modificarlo.');
      await studioApi.updateTimeBlock(token,{id:block.serverId,dateKey,time,durationMinutes:duration,reason:reason.trim(),expectedStart:block.dateKey+'T'+block.time+':00',expectedEnd:new Date(Date.parse(block.dateKey+'T'+block.time+':00Z')+block.durationMinutes*60000).toISOString()});
      const data=await studioApi.syncAll<{timeBlocks?:Record<string,any>[]}>(token,['timeBlocks']);
      if(token!==studioApi.currentToken())throw new Error('La sesión cambió durante el guardado.');
      const row=data.timeBlocks?.find(item=>item.id===block.serverId);const saved=row?mapServerTimeBlock(row):null;
      if(!saved||saved.invalidInterval||saved.dateKey!==dateKey||saved.time!==time||saved.durationMinutes!==duration||saved.reason!==reason.trim())throw new Error('El servidor no ha confirmado todos los cambios. Actualiza la agenda.');
      setTimeBlocks(previous=>previous.map(item=>item.id===block.id?saved:item));setEditingBlock(null);return true;
    }catch(error){message((error instanceof Error?error.message:'No se pudo guardar el bloqueo.')+' El bloqueo original permanece en la agenda.');return false;}
    finally{editingBlockLock.current=false;setEditingBlockBusy(false);}
  };
  const [blockResizePreview,setBlockResizePreview]=useState<{id:string;minutes:number}|null>(null);
  const blockResizeRef=useRef<{id:string;pointerId:number;y:number;initial:number;current:number;moved:boolean}|null>(null);
  const beginBlockResize=(event:React.PointerEvent<HTMLSpanElement>,block:StudioTimeBlock)=>{
    if(editingBlockLock.current||timeBlockSavingRef.current||!block.serverId||block.pendingSync||block.invalidInterval)return;
    event.preventDefault();event.stopPropagation();event.currentTarget.parentElement?.setAttribute('draggable','false');
    blockResizeRef.current={id:block.id,pointerId:event.pointerId,y:event.clientY,initial:block.durationMinutes,current:block.durationMinutes,moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);setBlockResizePreview({id:block.id,minutes:block.durationMinutes});
  };
  const moveBlockResize=(event:React.PointerEvent<HTMLSpanElement>)=>{
    const state=blockResizeRef.current;if(!state||state.pointerId!==event.pointerId)return;
    event.preventDefault();event.stopPropagation();
    const next=Math.min(720,Math.max(5,state.initial+Math.round((event.clientY-state.y)/agendaRowHeight)*agendaStep));
    if(Math.abs(event.clientY-state.y)>4)state.moved=true;
    if(next!==state.current){state.current=next;setBlockResizePreview({id:state.id,minutes:next});}
  };
  const endBlockResize=(event:React.PointerEvent<HTMLSpanElement>,block:StudioTimeBlock)=>{
    const state=blockResizeRef.current;if(!state||state.pointerId!==event.pointerId)return;
    event.preventDefault();event.stopPropagation();blockResizeRef.current=null;
    event.currentTarget.parentElement?.setAttribute('draggable','true');
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    setBlockResizePreview(null);
    if(state.moved&&state.current!==state.initial)void saveEditedBlock(block,block.dateKey,block.time,state.current,block.reason);
  };
  const cancelBlockResize=(event:React.PointerEvent<HTMLSpanElement>)=>{
    const state=blockResizeRef.current;if(!state||state.pointerId!==event.pointerId)return;
    blockResizeRef.current=null;event.currentTarget.parentElement?.setAttribute('draggable','true');setBlockResizePreview(null);
  };
  const handleBlockDrop=async(event:React.DragEvent,date:Date,time:string)=>{
    const id=event.dataTransfer.getData('application/x-lstudio-block');if(!id)return false;
    event.preventDefault();event.stopPropagation();
    const block=timeBlocks.find(item=>item.id===id);if(!block)return true;
    await saveEditedBlock(block,formatDateKey(date),time,block.durationMinutes,block.reason);
    return true;
  };

  const deleteTimeBlock = async (block:StudioTimeBlock) => {
    if(timeBlockSavingRef.current)return;
    if(!window.confirm((block.serverId?'¿Desbloquear este periodo: ':'¿Retirar este bloqueo local pendiente: ')+block.reason+'?'))return false;
    if(!block.serverId){setTimeBlocks(previous=>previous.filter(item=>item.id!==block.id));return true;}
    timeBlockSavingRef.current=true;setTimeBlockSaving(true);
    try {
      const token=studioApi.currentToken();
      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin')throw new Error('Necesitas conexión y sesión de administración para desbloquear.');
      let writeError:unknown=null;
      try{await studioApi.deleteTimeBlock(token,block.serverId);}catch(error){writeError=error;}
      const data=await studioApi.syncAll<{timeBlocks?:Record<string,any>[]}>(token,['timeBlocks']);
      if(studioApi.currentToken()!==token)throw new Error('La sesión ha cambiado.');
      if(!Array.isArray(data.timeBlocks)||data.timeBlocks.some(item=>item.id===block.serverId))throw writeError||new Error('No se ha confirmado la retirada del bloqueo.');
      setTimeBlocks(previous=>previous.filter(item=>item.id!==block.id));return true;
    }catch(error){alert(error instanceof Error?error.message:'No se pudo desbloquear. El periodo se conserva.');return false;}
    finally{timeBlockSavingRef.current=false;setTimeBlockSaving(false);}
  };

  const timeBlockConflict = (dateKey: string, time: string, duration = 1, excludeId?:string) => {
    const toMinutes = (value: string) => { const [h, m] = value.split(':').map(Number); return h * 60 + m; };
    const start = toMinutes(time);
    return timeBlocks.some(block => block.id !== excludeId && block.dateKey === dateKey &&
      start < toMinutes(block.time) + block.durationMinutes && start + duration > toMinutes(block.time));
  };
  const chooseSlotAction = (date: Date, day: string, time: string) => {
    const appt = appointments.find(item => isActiveAppointment(item) && item.dateKey === formatDateKey(date) && item.time === time);
    if (appt) { setViewApptModal(appt); return; }
    if(timeBlockSavingRef.current)return;
    blockDraftId.current='';setTimeBlockError('');
    setBlockMode(false); setBlockDuration(30); setBlockReason(''); setSlotAction({ date, day, time });
  };

  const [draggedApptId, setDraggedApptId] = useState<string | null>(null);
  // lst-arrastre-preciso-v1
  const agendaDragIdRef = useRef<string | null>(null);
  const [agendaDropPreview, setAgendaDropPreview] = useState<{dateKey:string;time:string;valid:boolean}|null>(null);
  const clearAgendaDrag = () => {
    agendaDragIdRef.current = null;
    setDraggedApptId(null);
    setAgendaDropPreview(null);
  };
  const [fechaSeleccionada, setFechaSeleccionada] = useState<Date>(new Date());
  const [mesNavegacion, setMesNavegacion] = useState<Date>(() => new Date(fechaSeleccionada.getFullYear(), fechaSeleccionada.getMonth(), 1));
  useEffect(() => { setMesNavegacion(new Date(fechaSeleccionada.getFullYear(), fechaSeleccionada.getMonth(), 1)); }, [fechaSeleccionada]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [targetDateObj, setTargetDateObj] = useState<Date>(new Date());
  const [targetDayName, setTargetDayName] = useState<string>("");
  const [targetTime, setTargetTime] = useState<string>("");
  const [modalClientName, setModalClientName] = useState<string>("");
  const [modalClientSearch, setModalClientSearch] = useState('');
  const [modalSelectedClientId, setModalSelectedClientId] = useState<string | null>(null);
  const [adminBookingSaving, setAdminBookingSaving] = useState(false);
  const adminBookingSavingRef = useRef(false);
  const adminBookingDraftId = useRef('');
  const quickChargeDraftId = useRef<string>();
  const [quickClientMode, setQuickClientMode] = useState(false);
  const [quickClientPin, setQuickClientPin] = useState('');
  const [quickClientSurname, setQuickClientSurname] = useState('');
  const [quickClientMessage, setQuickClientMessage] = useState('');
  const saveQuickClient = async () => {
    if (!optionalPhoneValid(modalPhone)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }
    if (!modalClientName.trim()) { alert('Indica el nombre de la persona.'); return; }
    const error = validateClientIdentity(modalEmail, quickClientPin);
    if (error) { alert(error); return; }
    const idNum = Math.max(0, ...listaClientes.map(client => client.idNum || 0)) + 1;
    const client: ClientRecord = { createdAt: new Date().toISOString(), idNum, registroId: 'LSTUDIO-' + String(idNum).padStart(3, '0'),
      nombre: modalClientName.trim(), apellidos: quickClientSurname.trim(), fechaNacimiento: '',
      telefono: internationalPhone(modalPhone), email: normalizeEmail(modalEmail), pinAcceso: quickClientPin,
      diagnostico: 'Pendiente de diagnóstico', ultimaVisita: 'Nuevo registro', proximaVisitaSugerida: '',
      formulasAplicadas: '', dniCapilar: '', prescripcionCasa: '', pastVisits: [] };
    if(clientCreationBusyRef.current)return;
    clientCreationBusyRef.current=true;
    try {
      Object.assign(client,await persistNumberedClient(client));
      setListaClientes(previous=>[...previous.filter(c=>c.serverId!==client.serverId),client]);
    } catch(error) {setQuickClientMessage(error instanceof Error?error.message:'No se pudo guardar la ficha.');return;}
    finally {clientCreationBusyRef.current=false;}
    setModalClientName((client.nombre + ' ' + client.apellidos).trim()); setModalEmail(client.email); setModalSelectedClientId(client.serverId||null);
    setQuickClientMode(false); setQuickClientPin(''); setQuickClientSurname('');
    setQuickClientMessage('Ficha creada: ' + client.registroId + '. Puedes continuar con los servicios.');
  };

  const [modalPhone, setModalPhone] = useState<string>("");
  const [modalEmail, setModalEmail] = useState<string>("");
  const [modalCatIndex, setModalCatIndex] = useState<number>(0);
  const [modalSubIndex, setModalSubIndex] = useState<number>(0);
  const [modalSelectedVariant, setModalSelectedVariant] = useState<ServiceVariant | null>(null);
  const [saturdayRequestModal, setSaturdayRequestModal] = useState<Appointment | null>(null);
  const [pendingBookingBusy, setPendingBookingBusy] = useState(false);
  const [pendingBookingError, setPendingBookingError] = useState('');
  const pendingBookingBusyRef = useRef(false);
  const registerSaturdayRequest = async () => {
    if (!saturdayRequestModal || pendingBookingBusyRef.current) return;
    pendingBookingBusyRef.current = true; setPendingBookingBusy(true); setPendingBookingError('');
    try {
      demandTracker.submit();
      const openCash = saturdayRequestModal.id === quickChargeDraftId.current;
      const saved = await persistPendingAppointment(saturdayRequestModal);
      setAppointments(previous => [...previous.filter(item => item.id !== saved.id && item.serverId !== saved.serverId), saved]);
      if (!openCash) setRegisteredAppointment(saved);
      demandTracker.complete(saved.serverId||saved.id);setDemandExplicitDate('');
      setBookingSuccessMsg('Solicitud enviada al Studio · Pendiente de confirmación de Ana.');
      setSelectedServicesToBook([]); setBookingClientNote(''); setSelectedPromotionId(null); setSelectedPromotionOrigin(null); setSelectedVoucherId(null); setIsModalOpen(false); setSaturdayRequestModal(null);
      if (openCash) openSavedAppointmentCash(saved);
      else setCurrentScreen('catalogBooking');
    } catch (error) {
      demandTracker.failed(error instanceof Error&&/hueco.*ocup/i.test(error.message),saturdayRequestModal?.id);
      setPendingBookingError(error instanceof Error ? error.message : 'No se ha podido enviar la solicitud. Conservamos tus datos para reintentar.');
    } finally { pendingBookingBusyRef.current = false; setPendingBookingBusy(false); }
  };
  const [advancePaymentModal, setAdvancePaymentModal] = useState<Appointment | null>(null);
  const serviceDepositAmount = (items: Appointment['services'], legacyDuration = 0) => appointmentDiscountDepositLimit(items||[],calculateServiceDeposit(items || [],catalog.flatMap(category=>category.subservices),bizConfig,legacyDuration));
  const createAdvancePayment = (items: Appointment['services'], legacyDuration = 0) => ({ amount: serviceDepositAmount(items,legacyDuration), reference: `LS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, status: 'pending' as const });

  // lst-bizum-card-v1
  const shareBizumCard = (appointment: Appointment) => {
    const payment=appointment.advancePayment;
    if(!staffCanManageAppointments||!payment||payment.status!=='pending'||!isActiveAppointment(appointment)||!bizConfig.bizumNumber?.trim()||Number(payment.amount)<=0|| (appointment.saturdayApproval && !['accepted','not_required'].includes(String(appointment.saturdayApproval.status)))) return;
    try {
      const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('No se puede generar la tarjeta.');
      const gold='#E4C687',cream='#FFF8EE',muted='#D6CBB8';
      const center=(text:string,y:number,size:number,color=cream,font='Arial',weight='400')=>{
        ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,540,y,900);
      };
      const wrapped=(text:string,y:number,size:number,color=cream,maxLines=3)=>{
        ctx.font=size+'px Arial';const lines:string[]=[];let line='';
        for(const word of text.split(/\s+/)){const next=line?line+' '+word:word;if(line && ctx.measureText(next).width>850){lines.push(line);line=word;}else line=next;}
        if(line)lines.push(line);
        const shown=lines.slice(0,maxLines);if(lines.length>maxLines)shown[shown.length-1]+='…';
        shown.forEach((value,i)=>center(value,y+i*(size+10),size,color));return shown.length;
      };
      const rule=(y:number)=>{ctx.strokeStyle='#947749';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(100,y);ctx.lineTo(980,y);ctx.stroke();};
      ctx.fillStyle='#29231F';ctx.fillRect(0,0,1080,1440);ctx.strokeStyle='#947749';ctx.lineWidth=3;ctx.strokeRect(28,28,1024,1384);
      center('L’STUDIO ANA',110,67,gold,'Georgia','600');center('H A I R   E X P E R I E N C E',180,24,muted);rule(225);
      center('Tu solicitud ha sido aceptada',300,50,gold,'Georgia','600');
      center('Solo falta confirmar la reserva anticipada',365,28,cream);
      wrapped(appointment.clientName,430,36,gold,2);
      ctx.fillStyle='#383029';ctx.fillRect(75,515,930,390);
      wrapped(hideServicePriceText(appointmentServiceNames(appointment))||'Servicios reservados',565,32,cream,3);
      center(appointment.dateKey.split('-').reverse().join('/')+'  ·  '+appointment.time,715,48,cream,'Georgia','600');
      center('RESERVA ANTICIPADA POR BIZUM',790,26,muted);
      center(new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(Number(payment.amount)),855,76,gold,'Georgia','600');
      center('Bizum al '+bizConfig.bizumNumber,960,38,cream,'Arial','600');
      center('CONCEPTO',1020,23,muted);
      wrapped(advancePaymentConcept(appointment),1065,29,cream,3);
      rule(1190);center('PENDIENTE DE PAGO',1235,30,gold,'Arial','700');
      center('Confirmaremos tu reserva al comprobar el pago.',1290,27,cream);
      center('Gracias por confiar en nosotros.',1350,28,gold,'Georgia');
      const bytes=Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
      const blob=new Blob([bytes],{type:'image/png'});
      const image=new File([blob],'reserva-bizum-'+String(payment.reference||'cita').replace(/[^a-zA-Z0-9_-]/g,'')+'.png',{type:'image/png'});
      const download=()=>{
        const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=image.name;document.body.appendChild(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
        window.alert('Tarjeta descargada. Abre el WhatsApp del cliente y adjunta la imagen.');
      };
      if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[image]})){
        navigator.share({files:[image],title:'L’Studio Ana · Reserva anticipada'}).catch(error=>{if(error?.name!=='AbortError')download();});
      }else download();
    }catch(error){window.alert(error instanceof Error?error.message:'No se pudo crear la tarjeta.');}
  };
  const advancePaymentConcept = (appointment: Appointment) => `${appointment.clientName} · Reserva anticipada · ${appointment.advancePayment?.reference || ''}`;
  useEffect(() => { setPendingBookingError(''); }, [saturdayRequestModal?.id, advancePaymentModal?.id]);
  const persistPendingAppointmentCore = async (draft: Appointment): Promise<Appointment> => {
    const token = studioApi.currentToken();
    if (!studioApi.serverConfigured || !token) throw new Error('Necesitas conexión y una sesión válida para enviar la solicitud. Tus datos siguen aquí.');
    // Recover an earlier successful send if its response was lost; do not create a second booking.
    const before = await studioApi.syncAll<{ appointments?: Record<string, any>[]; clients?: Record<string, any>[] }>(token, studioApi.storedRole()==='client'?['appointments']:['appointments','clients']);
    const existing = before.appointments?.find(row => row.id === draft.serverId || String(row.source_legacy_id || '') === draft.id);
    if (existing) {
      const saved = mapServerAppointment(existing);
      if (!quickAppointmentPricesMatch(draft, saved)) throw new Error('La cita ya está guardada con otros precios. Compruébala en la agenda antes de cobrar.');
      if(String(saved.clientNote||'')!==String(draft.clientNote||'').trim())throw new Error('La cita ya se guardó con otra nota. Revisa la reserva antes de volver a enviarla.');
      if(studioApi.storedRole()==='admin'&&!!saved.depositWaived!==!!draft.depositWaived)throw new Error('La cita ya se guardó con otra condición de anticipo. Abre la cita para revisarla antes de cambiarla.');
      if (saved.dateKey !== draft.dateKey || saved.time !== draft.time || saved.email.trim().toLowerCase() !== draft.email.trim().toLowerCase()) throw new Error('Hay una reserva con esta referencia y otros datos. Revisa Mis citas o consulta con Ana antes de reintentar.');
      return saved;
    }
    // Admin bookings must target the registered client's push subscriptions, not the admin session.
    let bookingClientId: string | null = studioApi.storedRole() === 'admin' ? (draft.clientId || null) : (currentClientRecord?.serverId || studioApi.storedClientId() || null);
    if (studioApi.storedRole() === 'admin') {
      const email = normalizeEmail(draft.email);
      const matches = (before.clients || []).filter(client => email && normalizeEmail(String(client.email || '')) === email);
      if (bookingClientId && !(before.clients||[]).some(c=>c.id===bookingClientId)) throw new Error('La ficha seleccionada no aparece en el servidor. Actualiza Clientes.');
      if (!bookingClientId && matches.length > 1) throw new Error('Hay varias fichas con este email. Selecciona la persona por su nombre o número de ficha.');
      bookingClientId = bookingClientId || (matches.length === 1 ? String(matches[0].id) : null);
      if (!bookingClientId && !email) throw new Error('Para una cita sin correo, selecciona primero una ficha registrada.');
    }
    let result:Awaited<ReturnType<typeof studioApi.createAppointmentOnServer>>;
    try{
      result = await studioApi.createAppointmentOnServer(token, {
      reservationPolicyVersion:1,
      id: draft.id, clientId: bookingClientId, voucherId: draft.voucherId, voucherExpectedCents:draft.voucher?.amountCents, promotionId: draft.promotion?.promotionId, promotionOriginId: draft.promotionOrigin?.id,
      dateKey: draft.dateKey, time: draft.time, dayName: draft.dayName,
      durationMinutes: draft.durationMinutes, bookingChannel: draft.bookingChannel || (studioApi.storedRole() === 'admin' ? 'admin' : 'portal'),
      approval: draft.saturdayApproval ? { status: draft.saturdayApproval.status, reason: draft.saturdayApproval.reason, reference: draft.saturdayApproval.reference } : null,
      advancePayment: draft.advancePayment ? { status: draft.advancePayment.status, amount: draft.advancePayment.amount, reference: draft.advancePayment.reference } : null,
      ...(studioApi.storedRole()==='admin'?{waiveDeposit:!!draft.depositWaived}:{}),
      clientNote: draft.clientNote?.trim()||'',
      services: draft.services, clientName: draft.clientName, phone: draft.phone, email: draft.email,
      serviceCategory: draft.serviceCategory, serviceSubcategory: draft.serviceSubcategory,
      selectedVariant: draft.selectedVariant, remindersStatus: draft.remindersStatus,
      professionalId: draft.professionalId, professionalName: draft.professionalName,
    });
    }catch(error){
      // A duplicate response or a lost connection may still correspond to a committed reservation.
      try{
        const check=await studioApi.syncAll<{appointments?:Record<string,any>[]}>(token,['appointments']);
        const row=check.appointments?.find(item=>String(item.source_legacy_id||'')===draft.id);
        if(row){const saved=mapServerAppointment(row);if(quickAppointmentPricesMatch(draft,saved)&&saved.dateKey===draft.dateKey&&saved.time===draft.time&&saved.email.trim().toLowerCase()===draft.email.trim().toLowerCase()&&(saved.voucherId||null)===(draft.voucherId||null)&&(studioApi.storedRole()!=='admin'||!!saved.depositWaived===!!draft.depositWaived)&&String(saved.clientNote||'')===String(draft.clientNote||'').trim())return saved;}
      }catch{/* Retain the original reference when persistence remains uncertain. */}
      throw error;
    }
    if (!result.ok || !result.id) throw new Error('El servidor no ha confirmado el guardado. Reintenta sin cerrar esta ventana.');
    let confirmedRow:Record<string,any>|undefined;
    try {
      const after=await studioApi.syncAll<{appointments?:Record<string,any>[]}>(token,['appointments']);
      confirmedRow=after.appointments?.find(item=>item.id===result.id);
    }catch{/* The successful POST can confirm persistence when readback is unavailable. */}
    if(confirmedRow){
      const saved=mapServerAppointment(confirmedRow);
      if (!quickAppointmentPricesMatch(draft, saved)) throw new Error('No se pudieron verificar los precios de la cita guardada. Compruébalos en la agenda antes de cobrar.');
      if(String(saved.clientNote||'')!==String(draft.clientNote||'').trim())throw new Error('No se pudo verificar la nota de la cita. Conservamos el texto para comprobarlo antes de reintentar.');
      if(studioApi.storedRole()==='admin'&&(!!saved.depositWaived!==!!draft.depositWaived||draft.depositWaived&&saved.advancePayment))throw new Error('No se confirmó la condición de anticipo. Revisa la cita guardada antes de reintentar.');
      return saved;
    }
    if(studioApi.storedRole()==='admin'&&(!!result.depositWaived!==!!draft.depositWaived||draft.depositWaived&&result.depositStatus!=='not_required'))throw new Error('No se confirmó la exención del anticipo. Revisa la cita antes de reintentar.');
    if(String(result.clientNote||'')!==String(draft.clientNote||'').trim())throw new Error('El servidor no confirmó la nota de la reserva. Comprueba que studio-api esté actualizado y reintenta sin cerrar el formulario.');
    return { ...draft, clientId:bookingClientId, clientNote:result.clientNote||'', depositWaived:result.depositWaived===true, serverId: result.id, voucher:result.voucherSummary||draft.voucher,
      advancePayment:result.depositStatus===undefined?draft.advancePayment:['pending','confirmed','received','paid'].includes(result.depositStatus)?{amount:Number(result.depositAmount)||0,reference:result.depositReference||'',status:result.depositStatus==='pending'?'pending':'confirmed'}:undefined };
  };
  const portalBookingIdentity=(draft:Appointment)=>JSON.stringify([
    draft.dateKey,draft.time,draft.professionalId||null,draft.voucherId||null,draft.promotion?.promotionId||null,draft.promotionOrigin?.id||null,
    (draft.services||[]).map(item=>[item.sub.id,item.variant?.id||null]),String(draft.clientNote||'').trim()
  ]);
  const persistPendingAppointment=async(draft:Appointment):Promise<Appointment>=>{
    if(studioApi.storedRole()!=='client'||draft.bookingChannel!=='portal')return persistPendingAppointmentCore(draft);
    const token=studioApi.currentToken(),clientId=studioApi.storedClientId();
    if(!token||!clientId||clientId!==currentClientRecord?.serverId)throw new Error('Vuelve a entrar en tu perfil antes de enviar la reserva.');
    if(portalSendCheckLock.current)throw new Error('Espera a que termine la comprobación de la reserva anterior.');
    if(!navigator.onLine)throw new Error('Sin conexión. Conservamos la selección mientras mantengas abierta esta pantalla.');
    const key=await portalSendKey(clientId),fingerprint=await bookingDigest(portalBookingIdentity(draft));
    if(studioApi.currentToken()!==token||studioApi.storedClientId()!==clientId)throw new Error('La sesión ha cambiado.');
    const previous=readPortalSend(key);
    if(previous&&previous.fingerprint!==fingerprint){
      // A changed selection never receives a second reference while the previous send is uncertain.
      if(!window.confirm(currentLang==='es'?'Hay un envío anterior sin verificar. Si continúas, se comprobará primero esa referencia. Si ya existe una reserva distinta, consulta Mis citas. ¿Continuar con tu selección actual?':'A previous booking is unverified. Continuing will check the same reference first. If another booking exists, review My appointments. Continue with your current selection?'))throw new Error(currentLang==='es'?'Comprueba el envío pendiente antes de continuar.':'Check the pending booking before continuing.');
    }
    const reference=previous?.reference||draft.id;
    const marker={reference,fingerprint};
    // Fail before transmission if the browser cannot preserve the retry reference.
    try{writePortalSend(key,marker);}catch{throw new Error(currentLang==='es'?'El navegador no permite guardar la referencia de reserva. Habilita el almacenamiento de sesión o contacta con L’Studio.':'Your browser cannot preserve the booking reference. Enable session storage or contact L’Studio.');}
    setPortalSendMarker(marker);setPortalSendMessage('');
    const saved=await persistPendingAppointmentCore({...draft,id:reference});
    if(studioApi.currentToken()!==token||studioApi.storedClientId()!==clientId)throw new Error('La sesión ha cambiado. Comprueba Mis citas.');
    if(saved.id!==reference||portalBookingIdentity(saved)!==portalBookingIdentity(draft))throw new Error(currentLang==='es'?'La referencia corresponde a una reserva distinta. Comprueba el envío pendiente en tu perfil.':'This reference belongs to a different booking. Check the pending booking in your profile.');
    clearPortalSend(key,reference);setPortalSendMarker(null);return saved;
  };
  const savePendingAdvanceAppointment = async () => {
    if (!advancePaymentModal || pendingBookingBusyRef.current) return;
    pendingBookingBusyRef.current = true; setPendingBookingBusy(true); setPendingBookingError('');
    try {
      demandTracker.submit();
      const openCash = advancePaymentModal.id === quickChargeDraftId.current;
      const saved = await persistPendingAppointment(advancePaymentModal);
      setAppointments(previous => [...previous.filter(item => item.id !== saved.id && item.serverId !== saved.serverId), saved]);
      if (!openCash) setRegisteredAppointment(saved);
      demandTracker.complete(saved.serverId||saved.id);setDemandExplicitDate('');
      setBookingSuccessMsg(saved.saturdayApproval?.status === 'pending' ? 'Solicitud enviada al Studio · Pendiente de confirmación de Ana.' : 'Solicitud enviada al Studio · Pendiente de comprobar el anticipo.');
      setSelectedServicesToBook([]); setBookingClientNote(''); setSelectedPromotionId(null); setSelectedPromotionOrigin(null); setSelectedVoucherId(null); setIsModalOpen(false); setAdvancePaymentModal(null);
      if (openCash) openSavedAppointmentCash(saved);
      else setCurrentScreen('catalogBooking');
    } catch (error) {
      demandTracker.failed(error instanceof Error&&/hueco.*ocup/i.test(error.message),advancePaymentModal?.id);
      setPendingBookingError(error instanceof Error ? error.message : 'No se ha podido enviar la solicitud. Conservamos tus datos para reintentar.');
    } finally { pendingBookingBusyRef.current = false; setPendingBookingBusy(false); }
  };
  const [modalWaiveDeposit,setModalWaiveDeposit]=useState(false);
  const [modalServices, setModalServices] = useState<NonNullable<Appointment['services']>>([]);
  const getModalService = (showWarning = true) => {
    const category = catalog[modalCatIndex];
    const sub = category?.subservices[modalSubIndex];
    if (!category || !sub) return null;

    if (sub.hasVariants && sub.variants?.length && !modalSelectedVariant) {
      if (showWarning) alert('Por favor, selecciona una variante.');
      return null;
    }
    return { categoryId: category.id, categoryName: `${category.code} < ${category.title}`, sub, variant: sub.hasVariants ? modalSelectedVariant : null };
  };
  const handleAddModalService = () => {
    const item = getModalService();
    if (!item) return;
    setModalServices(previous => {
      const existing = previous.findIndex(entry => entry.sub.id === item.sub.id);
      if (existing < 0) return [...previous, item];
      const saved = previous[existing];
      if (saved.appointmentDiscount?.kind === 'price' && saved.variant?.id === item.variant?.id) return previous;
      return previous.map((entry, index) => index === existing ? item : entry);
    });
  };
  const getServiceDuration = (items: { sub: SubService; variant: ServiceVariant | null }[]) =>
    items.reduce((total, item) => total + (parseInt((item.variant?.duration || item.sub.duration).match(/\d+/)?.[0] || '45', 10)), 0);

  const getBufferDuration = (items: {sub:SubService}[]) => Math.max(0,...items.map(item=>{
    const current=catalog.flatMap(c=>c.subservices).find(s=>s.id===item.sub.id)||item.sub;
    return Number.isFinite(current.bufferMinutes)?Math.max(0,Math.min(120,Math.round(current.bufferMinutes!))):0;
  }));
  const getModalDuration = (items: {sub:SubService;variant:ServiceVariant|null}[]) => getServiceDuration(items)+getBufferDuration(items);

  const selectedPromotion = bizConfig.promotions?.find(item => item.id === selectedPromotionId);
  const promotionPreview = (date = '') => {
    if (!selectedPromotionId) return { discount: null as PromotionDiscount | null, error: '' };
    try {
      return { discount: calculatePromotionDiscount(selectedPromotion, selectedServicesToBook, catalog.flatMap(cat => cat.subservices), date, madridTodayForPromotion()), error: '' };
    } catch (error) { return { discount: null as PromotionDiscount | null, error: error instanceof Error ? error.message : 'Revisa la promoción.' }; }
  };
  const madridTodayForPromotion = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const renderPromotionSummary = () => {
    if (!selectedPromotionId) return null;
    const preview = promotionPreview();
    return <section style={{ border: '1px solid #C99E52', borderRadius: 10, padding: 12, margin: '10px 0', color: '#E4C687', fontSize: 13 }}>
      <strong>Promoción: {selectedPromotion?.title || 'No disponible'}</strong>
      {preview.discount ? <p>{preview.discount.serviceName}{preview.discount.variantName ? ' · ' + preview.discount.variantName : ''}{portalShowsPrices ? <>: <del>{preview.discount.originalAmount.toFixed(2)} €</del> → <strong>{preview.discount.finalAmount.toFixed(2)} €</strong> (−{preview.discount.percent} %). Los otros servicios conservan su precio.</> : <> · Descuento del {preview.discount.percent} %.</>}</p> : <p role="status">{preview.error}</p>}
      <button type="button" onClick={() => { setSelectedPromotionId(null); setSelectedPromotionOrigin(null); }} style={{ minHeight: 44, background: 'transparent', border: '1px solid #67543C', color: '#FFF8EE', borderRadius: 6 }}>Continuar sin promoción</button>
    </section>;
  };
  const getSelectionTotal = (items: { sub: SubService; variant: ServiceVariant | null }[]) => {
    let total = 0;
    let orientative = false;
    for (const item of items) {
      const price = String(item.variant?.price || item.sub.price || '');
      const value = exactPrice(price) ?? parseFloat(price.replace(/\./g, '').replace(',', '.').match(/\d+(\.\d+)?/)?.[0] || '');
      if (!Number.isFinite(value)) { orientative = true; continue; }
      if (/consultar|desde|aprox/i.test(price) || (item.sub.priceType && item.sub.priceType !== 'fijo')) orientative = true;
      total += value;
    }
    const discount = selectedPromotionId && items === selectedServicesToBook ? promotionPreview().discount : null;
    return { total: Math.round((total - (discount?.discountAmount || 0)) * 100) / 100, orientative };
  };

  const [viewApptModal, setViewApptModal] = useState<Appointment | null>(null);
  const [appointmentToCharge, setAppointmentToCharge] = useState<Appointment | null>(null);
  useEffect(() => {
    if (currentScreen !== 'adminPanel') setAppointmentToCharge(null);
  }, [currentScreen]);
  function openSavedAppointmentCash(saved: Appointment) {
    if (!saved.serverId) return;
    quickChargeDraftId.current = undefined;
    setCurrentScreen('adminPanel');
    setAppointmentToCharge(saved);
  }
  const [bizumSavingId, setBizumSavingId] = useState<string | null>(null);
  const [bizumSaveError, setBizumSaveError] = useState<{ id: string; message: string } | null>(null);
  const bizumSavingRef = useRef(false);
  const [deletingAppointmentId, setDeletingAppointmentId] = useState<string | null>(null);
  const deletingAppointmentRef = useRef(false);
  const approvalSavingRef = useRef(false);
  const [approvalSavingId, setApprovalSavingId] = useState<string | null>(null);
  const [approvalSaveError, setApprovalSaveError] = useState<{ id: string; message: string } | null>(null);

  useEffect(() => {
    if (!viewApptModal || currentScreen !== 'adminPanel') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setViewApptModal(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [viewApptModal?.id, currentScreen]);

  const [appointmentNoteDraft, setAppointmentNoteDraft] = useState('');
  const [notesSaving, setNotesSaving] = useState(false);
  const notesSavingRef = useRef(false);
  const [notesFeedback, setNotesFeedback] = useState('');
  useEffect(() => { setNotesFeedback(''); }, [viewApptModal?.id]);
  const saveAppointmentNotes = async () => {
    if (!viewApptModal || notesSavingRef.current) return;
    const appointment = viewApptModal; const note = appointmentNoteDraft;
    notesSavingRef.current = true; setNotesSaving(true); setNotesFeedback('');
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') throw new Error('Necesitas una sesión de administración y conexión para guardar las notas.');
      const before = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
      const row = before.appointments?.find(item => item.id === appointment.serverId || item.id === appointment.id || String(item.source_legacy_id || '') === appointment.id);
      if (!row) throw new Error('La cita no está guardada en el servidor. Actualiza la agenda antes de reintentar.');
      await studioApi.updateAppointmentOnServer(token, { id: row.id, internalNotes: note });
      const after = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
      const savedRow = after.appointments?.find(item => item.id === row.id);
      if (!savedRow || String(savedRow.client_snapshot?.internalNotes || '') !== note) throw new Error('No se ha podido verificar el guardado. Conservamos tu texto; comprueba que studio-api esté actualizado y reintenta.');
      setAppointments(previous => previous.map(item => item.id === appointment.id || item.serverId === row.id ? { ...item, internalNotes: note } : item));
      setViewApptModal(current => current?.id === appointment.id ? { ...current, internalNotes: note } : current);
      setNotesFeedback('Notas guardadas en el servidor.');
    } catch (error) { setNotesFeedback(error instanceof Error ? error.message : 'No se pudieron guardar las notas. Tu texto sigue aquí.'); }
    finally { notesSavingRef.current = false; setNotesSaving(false); }
  };
  useEffect(() => { setAppointmentNoteDraft(viewApptModal?.internalNotes || ''); }, [viewApptModal?.id]);
  const [appointmentEmails, setAppointmentEmails] = useState<studioApi.AppointmentEmailRow[]>([]);
  const [appointmentEmailsLoading, setAppointmentEmailsLoading] = useState(false);
  const [appointmentEmailsError, setAppointmentEmailsError] = useState<string | null>(null);
  const whatsappStatusRequest = useRef(0);
  const pushStatusRequest = useRef(0);
  const [appointmentWhatsApp, setAppointmentWhatsApp] = useState<studioApi.AppointmentWhatsAppRow[]>([]);
  const [appointmentWhatsAppLoading, setAppointmentWhatsAppLoading] = useState(false);
  const [appointmentWhatsAppError, setAppointmentWhatsAppError] = useState<string | null>(null);
  const [appointmentPushes, setAppointmentPushes] = useState<studioApi.PushStatusRow[]>([]);
  const [appointmentPushesLoading, setAppointmentPushesLoading] = useState(false);
  const [appointmentPushesError, setAppointmentPushesError] = useState<string | null>(null);
  useEffect(() => { setAppointmentEmails([]); setAppointmentEmailsError(null); }, [viewApptModal?.id]);
  useEffect(() => {
    whatsappStatusRequest.current++; pushStatusRequest.current++;
    setAppointmentWhatsApp([]); setAppointmentWhatsAppError(null); setAppointmentWhatsAppLoading(false);
    setAppointmentPushes([]); setAppointmentPushesError(null); setAppointmentPushesLoading(false);
    return () => { whatsappStatusRequest.current++; pushStatusRequest.current++; };
  }, [viewApptModal?.id]);
  const validRecipientEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').toLowerCase().trim());
  const validRecipientPhone = (value: string) => {
    return !!phoneDigits(value);
  };
  const whatsappStatusLabel = (status: string) => ({
    scheduled: 'Pendiente', sending: 'Enviando', sent: 'Enviado', delivered: 'Entregado', read: 'Leído', failed: 'Error', skipped: 'Anulado',
  } as Record<string, string>)[status] || status;
  const whatsappStatusColor = (status: string) => ({
    sent: '#8FC98F', delivered: '#8FC98F', read: '#8FC98F', scheduled: '#E4C687', sending: '#E4C687', failed: '#C0392B', skipped: '#8A7E6E',
  } as Record<string, string>)[status] || '#D6CBB8';
  const loadAppointmentWhatsApp = async () => {
    if (!viewApptModal) return;
    const requestId = ++whatsappStatusRequest.current;
    setAppointmentWhatsAppLoading(true); setAppointmentWhatsAppError(null);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') throw new Error('Inicia sesión como administradora para consultar el estado.');
      const appointmentId = viewApptModal.serverId;
      if (!appointmentId) throw new Error('Esta cita no tiene identificador del servidor. Cierra la ficha y actualiza la agenda para sincronizarla. Consultar el estado no creará otra cita.');
      const result = await statusWithTimeout(studioApi.fetchAppointmentWhatsApp(token, appointmentId));
      if (requestId !== whatsappStatusRequest.current) return;
      setAppointmentWhatsApp(Array.isArray(result.messages) ? result.messages : []);
      if (!result.messages?.length) setAppointmentWhatsAppError('El servidor no devuelve envíos de WhatsApp para esta cita. Revisa la configuración y el procesamiento de notificaciones.');
    } catch (err) {
      if (requestId === whatsappStatusRequest.current) setAppointmentWhatsAppError(err instanceof Error ? err.message : 'No se pudo consultar el estado de WhatsApp.');
    } finally {
      if (requestId === whatsappStatusRequest.current) setAppointmentWhatsAppLoading(false);
    }
  };
  const loadAppointmentPushes = async () => {
    if (!viewApptModal) return;
    const requestId = ++pushStatusRequest.current;
    setAppointmentPushesLoading(true); setAppointmentPushesError(null);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') throw new Error('Inicia sesión como administradora para consultar el estado.');
      const appointmentId = viewApptModal.serverId;
      if (!appointmentId) throw new Error('Esta cita no tiene identificador del servidor. Cierra la ficha y actualiza la agenda para sincronizarla. Consultar el estado no creará otra cita.');
      const result = await statusWithTimeout(studioApi.fetchAppointmentPushes(token, appointmentId));
      if (requestId !== pushStatusRequest.current) return;
      setAppointmentPushes(Array.isArray(result.pushes) ? result.pushes : []);
      if (!result.pushes?.length) setAppointmentPushesError('El servidor no devuelve envíos de push para esta cita. Revisa la configuración y el procesamiento de notificaciones.');
    } catch (err) {
      if (requestId === pushStatusRequest.current) setAppointmentPushesError(err instanceof Error ? err.message : 'No se pudo consultar el estado de push.');
    } finally {
      if (requestId === pushStatusRequest.current) setAppointmentPushesLoading(false);
    }
  };
  const pushKindLabel = (kind: string) => ({
    late_arrival_10m: 'Aviso de llegada · 10 minutos',
    confirmation: 'Confirmación',
    pending: 'Solicitud pendiente',
    update: 'Modificación',
  } as Record<string, string>)[kind] || kind;
  const pushStatusLabelAdmin = (status: string) => ({
    accepted: 'Aceptado por el servicio',
    delivered: 'Entregado en el dispositivo',
    failed: 'Error',
    expired: 'Suscripción caducada',
    sending: 'Enviando',
  } as Record<string, string>)[status] || status;
  const pushStatusColorAdmin = (status: string) => ({
    accepted: '#8FC98F', delivered: '#8FC98F', failed: '#C0392B', expired: '#8A7E6E', sending: '#E4C687',
  } as Record<string, string>)[status] || '#D6CBB8';
  const emailKindLabel = (kind: string) => ({
    review_request: 'Solicitud de opinión NPS',
    confirmation: 'Confirmación de reserva',
    request_received: 'Solicitud recibida',
    update: 'Actualización de cita',
    cancellation: 'Cancelación',
    reminder_48h: 'Recordatorio 48 h',
    reminder_24h: 'Recordatorio 24 h',
  } as Record<string, string>)[kind] || kind;
  const emailStatusLabel = (status: string) => ({
    scheduled: 'Programado',
    sending: 'Enviando',
    sent: 'Enviado',
    failed: 'Error',
    skipped: 'Anulado',
  } as Record<string, string>)[status] || status;
  const emailStatusColor = (status: string) => ({
    sent: '#8FC98F', scheduled: '#E4C687', sending: '#E4C687', failed: '#C0392B', skipped: '#8A7E6E',
  } as Record<string, string>)[status] || '#D6CBB8';
  const loadAppointmentEmails = async () => {
    if (!viewApptModal || !studioApi.serverConfigured || studioApi.storedRole() !== 'admin') return;
    setAppointmentEmailsLoading(true); setAppointmentEmailsError(null);
    try {
      let appointmentId = viewApptModal.serverId;
      // A local-only appointment has no UUID yet: save it first so its
      // notifications can be consulted, without inventing an identifier.
      if (!appointmentId && viewApptModal.dateKey && viewApptModal.time) {
        const created = await studioApi.createAppointmentOnServer(studioApi.currentToken()!, {
          id: viewApptModal.id,
          dateKey: viewApptModal.dateKey,
          time: viewApptModal.time,
          dayName: viewApptModal.dayName,
          durationMinutes: viewApptModal.durationMinutes,
          bookingChannel: viewApptModal.bookingChannel || 'admin',
          services: viewApptModal.services ?? [],
          clientName: viewApptModal.clientName,
          phone: viewApptModal.phone,
          email: viewApptModal.email,
          serviceCategory: viewApptModal.serviceCategory,
          serviceSubcategory: viewApptModal.serviceSubcategory,
          selectedVariant: viewApptModal.selectedVariant ?? null,
          remindersStatus: viewApptModal.remindersStatus,
        });
        appointmentId = created.id;
        const synced: Appointment = { ...viewApptModal, serverId: created.id };
        setViewApptModal(synced);
        setAppointments(previous => previous.map(item => item.id === synced.id ? synced : item));
      }
      if (!appointmentId) { setAppointmentEmails([]); return; }
      const result = await studioApi.fetchAppointmentEmails(studioApi.currentToken()!, appointmentId);
      setAppointmentEmails(Array.isArray(result.emails) ? result.emails : []);
    } catch (error) {
      setAppointmentEmails([]);
      setAppointmentEmailsError('No se pudo consultar el estado de los emails. Inténtalo de nuevo en unos segundos.');
      console.error('email-status failed:', error);
    } finally {
      setAppointmentEmailsLoading(false);
    }
  };
  const [emailConfigStatus, setEmailConfigStatus] = useState<studioApi.EmailConfigStatus | null>(null);
  const [whatsappConfigStatus, setWhatsappConfigStatus] = useState<studioApi.WhatsAppConfigStatus | null>(null);
  useEffect(() => {
    if (currentScreen !== 'adminPanel' || !studioApi.serverConfigured || studioApi.storedRole() !== 'admin') return;
    studioApi.fetchEmailConfigStatus(studioApi.currentToken()!)
      .then(status => setEmailConfigStatus(status))
      .catch(() => setEmailConfigStatus(null));
    studioApi.fetchWhatsAppConfigStatus(studioApi.currentToken()!)
      .then(status => setWhatsappConfigStatus(status))
      .catch(() => setWhatsappConfigStatus(null));
  }, [currentScreen]);
  useEffect(() => { setAppointmentNoteDraft(viewApptModal?.internalNotes || ''); }, [viewApptModal?.id]);
  const [adminStatusRequest,setAdminStatusRequest]=useState<{appointment:Appointment;status:'cancelled'|'no_show'}|null>(null);
  const [adminStatusBusy,setAdminStatusBusy]=useState(false);
  const [adminStatusError,setAdminStatusError]=useState('');
  const adminStatusBusyRef=useRef(false);
  const changeAppointmentStatus=(appointment:Appointment,status:'cancelled'|'no_show')=>{
    if(currentScreen!=='adminPanel'||studioApi.storedRole()!=='admin')return;
    if(adminStatusBusyRef.current)return;
    setAdminStatusError('');setAdminStatusRequest({appointment,status});
  };
  const confirmAdminAppointmentStatus=async()=>{
    if(!adminStatusRequest||adminStatusBusyRef.current)return;
    const {appointment,status}=adminStatusRequest;
    adminStatusBusyRef.current=true;setAdminStatusBusy(true);setAdminStatusError('');
    try{
      const token=studioApi.currentToken();
      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin'||currentScreen!=='adminPanel')throw new Error('Accede a la intranet para gestionar esta cita.');
      const data=await studioApi.syncAll<{appointments?:Record<string,any>[]}>(token,['appointments']);
      const row=data.appointments?.find(item=>item.id===appointment.serverId||item.id===appointment.id||String(item.source_legacy_id||'')===appointment.id);
      if(!row)throw new Error('No se encontró la cita. Actualiza la agenda antes de reintentar.');
      const fresh=mapServerAppointment(row);
      if(fresh.completedAt)throw new Error('Una visita realizada ya consta en el pasaporte.');
      if(status==='no_show'&&appointmentPolicyInstant(`${fresh.dateKey}T${fresh.time}:00`)>Date.now())throw new Error('La cita todavía no ha comenzado.');
      if(fresh.lifecycleStatus!==status){
        const result=await studioApi.updateAppointmentOnServer(token,{id:row.id,lifecycleStatus:status});
        if(!result.ok)throw new Error('El servidor no confirmó el cambio. Actualiza la agenda antes de reintentar.');
      }
      const updated:Appointment={...fresh,lifecycleStatus:status,statusChangedAt:new Date().toISOString(),remindersStatus:{email48h:false,whatsapp48h:false,whatsapp24h:false,whatsapp2h:false}};
      setAppointments(previous=>previous.map(item=>item.id===appointment.id||item.serverId===row.id?updated:item));
      setViewApptModal(previous=>previous&&(previous.id===appointment.id||previous.serverId===row.id)?updated:previous);
      setAdminStatusRequest(null);
    }catch(error){setAdminStatusError(error instanceof Error?error.message:'No se pudo confirmar el cambio. La cita se conserva.');}
    finally{adminStatusBusyRef.current=false;setAdminStatusBusy(false);}
  };
  const renderCourtesyAction=(appointment:Appointment)=>{
    if(currentScreen!=='adminPanel'||!canOfferCourtesyMessage(appointment))return null;
    const url=cancelledWhatsAppUrl(appointment.phone);
    if(!url)return null;
    return <details style={{padding:10,border:'1px solid #655039',borderRadius:8,color:'#D6CBB8',fontSize:12}}><summary style={{cursor:'pointer'}}>Aviso opcional por retraso</summary><p style={{lineHeight:1.6}}>Solo utiliza este mensaje si la cancelación se debe a que la persona no llegó y no avisó. La cita ya está cancelada.</p><a href={url} target="_blank" rel="noopener noreferrer" style={{color:'#E4C687',display:'inline-block',padding:'10px 0'}}>Preparar WhatsApp de los 15 minutos de cortesía</a></details>;
  };

  const cancellationBusyRef=useRef(false);
  const [cancellationBusy,setCancellationBusy]=useState(false);
  const [cancellationError,setCancellationError]=useState('');
  const staffCanManageAppointments=currentScreen==='adminPanel'&&studioApi.storedRole()==='admin';
  const canManageAppointment=(appointment:Appointment)=>staffCanManageAppointments||canChangePortalAppointment(appointment);
  const contactPhone=String(bizConfig.studioWhatsapp||bizConfig.phone||'').replace(/\D/g,'');
  const contactNumber=contactPhone.length===9?'34'+contactPhone:contactPhone;
  const policyContact=/^\d{10,15}$/.test(contactNumber)?'https://wa.me/'+contactNumber:undefined;
  const policyNotice=()=> <aside role="status" style={{background:'#29231F',border:'1px solid #C5A059',borderRadius:10,padding:16,color:'#FFF8EE',fontSize:13,lineHeight:1.65}}>
    <strong style={{display:'block',color:'#E4C687',fontSize:15,marginBottom:8}}>{t('appointmentManageClosed')}</strong>
    <p style={{margin:'0 0 8px'}}>{t('appointmentPolicy24h')}</p>
    <p style={{margin:0}}>{t('appointmentManageContact')}</p>
    {policyContact&&<a href={policyContact} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',minHeight:44,color:'#E4C687',textDecoration:'underline',marginTop:8}}>{t('feedbackContact')}</a>}
  </aside>;
  const handleConfirmCancelAppointment = async (appointment: Appointment) => {
    if(cancellationBusyRef.current)return;
    setCancellationError('');
    if (appointment.lifecycleStatus === 'cancelled' || appointment.completedAt) { setCancelApptModal(null); return; }
    if(!canManageAppointment(appointment)){setCancellationError(localActionError(CANCELLATION_NOTICE,'portalErrorCancel'));return;}
    cancellationBusyRef.current=true;setCancellationBusy(true);
    try{
      const token=studioApi.currentToken();
      if(!studioApi.serverConfigured||!token)throw new Error('Necesitas conexión y una sesión válida para cancelar. La cita se conserva.');
      const before=await studioApi.syncAll<{appointments?:Record<string,any>[]}>(token,['appointments']);
      const row=before.appointments?.find(item=>item.id===appointment.serverId||item.id===appointment.id||String(item.source_legacy_id||'')===appointment.id);
      if(!row)throw new Error('No se encontró la cita. Actualiza el portal antes de reintentar.');
      const fresh=mapServerAppointment(row);
      if(row.lifecycle_status!=='cancelled'){
        if(!canManageAppointment(fresh))throw new Error(CANCELLATION_NOTICE);
        const result=await studioApi.updateAppointmentOnServer(token,{id:row.id,lifecycleStatus:'cancelled'});
        if(!result.ok)throw new Error('No se pudo confirmar la cancelación. La cita se conserva.');
      }
      const updated:Appointment={...fresh,lifecycleStatus:'cancelled',statusChangedAt:new Date().toISOString(),remindersStatus:{email48h:false,whatsapp48h:false,whatsapp24h:false,whatsapp2h:false}};
      setAppointments(previous=>previous.map(item=>item.id===appointment.id||item.serverId===row.id?updated:item));
      setCancelApptModal(null);
    }catch(error){setCancellationError(localActionError(error,'portalErrorCancel'));}
    finally{cancellationBusyRef.current=false;setCancellationBusy(false);}
  };

  const [showInstallBanner, setShowInstallBanner] = useState<boolean>(false);
  const [whatsappConsent, setWhatsappConsent] = useState<boolean>(() => {
    try { return privateStorage.getItem('lst_whatsapp_consent') === '1'; } catch { return false; }
  });
  useEffect(() => {
    try { privateStorage.setItem('lst_whatsapp_consent', whatsappConsent ? '1' : '0'); } catch { /* sin espacio se recoge de nuevo */ }
    if (studioApi.serverConfigured && studioApi.currentToken() && studioApi.storedRole() === 'client') {
      studioApi.saveWhatsAppConsent(studioApi.currentToken()!, whatsappConsent).catch(() => undefined);
    }
  }, [whatsappConsent]);

  // ---------- Notificaciones push ----------
  const urlBase64ToUint8Array = (base64: string): Uint8Array => {
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    const decoded = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
    return bytes;
  };
  const [pushStatus, setPushStatus] = useState<'unsupported' | 'config-pending' | 'denied' | 'subscribed' | 'default'>('default');
  const [pushBusy, setPushBusy] = useState(false);
  const [pushPanelOpen, setPushPanelOpen] = useState(false);
  const clientShopDialogRef = useRef<HTMLDialogElement>(null);
  const [pushNeedsLogin, setPushNeedsLogin] = useState(false);
  const [pushLoginPin, setPushLoginPin] = useState('');
  const [pushError, setPushError] = useState<string | null>(null);
  const [pushTestResult, setPushTestResult] = useState<string | null>(null);
  const refreshPushStatus = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { setPushStatus('unsupported'); return; }
    if (Notification.permission === 'denied') { setPushStatus('denied'); return; }
    try {
      const registration = await Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('No se ha podido iniciar el servicio de notificaciones. Recarga la app y reintenta.')), 12000))]);
      const existing = await registration.pushManager.getSubscription();
      if (existing && Notification.permission === 'granted' && studioApi.currentToken()) {
        await persistPushSubscription(existing);
        setPushNeedsLogin(false);
        setPushStatus('subscribed'); return;
      }
    } catch { /* el service worker aún no está listo */ }
    setPushStatus(Notification.permission === 'granted' ? 'default' : 'default');
  };
  useEffect(() => { refreshPushStatus(); }, [currentScreen, currentClientRecord?.serverId]);
  const persistPushSubscription = async (subscription: PushSubscription) => {
    if (!studioApi.serverConfigured || !studioApi.currentToken()) throw new Error('Inicia sesión en el portal para activar las notificaciones.');
    const json = subscription.toJSON();
    await studioApi.subscribePush(studioApi.currentToken()!, {
      endpoint: String(json.endpoint || ''),
      keys: { p256dh: String(json.keys?.p256dh || ''), auth: String(json.keys?.auth || '') },
      userAgent: navigator.userAgent,
    });
  };
  const handleEnablePush = async () => {
    setPushBusy(true); setPushError(null); setPushTestResult(null);
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setPushStatus('unsupported'); setPushError(t('pushStatusUnsupported')); return;
      }
      if (!studioApi.currentToken()) { setPushNeedsLogin(true); throw new Error('Inicia sesión en el portal para activar las notificaciones.'); }
      // lst-push-compact-v2
      if(Notification.permission==='denied'){setPushStatus('denied');setPushError(t('pushPermissionHelp'));return;}
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (permission !== 'granted') { setPushStatus(permission === 'denied' ? 'denied' : 'default'); setPushError(t('pushPermissionHelp')); return; }
      const registration = await navigator.serviceWorker.register('/sw.js');
      await Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('No se ha podido iniciar el servicio de notificaciones. Recarga la app y reintenta.')), 12000))]);
      const existing = await registration.pushManager.getSubscription();
      const vapid = await studioApi.fetchPushPublicKey(studioApi.currentToken()!);
      const subscription = existing ?? await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapid.publicKey) as unknown as ArrayBuffer,
      });
      // 1) Permiso concedido; 2) suscripción registrada en el servidor;
      // 3) envío de prueba aceptado. Solo se marca "subscribed" tras el paso 2.
      await persistPushSubscription(subscription);
      setPushStatus('subscribed');
      setPushNeedsLogin(false);
      try {
        const test = await studioApi.sendTestPush(studioApi.currentToken()!);
        setPushTestResult(test.sent > 0
          ? t('pushTestAccepted')
          : localActionError(test.errors?.[0], 'pushTestFailed'));
      } catch (testError) {
        const testMessage = testError instanceof Error ? testError.message : '';
        setPushTestResult(testMessage.includes('VAPID')
          ? t('pushStatusPending')
          : t('pushTestFailed'));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudieron activar las notificaciones.';
      if (message.includes('Falta autenticación') || message.includes('Sesión caducada') || message.includes('Inicia sesión')) {
        setPushStatus('default');
        setPushNeedsLogin(true);
        setPushError(t('portalErrorSession'));
      } else {
        setPushError(localActionError(error,'portalErrorUnavailable'));
      }
    } finally { setPushBusy(false); }
  };
  const handlePushLogin = async () => {
    if (!/^\d{4}$/.test(pushLoginPin)) return;
    setPushBusy(true); setPushError(null);
    try {
      const previousClientId = studioApi.storedClientId() || currentClientRecord?.serverId;
      const result = await studioApi.authenticate(pushLoginPin);
      setPushLoginPin('');
      if (result.role !== 'client' || (previousClientId && result.clientId !== previousClientId)) {
        if (catalogHasChanges && !window.confirm('Hay cambios del catálogo pendientes. ¿Quieres cerrar sesión sin guardarlos?')) return;
    clearStudioSession();
        throw new Error('Usa el PIN de la persona de esta reserva.');
      }
      setPushNeedsLogin(false);
      setPushStatus('default');
      setPushError(tf('pushSessionRestored',{enable:t('pushEnable')}));
    } catch (error) {
      setPushLoginPin('');
      setPushError(localActionError(error,'pushLoginFailed'));
    } finally { setPushBusy(false); }
  };
  const pushStatusLabel = () => t(({
    unsupported: 'pushStatusUnsupported',
    'config-pending': 'pushStatusPending',
    denied: 'pushStatusDenied',
    subscribed: 'pushStatusOn',
    default: 'pushStatusOff',
  } as Record<string, string>)[pushStatus] || 'pushStatusOff');

  useEffect(() => {
    const checkPWA = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    if (!checkPWA && /Mobile|Android/i.test(navigator.userAgent)) {
      setShowInstallBanner(true);
    }
  }, []);

  useEffect(() => {
    privateStorage.setItem('lst_business_config', JSON.stringify(bizConfig));
  }, [bizConfig]);

  const handleClientPinSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin)) return;
          const clientMatch = listaClientes.find(c => String(c.pinAcceso ?? '').trim() === pin);
          if (studioApi.serverConfigured && !clientMatch && pin !== bizConfig.masterPin) {
            const enteredPin = pin;
            (async () => {
              try {
                await studioApi.authenticate(enteredPin);
                await syncFromServer();
                setPinError(false);
                setPin("");

                setFeedbackSubmitted(false);
                if (studioApi.storedRole() === 'admin') {
                  setCurrentScreen('adminPanel');
                } else {
                  const record = listaClientes.find(client => String(client.pinAcceso).trim() === enteredPin)
                    || currentClientRecord;
                  if (record) { setCurrentClientRecord(record); trackTraffic('login'); }
                  setCurrentScreen('clientPortal');
                }
              } catch { setPinError(true); setPin(""); setTimeout(() => setPinError(false), 2000); }
            })();
            return;
          }
          if (clientMatch || pin === bizConfig.masterPin) {
            const enteredPin = pin;
            const matched = clientMatch;
            setPinError(false);
            setPin("");

            setFeedbackSubmitted(false);
            const finishLocalLogin = () => {
              if (matched) {
                setCurrentClientRecord(matched);
                trackTraffic('login');
                setCurrentScreen('clientPortal');
              } else {
                setAdminPin("");
                setAdminError(false);
                setCurrentScreen('adminPanel');
              }
            };
            if (studioApi.serverConfigured) {
              // Entrar con PIN también crea una sesión válida en el servidor,
              // necesaria para registrar la suscripción push.
              (async () => {
                try {
                  await studioApi.authenticate(enteredPin);
                } catch {
                  clearStudioSession();
                  setPinError(true);
                  return;
                }
                await syncFromServer().catch(() => undefined);
                finishLocalLogin();
              })();
            } else {
              finishLocalLogin();
            }
          } else {
            setPinError(true);
            setPin("");
            setTimeout(() => setPinError(false), 2000);
          }
  };

  const handleDelete = () => setPin(prev => prev.slice(0, -1));
  const handleClear = () => setPin("");
  const handleLogoClick = () => {
    const newClicks = logoClicks + 1;
    setLogoClicks(newClicks);
    setTimeout(() => setLogoClicks(0), 600);
    if (newClicks === 2) {
      setLogoClicks(0);
      setAdminPin("");
      setAdminError(false);
      setCurrentScreen('adminLogin');
    }
  };

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLoginBusy) return;
    const enteredPin = adminPin.trim();
    setAdminError(false); setAdminLoginMessage('');
    if (!/^\d{4}$/.test(enteredPin)) { setAdminError(true); setAdminLoginMessage('Introduce los cuatro números del PIN maestro.'); return; }
    if (!studioApi.serverConfigured) {
      if (enteredPin === String(bizConfig.masterPin)) { setCurrentScreen('adminPanel'); setAdminPin(''); }
      else { setAdminError(true); setAdminLoginMessage('El PIN no coincide con la configuración de este dispositivo.'); }
      return;
    }
    setAdminLoginBusy(true);
    try {
      const result = await statusWithTimeout(studioApi.authenticate(enteredPin));
      if (result.role !== 'admin') { clearStudioSession(); throw new Error('Este PIN corresponde a un acceso de cliente, no a la intranet.'); }
    } catch (error) {
      setAdminError(true);
      const detail = error instanceof Error ? error.message : '';
      setAdminLoginMessage(/failed to fetch|network|fetch|conexi|15 segundos/i.test(detail) ? 'No se pudo conectar con el servidor. Comprueba la conexión y vuelve a intentarlo.' : (detail || 'El servidor no ha aceptado el PIN maestro.'));
      setAdminLoginBusy(false);
      return;
    }
    // Authentication has succeeded. A data-loading failure is not an invalid PIN.
    setAdminPin(''); setCurrentScreen('adminPanel');
    try { await statusWithTimeout(syncFromServer()); }
    catch { setSavedMsg(null); setSaveState('error'); setSaveErrorMsg('Acceso correcto. No se han podido actualizar los datos del servidor. Recarga la app antes de modificar o guardar datos.'); alert('El PIN es correcto, pero no se han podido cargar los datos actualizados. Recarga la app antes de modificar o guardar datos.'); }
    finally { setAdminLoginBusy(false); }
  };

  const mapServerAppointment = (row: Record<string, any>): Appointment => {
    const iso = String(row.starts_at || '');
    const snap = (row.client_snapshot || {}) as Record<string, any>;
    const appointment: Appointment = {
      id: row.source_legacy_id || row.id,
      serverId: row.id,
      bookingChannel: row.booking_channel==='portal'?'portal':row.booking_channel==='admin'?'admin':undefined,
      bookingCreatedAt: typeof row.created_at==='string'?row.created_at:undefined,
      voucherId: row.voucher_id||null,
      voucher: row.voucher_summary||undefined,
      clientId: row.client_id ?? null,
      dateKey: iso.slice(0, 10),
      dayName: snap.dayName || '',
      time: iso.slice(11, 16),
      durationMinutes: row.duration_minutes ?? 45,
      depositWaived: snap.depositWaiver?.reason==='trusted_client',
      clientNote: typeof snap.clientNote==='string'?snap.clientNote:'',
      internalNotes: typeof snap.internalNotes === 'string' ? snap.internalNotes : '',
      clientName: snap.clientName || '',
      phone: snap.phone || '',
      email: snap.email || '',
      serviceCategory: snap.serviceCategory || '',
      serviceSubcategory: row.legacy_service_text || snap.serviceSubcategory || '',
      selectedVariant: snap.selectedVariant ?? null,
      services: Array.isArray(row.services) ? row.services : undefined,
      remindersStatus: { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false, ...(snap.remindersStatus || {}) },
      professionalId: row.professional_id ?? null,
      professionalName: row.professional_name ?? null,
      promotion: snap.promotion || undefined,
      promotionOrigin: snap.promotionOrigin || undefined,
    };
    if (row.lifecycle_status) appointment.lifecycleStatus = row.lifecycle_status as Appointment['lifecycleStatus'];
    if (['pending', 'accepted', 'rejected'].includes(String(row.approval_status))) {
      appointment.saturdayApproval = { status: row.approval_status, reason: row.approval_reason, reference: row.approval_reference || '' } as Appointment['saturdayApproval'];
    }
    if (['pending', 'confirmed', 'received', 'paid'].includes(String(row.deposit_status))) {
      appointment.advancePayment = {
        status: row.deposit_status === 'pending' ? 'pending' : 'confirmed',
        amount: Number(row.deposit_amount) || 0,
        reference: row.deposit_reference || ''
      };
    }
    if (row.completed_at) appointment.completedAt = row.completed_at;
    return appointment;
  };

  const checkPendingPortalSend=async()=>{
    if(portalSendCheckLock.current||visualBookingBusyRef.current||pendingBookingBusyRef.current)return;
    const token=studioApi.currentToken(),clientId=studioApi.storedClientId();
    if(!token||!clientId||studioApi.storedRole()!=='client'||currentClientRecord?.serverId!==clientId)return;
    portalSendCheckLock.current=true;setPortalSendChecking(true);setPortalSendMessage('');
    try{
      const key=await portalSendKey(clientId),marker=readPortalSend(key);
      if(!marker){setPortalSendMarker(null);return;}
      const data=await studioApi.syncAll<{role?:string;clientId?:string;appointments?:Record<string,any>[]}>(token,['appointments']);
      if(studioApi.currentToken()!==token||studioApi.storedClientId()!==clientId)return;
      if(data.role!=='client'||data.clientId!==clientId||!Array.isArray(data.appointments)||data.appointments.some(row=>row.client_id!==clientId))throw new Error('No se pudo verificar la sesión.');
      const row=data.appointments.find(item=>String(item.source_legacy_id||'')===marker.reference);
      if(!row){setPortalSendMessage(currentLang==='es'?'Todavía no aparece una reserva con esta referencia. Puedes volver a seleccionar tus servicios y horario; al enviar se conservará la misma referencia. No se realizará un envío automático.':'No booking is visible for this reference yet. Select your services and time again; submitting will reuse the same reference. Nothing is sent automatically.');return;}
      setAppointments(data.appointments.map(mapServerAppointment));
      clearPortalSend(key,marker.reference);setPortalSendMarker(null);
      visualBookingAttemptRef.current=null;setSaturdayRequestModal(null);setAdvancePaymentModal(null);
      setSelectedServicesToBook([]);setBookingClientNote('');setSelectedPromotionId(null);setSelectedPromotionOrigin(null);setSelectedVoucherId(null);
      setCurrentScreen('myAppointmentsPage');
    }catch{setPortalSendMessage(currentLang==='es'?'No hemos podido comprobar el envío. Conservamos la referencia. Reintenta cuando tengas conexión.':'We could not check the booking. Your reference is retained. Try again when connected.');}
    finally{portalSendCheckLock.current=false;setPortalSendChecking(false);}
  };
  const renderPendingPortalRecovery=()=>portalSendMarker&&studioApi.storedRole()==='client'&&currentClientRecord?.serverId?<section role="status" style={{background:'#29231F',border:'1px solid #B9955F',borderRadius:12,padding:14,color:'#F3EBDD',fontSize:13,lineHeight:1.55}}>
    <strong>{currentLang==='es'?'Reserva pendiente de comprobar':'Booking awaiting verification'}</strong>
    <p>{currentLang==='es'?'Si se interrumpió la conexión, comprueba si el Studio recibió la reserva antes de volver a enviarla.':'If your connection was interrupted, check whether the Studio received your booking before sending it again.'}</p>
    {portalSendMessage&&<p>{portalSendMessage}</p>}
    <button type="button" className="studio-btn-ghost" disabled={portalSendChecking||visualBookingBusy||pendingBookingBusy} onClick={()=>void checkPendingPortalSend()}>{portalSendChecking?t('bookingSaving'):t('bookingCheckRetry')}</button>
  </section>:null;
  const clientVisitsSync=useClientAppointmentRefresh(!consultationMode&&['clientPortal','myAppointmentsPage'].includes(currentScreen)&&!rescheduleSaving&&!cancellationBusy&&!visualBookingBusy&&!pendingBookingBusy,currentClientRecord?.serverId,rows=>{
    const fresh=rows.map(mapServerAppointment);setAppointments(fresh);
    setViewApptModal(previous=>previous?fresh.find(item=>item.serverId===previous.serverId||item.id===previous.id)||null:previous);
  });
  const liveAgenda = useLiveAgenda(!consultationMode && currentScreen === 'adminPanel' && studioApi.storedRole() === 'admin', (rows,blocks) => {
    markOfflineData('agenda');
    if(Array.isArray(blocks))setTimeBlocks(previous=>mergeServerTimeBlocks(previous,blocks,true));
    const fresh = rows.map(mapServerAppointment);
    fresh.forEach(item=>knownAppointmentIds.current.add(item.id));
    setAppointments(previous=>[...previous.filter(item=>!item.serverId&&!fresh.some(row=>row.id===item.id)),...fresh]);
    setViewApptModal(previous=>previous?.serverId ? fresh.find(item=>item.serverId===previous.serverId)||null : previous);
  });

  const syncFromServer = async (): Promise<Record<string, any> | null> => {
    const sessionToken=studioApi.currentToken();
    if (!studioApi.serverConfigured || !sessionToken) return null;
    await ensureAdminPrivateSession();
    const data = await studioApi.syncAll<Record<string, any>>(sessionToken);
    if(studioApi.currentToken()!==sessionToken)throw new Error('La sesión ha cambiado durante la actualización.');
    if (!data || typeof data !== 'object') return data;

    if (Array.isArray(data.catalog) && data.catalog.length) {
      const serverCatalog = (data.catalog
        .map((row: { category?: CatalogCategory }) => row?.category)
        .filter(Boolean) as CatalogCategory[])
        .map(category => ({
          ...category,
          subservices: (category.subservices || []).map(sub => {
            const seed = SERVICE_AI_IMAGES[sub.id];
            return withConsultationPhoto(seed ? { ...seed, ...sub } : sub);
          }),
        }));
      if (serverCatalog.length) {
        setCatalog(studioApi.storedRole() === 'admin' ? restoreCatalogPhotos(serverCatalog) : serverCatalog);
        privateStorage.setItem('lst_master_catalog', JSON.stringify(serverCatalog));
        setSavedCatalogSnapshot(JSON.stringify(serverCatalog));
      }
    }
    if (data.settings && typeof data.settings === 'object') {
      const merged = { ...bizConfigRef.current, ...data.settings } as BusinessConfig;
      // Preserve the draft when a background sync completes during editing or saving.
      const pristine = configEqual(configDraftRef.current, configBaselineRef.current);
      setBizConfig(merged);
      bizConfigRef.current = merged;
      if (pristine && !configSavingRef.current) {
        configBaselineRef.current = structuredClone(merged);
        configDraftRef.current = structuredClone(merged);
        setTempConfigState(configDraftRef.current);
      }
    }
    if (Array.isArray(data.closures)) {
      setHolidaysList(data.closures.map((c: Record<string, any>) => ({
        id: String(c.id), startDate: c.start_date || '', endDate: c.end_date || '',
        type: c.type === 'festivo' ? 'festivo' : 'vacaciones', reason: c.reason || '',
      })));
    }
    if (Array.isArray(data.timeBlocks)) {
      setTimeBlocks(previous=>mergeServerTimeBlocks(previous,data.timeBlocks,data.role==='admin'));
    }
    if (Array.isArray(data.appointments)) {
      if(data.role === 'admin') markOfflineData('agenda');
      const serverAppointments = data.appointments.map(mapServerAppointment);
      serverAppointments.forEach(item => knownAppointmentIds.current.add(item.id));
      if (data.role === 'client') setAppointments(serverAppointments);
      else setAppointments(previous => {
        const byId = new Map(previous.map(item => [item.id, item]));
        serverAppointments.forEach(item => byId.set(item.id, item));
        return Array.from(byId.values());
      });
    }
    if (data.role === 'admin' && Array.isArray(data.clients)) {
      markOfflineData('clients');
      const serverClients = data.clients.map((c: Record<string, any>): ClientRecord => ({
        archivedAt: c.archived_at ?? null,
        createdAt: c.created_at,
        serverId: c.id,
        emailHolderId: c.email_holder_id || null,
        familyRelationship: c.family_relationship || null,
        relatedClientId: c.family_owner_id || c.email_holder_id || null,
        relatedRelationship: c.family_relation || c.family_relationship || null,
        idNum: Number(c.legacy_id) || 0,
        registroId: c.registration_id || '',
        nombre: c.first_name || '',
        apellidos: c.last_name || '',
        fechaNacimiento: c.birth_date || '',
        telefono: c.phone || '',
        email: c.email || '',
        pinAcceso: String(c.legacy_id ?? '').padStart(4, '0'),
        diagnostico: c.passport?.hair_diagnosis || 'Diagnóstico inicial pendiente',
        ultimaVisita: c.passport?.last_visit_text || 'Nuevo registro',
        proximaVisitaSugerida: c.passport?.next_visit_text || 'Pendiente de agendar',
        formulasAplicadas: c.notes?.formulas || 'Sin fórmulas registradas',
        dniCapilar: c.passport?.hair_diagnosis || '',
        prescripcionCasa: c.passport?.home_care || '',
        pastVisits: (c.visits || []).map((v: Record<string, any>) => ({
          id:v.id,sourceAppointmentId:v.source_appointment_id||undefined,
          date: v.visit_date || '', service: v.service || '', stylist: v.stylist || '', notes: v.shared_notes || '',
        })),
      }));
      // A successful admin sync is authoritative, including an empty server list.
      // Keep a local recovery copy before retiring stale, unsynchronised entries.
      const oldClientCache = privateStorage.getItem('lst_studio_clientes_ids');
      if (oldClientCache && !privateStorage.getItem('lst_clientas_respaldo_20261028')) {
        privateStorage.setItem('lst_clientas_respaldo_20261028', oldClientCache);
      }
      const uniqueClients = new Map(serverClients.map(client => [client.serverId, client]));
      setListaClientes(Array.from(uniqueClients.values()).sort((left,right)=>left.idNum-right.idNum));
      if (Array.isArray(data.feedback)) {
        const nameByClientId = new Map(data.clients.map((c: Record<string, any>) => [c.id, `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Cliente']));
        const serverFeedback: FeedbackRecord[] = data.feedback.map((f: Record<string, any>) => ({
          id: String(f.id),
          date: new Date(f.created_at).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}),
          clientName: f.client_id ? (nameByClientId.get(f.client_id) || 'Cliente') : 'Perfil verificado',
          ratingScale:f.rating_scale===10?10:f.rating_scale===5?5:undefined,createdAt:f.created_at,
        rating: f.rating ?? 5,
          comment: f.comment || '',
          type: feedbackRecordType({rating:f.rating,ratingScale:f.rating_scale}),
          resolvedAt: f.resolved_at || undefined,
          serverStored: true,
        }));
        {
          setFeedbackList(previous => {
            const byId = new Map(previous.filter(item => !item.serverStored).map(item => [item.id, item]));
            serverFeedback.forEach(item => byId.set(item.id, item));
            return Array.from(byId.values());
          });
        }
      }
    }
    if (data.role === 'client' && data.me) {
      const c = data.me;
      const record: ClientRecord = {
        archivedAt: c.archived_at ?? null,
        createdAt: c.created_at,
        serverId: c.id,
        emailHolderId: c.email_holder_id || null,
        familyRelationship: c.family_relationship || null,
        relatedClientId: c.family_owner_id || c.email_holder_id || null,
        relatedRelationship: c.family_relation || c.family_relationship || null,
        idNum: Number(c.legacy_id) || 0,
        registroId: c.registration_id || '',
        nombre: c.first_name || '',
        apellidos: c.last_name || '',
        fechaNacimiento: c.birth_date || '',
        telefono: c.phone || '',
        email: c.email || '',
        pinAcceso: String(c.legacy_id ?? '').padStart(4, '0'),
        diagnostico: data.passport?.hair_diagnosis || 'Diagnóstico inicial pendiente',
        ultimaVisita: data.passport?.last_visit_text || 'Nuevo registro',
        proximaVisitaSugerida: data.passport?.next_visit_text || 'Pendiente de agendar',
        formulasAplicadas: 'Sin fórmulas registradas',
        dniCapilar: data.passport?.hair_diagnosis || '',
        prescripcionCasa: data.passport?.home_care || '',
        pastVisits: (data.visits || []).map((v: Record<string, any>) => ({
          id:v.id,sourceAppointmentId:v.source_appointment_id||undefined,
          date: v.visit_date || '', service: v.service || '', stylist: v.stylist || '', notes: v.shared_notes || '',
        })),
      };
      setListaClientes([record]);
      setCurrentClientRecord(record);
    }
    return data;
  };

  const refreshAppointmentAfterVoucher = async (id: string) => {
    const data = await syncFromServer();
    const row = data?.appointments?.find((item: Record<string, any>) => item.id === id);
    if (!row) throw new Error('Actualiza la agenda para comprobar el saldo del bono.');
    const updated = mapServerAppointment(row);
    setViewApptModal(current => current?.serverId === id ? updated : current);
    setAppointmentToCharge(current => current?.serverId === id ? updated : current);
  };

  const portalEntry=usePortalEntry({screen:currentScreen,recoveryOpen,syncSession:syncFromServer,
    onClient:()=>{setPin('');setPinError(false);setCurrentScreen('clientPortal');},
    onAdmin:()=>{setAdminPin('');setAdminError(false);setCurrentScreen('adminPanel');},
    onExpired:()=>{setCurrentClientRecord(null);setAppointments([]);setViewApptModal(null);setPinError(false);setCurrentScreen('clientPin');},
    onAppointment:({role,rows,appointment})=>{
      setAppointments(rows.map(mapServerAppointment));
      setViewApptModal(appointment?mapServerAppointment(appointment):null);
      if(role==='admin'){
        setCurrentScreen('adminPanel');setAdminTab('agenda');
        if(appointment)setFechaSeleccionada(new Date(String(appointment.starts_at).slice(0,10)+'T12:00:00'));
      }else setCurrentScreen('myAppointmentsPage');
    }
  });
  useEffect(()=>{
    if(!socialBookingPending||currentScreen!=='clientPortal'||portalEntry.restoring||portalEntry.linkBusy||studioApi.storedRole()!=='client'||!studioApi.currentToken()||!currentClientRecord?.serverId||!catalog.length)return;
    const url=new URL(window.location.href);
    if(['cita','opinion','notificacion'].some(key=>url.searchParams.has(key))||new URLSearchParams(url.hash.slice(1)).has('recuperar'))return;
    url.searchParams.delete('iniciarReserva');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
    setSocialBookingPending(false);setCurrentScreen('catalogBooking');
  },[socialBookingPending,currentScreen,currentClientRecord?.serverId,catalog.length,portalEntry.restoring,portalEntry.linkBusy]);
  const renderEntryNotice=()=>portalEntry.label?<div role="status" aria-live="polite" style={{width:'100%',maxWidth:520,boxSizing:'border-box',padding:'12px 14px',margin:'10px 0',background:'#322A25',border:'1px solid #8B704A',borderRadius:9,color:'#E8D7BB',fontSize:13,lineHeight:1.7}}>
    {portalEntry.label}{portalEntry.retryable&&<button type="button" onClick={portalEntry.retryEntry} disabled={portalEntry.restoring||portalEntry.linkBusy} style={{display:'block',minHeight:44,marginTop:7,padding:'8px 13px',border:'1px solid #B9955F',borderRadius:6,background:'transparent',color:'#E4C687',cursor:'pointer'}}>Reintentar</button>}
  </div>:null;

  useEffect(() => {
    if (studioApi.serverConfigured && studioApi.currentToken() && studioApi.storedRole()) {
      void portalEntry.restore();
    } else if (studioApi.serverConfigured) {
      studioApi.fetchPublicCatalog<{ catalog: { category?: CatalogCategory }[]; employees?: { id: string; name: string; role: string; photo: string; status: string }[]; showPrices?: boolean }>().then(data => {
        // A public response must not overwrite an authenticated catalogue after login.
        if (studioApi.currentToken()) return;
        if (Array.isArray(data?.employees) && data.employees.length) {
          setBizConfig(prev => {
            const merged = { ...prev, employees: data.employees as any };
            bizConfigRef.current = merged;
            return merged;
          });
        }
        if (!Array.isArray(data?.catalog) || !data.catalog.length) return;
        const serverCatalog = (data.catalog
          .map(row => row?.category)
          .filter(Boolean) as CatalogCategory[])
          .map(category => ({
            ...category,
            subservices: (category.subservices || []).map((sub: SubService) => {
              const seed = SERVICE_AI_IMAGES[sub.id];
              return withConsultationPhoto(seed ? { ...seed, ...sub } : sub);
            }),
          }));
        if (!serverCatalog.length) return;
        setCatalog(serverCatalog);
        // Public catalogue may have blank prices; persist only the authenticated master catalogue.
      }).catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const configHasPendingChanges = !configEqual(tempConfig, configBaselineRef.current);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!configEqual(configDraftRef.current, configBaselineRef.current)) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const handleSaveSection = async (sectionName: string) => {
    if (configSavingRef.current) return;
    if (logoUploadRef.current) { alert('Espera a que termine de subir el logo.'); return; }
    if (employeePhotoBusyRef.current) { alert('Espera a que termine de subir la foto.'); return; }
    if ((configDraftRef.current.employees || []).some(employee => !employee.name.trim())) { alert('Escribe el nombre de cada empleado antes de guardar.'); return; }
    if (configSubTab === 'backup') {
      if (!/^\d{4}$/.test(tempConfig.masterPin)) { alert('El PIN maestro debe tener exactamente 4 números.'); return; }
      if (listaClientes.some(client => String(client.pinAcceso).trim() === tempConfig.masterPin)) {
        alert('Este PIN maestro ya pertenece a una persona. Elige otro.'); return;
      }
    }
    const depositConfig=configDraftRef.current;
    if((sectionName==='Anticipos'||configSubTab==='reservas') && depositConfig.advancePaymentEnabled && catalog.some(category=>category.subservices.some(service=>!service.bizumPolicy||service.bizumPolicy==='general')) && (!Number.isFinite(depositConfig.advancePaymentThresholdMinutes)||depositConfig.advancePaymentThresholdMinutes<0||!(depositMoney(depositConfig.depositAmount)>0))){alert('Revisa la regla anterior en Catálogo → Configuración de anticipos.');return;}
    const submittedDraft = structuredClone(configDraftRef.current);
    if(submittedDraft.weeklyHours !== undefined){const issues=studioWeekErrors(submittedDraft.weeklyHours);if(issues.length){alert(issues.join('\n'));return;}}
    const normalizedConfig = normalizeOpeningHours(submittedDraft);
    const changedKeys = (Object.keys(normalizedConfig) as (keyof BusinessConfig)[])
      .filter(key => !configEqual(normalizedConfig[key], configBaselineRef.current[key]));
    configSavingRef.current = true;
    setSavedMsg(null);
    setSaveErrorMsg(null);
    setSaveState('saving');
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured) throw new Error('Servidor no configurado. No se han guardado los cambios.');
      if (!token || studioApi.storedRole() !== 'admin') throw new Error('Se necesita una sesión de administración válida. Vuelve a iniciar sesión con el PIN maestro.');
      if(normalizedConfig.weeklyHours !== undefined){const support=await studioApi.fetchSchedulingSupport();if(support.weeklyHoursVersion !== 1)throw new Error('Actualiza primero la función studio-api de Supabase con el instalador de Horarios. El servidor aún no admite horarios por día.');}
      // Read the latest settings before merging to preserve unrelated server values.
      const before = await studioApi.syncAll<Record<string, any>>(token, ['settings']);
      if (!before?.settings || typeof before.settings !== 'object') throw new Error('No se pudo leer la configuración del servidor.');
      const toSave = { ...bizConfigRef.current, ...before.settings } as BusinessConfig;
      for (const key of changedKeys) (toSave as any)[key] = normalizedConfig[key];
      await studioApi.pushSettings(token, toSave);
      const verify = await studioApi.syncAll<Record<string, any>>(token, ['settings']);
      const reloaded = verify?.settings;
      if (!reloaded || typeof reloaded !== 'object') throw new Error('El servidor no devolvió la configuración guardada.');
      if (changedKeys.some(key => !configEqual(reloaded[key], normalizedConfig[key]))) {
        throw new Error('El servidor no conservó todos los ajustes modificados. Lo editado se conserva para reintentar.');
      }
      const confirmed = { ...toSave, ...reloaded } as BusinessConfig;
      bizConfigRef.current = confirmed;
      configBaselineRef.current = structuredClone(confirmed);
      setBizConfig(confirmed);
      // Keep any new edits typed while the request was in flight.
      const latest = configDraftRef.current;
      const nextDraft = structuredClone(confirmed);
      for (const key of Object.keys(latest) as (keyof BusinessConfig)[]) {
        if (!configEqual(latest[key], submittedDraft[key])) (nextDraft as any)[key] = latest[key];
      }
      configDraftRef.current = nextDraft;
      setTempConfigState(nextDraft);
      try { privateStorage.setItem('lst_business_config', JSON.stringify(confirmed)); } catch { /* Server persistence succeeded; browser cache is optional. */ }
      setSaveState('saved');
      setSavedMsg(`¡${sectionName} guardados correctamente!`);
      setTimeout(() => setSavedMsg(null), 3000);
    } catch (error) {
      setSaveState('error');
      setSaveErrorMsg(error instanceof Error && error.message ? error.message : 'No se pudo guardar en el servidor. Tus cambios se conservan aquí para reintentar.');
    } finally {
      configSavingRef.current = false;
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.stopPropagation();
    if (!staffCanManageAppointments || rescheduleSavingRef.current) { e.preventDefault(); return; }
    agendaDragIdRef.current = id;
    setDraggedApptId(id);
    setAgendaDropPreview(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetDate: Date, dayName: string, time: string) => {
    if(!staffCanManageAppointments||rescheduleSavingRef.current||adminBookingSavingRef.current||timeBlockSavingRef.current||cancellationBusyRef.current||visualBookingBusyRef.current)return;
    e.preventDefault();
    if (e.dataTransfer.types.includes('application/x-lstudio-block')) { await handleBlockDrop(e,targetDate,time);return; }
    const targetDateKey = formatDateKey(targetDate);
    if (isDateBlockedByHoliday(targetDateKey)) {
      window.alert('Este día está bloqueado por vacaciones o festivo. No se pueden mover citas aquí.');
      return;
    }
    const id = e.dataTransfer.getData('text/plain');
    if (!id || id !== agendaDragIdRef.current) return;
    const moving = appointments.find(a => a.id === id);
    if (!moving || !isActiveAppointment(moving)) return;
    if (moving.dateKey === targetDateKey && moving.time === time) return;
    if (!enableOutOfHours && !isAgendaTimeWorking(targetDate, time, moving.durationMinutes || 45)) {
      alert('La cita completa debe estar dentro del horario laboral.'); return;
    }
    if (timeBlockConflict(targetDateKey, time, moving.durationMinutes || 45)) { alert('Este periodo está bloqueado.'); return; }
    const existing = getRescheduleConflict(moving, targetDateKey, time);
    if (existing && !enableDoubleBooking) {
      window.alert('Ese hueco horario ya está ocupado. Activa la "Doble reserva" en el panel lateral si deseas permitir solapes.');
      return;
    }
    const exactDate = targetDate.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    if (!window.confirm('¿Confirmar cambio de cita de '+moving.clientName+'?\n\nDe: '+moving.dateKey+' a las '+moving.time+'\nA: '+exactDate+' a las '+time+'\n\nAl confirmar se guardará el cambio y podrán enviarse los avisos correspondientes.')) return;
    rescheduleSavingRef.current=true;setRescheduleSaving(true);
    try{
      const token=studioApi.currentToken();
      if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin')throw new Error('Necesitas conexión y sesión de administración para mover la cita.');
      const row=await persistVerifiedAppointmentMove(token,moving.serverId||moving.id,targetDateKey,time,dayName);
      const saved=mapServerAppointment(row);
      setAppointments(previous=>previous.map(item=>item.id===moving.id||item.serverId===saved.serverId?saved:item));
      setViewApptModal(previous=>previous&&(previous.id===moving.id||previous.serverId===saved.serverId)?saved:previous);
    }catch(error){window.alert(error instanceof Error?error.message:'No se ha podido confirmar el cambio. Actualiza la agenda antes de reintentar.');}
    finally{rescheduleSavingRef.current=false;setRescheduleSaving(false);setDraggedApptId(null);}
  };

  const handleCellClick = (targetDate: Date, dayName: string, time: string, openFormOnly = false) => {
    if (adminBookingSavingRef.current) return;
    adminBookingDraftId.current = '';
    quickChargeDraftId.current = undefined;
    const targetDateKey = formatDateKey(targetDate);
    if (isDateBlockedByHoliday(targetDateKey)) {
      window.alert('Este día es festivo o de vacaciones. Está bloqueado en la agenda.');
      return;
    }
    const existing = openFormOnly ? undefined : appointments.find(a => isActiveAppointment(a) && a.dateKey === targetDateKey && a.time === time);
    if (existing && !enableDoubleBooking) {
      setViewApptModal(existing);
      return;
    }
    if (!openFormOnly && !enableOutOfHours && !isAgendaTimeWorking(targetDate, time)) { alert('Este hueco está fuera del horario laboral.'); return; }
    if (!openFormOnly && timeBlockConflict(targetDateKey, time)) { alert('Este periodo está bloqueado.'); return; }
    setEditingAppointment(null);
    setTargetDateObj(targetDate);
    setTargetDayName(dayName);
    setTargetTime(openFormOnly ? "" : time);
    setModalClientSearch(''); setQuickClientMode(false); setQuickClientPin(''); setQuickClientSurname(''); setQuickClientMessage('');
    const client = clientForAppointment && listaClientes.find(item => item.idNum === clientForAppointment.idNum);
    if (client?.archivedAt) { setClientForAppointment(null); alert('La ficha está de baja. Reactívala antes de crear una cita.'); return; }
    setModalClientName(client ? [client.nombre, client.apellidos].filter(Boolean).join(' ') : '');
    setModalPhone(client?.telefono || '');
    setModalEmail(client?.email || '');
    setModalSelectedClientId(client?.serverId || null);
    setClientForAppointment(null);
    setModalServices([]); setModalWaiveDeposit(false);
    setModalCatIndex(0);
    setModalSubIndex(0);
    const defaultSub = catalog[0]?.subservices[0];
    setModalSelectedVariant(defaultSub?.variants?.[0] || null);
    setIsModalOpen(true);
  };

  const generateWhatsAppMessage = (clientName: string, dateStr: string, timeStr: string) => {
    const template = bizConfig.whatsappTemplate || "Hola {nombre}. Te recordamos tu cita en L’Studio Ana el {fecha} a las {hora}. ¡Te esperamos en el Studio!";
    return template
      .replace(/{nombre}/g, clientName)
      .replace(/{fecha}/g, dateStr)
      .replace(/{hora}/g, timeStr);
  };

  // Reglas explícitas del catálogo: no se deducen por nombres ni descripciones.
  const latestSub = (sub: SubService) => catalog.flatMap(c => c.subservices).find(s => s.id === sub.id) || sub;
  const finishPolicy = (sub: SubService, kind: FinishKind) => sub.addonGroups !== undefined ? undefined : kind === 'styling' ? sub.stylingPolicy : sub.tonerPolicy;
  const isFinish = (sub: SubService, kind: FinishKind) => kind === 'styling' ? !!sub.isStylingService : !!sub.isTonerService;
  const finishCandidates = (owner: SubService, kind: FinishKind) => {
    const ids = kind === 'styling' ? owner.stylingAllowedIds : owner.tonerAllowedIds;
    return catalog.flatMap(c => c.subservices).filter(candidate =>
      candidate.id !== owner.id && candidate.active !== false && isFinish(candidate, kind) &&
      (!candidate.isCutGoService || kind === 'styling' && owner.allowCutGo) &&
      (ids === undefined || ids.includes(candidate.id))
    );
  };
  const getFinishError = (items: { sub: SubService; variant: ServiceVariant | null }[], kind: FinishKind): string | null => {
    const label = kind === 'styling' ? 'peinado' : 'matiz';
    const current = items.map(item => ({ ...item, sub: latestSub(item.sub) }));
    if (kind === 'styling' && current.some(i => i.sub.isCutGoService) && current.some(i => i.sub.isStylingService && !i.sub.isCutGoService)) return 'Elige peinado o Cut & Go. No se pueden cobrar ambas modalidades en la misma reserva.';
    // Cada complemento puede cubrir varios servicios únicamente si está permitido en todos ellos.
    for (const item of current) {
      if (isFinish(item.sub, kind) || finishPolicy(item.sub, kind) !== 'required') continue;
      const candidates = finishCandidates(item.sub, kind);
      if (!candidates.length) return `Ana debe configurar las opciones de ${label} para «${bookingName(item.sub)}». Contacta con el estudio antes de reservar.`;
      if (!current.some(selected => candidates.some(c => c.id === selected.sub.id)))
        return `Completa «${bookingName(item.sub)}»: selecciona ${label === 'peinado' && item.sub.allowCutGo ? 'peinado o Cut & Go compatible' : 'un ' + label + ' compatible'} antes de elegir fecha y hora.`;
    }
    for (const item of current.filter(i => isFinish(i.sub, kind))) {
      const duration = item.variant?.duration || item.sub.duration;
      if (!/\d/.test(duration || '') || parseFloat(duration) <= 0) return `Ana debe configurar una duración válida para «${bookingName(item.sub)}» antes de reservar.`;
      if (item.sub.hasVariants && item.sub.variants?.length && (!item.variant || !item.sub.variants.some(v => v.id === item.variant?.id)))
        return `Selecciona el largo o variante de «${bookingName(item.sub)}».`;
      if (item.sub.isCutGoService && !current.some(parent => !parent.sub.isStylingService && parent.sub.allowCutGo && finishCandidates(parent.sub, 'styling').some(c => c.id === item.sub.id)))
        return 'Cut & Go debe acompañar a un servicio que permita esta modalidad.';
      const owners = current.filter(i => !isFinish(i.sub, kind));
      const relevant = owners.filter(i => finishPolicy(i.sub, kind) === 'required' || finishPolicy(i.sub, kind) === 'optional');
      if (relevant.length && !relevant.some(owner => finishCandidates(owner.sub, kind).some(c => c.id === item.sub.id)))
        return `«${bookingName(item.sub)}» no es un complemento compatible con los servicios elegidos.`;
      if (owners.length && !relevant.length && owners.every(i => finishPolicy(i.sub, kind) === 'included'))
        return `El ${label} ya está incluido en los servicios elegidos. Retira el complemento adicional para evitar duplicarlo.`;
    }
    return null;
  };
  useEffect(()=>{
    if(currentScreen!=='serviceDetail'||!viewServiceDetail)return;
    const sub=catalog.flatMap(c=>c.subservices).find(s=>s.id===viewServiceDetail.sub.id);
    if(!sub?.addonGroups?.length)return;
    setSelectedServicesToBook(previous=>previous.map(item=>item.sub.id!==sub.id?item:{...item,sub,variant:sub.hasVariants?sub.variants?.find(variant=>variant.id===item.variant?.id)||null:null}));
  },[currentScreen,viewServiceDetail?.sub.id,catalog]);
  const getStylingError = (items: { sub: SubService; variant: ServiceVariant | null }[]) => addonError(items, catalog) || getFinishError(items, 'styling');
  const previewService = catalog.flatMap(category => category.subservices).find(sub => sub.id === previewServiceId);
  const getInactiveServiceError = (items: { sub: SubService }[]) => {
    const unavailable = items.filter(item => {
      const current = catalog.flatMap(category => category.subservices).find(sub => sub.id === item.sub.id);
      return !current || current.active === false;
    });
    return unavailable.length ? `Estos servicios ya no están disponibles para nuevas reservas: ${unavailable.map(item => bookingName(item.sub)).join(', ')}. Retíralos y selecciona otra opción.` : null;
  };
  const getApprovalReason = (items: { sub: SubService }[], dateKey: string): 'saturday' | 'assessment' | 'both' | null => {
    const saturday = new Date(`${dateKey}T12:00:00`).getDay() === 6;
    const assessment = items.some(item => (catalog.flatMap(category => category.subservices).find(sub => sub.id === item.sub.id) || item.sub).requiresAssessment);
    return saturday && assessment ? 'both' : assessment ? 'assessment' : saturday ? 'saturday' : null;
  };
  const approvalTitle = (reason?: 'saturday' | 'assessment' | 'both') => reason === 'assessment' ? 'Valoración previa' : reason === 'both' ? 'Valoración previa y sábado' : 'Sábado';

  const getTonerError = (items: { sub: SubService; variant: ServiceVariant | null }[]) => getFinishError(items, 'toner');
  useEffect(()=>{
    if(!repeatPortalDraft)return;
    const draft=repeatPortalDraft;setRepeatPortalDraft(null);
    if(!['clientHistoryPage','myAppointmentsPage'].includes(currentScreen)||studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'||currentClientRecord?.serverId!==draft.clientId)return;
    const missing=draft.items.find(item=>item.sub.hasVariants&&item.sub.variants?.length&&!item.variant);
    const issue=missing?'Elige la opción de «'+bookingName(missing.sub)+'» antes de reservar.':getInactiveServiceError(draft.items)||getStylingError(draft.items)||getTonerError(draft.items);
    setSelectedServicesToBook(draft.items);setSelectedProfessionalId(null);setBookingClientNote('');setBookingSuccessMsg(null);
    setSelectedPromotionId(null);setSelectedPromotionOrigin(null);setSelectedVoucherId(null);
    setSelectedVisualTime('');setReservationPolicyChecked(false);setAcceptedSaturdayPolicy('');
    setVisualBookingError('');visualBookingAttemptRef.current=null;setIsModalOpen(false);
    const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()+Math.max(0,Math.floor(Number(bizConfig.minAdvanceDays)||0)));bookingDateTouchedRef.current=false;setBookingDate(date);
    setRepeatPortalNotice(issue||'');setViewServiceDetail(null);
    if(missing){const cat=catalog.find(c=>c.subservices.some(sub=>sub.id===missing.sub.id));if(cat){setViewServiceDetail({cat,sub:missing.sub});setPreviewVariantId('');setCurrentScreen('serviceDetail');}else setCurrentScreen('catalogBooking');}
    else setCurrentScreen(issue?'catalogBooking':'visualAgenda');
    window.scrollTo({top:0,behavior:'smooth'});
  },[repeatPortalDraft,catalog]);
  const finishLabel = (sub: SubService, kind: FinishKind) => {
    if (catalogLanguage !== 'es') {
      const label = serviceCardLabel(catalogLanguage, kind);
      if (isFinish(sub, kind)) return sub.isCutGoService ? 'Cut & Go · ' + catalogUi('noDry') : label + ' · ' + catalogUi('addon');
      switch (finishPolicy(sub, kind)) {
        case 'included': return label + ' · ' + catalogUi('included');
        case 'required': return label + (kind === 'styling' && sub.allowCutGo ? ' / Cut & Go' : '') + ' · ' + catalogUi('required') + ' · ' + catalogUi('chargedSeparately');
        case 'optional': return label + ' · ' + catalogUi('optional') + ' · ' + catalogUi('chargedSeparately');
        case 'not_applicable': return label + ' · ' + catalogUi('notNeeded');
        default: return '';
      }
    }
    const label = kind === 'styling' ? 'Peinado' : 'Matiz';
    if (isFinish(sub, kind)) return sub.isCutGoService ? 'Cut & Go · Sin secado' : 'Complemento de ' + label.toLowerCase();
    const policy = finishPolicy(sub, kind);
    if (policy === 'included') return label + ' incluido en precio y duración';
    if (policy === 'required') return label + (kind === 'styling' && sub.allowCutGo ? ' o Cut & Go obligatorio · Se cobra aparte' : ' obligatorio · Se cobra aparte');
    if (policy === 'optional') return label + ' opcional · Se cobra aparte';
    if (policy === 'not_applicable') return label + ' no necesario para este servicio';
    return '';
  };
  const tonerLabel = (sub: SubService) => finishLabel(sub, 'toner');
  const stylingLabel = (sub: SubService) => finishLabel(sub, 'styling');
  const selectFinish = (owner: SubService, kind: FinishKind, sub: SubService, variant: ServiceVariant | null) => {
    setSelectedServicesToBook(previous => {
      const allowed = finishCandidates(owner, kind).map(s => s.id);
      // Sustituye la opción del mismo requisito; conserva complementos necesarios para otros servicios.
      const next = previous.filter(item => item.sub.id !== sub.id && (!allowed.includes(item.sub.id) || previous.some(other =>
        other.sub.id !== owner.id && !isFinish(latestSub(other.sub), kind) && finishPolicy(latestSub(other.sub), kind) === 'required' &&
        finishCandidates(latestSub(other.sub), kind).some(c => c.id === item.sub.id) &&
        !finishCandidates(latestSub(other.sub), kind).some(c => c.id === sub.id)
      )));
      return [...next, { sub, variant }];
    });
  };
  const renderFinishChoices = (items: { sub: SubService; variant: ServiceVariant | null }[], onlyKind?: FinishKind, detailId?: string) => {
    const owners = items.map(item=>latestSub(item.sub));
    // Optional offers belong to the service currently open. In the basket,
    // services added after an earlier compatible owner do not generate new optional offers.
    const directlyOffered=(parent:SubService,child:SubService)=>
      (parent.addonGroups||[]).some(group=>group.mode!=='included'&&group.serviceIds.includes(child.id)) ||
      (['styling','toner'] as const).some(kind=>['required','optional'].includes(finishPolicy(parent,kind)||'')&&finishCandidates(parent,kind).some(sub=>sub.id===child.id));
    const optionalOwnerIds=detailId?[detailId]:owners.filter((owner,index)=>!owners.slice(0,index).some(parent=>directlyOffered(parent,owner))).map(owner=>owner.id);
    // Required groups of all selected services remain visible and validated.
    const legacyOffers=owners.flatMap(owner=>(['styling','toner'] as const).flatMap(kind=>{
      if(onlyKind&&kind!==onlyKind)return [];
      const policy=finishPolicy(owner,kind);
      if(isFinish(owner,kind)||(policy!=='required'&&policy!=='optional'))return [];
      const ids=kind==='styling'?owner.stylingAllowedIds:owner.tonerAllowedIds;
      if(policy==='optional'&&(!optionalOwnerIds.includes(owner.id)||!ids?.length))return [];
      return [{owner,kind,mode:policy as 'required'|'optional',options:finishCandidates(owner,kind),select:(sub:SubService,variant:ServiceVariant|null)=>selectFinish(owner,kind,sub,variant)}];
    }));
    return <AddonChoices owners={owners} optionalOwnerIds={optionalOwnerIds} legacyOffers={legacyOffers} catalog={catalog} items={selectedServicesToBook} setItems={setSelectedServicesToBook} showPrices={portalShowsPrices} language={catalogLanguage} serviceTitle={portalServiceTitle} variantTitle={variantText} categoryTitle={categoryText} showSelected={!!detailId} excludeSelectedId={detailId} removeLabel={t('remove')}/>;
  };

  const [catalogTranslationLang, setCatalogTranslationLang] = useState('en');
  const serviceText = (sub: SubService, field: keyof ServiceTranslation) => {
    const original = sub[field] || '';
    const saved = catalogLanguage === 'es' ? '' : sub.translations?.[catalogLanguage]?.[field]?.trim();
    return (saved && !sameCatalogText(saved, original) ? saved : '')
      || catalogServiceCopy(catalogLanguage, sub.id, field, original) || original;
  };
  const portalServiceTitle = (sub: SubService, reservationNameOnly = false) => {
    if (catalogLanguage === 'es') return bookingName(sub);
    const saved = sub.translations?.[catalogLanguage];
    const title = saved?.bookingName?.trim();
    if (title && !sameCatalogText(title, sub.bookingName || '')) return title;
    if (reservationNameOnly) {
      return catalogServiceCopy(catalogLanguage, sub.id, 'bookingName', sub.bookingName) || bookingName(sub);
    }
    const name = saved?.name?.trim();
    if (name && !sameCatalogText(name, sub.name)) return name;
    return catalogServiceCopy(catalogLanguage, sub.id, 'bookingName', sub.bookingName)
      || catalogServiceCopy(catalogLanguage, sub.id, 'name', sub.name) || bookingName(sub);
  };
  const chooseServiceLabel = ({ es: 'Elegir este servicio', en: 'Choose this service', fr: 'Choisir ce service', it: 'Scegli questo servizio', pt: 'Escolher este serviço', de: 'Diese Leistung wählen', nl: 'Deze behandeling kiezen', pl: 'Wybierz tę usługę', cs: 'Vybrat tuto službu', nb: 'Velg denne behandlingen', sv: 'Välj denna behandling', ar: 'اختاري هذه الخدمة' } as Record<string, string>)[currentLang] || 'Elegir este servicio';
  const categoryText = (category: CatalogCategory) => localizedCategoryTitle(category, currentLang, t);
  const categorySlogan = (category: CatalogCategory) => localizedCategorySlogan(category, currentLang, t);
  const categoryPosition = (position: number, total: number) => tf('categoryPosition', {
    position: position.toLocaleString(portalLocale), total: total.toLocaleString(portalLocale)
  });
  const variantText = (variant: ServiceVariant, service?: SubService, field: 'name' | 'description' = 'name') => {
    const latest = service ? catalog.flatMap(category => category.subservices).find(item => item.id === service.id)?.variants?.find(item => item.id === variant.id) || variant : variant;
    const original = latest[field] || '';
    const saved = catalogLanguage === 'es' ? '' : latest.translations?.[catalogLanguage]?.[field]?.trim();
    return (saved && !sameCatalogText(saved, original) ? saved : '')
      || (service ? catalogVariantCopy(catalogLanguage, service.id, latest.id, field, original) : '')
      || original;
  };
  const [portalSearch, setPortalSearch] = useState('');
  const portalSearchQuery = normalizeServiceSearch(portalSearch);
  const [portalSearchExpanded, setPortalSearchExpanded] = useState<Record<string, boolean>>({});
  const portalServiceMatches = (category: CatalogCategory, service: SubService) => {
    if (service.active === false) return false;
    if (!portalSearchQuery) return true;
    return matchCatalogService(portalSearch,
      [categoryText(category), category.title],
      [portalServiceTitle(service), bookingName(service), serviceText(service, 'name'), service.name],
      (service.variants || []).map(variant => variantText(variant, service)));
  };
  const portalSearchCount = catalog.reduce((total, category) => total + category.subservices.filter(service => portalServiceMatches(category, service)).length, 0);
  const translationLanguagePicker = () => <label style={{ display: 'block', color: '#D6CBB8', fontSize: '13px', margin: '12px 0' }}>Idioma<select value={catalogTranslationLang} onChange={event => setCatalogTranslationLang(event.target.value)} style={{ display: 'block', width: '100%', padding: '12px', marginTop: '6px', background: '#3E342C', color: '#FFF8EE', border: '1px solid #C5A059', borderRadius: '7px' }}>{Object.keys(TRANSLATIONS).filter(language => language !== 'es').map(language => <option key={language} value={language}>{({en: 'English', fr: 'Français', it: 'Italiano', pt: 'Português', de: 'Deutsch', nl: 'Nederlands', pl: 'Polski', cs: 'Čeština', nb: 'Norsk', sv: 'Svenska', ar: 'العربية'} as Record<string, string>)[language]}</option>)}</select></label>;
  const updateServiceTranslation = (categoryId: string, serviceId: string, field: keyof ServiceTranslation, value: string) => {
    setCatalog(previous => previous.map(category => category.id !== categoryId ? category : {
      ...category, subservices: category.subservices.map(service => service.id !== serviceId ? service : {
        ...service, translations: { ...service.translations, [catalogTranslationLang]: { ...service.translations?.[catalogTranslationLang], [field]: value } }
      })
    }));
  };

  const renderServiceInfo = (sub: SubService) => (
                              <div style={{ backgroundColor: '#3E342C', padding: '14px', borderRadius: '6px', fontSize: '13px', lineHeight: 1.6, color: '#D6CBB8', display: 'flex', flexDirection: 'column', gap: '10px', borderLeft: '2px solid #B98A3E', marginTop: '4px' }}>
                                <div><strong style={{ color: '#C99E52' }}>{t('descriptionLabel')}:</strong> {serviceText(sub, 'description')}</div>
                                {sub.requiresAssessment && <div style={{ color: '#C99E52', fontWeight: 'bold' }}>Requiere valoración previa · Reserva bajo confirmación de Ana</div>}
                                {tonerLabel(sub) && <div style={{ color: '#C99E52', fontWeight: 'bold' }}>{tonerLabel(sub)}</div>}
                                {stylingLabel(sub) && <div style={{ color: '#C99E52', fontWeight: 'bold' }}>{stylingLabel(sub)}</div>}
                                {serviceText(sub, 'includesText') && <div><strong style={{ color: '#C99E52' }}>{t('includesLabel')}:</strong> {serviceText(sub, 'includesText')}</div>}
                                {serviceText(sub, 'achievedText') && <div><strong style={{ color: '#C99E52' }}>{t('resultsLabel')}:</strong> {serviceText(sub, 'achievedText')}</div>}
                              </div>
  );

  const renderCatalogCard = (cat: CatalogCategory, sub: SubService) => {
    const serviceImage = sub.imageUrl;
    const isCompactService = !!sub.isTonerService || !!sub.isStylingService;
    if (isCompactService) {
      return (
        <article key={sub.id} id={`portal-service-${sub.id}`} className="studio-service-card studio-service-card-compact">
          <div className="studio-service-card-body">
            <div className="studio-service-card-head">
              <h3 className="studio-service-card-title">{bookingName(sub)}</h3>
              {(serviceText(sub, 'name') || sub.name).trim() !== bookingName(sub).trim() && <p>{serviceText(sub, 'name') || sub.name}</p>}
              <p className="studio-service-card-meta"><span>{sub.duration}</span>{portalShowsPrices && <strong>{sub.price}</strong>}</p>
            </div>
            <div className="studio-service-card-actions">
              <button type="button" onClick={() => { setViewServiceDetail({ cat, sub }); setCurrentScreen('serviceDetail'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="studio-btn-ghost">{t('viewService')}</button>
            </div>
          </div>
        </article>
      );
    }
    return (
      <article key={sub.id} id={`portal-service-${sub.id}`} className="lst-card" style={{ boxShadow: '0 6px 18px rgba(60, 50, 40, 0.05)' }}>
        {(serviceImage
          ? <button type="button" style={{ display: 'block', width: '100%', padding: 0, border: 'none', background: 'none', cursor: 'zoom-in' }} onClick={() => setLightboxImage(serviceImage)} aria-label="Ampliar imagen"><img className="lst-card-media" style={{ objectPosition: `${sub.imagePosition?.x ?? 50}% ${sub.imagePosition?.y ?? 50}%` }} src={optimizedImageUrl(serviceImage)} alt={serviceText(sub, 'name') || sub.name} loading="lazy" />{sub.imageIsAiPlaceholder && <span className="lst-ai-tag">{serviceCardLabel(currentLang, 'imageIllustrative')}</span>}</button>
          : <div className="studio-service-media studio-service-media-empty" aria-hidden="true"><span>LS</span><small>{bizConfig.name}</small></div>)}
        <div className="lst-card-footer">
          <div style={{ minWidth: 0 }}>
            <strong>{bookingName(sub)}</strong>
            {(serviceText(sub, 'name') || sub.name).trim() !== bookingName(sub).trim() && <span>{serviceText(sub, 'name') || sub.name}</span>}
            {!!serviceText(sub, 'slogan').trim() && <span>{serviceText(sub, 'slogan')}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" onClick={() => { setViewServiceDetail({ cat, sub }); setCurrentScreen('serviceDetail'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="lst-btn-ver">
              {t('viewService')} <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </button>

          </div>
        </div>
      </article>
    );
  };

  const handleSaveModalAppointment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const openCash = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'cash';
    if (adminBookingSavingRef.current) return;
    if (!modalClientName.trim()) return;
    if (!optionalPhoneValid(modalPhone) && modalPhone !== editingAppointment?.phone && !listaClientes.some(c=>c.serverId===modalSelectedClientId && c.telefono===modalPhone)) { alert('Revisa el teléfono y su prefijo internacional.'); return; }
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(targetTime)) { alert('Selecciona una hora válida antes de guardar la cita.'); return; }
    if (quickClientMode) { alert('Crea primero la ficha con «Crear ficha y continuar» o cancela el alta.'); return; }
    if (editingAppointment && !modalServices.length) { alert('Añade al menos un servicio a la cita.'); return; }
    const current = modalServices.length ? null : getModalService();
    const services = modalServices.length ? modalServices : current ? [current] : [];
    if (!services.length) return;
    if(!staffCanManageAppointments)return;
    const productError=straighteningProductError(services);if(productError){alert(productError);return;}

    // Staff choose all services directly; portal complement rules do not apply here.
    if (services.some(item=>item.sub.hasVariants&&item.sub.variants?.length&&!item.sub.variants.some(v=>v.id===item.variant?.id))) {alert('Selecciona una variante válida para cada servicio.');return;}
    const durationMin = getModalDuration(services);
    if (timeBlockConflict(formatDateKey(targetDateObj), targetTime, durationMin)) { alert('La cita coincide con un periodo bloqueado.'); return; }
    if (!enableOutOfHours && !isAgendaTimeWorking(targetDateObj, targetTime, durationMin)) {
      alert('La cita completa no cabe en el horario laboral. Elige otra hora o revisa la duración.'); return;
    }
    if (!enableDoubleBooking && getRescheduleConflict({ id: editingAppointment?.id || '', durationMinutes: durationMin } as Appointment, formatDateKey(targetDateObj), targetTime)) {
      alert('La duración de esta cita se solapa con otra reserva.'); return;
    }

    // lst-advance-waiver-confirm-v1
    // A normal edit must not silently waive a deposit.
    if (modalWaiveDeposit && !editingAppointment?.depositWaived) {
      const pendingAmount = editingAppointment?.advancePayment?.status === "pending" ? editingAppointment.advancePayment.amount : 0;
      const message = pendingAmount > 0
        ? "Esta cita tiene un Bizum de " + pendingAmount.toFixed(2).replace(".", ",") + " euros pendiente. Al quitar el anticipo, la cita puede quedar confirmada sin recibir el pago.\n\n¿Confirmas que quieres eliminar el requisito de anticipo?"
        : "¿Confirmas que quieres guardar esta cita sin solicitar anticipo? Se aplicara la exencion por cliente de confianza.";
      if (!window.confirm(message)) {
        setModalWaiveDeposit(false);
        return;
      }
    }
    const dateFormattedStr = `${String(targetDateObj.getDate()).padStart(2, '0')}/${String(targetDateObj.getMonth() + 1).padStart(2, '0')}/${targetDateObj.getFullYear()}`;
    const newApp: Appointment = {
      bookingChannel: 'admin',
      depositWaived: modalWaiveDeposit,
      id: adminBookingDraftId.current || (adminBookingDraftId.current = Date.now().toString()),
      dateKey: formatDateKey(targetDateObj),
      dayName: targetDayName,
      time: targetTime,
      durationMinutes: durationMin,
      clientName: modalClientName,
      clientId: modalSelectedClientId || clientForAppointment?.serverId || null,
      phone: internationalPhone(modalPhone),
      email: modalEmail.trim(),
      serviceCategory: Array.from(new Set(services.map(item => item.categoryName))).join(' + '),
      serviceSubcategory: `RESERVADO ${services.map(item => bookingName(item.sub) + (item.variant ? ` (${item.variant.name} - ${item.variant.price})` : '')).join(' + ')}`,
      selectedVariant: services[0].variant,
      services,
      remindersStatus: { email48h: true, whatsapp48h: true, whatsapp24h: true, whatsapp2h: true }
    };

    if (editingAppointment) {
      if (!modalServices.length) { alert('Añade al menos un servicio a la lista de la cita.'); return; }
      // Editar desde la intranet no inicia una aprobación nueva.
      // Se conserva el estado de solicitudes creadas originalmente en el portal.
      const approval = editingAppointment.saturdayApproval;
      const payment = modalWaiveDeposit ? undefined : editingAppointment.advancePayment ||
        (approval?.status !== 'pending' && serviceDepositAmount(services,durationMin)>0 ? createAdvancePayment(services,durationMin) : undefined);
      const prefix = approval?.status === 'pending' ? 'PENDIENTE VALORACIÓN' :
        payment?.status === 'pending' ? 'PENDIENTE BIZUM' : 'RESERVADO';
      const updated: Appointment = { ...editingAppointment, clientName: modalClientName,
        phone: internationalPhone(modalPhone), email: modalEmail, services, durationMinutes: durationMin,
        saturdayApproval: approval, advancePayment: payment, depositWaived: modalWaiveDeposit,
        selectedVariant: services[0].variant, serviceCategory: newApp.serviceCategory,
        serviceSubcategory: newApp.serviceSubcategory.replace(/^RESERVADO/, prefix) };
      adminBookingSavingRef.current = true; setAdminBookingSaving(true);
      try {
        const token = studioApi.currentToken();
        if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') throw new Error('Necesitas conexión y una sesión de administración válida para guardar.');
        const row = await persistVerifiedAppointmentEdit(token, {
          id: updated.serverId || updated.id,
          // Only an intentional change may alter the server-owned exemption.
          ...(modalWaiveDeposit !== !!editingAppointment.depositWaived ? {waiveDeposit: modalWaiveDeposit} : {}),
          durationMinutes: updated.durationMinutes,
          services: updated.services,
          ...(!editingAppointment.advancePayment && !editingAppointment.voucherId && payment ? {advancePayment: payment} : {}),
          clientSnapshot: {
            clientName: updated.clientName, phone: updated.phone, email: updated.email,
            serviceCategory: updated.serviceCategory, serviceSubcategory: updated.serviceSubcategory,
            selectedVariant: updated.selectedVariant ?? null,
          },
        });
        const saved = mapServerAppointment(row);
        setAppointments(previous => previous.map(item => item.id === editingAppointment.id || item.serverId === saved.serverId ? saved : item));
        setIsModalOpen(false); setEditingAppointment(null);
        if (openCash) openSavedAppointmentCash(saved);
        else setViewApptModal(saved);
      } catch (error) {
        alert((error instanceof Error ? error.message : 'No se pudo guardar la edición.') + ' Tus cambios siguen en el formulario.');
      } finally { adminBookingSavingRef.current = false; setAdminBookingSaving(false); }
      return;
    }
    quickChargeDraftId.current = openCash ? newApp.id : undefined;
    // Las citas dadas de alta por Ana en la intranet no necesitan su propia aprobación.
    // La validación de sábado y valoración se mantiene exclusivamente en el portal.
    if (!newApp.depositWaived && serviceDepositAmount(newApp.services,newApp.durationMinutes)>0) {
      newApp.advancePayment = createAdvancePayment(newApp.services,newApp.durationMinutes);
      newApp.serviceSubcategory = newApp.serviceSubcategory.replace(/^RESERVADO/, 'PENDIENTE BIZUM');
      newApp.remindersStatus = { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false };
      setAdvancePaymentModal(newApp);
      return;
    }
    adminBookingSavingRef.current = true; setAdminBookingSaving(true);
    try {
      const saved = await persistPendingAppointment(newApp);
      setAppointments(previous => previous.some(item => item.id === saved.id || (saved.serverId && item.serverId === saved.serverId))
        ? previous.map(item => item.id === saved.id || (saved.serverId && item.serverId === saved.serverId) ? saved : item)
        : [...previous, saved]);
      adminBookingDraftId.current = '';
      setIsModalOpen(false);
      if (openCash) openSavedAppointmentCash(saved);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'No se ha podido guardar la cita. Tus datos siguen en el formulario.');
    } finally { adminBookingSavingRef.current = false; setAdminBookingSaving(false); }


  };

  const visualBookingSignature = () => JSON.stringify({
    client: currentClientRecord?.serverId || currentClientRecord?.email || '',
    date: formatDateKey(bookingDate), time: selectedVisualTime, professional: selectedProfessionalId, clientNote:bookingClientNote.trim(),
    voucherId:selectedVoucherId, promotionId: selectedPromotionId, promotionOriginId: selectedPromotionOrigin?.id,
    services: selectedServicesToBook.map(item => ({ id: item.sub.id, variant: item.variant?.id || null }))
  });
  const handleConfirmarCitaVisual = async () => {
    if (visualBookingBusyRef.current) return;
    const signature = visualBookingSignature();
    const retry = visualBookingAttemptRef.current?.signature === signature;
    setVisualBookingError('');
    setBookingSuccessMsg(null);

    if (saturdayNeedsAcceptance && acceptedSaturdayPolicy !== saturdayPolicyKey) {
      setReservationPolicyChecked(false); setReservationPolicyOpen(true); return;
    }
    if (selectedServicesToBook.length === 0) {
      alert(t('selectOneService'));
      return;
    }
    const earliest = new Date(); earliest.setHours(0, 0, 0, 0); earliest.setDate(earliest.getDate() + bizConfig.minAdvanceDays);
    const latest = new Date(); latest.setHours(23, 59, 59, 999); latest.setMonth(latest.getMonth() + bizConfig.maxBookingMonths);
    if (bookingDate < earliest || bookingDate > latest) { alert(`Reserva con al menos ${bizConfig.minAdvanceDays} días de antelación y dentro de los próximos ${bizConfig.maxBookingMonths} meses.`); return; }
    if (!selectedVisualTime || (!retry && !portalAvailableTimes(bookingDate).includes(selectedVisualTime))) { alert(t('fullTimeRequired')); return; }
    const inactiveError = getInactiveServiceError(selectedServicesToBook);
    if (inactiveError) { alert(inactiveError); setCurrentScreen('catalogBooking'); return; }
    const stylingError = getStylingError(selectedServicesToBook);
    if (stylingError) { alert(stylingError); setCurrentScreen('catalogBooking'); return; }
    const tonerError = getTonerError(selectedServicesToBook);
    if (tonerError) { alert(tonerError); setCurrentScreen('catalogBooking'); return; }
    const dateKeyStr = formatDateKey(bookingDate);
    const promoPreview = promotionPreview(dateKeyStr);
    if (selectedPromotionId && promoPreview.error) { setVisualBookingError(localActionError(promoPreview.error,'portalErrorBooking')); return; }
    if (isDateBlockedByHoliday(dateKeyStr)) {
      alert(t('salonClosed'));
      return;
    }
    for (const item of selectedServicesToBook) {
      if (item.sub.hasVariants && item.sub.variants && item.sub.variants.length > 0 && !item.variant) {
        alert(tf('requiredVariant', {service: bookingName(item.sub)}));
        return;
      }
    }
    const dayNamesMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dayNameStr = dayNamesMap[bookingDate.getDay()];
    const subNames = selectedServicesToBook.map(s => {
      return s.variant ? `${bookingName(s.sub)} (${s.variant.name})` : bookingName(s.sub);
    }).join(', ');
    let totalDurationMinutes = 0;
    selectedServicesToBook.forEach(s => {
      if (s.sub.hasVariants && s.variant) {
        const match = s.variant.duration.match(/\d+/);
        totalDurationMinutes += match ? parseInt(match[0], 10) : 45;
      } else {
        const match = s.sub.duration.match(/\d+/);
        totalDurationMinutes += match ? parseInt(match[0], 10) : 45;
      }
    });
    totalDurationMinutes += getBufferDuration(selectedServicesToBook);
    const clientNameStr = currentClientRecord ? `${currentClientRecord.nombre} ${currentClientRecord.apellidos}` : 'Cliente Web';
    const clientPhoneStr = currentClientRecord?.telefono || '600000000';
    const dateFormattedStr = `${String(bookingDate.getDate()).padStart(2, '0')}/${String(bookingDate.getMonth() + 1).padStart(2, '0')}/${bookingDate.getFullYear()}`;
    const newApp: Appointment = {
      bookingChannel: 'portal',
      clientNote: bookingClientNote.trim(),
      promotion: promoPreview.discount || undefined,
      promotionOrigin: selectedPromotionOrigin || undefined,
      id: Date.now().toString(),
      dateKey: dateKeyStr,
      dayName: dayNameStr,
      time: selectedVisualTime,
      durationMinutes: totalDurationMinutes || 45,
      clientName: clientNameStr,
      phone: clientPhoneStr,
      email: currentClientRecord?.email || '',
      serviceCategory: 'CATÁLOGO DE AUTOR ONLINE',
      serviceSubcategory: `RESERVADO ${subNames}`,
      selectedVariant: selectedServicesToBook[0]?.variant || null,
      services: selectedServicesToBook.map(item => ({ ...item, categoryId: catalog.find(category => category.subservices.some(sub => sub.id === item.sub.id))?.id || '', categoryName: catalog.find(category => category.subservices.some(sub => sub.id === item.sub.id))?.title || '' })),
      remindersStatus: { email48h: true, whatsapp48h: true, whatsapp24h: true, whatsapp2h: true }
    };
    newApp.voucherId=selectedVoucherId;
    let voucherQuote:studioApi.VoucherQuote|null=null;
    if(retry&&visualBookingAttemptRef.current?.draft.voucher){voucherQuote=visualBookingAttemptRef.current.draft.voucher;}
    else if(selectedVoucherId){
      visualBookingBusyRef.current=true;setVisualBookingBusy(true);
      try{voucherQuote=(await studioApi.quoteVoucher(voucherToken(),{voucherId:selectedVoucherId,services:newApp.services||[],dateKey:newApp.dateKey,promotionId:selectedPromotionId})).quote;}
      catch(error){setVisualBookingError(localActionError(error,'voucherApplyError'));return;}
      finally{visualBookingBusyRef.current=false;setVisualBookingBusy(false);}
    }
    if(voucherQuote)newApp.voucher={...voucherQuote,state:'held'};
    // lst-reservation-policy-ui-v1: check only when requesting a new booking.
    let personalMinimum=0;
    if(!retry&&studioApi.storedRole()==='client'){
      const token=studioApi.currentToken();
      if(!token){setVisualBookingError('Vuelve a entrar en tu perfil antes de reservar.');return;}
      visualBookingBusyRef.current=true;setVisualBookingBusy(true);
      try{
        const policy=await studioApi.getOwnReservationPolicy(token);
        if(studioApi.currentToken()!==token||policy.clientId!==currentClientRecord?.serverId||studioApi.storedClientId()!==policy.clientId)throw new Error('Vuelve a entrar en tu perfil antes de reservar.');
        personalMinimum=Number(policy.minimum)||0;
      }catch(error){setVisualBookingError(localActionError(error,'portalErrorBooking'));return;}
      finally{visualBookingBusyRef.current=false;setVisualBookingBusy(false);}
      if(personalMinimum>0&&!window.confirm('Esta reserva está sujeta a un anticipo. Antes de realizar el Bizum, registra la solicitud para consultar el importe definitivo y su referencia. ¿Continuar?'))return;
    }
    const approvalReason = getApprovalReason(selectedServicesToBook, newApp.dateKey);
    const profEmp = activeEmployees.find(e => e.id === selectedProfessionalId);
    newApp.professionalId = selectedProfessionalId;
    newApp.professionalName = profEmp?.name.trim() || null;
    if (approvalReason) {
      newApp.saturdayApproval = { status: 'pending', reason: approvalReason, reference: `REV-${crypto.randomUUID().slice(0, 8).toUpperCase()}` };
      newApp.serviceSubcategory = newApp.serviceSubcategory.replace(/^RESERVADO/, approvalReason === 'saturday' ? 'PENDIENTE SÁBADO' : 'PENDIENTE VALORACIÓN');
      newApp.remindersStatus = { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false };
      setSaturdayRequestModal(newApp);
      return;
    }
    const voucherDeposit=voucherQuote?.dueCents==null?serviceDepositAmount(newApp.services,newApp.durationMinutes):Math.min(serviceDepositAmount(newApp.services,newApp.durationMinutes),voucherQuote.dueCents/100);
    if (voucherDeposit>0 && personalMinimum===0 && !retry) {
      newApp.advancePayment = createAdvancePayment(newApp.services,newApp.durationMinutes);
      newApp.advancePayment.amount=voucherDeposit;
      newApp.serviceSubcategory = newApp.serviceSubcategory.replace(/^RESERVADO/, 'PENDIENTE BIZUM');
      newApp.remindersStatus = { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false };
      setAdvancePaymentModal(newApp);
      return;
    }
    // Retain the reference after an uncertain response so a retry can recover
    // the saved appointment through persistPendingAppointment instead of duplicating it.
    const draft = retry ? visualBookingAttemptRef.current!.draft : newApp;
    visualBookingAttemptRef.current = { signature, draft };
    visualBookingBusyRef.current = true;
    setVisualBookingBusy(true);
    try {
      demandTracker.submit();
      const saved = await persistPendingAppointment(draft);
      setAppointments(previous => [
        ...previous.filter(item => item.id !== draft.id && item.id !== saved.id && !(saved.serverId && item.serverId === saved.serverId)),
        saved
      ]);
      setRegisteredAppointment(saved);
      demandTracker.complete(saved.serverId||saved.id);setDemandExplicitDate('');
      const message = saved.saturdayApproval?.status === 'pending'
        ? 'Solicitud enviada al Studio · Pendiente de confirmación de Ana.'
        : saved.advancePayment?.status === 'pending'
          ? 'Solicitud enviada al Studio · Pendiente de comprobar el anticipo.'
          : tf('bookingConfirmed', { date: new Date(saved.dateKey + 'T12:00:00').toLocaleDateString(portalLocale), time: saved.time });
      setBookingSuccessMsg(message);
      visualBookingAttemptRef.current = null;
      setSelectedServicesToBook([]); setBookingClientNote(''); setSelectedPromotionId(null); setSelectedPromotionOrigin(null); setSelectedVoucherId(null);
      setCurrentScreen('catalogBooking');
      setTimeout(() => setBookingSuccessMsg(null), 8000);
    } catch (error) {
      demandTracker.failed(error instanceof Error&&/hueco.*ocup/i.test(error.message),visualBookingAttemptRef.current?.draft.id);
      if(error instanceof Error&&error.message.includes('La disponibilidad del bono ha cambiado'))visualBookingAttemptRef.current=null;
      setAvailabilityReload(value=>value+1);
      setVisualBookingError(localActionError(error,'portalErrorBooking')+' '+tf('portalErrorBookingRetry',{retry:t('bookingCheckRetry')}));
    } finally {
      visualBookingBusyRef.current = false;
      setVisualBookingBusy(false);
    }
  };

  // lst-server-logout-v1: flush first, revoke only the current session, then lock local data.
  const logoutBusyRef=useRef(false);
  const handleLogout = async () => {
    if (passportBusyRef.current || completionBusyRef.current || timeBlockSavingRef.current || adminBookingSavingRef.current || rescheduleSavingRef.current || adminStatusBusyRef.current || cancellationBusyRef.current || approvalSavingRef.current || visualBookingBusyRef.current || pendingBookingBusyRef.current || bizumSavingRef.current || deletingAppointmentRef.current || configSavingRef.current || catalogSavingRef.current || photoUploadBusyRef.current) {
      alert('Espera a que termine el guardado antes de cerrar sesión.');
      return;
    }
    if(logoutBusyRef.current)return;
    logoutBusyRef.current=true;
    try {
    const token=studioApi.currentToken();
    try { await flushPrivateCache(); }
    catch { alert('No se han guardado todos los datos locales protegidos. Mantén la sesión abierta y reintenta el guardado local antes de salir.'); return; }
    if(studioApi.currentToken()!==token){alert('La sesión ha cambiado. Vuelve a intentarlo.');return;}
    if(token&&studioApi.serverConfigured){
      try{await studioApi.revokeCurrentSession(token);}
      catch{
        if(!window.confirm('No se ha podido confirmar el cierre en el servidor. ¿Salir de este dispositivo de todos modos? La sesión del servidor podría seguir vigente hasta caducar.'))return;
      }
    }
    if(studioApi.currentToken()!==token){alert('La sesión ha cambiado. Vuelve a intentarlo.');return;}
    setSelectedVoucherId(null);
    clearStudioSession();
    if (studioApi.currentToken() || studioApi.storedRole() || studioApi.storedClientId()) {
      alert('No se ha podido borrar la sesión guardada. Vuelve a intentarlo.');
      return;
    }
    // Reload resets all PINs, private views, open dialogs and in-memory drafts.
    // Business data and confirmed appointments remain stored in Supabase.
    window.location.reload();
    } finally { logoutBusyRef.current=false; }
  };

  const handleDeleteAppointment = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!staffCanManageAppointments) return;
    if (deletingAppointmentRef.current) return;
    const target = appointments.find(item => item.id === id);
    if (!target) return;
    if (!window.confirm('¿Eliminar definitivamente esta cita? Se quitará de la agenda y del registro. Si quieres conservarla en el historial, utiliza Cancelar cita.')) return;
    deletingAppointmentRef.current = true;
    setDeletingAppointmentId(id);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') {
        throw new Error('Necesitas conexión y una sesión de administración válida para eliminar la cita.');
      }
      const before = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
      if (!Array.isArray(before.appointments)) throw new Error('No se ha podido consultar la agenda del servidor. Reintenta.');
      const matches = (row: Record<string, any>) => row.id === target.serverId || row.id === id || String(row.source_legacy_id || '') === id;
      const row = before.appointments.find(matches);
      if (row) {
        const result = await studioApi.deleteAppointmentOnServer(token, row.id);
        if (!result.ok) throw new Error('El servidor no ha confirmado la eliminación.');
        const after = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
        if (!Array.isArray(after.appointments) || after.appointments.some(item => item.id === row.id || matches(item))) {
          throw new Error('No se ha podido verificar la eliminación. La cita sigue visible hasta comprobarlo. Reintenta para consultar su estado.');
        }
      }
      // If it was already deleted on the server, reconcile this device without another DELETE.
      setAppointments(previous => previous.filter(item => item.id !== id && !(target.serverId && item.serverId === target.serverId)));
      setViewApptModal(previous => previous && (previous.id === id || (target.serverId && previous.serverId === target.serverId)) ? null : previous);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'No se pudo eliminar la cita. Conservamos su estado en pantalla; vuelve a intentarlo.');
    } finally {
      deletingAppointmentRef.current = false;
      setDeletingAppointmentId(null);
    }
  };

  const handleToggleVariants = (catId: string, subId: string) => {
    setCatalog(catalog.map(cat => {
      if (cat.id === catId) {
        return {
          ...cat,
          subservices: cat.subservices.map(sub => {
            if (sub.id === subId) {
              const nextHas = !sub.hasVariants;
              return {
                ...sub,
                hasVariants: nextHas,
                variants: nextHas && (!sub.variants || sub.variants.length === 0) ? [
                  { id: 'v_m_' + Date.now(), name: 'M', price: '244,00 €', duration: '150 min' },
                  { id: 'v_l_' + Date.now(), name: 'L', price: '274,00 €', duration: '180 min' },
                  { id: 'v_xl_' + Date.now(), name: 'XL', price: '298,00 €', duration: '210 min' }
                ] : sub.variants
              };
            }
            return sub;
          })
        };
      }
      return cat;
    }));
  };

  const handleAddVariant = (catId: string, subId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newVariantName.trim() || !newVariantPrice.trim() || !newVariantDuration.trim()) { alert('Completa nombre, precio y duración de la opción.'); return; }
    if (!/\d/.test(newVariantDuration) || parseFloat(newVariantDuration) <= 0) { alert('Indica una duración válida, por ejemplo 60 min.'); return; }
    const newVar: ServiceVariant = {
      id: 'v_' + Date.now(),
      name: newVariantName.trim(),
      price: newVariantPrice.trim(),
      duration: newVariantDuration.trim()
    };
    setCatalog(catalog.map(cat => {
      if (cat.id === catId) {
        return {
          ...cat,
          subservices: cat.subservices.map(sub => {
            if (sub.id === subId) {
              return { ...sub, variants: [...(sub.variants || []), newVar] };
            }
            return sub;
          })
        };
      }
      return cat;
    }));
    setNewVariantName("");
    setNewVariantPrice("");
    setNewVariantDuration("");
  };

  const handleDeleteVariant = (catId: string, subId: string, varId: string) => {
    setCatalog(catalog.map(cat => {
      if (cat.id === catId) {
        return {
          ...cat,
          subservices: cat.subservices.map(sub => {
            if (sub.id === subId) {
              return { ...sub, variants: (sub.variants || []).filter(v => v.id !== varId) };
            }
            return sub;
          })
        };
      }
      return cat;
    }));
  };

  const handleMoveCategory = (index: number, direction: number) => {
    const newCatalog = [...catalog];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newCatalog.length) return;
    const temp = newCatalog[index];
    newCatalog[index] = newCatalog[targetIndex];
    newCatalog[targetIndex] = temp;
    setCatalog(newCatalog);
  };

  const handleUpdateCategoryTitle = (catId: string, newTitle: string) => {
    setCatalog(catalog.map(cat => cat.id === catId ? { ...cat, title: newTitle } : cat));
  };

  const handleUpdateCategoryCode = (catId: string, newCode: string) => {
    setCatalog(catalog.map(cat => cat.id === catId ? { ...cat, code: newCode } : cat));
  };

  const handleDeleteCategory = (catId: string) => {
    if (window.confirm('¿Estás segura de eliminar esta categoría principal y todos sus servicios asociados?')) {
      setCatalog(catalog.filter(cat => cat.id !== catId));
    }
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatTitle.trim() || !newCatCode.trim()) return;
    const newCategory: CatalogCategory = {
      id: Date.now().toString(),
      code: newCatCode.trim(),
      title: newCatTitle.trim().toUpperCase(),
      subservices: []
    };
    setCatalog([...catalog, newCategory]);
    setIsAddingCategory(false);
    setNewCatCode("");
    setNewCatTitle("");
  };

  const handleAddSubserviceSubmit = (catId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !newSubDur.trim() || (newSubPriceType !== 'consultar' && !newSubPrice.trim())) { alert('Completa el nombre, la duración y el precio, o elige Consultar.'); return; }
    if (!/\d/.test(newSubDur) || parseFloat(newSubDur) <= 0) { alert('Indica una duración válida, por ejemplo 45 min.'); return; }
    let formattedPrice = newSubPrice.trim() || 'Consultar';
    if (newSubPriceType === 'desde' && !formattedPrice.toLowerCase().includes('desde')) {
      formattedPrice = `Desde ${formattedPrice}`;
    } else if (newSubPriceType === 'aprox' && !formattedPrice.toLowerCase().includes('aprox')) {
      formattedPrice = `Aprox. ${formattedPrice}`;
    } else if (newSubPriceType === 'consultar') {
      formattedPrice = 'Consultar';
    }
    const newSub: SubService = {
      id: Date.now().toString(),
      name: newSubName,
      description: newSubDesc.trim(),
      duration: newSubDur.trim(),
      price: formattedPrice,
      bufferTime: '10 min prep',
      includesText: newSubIncludes.trim(),
      achievedText: newSubAchieved.trim(),
      priceType: newSubPriceType,
      hasVariants: false,
      showAlertBadge: newSubAlertBadge,
      alertText: newSubAlertText
    };
    setCatalog(catalog.map(cat => {
      if (cat.id === catId) {
        return { ...cat, subservices: [...cat.subservices, newSub] };
      }
      return cat;
    }));
    setIsAddingSub(null);
    setNewSubName("");
    setNewSubDesc("");
    setNewSubPrice("");
    setNewSubDur("");
    setNewSubIncludes("");
    setNewSubAchieved("");
    setNewSubPriceType('desde');
    setNewSubAlertBadge(false);
    setNewSubAlertText('⚠️ Recuerda añadir tu peinado.');
  };

  const handleDeleteSubservice = (catId: string, subId: string) => {
    if (window.confirm('¿Eliminar este servicio del catálogo?')) {
      setCatalog(catalog.map(cat => {
        if (cat.id === catId) {
          return { ...cat, subservices: cat.subservices.filter(s => s.id !== subId) };
        }
        return cat;
      }));
    }
  };

  const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const cambiarMesMiniCal = (delta: number) => {
    setMesNavegacion(new Date(mesNavegacion.getFullYear(), mesNavegacion.getMonth() + delta, 1));
  };

  const anioMini = mesNavegacion.getFullYear();
  const mesMini = mesNavegacion.getMonth();
  const primerDiaMes = new Date(anioMini, mesMini, 1).getDay();
  const diaInicio = primerDiaMes === 0 ? 6 : primerDiaMes - 1;
  const diasEnMes = new Date(anioMini, mesMini + 1, 0).getDate();
  const diasRejillaMini: (Date | null)[] = [];
  for (let i = 0; i < diaInicio; i++) diasRejillaMini.push(null);
  for (let d = 1; d <= diasEnMes; d++) diasRejillaMini.push(new Date(anioMini, mesMini, d));

  const workingRanges = (date: Date): { start: number; end: number }[] => {
    if (isDateBlockedByHoliday(formatDateKey(date))) return [];
    return studioDayRanges(bizConfig,date.getDay());
  };
  const agendaWeekLength = studioDayRanges(bizConfig,0).length || appointments.some(item=>new Date(item.dateKey+'T12:00:00').getDay()===0) ? 7 : 6;
  const minuteTime = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  const isAgendaTimeWorking = (date: Date, time: string, duration = 1) => {
    const [hour, minute] = time.split(':').map(Number);
    const start = hour * 60 + minute;
    return Number.isFinite(start) && duration > 0 && workingRanges(date).some(range => start >= range.start && start + duration <= range.end);
  };
  const agendaDates = agendaViewMode === 'day' ? [fechaSeleccionada] : Array.from({ length: agendaWeekLength }, (_, index) => {
    const date = new Date(fechaSeleccionada);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + index);
    return date;
  });
  const agendaStep = Math.max(5, bizConfig.slotIntervalMinutes || 15);
  const agendaTimes = new Set<string>();
  agendaDates.forEach(date => {
    workingRanges(date).forEach(range => {
      for (let minute = range.start; minute < range.end; minute += agendaStep) agendaTimes.add(minuteTime(minute));
    });
    timeBlocks.filter(block => block.dateKey === formatDateKey(date)).forEach(block => {
      agendaTimes.add(block.time);
      const [h, m] = block.time.split(':').map(Number);
      for (let minute = h * 60 + m; minute < h * 60 + m + block.durationMinutes; minute += agendaStep) agendaTimes.add(minuteTime(minute));
    });
    // Las citas ya existentes siguen visibles si se cambia el horario laboral.
    appointments.filter(appointment => appointment.dateKey === formatDateKey(date))
      .forEach(appointment => agendaTimes.add(appointment.time));
  });
  if (enableOutOfHours) {
    for (let minute = 8 * 60; minute < 22 * 60; minute += agendaStep) agendaTimes.add(minuteTime(minute));
  }
  const hoursList = Array.from(agendaTimes).sort();

  const portalDateAllowed = (date: Date) => {
    const earliest = new Date(); earliest.setHours(0, 0, 0, 0); earliest.setDate(earliest.getDate() + bizConfig.minAdvanceDays);
    const latest = new Date(); latest.setHours(23, 59, 59, 999); latest.setMonth(latest.getMonth() + bizConfig.maxBookingMonths);
    return date >= earliest && date <= latest && workingRanges(date).length > 0 && !isDateBlockedByHoliday(formatDateKey(date));
  };
  const [portalAvailability,setPortalAvailability]=useState<PortalAvailability|null>(null);
  const [availabilityReload,setAvailabilityReload]=useState(0);
  const [rescheduleAvailability,setRescheduleAvailability]=useState<PortalAvailability|null>(null);
  const [rescheduleAvailabilityReload,setRescheduleAvailabilityReload]=useState(0);
  const portalAvailableTimes = (date: Date) => {
    if (!portalDateAllowed(date) || !selectedServicesToBook.length) return [];
    const dateKey=formatDateKey(date);
    if(!portalIntervalReady(portalAvailability,studioApi.currentToken(),dateKey))return [];
    const duration = getModalDuration(selectedServicesToBook);
    const step = Math.max(5, bizConfig.slotIntervalMinutes || 15);
    const times: string[] = [];
    for (const { start: open, end: close } of workingRanges(date)) {
      for (let start = open; start + duration <= close; start += step) {
        const time = `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`;
        if (new Date(`${formatDateKey(date)}T${time}:00`).getTime() <= Date.now()) continue;
        if (!portalIntervalOccupied(portalAvailability!.busy,dateKey,time,duration)) times.push(time);
      }
    }
    return Array.from(new Set(times));
  };
  const [demandExplicitDate,setDemandExplicitDate]=useState('');
  const choosePortalDate = (date: Date,explicit=true) => { bookingDateTouchedRef.current=true; setDemandExplicitDate(explicit?formatDateKey(date):'');setBookingDate(date); setSelectedVisualTime(''); };
  const saturdayPolicyText = bizConfig.saturdayNoticeMessage?.trim() || INITIAL_BUSINESS_CONFIG.saturdayNoticeMessage;
  const saturdayPolicyKey = formatDateKey(bookingDate) + '|' + saturdayPolicyText;
  const saturdayNeedsAcceptance = bookingDate.getDay() === 6 && bizConfig.saturdayPolicyEnabled !== false;
  useEffect(() => {
    if (reservationPolicyOpen && reservationPolicyDialog.current && !reservationPolicyDialog.current.open) reservationPolicyDialog.current.showModal();
  }, [reservationPolicyOpen]);
  const leaveReservationPolicy = () => {
    // Stay on the booking calendar and keep the selected services/professional.
    reservationPolicyDialog.current?.close();
    setReservationPolicyOpen(false);
    setReservationPolicyChecked(false);
    setSelectedVisualTime('');
    const input = portalDateInputRef.current;
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus({ preventScroll: true });
      try { input.showPicker?.(); } catch { /* Focus remains usable if the browser blocks the native picker. */ }
    }
  };

  const portalWeekStart = new Date(bookingDate);
  portalWeekStart.setDate(bookingDate.getDate() - ((bookingDate.getDay() + 6) % 7));
  const portalWeekDays = Array.from({ length: 7 }, (_, index) => { const day = new Date(portalWeekStart); day.setDate(day.getDate() + index); return day; });
  const availabilityStart=formatDateKey(portalWeekDays[0]),availabilityEnd=formatDateKey(portalWeekDays[6]);
  const availabilityToken=studioApi.currentToken();
  useEffect(()=>{
    if(currentScreen!=='visualAgenda'||!studioApi.serverConfigured||!availabilityToken)return;
    const controller=new AbortController();let active=true,timer:ReturnType<typeof setTimeout>|undefined;
    const read=async()=>{
      clearTimeout(timer);timer=setTimeout(()=>controller.abort(),20000);
      setPortalAvailability({token:availabilityToken,startDate:availabilityStart,endDate:availabilityEnd,busy:[],loading:true,error:''});
      try{
        const data=await fetchPortalAvailability(availabilityToken,availabilityStart,availabilityEnd,controller.signal);
        if(active&&studioApi.currentToken()===availabilityToken)setPortalAvailability({token:availabilityToken,startDate:availabilityStart,endDate:availabilityEnd,busy:data.busy,loading:false,error:''});
      }catch(error){if(active&&studioApi.currentToken()===availabilityToken)setPortalAvailability({token:availabilityToken,startDate:availabilityStart,endDate:availabilityEnd,busy:[],loading:false,error:error instanceof Error?error.message:'No se pudieron comprobar los horarios.',errorKey:portalActionErrorKey(error,'portalErrorAvailability')});}
      finally{clearTimeout(timer);}
    };
    void read();
    return()=>{active=false;clearTimeout(timer);controller.abort();};
  },[currentScreen,availabilityToken,availabilityStart,availabilityEnd,availabilityReload]);
  useEffect(()=>{
    if(currentScreen!=='visualAgenda')return;
    let focusTimer:ReturnType<typeof setTimeout>|undefined;
    const focus=()=>{if(!document.hidden){clearTimeout(focusTimer);focusTimer=setTimeout(()=>setAvailabilityReload(value=>value+1),200);}};
    const visible=()=>{if(!document.hidden)focus();};
    window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visible);
    return()=>{clearTimeout(focusTimer);window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visible);};
  },[currentScreen]);
  const availabilityReady=portalIntervalReady(portalAvailability,availabilityToken,formatDateKey(bookingDate));
  const clientRescheduleActive=!!rescheduleModalAppt&&!staffCanManageAppointments&&!repeatAppointmentMode&&canManageAppointment(rescheduleModalAppt);
  const rescheduleExcludeId=clientRescheduleActive?(rescheduleModalAppt!.serverId||rescheduleModalAppt!.id):null;
  const rescheduleAvailabilityReady=clientRescheduleActive&&portalIntervalReady(rescheduleAvailability,availabilityToken,newRescheduleDate,rescheduleExcludeId);
  useEffect(()=>{
    if(!clientRescheduleActive||!availabilityToken||!rescheduleExcludeId||!/^\d{4}-\d{2}-\d{2}$/.test(newRescheduleDate))return;
    let active=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
    const loading:PortalAvailability={token:availabilityToken,startDate:newRescheduleDate,endDate:newRescheduleDate,excludeAppointmentId:rescheduleExcludeId,busy:[],loading:true,error:''};
    setRescheduleAvailability(loading);
    void fetchPortalAvailability(availabilityToken,newRescheduleDate,newRescheduleDate,controller.signal,rescheduleExcludeId).then(data=>{
      if(active&&studioApi.currentToken()===availabilityToken)setRescheduleAvailability({...loading,busy:data.busy,loading:false});
    }).catch(error=>{if(active&&studioApi.currentToken()===availabilityToken)setRescheduleAvailability({...loading,loading:false,error:error instanceof Error?error.message:'No se pudieron comprobar los horarios.',errorKey:portalActionErrorKey(error,'portalErrorAvailability')});}).finally(()=>clearTimeout(timer));
    return()=>{active=false;clearTimeout(timer);controller.abort();};
  },[clientRescheduleActive,availabilityToken,rescheduleExcludeId,newRescheduleDate,rescheduleAvailabilityReload]);
  useEffect(()=>{
    if(!clientRescheduleActive)return;
    let timer:ReturnType<typeof setTimeout>|undefined;
    const refresh=()=>{if(!document.hidden){clearTimeout(timer);timer=setTimeout(()=>setRescheduleAvailabilityReload(value=>value+1),200);}};
    window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
    return()=>{clearTimeout(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[clientRescheduleActive]);

  const portalTimes = portalAvailableTimes(bookingDate);
  const hasPortalTimes = portalTimes.length > 0;
  const canShowSlotAlert = !!availabilityToken && studioApi.storedRole() !== 'admin' &&
    selectedServicesToBook.length > 0 && formatDateKey(bookingDate) >= formatDateKey(new Date());
  useEffect(() => {
    if (currentScreen === 'visualAgenda' && hasPortalTimes && saturdayNeedsAcceptance && acceptedSaturdayPolicy !== saturdayPolicyKey) {
      setReservationPolicyChecked(false);
      setReservationPolicyOpen(true);
    }
  }, [currentScreen, hasPortalTimes, saturdayNeedsAcceptance, saturdayPolicyKey, acceptedSaturdayPolicy]);
  const demandTracker=useLostDemand({screen:currentScreen,clientId:currentClientRecord?.serverId,services:selectedServicesToBook.map(item=>({id:item.sub.id,variantId:item.variant?.id||null})),date:formatDateKey(bookingDate),explicit:demandExplicitDate===formatDateKey(bookingDate),time:selectedVisualTime,ready:availabilityReady,error:!!portalAvailability?.error&&!portalAvailability.loading&&portalAvailability.token===availabilityToken&&portalAvailability.startDate<=formatDateKey(bookingDate)&&portalAvailability.endDate>=formatDateKey(bookingDate),hasSlots:portalTimes.length>0});
  useEffect(() => {
    if (!['catalogBooking', 'visualAgenda'].includes(currentScreen) || !currentClientRecord || !selectedServicesToBook.length) return;
    const email = currentClientRecord.email.trim().toLowerCase();
    const services = selectedServicesToBook.map(item => bookingName(item.sub) + (item.variant ? ` (${item.variant.name})` : '')).join(' + ');
    const date = currentScreen === 'visualAgenda' ? formatDateKey(bookingDate) : '';
    const time = currentScreen === 'visualAgenda' ? selectedVisualTime : '';
    const step = time ? 'Hora seleccionada' : date ? 'Buscando fecha' : 'Servicios seleccionados';
    setBookingAttempts(previous => {
      const open = previous.find(item => item.email === email && !item.registered);
      if (open && open.services === services && open.date === date && open.time === time && open.step === step) return previous;
      const record = { ...open, id: open?.id || 'attempt_' + Date.now(), email, name: `${currentClientRecord.nombre} ${currentClientRecord.apellidos}`.trim(), services, date, time, step, reachedDate: !!open?.reachedDate || !!date, reachedTime: !!open?.reachedTime || !!time, updatedAt: new Date().toISOString() };
      return open ? previous.map(item => item.id === open.id ? record : item) : [record, ...previous];
    });
  }, [currentScreen, currentClientRecord, selectedServicesToBook, bookingDate, selectedVisualTime]);

  useEffect(() => {
    if (currentScreen !== 'visualAgenda' || !availabilityReady || !currentClientRecord || !selectedServicesToBook.length || !portalDateAllowed(bookingDate) || portalTimes.length) return;
    const desiredDate = formatDateKey(bookingDate);
    const serviceName = selectedServicesToBook.map(item => bookingName(item.sub) + (item.variant ? ` (${item.variant.name})` : '')).join(' + ');
    const clientEmail = currentClientRecord.email.trim().toLowerCase();
    const observedAt = new Date().toISOString();
    setLostDemandsList(previous => {
      if (previous.some(item => item.clientEmail === clientEmail && item.desiredDate === desiredDate && item.serviceName === serviceName && item.observedAt?.slice(0,10) === observedAt.slice(0,10))) return previous;
      return [{ id: 'demand_' + Date.now(), date: new Date().toLocaleDateString('es-ES'), observedAt, desiredDate, clientEmail, clientName: `${currentClientRecord.nombre} ${currentClientRecord.apellidos}`.trim(), phone: currentClientRecord.telefono, serviceName, potentialValue: 0, reason: 'sin_disponibilidad', clientNote: 'Sin hueco para la duración completa de los servicios seleccionados.' }, ...previous];
    });
  }, [currentScreen, bookingDate, currentClientRecord, selectedServicesToBook, portalTimes.length,availabilityReady]);


  const isTimeSlotOccupied = (dateKey: string, timeStr: string) => {
    if (isDateBlockedByHoliday(dateKey)) return true;
    if (enableDoubleBooking) return false;
    const [checkHour, checkMin] = timeStr.split(':').map(Number);
    const checkTotalMinutes = checkHour * 60 + checkMin;
    if (timeBlockConflict(dateKey, timeStr)) return true;
    return appointments.some(appt => {
      if (!isActiveAppointment(appt) || appt.dateKey !== dateKey) return false;
      const [apptHour, apptMin] = appt.time.split(':').map(Number);
      const apptStartMinutes = apptHour * 60 + apptMin;
      const duration = appt.durationMinutes || 45;
      const apptEndMinutes = apptStartMinutes + duration;
      return checkTotalMinutes >= apptStartMinutes && checkTotalMinutes < apptEndMinutes;
    });
  };

  const getDaysOfWeekForDate = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    const weekDays = [];
    const names = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    for (let i = 0; i < agendaWeekLength; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      weekDays.push({
        name: names[i],
        dateObj: nextDay,
        dateFormatted: nextDay.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
      });
    }
    return weekDays;
  };

  const semanaActual = getDaysOfWeekForDate(fechaSeleccionada);
  const dayNamesMapList = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  
  // DÍA SELECCIONADO PARA LA VISTA DIARIA
  const diaSeleccionadoObj = {
    name: dayNamesMapList[fechaSeleccionada.getDay()],
    dateObj: fechaSeleccionada,
    dateFormatted: fechaSeleccionada.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
  };

  const getRescheduleConflict = (appointment: Appointment, dateKey: string, time: string) => {
    if(clientRescheduleActive){
      if(!portalIntervalReady(rescheduleAvailability,studioApi.currentToken(),dateKey,rescheduleExcludeId))return appointment;
      return portalIntervalOccupied(rescheduleAvailability!.busy,dateKey,time,appointment.durationMinutes||45)?appointment:undefined;
    }
    const [hour, minute] = time.split(':').map(Number);
    const start = hour * 60 + minute;
    const end = start + (appointment.durationMinutes || 45);
    return appointments.find(other => {
      if (!isActiveAppointment(other) || other.id === appointment.id || other.dateKey !== dateKey || other.saturdayApproval?.status === 'rejected') return false;
      const [otherHour, otherMinute] = other.time.split(':').map(Number);
      const otherStart = otherHour * 60 + otherMinute;
      return start < otherStart + (other.durationMinutes || 45) && end > otherStart;
    });
  };
  const [completingAppointmentId,setCompletingAppointmentId]=useState<string|null>(null);
  const completionBusyRef=useRef(false);
  const markAppointmentCompleted = async (appointment:Appointment) => {
    if(!staffCanManageAppointments||completionBusyRef.current||appointment.completedAt||!isActiveAppointment(appointment))return;
    if(appointment.saturdayApproval?.status==='pending'||appointment.advancePayment?.status==='pending'){alert('Resuelve primero la aprobación y el anticipo pendiente.');return;}
    if(!window.confirm('¿Finalizar el servicio y registrar su visita en el pasaporte?'))return;
    completionBusyRef.current=true;setCompletingAppointmentId(appointment.id);
    try{
      const token=studioApi.currentToken();if(!studioApi.serverConfigured||!token||studioApi.storedRole()!=='admin')throw new Error('Necesitas conexión y sesión de administración.');
      const result=await persistVerifiedCompletion(token,appointment.serverId||appointment.id),saved=mapServerAppointment(result.appointment);
      const state:PassportState={revision:'',passport:result.client.passport,visits:result.client.visits||[]};
      setListaClientes(previous=>previous.map(client=>client.serverId===result.client.id?applyPassportState(client,state):client));
      setAppointments(previous=>previous.map(item=>item.id===appointment.id||item.serverId===saved.serverId?saved:item));setViewApptModal(saved);
    }catch(error){alert((error instanceof Error?error.message:'No se pudo finalizar.')+' No damos la visita por confirmada en pantalla hasta verificarla. Puedes reintentar.');}
    finally{completionBusyRef.current=false;setCompletingAppointmentId(null);}
  };
  const adminAppointmentText = (appointment: Appointment) => appointment.completedAt || appointment.saturdayApproval?.status === 'pending' ? '#FFF8EE' : '#243529';
  const adminAppointmentColor = (appointment: Appointment) => appointment.saturdayApproval?.status === 'rejected' ? { background: '#F2DCD8', border: '#9B3C2D' } : appointment.completedAt ? { background: '#322A25', border: '#B8972E' } : appointment.saturdayApproval?.status === 'pending'
    ? { background: '#3E342C', border: '#C99E52' }
    : appointment.advancePayment?.status === 'pending' ? { background: '#DCE3EE', border: '#4A6FA5' }
    : { background: '#8FC98F', border: '#2E7D32' };

  const clientCountdownAppointments = currentClientRecord && normalizeEmail(currentClientRecord.email) ? appointments.filter(appointment => normalizeEmail(appointment.email) === normalizeEmail(currentClientRecord.email)) : [];
  const clientNextAppointment = currentClientRecord ? appointments
    .filter(appointment => isActiveAppointment(appointment) && !!normalizeEmail(currentClientRecord.email) && normalizeEmail(appointment.email) === normalizeEmail(currentClientRecord.email)
      && new Date(`${appointment.dateKey}T${appointment.time}:00`).getTime() >= Date.now()
      && !appointment.completedAt && appointment.saturdayApproval?.status !== 'rejected')
    .sort((a, b) => `${a.dateKey}T${a.time}`.localeCompare(`${b.dateKey}T${b.time}`))[0] : undefined;
  const clientAppointmentStatus = clientNextAppointment?.saturdayApproval?.status === 'pending' ? 'Pendiente de aprobación'
    : clientNextAppointment?.advancePayment?.status === 'pending' ? 'Pendiente de Bizum' : 'Cita confirmada';
  const clientUpcomingAppointments = currentClientRecord ? appointments
    .filter(appointment => isActiveAppointment(appointment) && !!normalizeEmail(currentClientRecord.email) && normalizeEmail(appointment.email) === normalizeEmail(currentClientRecord.email)
      && new Date(`${appointment.dateKey}T${appointment.time}:00`).getTime() >= Date.now()
      && !appointment.completedAt && appointment.saturdayApproval?.status !== 'rejected')
    .sort((a, b) => `${a.dateKey}T${a.time}`.localeCompare(`${b.dateKey}T${b.time}`)) : [];


  const renderAgendaLinks = () => <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '4px 5px 10px 12px' }}>
    {(['day', 'pending'] as const).map(panel => <button key={panel} type="button" onClick={() => { setAdminTab('agenda'); setPendingPanelFilter('all'); setAgendaSidePanel(panel); }}
      style={{ textAlign: 'left', background: 'transparent', color: '#C99E52', border: '1px solid #3A312A',
        borderRadius: '6px', padding: '9px 7px', fontSize: '11px', cursor: 'pointer' }}>
      {panel === 'day' ? 'Citas del día' : 'Pendientes'} · {panel === 'day' ? appointments.filter(item => item.dateKey === formatDateKey(fechaSeleccionada)).length :
        appointments.filter(item => isActiveAppointment(item) && (item.saturdayApproval?.status === 'pending' || item.advancePayment?.status === 'pending')).length}
    </button>)}
  </div>;

  const saveAppointmentApproval = async (source: Appointment, status: 'accepted' | 'rejected') => {
    if (approvalSavingRef.current) return;
    if (status === 'rejected' && !window.confirm('¿Rechazar esta solicitud? Se liberará el hueco y se conservará el registro.')) return;
    approvalSavingRef.current = true;
    setApprovalSavingId(source.id);
    setApprovalSaveError(null);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') throw new Error('Necesitas conexión y una sesión de administración válida.');
      const before = await studioApi.syncAll<{ appointments?: Record<string, any>[]; settings?: BusinessConfig; catalog?: {category:CatalogCategory}[] }>(token, ['appointments', 'settings', 'catalog']);
      let row = before.appointments?.find(item => item.id === source.serverId || item.id === source.id || String(item.source_legacy_id || '') === source.id);
      if (!row) throw new Error('No se ha encontrado la solicitud en el servidor. Actualiza la agenda.');
      if (row.lifecycle_status === 'cancelled' || row.lifecycle_status === 'no_show' || row.completed_at) throw new Error('Esta cita ya no admite una decisión de aprobación. Actualiza la agenda.');
      if (row.approval_status !== status) {
        if (row.approval_status !== 'pending') throw new Error('La solicitud ya se ha resuelto con otra decisión. Actualiza la agenda antes de continuar.');
        const patch: studioApi.ServerAppointmentPatch = {
          id: row.id,
          approval: { status, reason: row.approval_reason || undefined, reference: row.approval_reference || undefined }
        };
        if (status === 'accepted' && row.client_snapshot?.depositWaiver?.reason!=='trusted_client') {
          const cfg = before.settings;
          if (!cfg) throw new Error('No se ha podido leer la configuración de anticipos. Reintenta.');
          if(!Array.isArray(before.catalog))throw new Error('No se pudo leer el catálogo de anticipos. Reintenta.');
          const amount=calculateServiceDeposit(row.services||[],before.catalog.flatMap(category=>category.category.subservices),cfg,Number(row.duration_minutes));
          // Preserve an existing payment, including one already received.
          if (amount>0 && !['pending', 'confirmed', 'received', 'paid'].includes(String(row.deposit_status))) {
            patch.advancePayment = { status: 'pending', amount, reference: 'LS-' + crypto.randomUUID().slice(0, 8).toUpperCase() };
          }
        }
        const result = await studioApi.updateAppointmentOnServer(token, patch);
        if (!result.ok) throw new Error('El servidor no ha confirmado el guardado.');
        const after = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
        const verified = after.appointments?.find(item => item.id === row!.id);
        if (!verified || verified.approval_status !== status) throw new Error('No se ha podido verificar la decisión. Reintenta para consultar su estado antes de enviarla otra vez.');
        row = verified;
      }
      const reloaded = mapServerAppointment(row);
      const prefix = status === 'rejected' ? 'SOLICITUD RECHAZADA' : reloaded.advancePayment?.status === 'pending' ? 'PENDIENTE BIZUM' : 'RESERVADO';
      const saved: Appointment = { ...reloaded, serviceSubcategory: reloaded.serviceSubcategory.replace(/^(?:PENDIENTE (?:SÁBADO|VALORACIÓN|BIZUM)|RESERVADO)/, prefix) };
      setAppointments(previous => previous.map(item => item.id === source.id || item.serverId === row!.id || item.id === row!.id ? saved : item));
      setViewApptModal(previous => previous && (previous.id === source.id || previous.serverId === row!.id) ? saved : previous);
    } catch (error) {
      setApprovalSaveError({ id: source.id, message: error instanceof Error ? error.message : 'No se pudo guardar la decisión. Conservamos el estado anterior para reintentar.' });
    } finally {
      approvalSavingRef.current = false;
      setApprovalSavingId(null);
    }
  };

  const confirmBizumReceived = async (source: Appointment) => {
    if (bizumSavingRef.current || source.advancePayment?.status !== 'pending') return;
    if (!window.confirm(`¿Has comprobado la recepción del Bizum de ${source.advancePayment.amount} € con este código: ${source.advancePayment.reference}?`)) return;
    bizumSavingRef.current = true;
    setBizumSavingId(source.id);
    setBizumSaveError(null);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') {
        throw new Error('Necesitas conexión y una sesión de administración válida para confirmar el Bizum.');
      }
      const before = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
      let row = before.appointments?.find(item => item.id === source.serverId || item.id === source.id || String(item.source_legacy_id || '') === source.id);
      if (!row) throw new Error('No se ha encontrado esta cita en el servidor. Actualiza la agenda antes de reintentar.');
      const current = mapServerAppointment(row);
      if (!isActiveAppointment(current) || current.completedAt) throw new Error('La cita ya no está activa. Actualiza la agenda antes de confirmar el anticipo.');
      const alreadyConfirmed = ['confirmed', 'received', 'paid'].includes(String(row.deposit_status));
      if (!alreadyConfirmed) {
        if (row.deposit_status !== 'pending' || !current.advancePayment) throw new Error('Esta cita ya no tiene un anticipo pendiente. Actualiza la agenda.');
        if (Number(current.advancePayment.amount) !== Number(source.advancePayment.amount) || current.advancePayment.reference !== source.advancePayment.reference) {
          throw new Error('El importe o la referencia han cambiado. Actualiza la agenda y comprueba el Bizum antes de confirmar.');
        }
        const result = await studioApi.updateAppointmentOnServer(token, {
          id: row.id,
          advancePayment: { status: 'confirmed', amount: current.advancePayment.amount, reference: current.advancePayment.reference }
        });
        if (!result.ok) throw new Error('El servidor no ha confirmado el guardado.');
        const after = await studioApi.syncAll<{ appointments?: Record<string, any>[] }>(token, ['appointments']);
        const verified = after.appointments?.find(item => item.id === row!.id);
        if (!verified || !['confirmed', 'received', 'paid'].includes(String(verified.deposit_status))) {
          throw new Error('No se ha podido verificar la confirmación. Reintenta para consultar el estado guardado antes de volver a enviarlo.');
        }
        row = verified;
      }
      const reloaded = mapServerAppointment(row);
      const saved: Appointment = {
        ...reloaded,
        advancePayment: { amount: Number(row.deposit_amount), reference: String(row.deposit_reference || ''), status: 'confirmed' },
        serviceSubcategory: reloaded.serviceSubcategory.replace(/^PENDIENTE BIZUM/, reloaded.saturdayApproval?.status === 'pending' ? 'PENDIENTE VALORACIÓN' : 'RESERVADO')
      };
      setAppointments(previous => previous.map(item => item.id === source.id || item.serverId === row!.id || item.id === row!.id ? saved : item));
      setViewApptModal(previous => previous && (previous.id === source.id || previous.serverId === row!.id) ? saved : previous);
    } catch (error) {
      setBizumSaveError({ id: source.id, message: error instanceof Error ? error.message : 'No se pudo confirmar el Bizum. Conservamos el estado anterior; vuelve a intentarlo.' });
    } finally {
      bizumSavingRef.current = false;
      setBizumSavingId(null);
    }
  };

  const renderBookedServicePrice = (appointment: Appointment, item: { sub: SubService; variant: ServiceVariant | null;appointmentDiscount?:AppointmentDiscount }) => {
    if (currentScreen !== 'adminPanel' && !portalShowsPrices) return <span style={{ display: 'block', color: '#E4C687', fontSize: 13 }}>{item.variant?.duration || item.sub.duration}</span>;
    if(item.appointmentDiscount){const adjustment=item.appointmentDiscount;return <span style={{display:'flex',flexWrap:'wrap',gap:7,color:'#E4C687',fontSize:13}}><del style={{color:'#D6CBB8'}}>{adjustment.originalPrice}</del><strong>{item.variant?.price??item.sub.price}</strong><span>· {adjustment.kind==='gift'?'Obsequio':adjustment.kind==='price'?'Precio de esta cita':'Descuento'} · {item.variant?.duration||item.sub.duration}</span></span>;} 
    const discount = appointment.promotion;
    const duration = item.variant?.duration || item.sub.duration;
    if (discount?.serviceId === item.sub.id) {
      return <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 7, marginTop: 6, color: '#E4C687', fontSize: 13 }}>
        <del style={{ color: '#D6CBB8', fontSize: 12 }}>{discount.originalAmount.toFixed(2).replace('.', ',')} €</del>
        <strong>{discount.finalAmount.toFixed(2).replace('.', ',')} €</strong><span>· {duration}</span>
      </span>;
    }
    return <span style={{ display: 'block', color: '#E4C687', fontSize: 13 }}>{item.variant?.price || item.sub.price} · {duration}</span>;
  };

  const renderPromotionOnlyBadge = (appointment: Appointment) => {
    const title = appointment.promotionOrigin?.title || appointment.promotion?.title;
    const percent = Number(appointment.promotion?.percent);
    const badgeText = Number.isFinite(percent) && percent > 0 ? '−' + percent + ' % · Promo' : 'Promo';
    if (!appointment.promotionOrigin?.id && !appointment.promotion?.promotionId) return null;
    return <span title={'Reserva con promoción: ' + (title || 'Promoción')} aria-label={'Reserva con promoción: ' + (title || 'Promoción')}
      style={{ display: 'inline-flex', alignItems: 'center', alignSelf: 'flex-start', gap: 4, padding: '3px 7px', borderRadius: 6, background: '#C99E52', color: '#221D19', fontSize: 10, fontWeight: 700, lineHeight: 1.3, marginTop: 3 }}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 13 13 20a2 2 0 0 1-2.83 0L2 11.83V2h9.83L20 10.17a2 2 0 0 1 0 2.83Z"/><circle cx="7" cy="7" r="1"/></svg>{badgeText}
    </span>;
  };

  const renderPromotionBadge=(appointment:Appointment)=><>{renderPromotionOnlyBadge(appointment)}{appointment.voucherId&&<span style={{display:'inline-block',padding:'3px 7px',fontSize:10,border:'1px solid #B99B67',borderRadius:6,color:'#5C4020',background:'#E8D9BE',marginTop:4}}>Bono · {appointment.voucher?.kind==='gift'?voucherMoney(appointment.voucher.amountCents):appointment.voucher?.title||'Seleccionado'}{appointment.voucher?.state==='released'?' · liberado':appointment.voucher?.state==='consumed'?' · consumido':' · reservado'}</span>}</>;

  // L'Studio: ajustar la duración desde el borde inferior, sin mover el inicio.
  const [agendaResizePreview, setAgendaResizePreview] = useState<{ id: string; minutes: number } | null>(null);
  const [agendaResizeBusy, setAgendaResizeBusy] = useState<string | null>(null);
  const agendaResizeBusyRef = useRef(false);
  const agendaResizeDragRef = useRef<{ id: string; pointerId: number; startY: number; initial: number; current: number; moved: boolean } | null>(null);

  const saveAgendaResizedDuration = async (appointment: Appointment, requested: number) => {
    const duration = Math.round(requested);
    if (duration === (appointment.durationMinutes || 45)) return;
    if (agendaResizeBusyRef.current) return;
    if (!staffCanManageAppointments || appointment.completedAt || !isActiveAppointment(appointment)) {
      window.alert('Esta cita no se puede ajustar desde la agenda.'); return;
    }
    const [hour, minute] = appointment.time.split(':').map(Number);
    const start = hour * 60 + minute;
    const date = new Date(appointment.dateKey + 'T12:00:00');
    if (!Number.isFinite(start) || duration < agendaStep || duration > 720 || start + duration > 1440) {
      window.alert('La nueva duración no cabe dentro del día.'); return;
    }
    if (timeBlockConflict(appointment.dateKey, appointment.time, duration)) {
      window.alert('No se ha guardado: el nuevo intervalo coincide con un bloqueo de agenda.'); return;
    }
    if (!enableOutOfHours && !isAgendaTimeWorking(date, appointment.time, duration)) {
      window.alert('No se ha guardado: el nuevo final queda fuera del horario de trabajo.'); return;
    }
    if (getRescheduleConflict({ ...appointment, durationMinutes: duration }, appointment.dateKey, appointment.time)) {
      window.alert('No se ha guardado: el nuevo intervalo se solapa con otra cita.'); return;
    }
    agendaResizeBusyRef.current = true;
    setAgendaResizeBusy(appointment.id);
    try {
      const token = studioApi.currentToken();
      if (!studioApi.serverConfigured || !token || studioApi.storedRole() !== 'admin') {
        throw new Error('Se necesita conexión y una sesión de administración para guardar la duración.');
      }
      const row = await persistVerifiedAppointmentEdit(token, {
        id: appointment.serverId || appointment.id,
        durationMinutes: duration,
      });
      const saved = mapServerAppointment(row);
      setAppointments(previous => previous.map(item =>
        item.id === appointment.id || (saved.serverId && item.serverId === saved.serverId) ? saved : item));
      setViewApptModal(previous => previous && (previous.id === appointment.id || previous.serverId === saved.serverId) ? saved : previous);
    } catch (error) {
      window.alert((error instanceof Error ? error.message : 'No se ha podido guardar la duración.') + ' La cita conserva su duración anterior.');
    } finally {
      agendaResizeBusyRef.current = false;
      setAgendaResizeBusy(null);
    }
  };

  const beginAgendaResize = (event: React.PointerEvent<HTMLSpanElement>, appointment: Appointment) => {
    if (agendaResizeBusyRef.current || !staffCanManageAppointments || appointment.completedAt || !isActiveAppointment(appointment)) return;
    event.preventDefault(); event.stopPropagation();
    // Desactiva temporalmente HTML5 Drag en la cita para que el tirador
    // inferior pueda recibir el movimiento vertical completo.
    event.currentTarget.parentElement?.setAttribute('draggable', 'false');
    const initial = appointment.durationMinutes || 45;
    agendaResizeDragRef.current = { id: appointment.id, pointerId: event.pointerId, startY: event.clientY, initial, current: initial, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    setAgendaResizePreview({ id: appointment.id, minutes: initial });
  };
  const moveAgendaResize = (event: React.PointerEvent<HTMLSpanElement>) => {
    const drag = agendaResizeDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault(); event.stopPropagation();
    const slots = Math.round((event.clientY - drag.startY) / agendaRowHeight);
    const next = Math.max(agendaStep, Math.min(720, drag.initial + slots * agendaStep));
    if (Math.abs(event.clientY - drag.startY) > 4) drag.moved = true;
    if (next !== drag.current) { drag.current = next; setAgendaResizePreview({ id: drag.id, minutes: next }); }
  };
  const endAgendaResize = (event: React.PointerEvent<HTMLSpanElement>, appointment: Appointment) => {
    const drag = agendaResizeDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault(); event.stopPropagation();
    agendaResizeDragRef.current = null;
    event.currentTarget.parentElement?.setAttribute('draggable', 'true');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setAgendaResizePreview(null);
    if (drag.moved && drag.current !== drag.initial) void saveAgendaResizedDuration(appointment, drag.current);
  };
  const cancelAgendaResize = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (agendaResizeDragRef.current?.pointerId !== event.pointerId) return;
    agendaResizeDragRef.current = null;
    event.currentTarget.parentElement?.setAttribute('draggable', 'true');
    setAgendaResizePreview(null);
  };

  const renderDurationAgenda = (days: { name: string; dateObj: Date; dateFormatted: string }[]) => {
    const minutes = (time: string) => { const [hour, minute] = time.split(':').map(Number); return hour * 60 + minute; };
    // lst-agenda-render-index-v1
    // Índice local a este render: nunca sustituye las validaciones del guardado.
    const visibleDays = new Map(days.map(day => [formatDateKey(day.dateObj), { holiday: isDateBlockedByHoliday(formatDateKey(day.dateObj)), appointments: [] as Appointment[], intervals: [] as {start:number;end:number}[], blocks: [] as typeof timeBlocks }]));
    for (const item of appointments) {
      const day = visibleDays.get(item.dateKey);
      if (!day || !isActiveAppointment(item) || item.saturdayApproval?.status === 'rejected') continue;
      const start = minutes(item.time);
      day.appointments.push(item);
      day.intervals.push({start,end:start+(item.durationMinutes||45)});
    }
    for (const block of timeBlocks) visibleDays.get(block.dateKey)?.blocks.push(block);
    const slotMinutes = new Map(hoursList.map(time => [time, minutes(time)]));
    const clockParts=new Intl.DateTimeFormat('en',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(agendaNow);
    const clock=(kind:string)=>clockParts.find(p=>p.type===kind)?.value||'';
    const nowKey=[clock('year'),clock('month'),clock('day')].join('-');
    const nowMinute=Number(clock('hour'))*60+Number(clock('minute'));
    // La fila real bajo el puntero decide la hora, no la cita superpuesta.
    const resolveDropSlot = (event: React.DragEvent<HTMLDivElement>) => {
      let best: {row:number;column:number;distance:number}|null = null;
      for (const cell of Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-agenda-drop-slot]'))) {
        const rect = cell.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const dx = Math.max(rect.left-event.clientX, event.clientX-rect.right, 0);
        const dy = Math.max(rect.top-event.clientY, event.clientY-rect.bottom, 0);
        // El grid tiene 2px de separación; tolerancia de 1px a cada lado.
        if (dx > 1.01 || dy > 1.01) continue;
        const distance = dx+dy;
        if (!best || distance < best.distance) best = {row:Number(cell.dataset.agendaDropRow),column:Number(cell.dataset.agendaDropColumn),distance};
      }
      if (!best || !days[best.column] || !hoursList[best.row]) return null;
      return {day:days[best.column],time:hoursList[best.row]};
    };
    return <><AgendaStateLegend/>{staffCanManageAppointments && <div className="lst-mobile-out-of-hours-v1">
        <style>{'.lst-mobile-out-of-hours-v1{display:none}@media(max-width:1024px){.lst-mobile-out-of-hours-v1{display:flex;position:sticky;left:0;align-items:center;gap:7px;flex-wrap:wrap;width:fit-content;max-width:min(100%, 90vw);padding:4px 0 8px;box-sizing:border-box}}'}</style>
        <button type="button" aria-pressed={enableOutOfHours} onClick={()=>setEnableOutOfHours(value=>!value)}
          style={{minHeight:40,padding:'6px 12px',border:'1px solid #C5A059',borderRadius:8,background:enableOutOfHours?'#E4C687':'#322A25',color:enableOutOfHours?'#29231F':'#E4C687',fontSize:12,fontWeight:700,cursor:'pointer'}}>
          {enableOutOfHours?'✓ Horario ampliado · Desactivar':'+ Ampliar horario'}
        </button>
        {enableOutOfHours&&<span style={{fontSize:11,color:'#D6CBB8'}}>08:00–22:00 · Solo administración</span>}
      </div>}<div className="studio-agenda-grid"
      onDragOverCapture={event => {
        if (!agendaDragIdRef.current) return;
        event.preventDefault(); event.stopPropagation();
        const slot = resolveDropSlot(event);
        const moving = appointments.find(a=>a.id===agendaDragIdRef.current);
        if (!slot || !moving) { event.dataTransfer.dropEffect='none'; setAgendaDropPreview(null); return; }
        const dateKey = formatDateKey(slot.day.dateObj);
        const valid = !isDateBlockedByHoliday(dateKey) &&
          (enableOutOfHours || isAgendaTimeWorking(slot.day.dateObj,slot.time,moving.durationMinutes||45)) &&
          !timeBlockConflict(dateKey,slot.time,moving.durationMinutes||45) &&
          (enableDoubleBooking || !getRescheduleConflict(moving,dateKey,slot.time));
        event.dataTransfer.dropEffect = valid ? 'move' : 'none';
        setAgendaDropPreview(prev=>prev?.dateKey===dateKey && prev.time===slot.time && prev.valid===valid ? prev : {dateKey,time:slot.time,valid});
      }}
      onDropCapture={event => {
        if (!agendaDragIdRef.current) return;
        event.preventDefault(); event.stopPropagation();
        const slot=resolveDropSlot(event);
        if (slot) void handleDrop(event,slot.day.dateObj,slot.day.name,slot.time);
        clearAgendaDrag();
      }}
      onDragLeave={event=>{
        const rect=event.currentTarget.getBoundingClientRect();
        if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) setAgendaDropPreview(null);
      }}
      style={{ display: 'grid', gridTemplateColumns: '52px repeat(' + days.length + ', minmax(105px, 1fr))',
      gridTemplateRows: 'auto repeat(' + hoursList.length + ', ' + agendaRowHeight + 'px)', gap: '2px',
      minWidth: days.length > 1 ? '700px' : '280px' }}>
      <div style={{ gridRow: 1, gridColumn: 1, color: '#D8C29A', padding: '8px', fontSize: '12px' }}>Hora</div>
      {days.map((day, column) => <div key={'header-' + column} className={`studio-agenda-day-heading ${formatDateKey(day.dateObj) === nowKey ? 'studio-agenda-today' : ''}`} style={{ gridRow: 1, gridColumn: column + 2,
        background: '#322A25', color: '#FFF8EE', textAlign: 'center', padding: '8px', fontSize: '12px',
        borderBottom: '1px solid #C5A059' }}><strong>{day.name}</strong><div>{day.dateFormatted}</div>
      </div>)}
      {hoursList.map((time, row) => <React.Fragment key={time}>
        <div className="lst-fit-hour" title={time} style={{ gridRow: row + 2, gridColumn: 1, color: '#D8C29A', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{time}</div>
        {days.map((day, column) => {
          const key = formatDateKey(day.dateObj);
          const indexedDay = visibleDays.get(key)!;
          const holiday = indexedDay.holiday;
          const regularWorking = !holiday && isAgendaTimeWorking(day.dateObj, time);
          const working = !holiday && (enableOutOfHours || regularWorking);
          const slotMinute = slotMinutes.get(time)!;
          const blocked = indexedDay.blocks.some(block => block.id !== undefined && slotMinute < minutes(block.time) + block.durationMinutes && slotMinute + 1 > minutes(block.time));
          const occupied = indexedDay.intervals.some(interval => slotMinute >= interval.start && slotMinute < interval.end);
          return <button key={key} data-agenda-drop-slot="true" data-agenda-drop-row={row} data-agenda-drop-column={column} className={`studio-agenda-slot ${key === nowKey ? 'studio-agenda-today' : ''} ${holiday?'is-closed':blocked?'is-blocked':!regularWorking?'is-outside':occupied?'is-occupied':'is-free'}`} type="button" disabled={!working || blocked || (occupied && !enableDoubleBooking)}
            title={holiday?'Cierre o festivo':blocked?'Bloqueo de agenda':!regularWorking?(working?'Fuera de horario · Reserva excepcional habilitada':'Fuera de horario'):occupied?'Ocupado':'Disponible'}
            aria-label={day.name + ' ' + day.dateFormatted + ' ' + time + (holiday?' Cierre o festivo':blocked?' Bloqueo de agenda':!regularWorking?(working?' Fuera de horario · Reserva excepcional habilitada':' Fuera de horario'):occupied?(enableDoubleBooking?' Ocupado · Solape habilitado':' Ocupado'):' Disponible · Crear cita')}
            onClick={() => chooseSlotAction(day.dateObj, day.name, time)} onDragOver={handleDragOver}
            onDrop={event => handleDrop(event, day.dateObj, day.name, time)}
            style={{ gridRow: row + 2, gridColumn: column + 2, border: '1px solid rgba(234, 220, 199, 0.35)', borderRadius: '1px',
              background: holiday ? '#3D2C29' : !regularWorking ? '#27221E' : '#332B24', color: '#FFF8EE', cursor: working ? 'pointer' : 'default',
              padding: '2px', fontSize: '10px' }} data-studio-state={holiday?'closed':blocked?'blocked':regularWorking?'available':'off-hours'}>{holiday && row===0 ? 'Cerrado' : ''}</button>;
        })}
      </React.Fragment>)}
      {(() => {
        const column = days.findIndex(day => formatDateKey(day.dateObj) === nowKey);
        const row = hoursList.findIndex((time, index) => nowMinute >= minutes(time) &&
          nowMinute < Math.min(minutes(time) + agendaStep, index + 1 < hoursList.length ? minutes(hoursList[index + 1]) : 1440));
        if (column < 0 || row < 0) return null;
        const offset = Math.min(1, (nowMinute - minutes(hoursList[row])) / agendaStep) * agendaRowHeight;
        return <div className="studio-agenda-now" aria-label={'Hora actual: ' + agendaNow.toLocaleTimeString('es-ES', { timeZone:'Europe/Madrid', hour: '2-digit', minute: '2-digit' })}
          style={{ gridRow: row + 2, gridColumn: column + 2, position: 'relative', alignSelf: 'start',
            top: offset, height: 0, borderTop: '2px solid #E5A185', zIndex: 5, pointerEvents: 'none' }}>
          <span style={{ position: 'absolute', left: '-3px', top: '-3px', width: '5px', height: '5px', borderRadius: '50%', background: '#E5A185' }} />
        </div>;
      })()}
      {days.flatMap((day, column) => (visibleDays.get(formatDateKey(day.dateObj))?.blocks ?? []).map(block => {
        const row = hoursList.indexOf(block.time), start = minutes(block.time);
        const shownDuration=blockResizePreview?.id===block.id?blockResizePreview.minutes:block.durationMinutes;
        const span = Math.max(1, hoursList.filter(time => minutes(time) >= start && minutes(time) < start + shownDuration).length);
        return <button type="button" key={block.id} disabled={timeBlockSaving||editingBlockBusy}
          draggable={!!block.serverId&&!block.pendingSync&&!block.invalidInterval&&!editingBlockBusy}
          onDragStart={event=>{if(blockResizeRef.current){event.preventDefault();return;}event.dataTransfer.setData('application/x-lstudio-block',block.id);event.dataTransfer.effectAllowed='move';event.stopPropagation();}}
          onDragOver={event=>event.preventDefault()}
          onDrop={event=>{event.stopPropagation();void handleBlockDrop(event,day.dateObj,block.time);}}
          onClick={event=>{if((event.target as HTMLElement).closest('[data-block-resize]'))return;openBlockEditor(block);}}
          title="Pulsa para editar · Arrastra para mover · Borde inferior para cambiar duración" style={{ gridRow: (row + 2) + ' / span ' + span, gridColumn: column + 2,
            zIndex: 3, background: '#3E342C', border: '1px dashed rgba(255, 248, 238, 0.55)', color: '#FFF8EE', padding: '6px 6px 18px', borderRadius: '5px',
            textAlign: 'left', cursor: 'move', fontSize: '11px', overflow: 'hidden', position:'relative' }} data-studio-state="blocked">
          <strong>{block.time}–{minuteTime(start + shownDuration)}</strong><div>{block.pendingSync||block.invalidInterval?'Revisar bloqueo':'Bloqueado'} · {block.reason}</div>
          {!!block.serverId&&!block.pendingSync&&!block.invalidInterval&&<span data-block-resize="true" title="Arrastra para alargar o acortar el bloqueo"
            onPointerDown={event=>beginBlockResize(event,block)} onPointerMove={moveBlockResize}
            onPointerUp={event=>endBlockResize(event,block)} onPointerCancel={cancelBlockResize}
            onClick={event=>{event.preventDefault();event.stopPropagation();}} onDragStart={event=>{event.preventDefault();event.stopPropagation();}}
            style={{position:'absolute',bottom:0,left:0,right:0,height:17,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(228,198,135,.22)',borderTop:'1px solid #B9955F',cursor:'ns-resize',touchAction:'none',userSelect:'none',fontSize:13,fontWeight:800,zIndex:5}}>═══</span>}
        </button>;
      }))}
      {days.flatMap((day, column) => {
        const daily = [...(visibleDays.get(formatDateKey(day.dateObj))?.appointments ?? [])]
          .sort((left, right) => left.time.localeCompare(right.time));
        const laneEnds: number[] = [];
        const placed = daily.map(item => {
          const start = minutes(item.time), end = start + (item.durationMinutes || 45);
          let lane = laneEnds.findIndex(value => value <= start);
          if (lane < 0) lane = laneEnds.length;
          laneEnds[lane] = end;
          return { item, lane, start, end };
        });
        const lanes = Math.max(1, laneEnds.length);
        return placed.map(({item, lane, start, end}) => {
          const row = hoursList.indexOf(item.time);
          if (row < 0) return null;
          const visibleDuration = agendaResizePreview?.id === item.id ? agendaResizePreview.minutes : (item.durationMinutes || 45);
          const visibleEnd = start + visibleDuration;
          const span = Math.max(1, hoursList.filter(time => minutes(time) >= start && minutes(time) < visibleEnd).length);
          const serviceLabel = item.services?.length
            ? item.services.map(service => bookingName(service.sub)).join(' + ')
            : appointmentServiceNames(item);
          const appointmentText = item.completedAt || item.saturdayApproval?.status === 'pending' ? '#FFF8EE' : '#243529';
          return <button type="button" className={"studio-agenda-appointment"+(onlineBookingAlerts.isNew(item)?" lst-online-unreviewed":"")} key={item.id} draggable={staffCanManageAppointments && agendaResizeDragRef.current?.id !== item.id} onDragEnd={clearAgendaDrag}
            onDragStart={event => { if (agendaResizeDragRef.current || agendaResizeBusyRef.current || (event.target as HTMLElement).closest('[data-agenda-resize]')) { event.preventDefault(); return; } handleDragStart(event, item.id); }}
            onClick={event => { if ((event.target as HTMLElement).closest('[data-agenda-resize]')) return; setViewApptModal(item); }} onDragOver={handleDragOver}
            onDrop={event => { event.stopPropagation(); handleDrop(event, day.dateObj, day.name, item.time); }}
            title={item.clientName + ' · ' + item.time + '–' + minuteTime(visibleEnd) + ' · ' + serviceLabel}
            style={{ gridRow: (row + 2) + ' / span ' + span, gridColumn: column + 2, zIndex: 2,
              marginLeft: (lane * 100 / lanes) + '%', width: (100 / lanes) + '%', boxSizing: 'border-box',
              alignSelf: 'stretch', position: 'relative', minWidth: 0, textAlign: 'left', padding: '7px 8px 18px',
              background: adminAppointmentColor(item).background, border: '1px solid #3A312A', borderLeft: '3px solid ' + adminAppointmentColor(item).border,
              color: appointmentText, borderRadius: '5px', cursor: 'pointer', overflow: 'hidden',
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: '3px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 3, width: '100%' }}><strong style={{ fontSize: '10px', letterSpacing: '0.3px', color: appointmentText }}>{item.time}–{minuteTime(visibleEnd)}{agendaResizeBusy === item.id ? ' · Guardando…' : ''}</strong>{renderPromotionBadge(item)}<OnlineBookingBadge appointment={item} alerts={onlineBookingAlerts}/></div>
            <strong style={{ color: appointmentText, fontSize: '13px', lineHeight: 1.25, overflowWrap: 'anywhere' }}>{item.clientName}</strong>
            <span style={{ fontSize: '11px', lineHeight: 1.3, color: appointmentText, overflowWrap: 'anywhere' }}>{serviceLabel}</span>
            {staffCanManageAppointments && !item.completedAt && <span data-agenda-resize="true"
              aria-label={'Ajustar duración de ' + item.clientName + ', ' + visibleDuration + ' minutos. Arrastra arriba o abajo.'}
              title="Arrastra para acortar o alargar la cita"
              onPointerDown={event => beginAgendaResize(event, item)}
              onPointerMove={moveAgendaResize}
              onPointerUp={event => endAgendaResize(event, item)}
              onPointerCancel={cancelAgendaResize}
              onDragStart={event => { event.preventDefault(); event.stopPropagation(); }}
              onClick={event => { event.preventDefault(); event.stopPropagation(); }}
              style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 17, display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderTop: '1px solid rgba(40,35,30,.28)', cursor: 'ns-resize', touchAction: 'none', userSelect: 'none',
                background: 'rgba(255,255,255,.18)', color: appointmentText, fontSize: 12, fontWeight: 800, zIndex: 4 }}>
              ═══
            </span>}
          </button>;
        });
      })}
      {draggedApptId && hoursList.length>0 && days.length>0 && <div aria-hidden="true" style={{gridRow:'2 / -1',gridColumn:'2 / -1',zIndex:10,position:'relative',background:'transparent'}} />}
      {draggedApptId && agendaDropPreview && days.some(day=>formatDateKey(day.dateObj)===agendaDropPreview.dateKey) && hoursList.includes(agendaDropPreview.time) &&
        <div aria-hidden="true" style={{gridRow:hoursList.indexOf(agendaDropPreview.time)+2,gridColumn:days.findIndex(day=>formatDateKey(day.dateObj)===agendaDropPreview.dateKey)+2,zIndex:11,pointerEvents:'none',boxSizing:'border-box',border:'2px solid '+(agendaDropPreview.valid?'#E4C687':'#F0A097'),borderRadius:4,background:agendaDropPreview.valid?'#F3DAA3':'#743F37',color:agendaDropPreview.valid?'#29231F':'#FFF8EE',fontSize:12,fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center'}}>{agendaDropPreview.time}{!agendaDropPreview.valid?' · No disponible':''}</div>}
    </div></>;
  };

  const renderClientPushPanel = (showStatus = true) => (<section style={showStatus
    ? { padding: '12px', background: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '8px' }
    : { padding: '0 12px 12px' }}>
              {showStatus && <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '0 0 10px' }}>{t('navAlerts')}: <strong style={{ color: pushStatus === 'subscribed' ? '#8FC98F' : '#E4C687' }}>{pushStatusLabel()}</strong></p>}
              {pushNeedsLogin && <div style={{ marginBottom: '12px', color: '#FFF8EE' }}>
                <label htmlFor="push-login-pin">{t('pushPanelPin')}</label>
                <input id="push-login-pin" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pushLoginPin} onChange={event => setPushLoginPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))} style={{ display: 'block', margin: '8px 0', padding: '10px', color: '#2C2521', background: '#EADCC7' }} />
                <button type="button" onClick={handlePushLogin} disabled={pushBusy || pushLoginPin.length !== 4}>{t('pushPanelRecover')}</button>
              </div>}
              {(pushStatus === 'default' || pushStatus === 'subscribed' || pushStatus === 'denied') && !pushNeedsLogin && <button type="button" onClick={handleEnablePush} disabled={pushBusy} style={{ width: '100%', minHeight: '46px', padding: '12px', background: 'transparent', color: '#E4C687', border: '1px solid #C49A58', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: pushBusy ? 'wait' : 'pointer' }}>{pushBusy ? t('pushChecking') : pushStatus === 'subscribed' ? t('pushSendTest') : pushStatus === 'denied' ? t('pushCheckPermission') : t('pushEnable')}</button>}
              {pushStatus === 'config-pending' && <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.6, margin: 0 }}>{t('pushStatusPending')}</p>}
              {pushStatus === 'denied' && <p style={{color:'#F2B8AC',fontSize:12,lineHeight:1.6,margin:'10px 0 0'}}>{t('pushPermissionHelp')}</p>}
              <PushSetupHelp t={t}/>
              {pushTestResult && <p role="status" style={{ color: '#8FC98F', fontSize: '12px', lineHeight: 1.6, margin: '10px 0 0' }}>{pushTestResult}</p>}
              {pushError && <p role="alert" style={{ color: '#F2B8AC', fontSize: '12px', lineHeight: 1.6, margin: '10px 0 0' }}>{pushError}</p>}
            </section>);
  // lst-header-compact-v5: el mismo indicador se reutiliza en la cabecera de escritorio.
  const liveHeaderStatus = (<div className="studio-live-status" role="status" aria-live="polite" style={{width:'100%',maxWidth:1680,boxSizing:'border-box',display:'flex',alignItems:'center',flexWrap:'wrap',gap:8,padding:'2px 16px',color:'#D6CBB8',fontSize:12,marginBottom:0}}>
        <span aria-hidden="true" style={{width:7,height:7,borderRadius:'50%',background:liveAgenda.status==='Agenda conectada en directo'?'#8FC98F':'#E4C687'}}/><span title={liveAgenda.status}>{liveAgenda.status==='Agenda conectada en directo'?'Conectada':liveAgenda.status}</span> <button type="button" onClick={liveAgenda.refresh} style={{minHeight:36,background:'transparent',color:'#E4C687',border:'1px solid #67543C',padding:'5px 10px',borderRadius:7}}>Actualizar</button>
        {liveAgenda.notice&&<div style={{marginTop:8,color:'#FFF8EE'}}>{liveAgenda.notice} <button type="button" onClick={liveAgenda.dismiss}>Cerrar aviso</button></div>}
      </div>);
  return (
    <MaintenancePortal adminAccess={currentScreen==='adminPanel'||currentScreen==='adminLogin'} onAdmin={()=>{setIsModalOpen(false);setViewApptModal(null);setCurrentScreen('adminLogin');}}>
    <div data-studio-portal={currentScreen !== 'adminPanel' && currentScreen !== 'adminLogin' ? 'true' : undefined} className={selectedServicesToBook.length > 0 && ['catalogBooking', 'categoryScreen', 'serviceDetail'].includes(currentScreen) ? 'lst-has-booking-summary' : undefined} lang={currentScreen === 'adminPanel' || currentScreen === 'adminLogin' ? 'es' : currentLang} dir={currentLang === 'ar' && currentScreen !== 'adminPanel' && currentScreen !== 'adminLogin' ? 'rtl' : 'ltr'} style={{ backgroundColor: '#29231F', color: '#FFF8EE', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', fontFamily: "'Garet', 'Poppins', sans-serif", margin: 0, padding: currentScreen === 'adminPanel' ? '8px 10px 24px' : '20px 20px 96px', position: 'relative' }}>
      
      <style>{`
        .lst-app-header { display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 520px; padding: 4px 0 12px; }
        .lst-app-header-title { color: #FFF8EE; font-family: 'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif; letter-spacing: 0.03em; font-size: 24px; font-weight: 400; margin: 0; text-align: center; }
        .lst-app-header-sub { color: #C9BCA9; font-size: 9px; letter-spacing: 2px; margin: 2px 0 0; text-align: center; }
        .lst-app-header-btn { background: none; border: none; color: #FFF8EE; width: 40px; height: 40px; min-width: 40px; min-height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 50%; padding: 0; }
        .lst-app-header-btn:hover { background: rgba(255, 248, 238, 0.14); }
        .lst-booking-review { display: grid; gap: 10px; border-top: 1px solid #3A312A; padding-top: 14px; }

        .lst-booking-simple { gap: 10px; }
        .lst-booking-simple .lst-review-title { margin: 6px 0 2px; text-align:center; font-family: 'Royal Hefana', 'Cormorant Garamond', Georgia, serif; font-size:26px; font-weight:400; color:#E4C687; }
        .lst-booking-simple .lst-review-card { display:grid; gap:10px; padding:16px; background:#322A25; border:1px solid #655039; border-radius:12px; }
        .lst-booking-simple .lst-review-kicker { color:#D6CBB8; font-size:10px; letter-spacing:1.4px; text-transform:uppercase; }
        .lst-booking-simple .lst-booking-review-services { font-size:16px; }
        .lst-booking-simple .lst-review-date { display:flex; align-items:center; gap:9px; color:#FFF8EE; font-size:14px; }
        .lst-booking-simple .lst-review-date svg { color:#E4C687; flex-shrink:0; }
        .lst-booking-simple .lst-booking-disclosure, .lst-booking-simple .lst-bonos .vb-panel.lst-review-voucher { display:block; background:transparent; border:0; border-bottom:1px solid #504339; border-radius:0; padding:0; margin:0; box-shadow:none; }
        .lst-booking-simple .lst-booking-disclosure > summary, .lst-booking-simple .lst-bonos .lst-review-voucher > summary { display:flex; align-items:center; gap:9px; padding:10px 2px; min-height:44px; color:#E4C687; font-size:14px; list-style:none; cursor:pointer; }
        .lst-booking-simple summary::-webkit-details-marker { display:none; }
        .lst-booking-simple summary::marker { content:''; }
        .lst-booking-simple summary > span { flex:1; min-width:0; }
        .lst-booking-simple summary > svg { flex-shrink:0; }
        .lst-booking-simple details[open] > summary .lst-review-chevron { transform:rotate(180deg); }
        .lst-booking-simple .lst-booking-disclosure > summary small, .lst-booking-simple .lst-review-voucher > summary small { display:block; margin:2px 0 0; color:#D6CBB8; font-size:11px; }
        .lst-booking-simple .lst-review-voucher[open] { padding-bottom:12px !important; }
        .lst-booking-simple .lst-review-voucher[open] > :not(summary) { margin-top:8px; }
        .lst-booking-simple .lst-review-whatsapp { display:flex; align-items:flex-start; gap:10px; padding:8px 2px; cursor:pointer; color:#FFF8EE; font-size:13px; line-height:1.45; }
        .lst-booking-simple .lst-review-whatsapp input { width:19px; height:19px; margin:2px 0 0; accent-color:#C49A58; flex-shrink:0; }
        .lst-booking-simple .lst-review-whatsapp small, .lst-booking-simple .lst-review-wa-detail { color:#D6CBB8; font-size:11px; font-weight:400; }
        .lst-booking-simple .lst-review-wa-detail { display:block; margin-top:4px; }
        .lst-booking-review-services { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; color: #FFF8EE; font-size: 14px; line-height: 1.45; }
        .lst-booking-review-services span { color: #D6CBB8; }
        .lst-booking-disclosure { background: #322A25; border: 1px solid #655039; border-radius: 8px; }
        .lst-booking-disclosure > summary { box-sizing: border-box; min-height: 44px; align-content: center; padding: 10px 12px; color: #E4C687; font-size: 14px; line-height: 1.4; cursor: pointer; }
        .lst-booking-disclosure > summary::marker { color: #E4C687; }
        .lst-booking-disclosure > summary:focus-visible { outline: 2px solid #E4C687; outline-offset: 2px; border-radius: 8px; }
        .lst-booking-disclosure > summary small { color: #D6CBB8; margin-inline-start: 6px; }
        .lst-card { background: #322A25; border: 1px solid rgba(255, 248, 238, 0.08); border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25); }
        .lst-card-media { width: 100%; height: 200px; object-fit: cover; display: block; }
        .lst-ai-tag { position: absolute; top: 10px; right: 10px; background: rgba(20, 15, 12, 0.66); color: #FBF6EC; font-size: 10px; letter-spacing: 0.5px; padding: 4px 10px; border-radius: 999px; }
        .lst-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-top: 1px solid rgba(255, 248, 238, 0.14); }
        .lst-card-footer strong { display: block; font-family: 'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif; letter-spacing: 0.02em; font-size: 19px; font-weight: 400; color: #FFF8EE; }
        .lst-card-footer span { display: block; color: #4E443B; font-size: 13px; margin-top: 3px; }
        .lst-btn-ver { display: inline-flex; align-items: center; gap: 6px; background: #C49A58; color: #29231F; border: none; padding: 9px 16px; min-height: 38px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
        .lst-c-cta { display: flex; flex-wrap: wrap; gap: 8px; width: 100%; }
        .lst-c-cta .lst-btn-ver { flex: 1 1 auto; min-width: 0; min-height: 44px; padding: 0 10px; font-size: 13px; font-weight: 500; justify-content: center; }
        .lst-btn-ver:hover { background: #CFA765; }
        .lst-advisor-panel > summary::-webkit-details-marker { display: none; }
        .lst-advisor-panel > summary:focus-visible { outline: 2px solid #E4C687; outline-offset: 5px; border-radius: 8px; }
        .lst-advisor-close-label { display: none; }
        .lst-advisor-panel[open] .lst-advisor-open-label { display: none; }
        .lst-advisor-panel[open] .lst-advisor-close-label { display: inline; }
        .lst-advisor-panel[open] summary > span:last-child > svg { transform: rotate(180deg); }
        .lst-mobile-booking { display: none; }
        @media (max-width: 640px) {
          .lst-mobile-booking { display: block; position: fixed; bottom: calc(76px + env(safe-area-inset-bottom)); left: 10px; right: 10px; z-index: 49; background: #221D19; border: 1px solid rgba(196,154,88,.45); border-radius: 14px; padding: 12px; box-shadow: 0 -4px 24px rgba(0,0,0,.35); max-height: 50dvh; overflow-y: auto; }
          .lst-has-booking-summary { padding-bottom: calc(230px + env(safe-area-inset-bottom)) !important; }
          #booking-selection-summary { scroll-margin-top: 20px; }
        }
        .lst-bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; z-index: 50; background: #221D19; border-top: 1px solid rgba(255, 248, 238, 0.08); display: flex; justify-content: space-around; padding: 6px 8px calc(10px + env(safe-area-inset-bottom)); max-width: 640px; margin: 0 auto; }
        .lst-bottom-nav button { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; background: none; border: none; color: #C9BCA9; font-size: 11px; cursor: pointer; padding: 6px 0; }
        .lst-bottom-nav button.lst-bottom-active { color: #C49A58; }
        .lst-bottom-nav button:hover { color: #E4C687; }
        .lst-detail-eyebrow { color: #D8C29A; font-size: 11px; letter-spacing: 1.5px; }
        .lst-detail-title { font-family: 'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif; letter-spacing: 0.02em; font-size: 24px; font-weight: 400; color: #E4C687; margin: 6px 0 0; }
        .lst-detail-desc { color: #EFE5D4; font-size: 14px; line-height: 1.7; margin: 8px 0 0; }
        .lst-include-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid rgba(255, 248, 238, 0.14); }
        .lst-include-row:last-child { border-bottom: none; }
        .lst-include-icon { width: 38px; height: 38px; min-width: 38px; border-radius: 50%; background: rgba(255, 248, 238, 0.07); border: 1px solid rgba(255, 248, 238, 0.14); display: flex; align-items: center; justify-content: center; color: #E4C687; }
        .lst-include-label { color: #FFF8EE; font-size: 14px; }
        .lst-price-box { display: flex; align-items: center; gap: 10px; border: 1px solid rgba(255, 248, 238, 0.14); background: rgba(255, 248, 238, 0.06); border-radius: 10px; padding: 12px 14px; color: #FFF8EE; font-size: 13px; }
        .lst-cta-full { width: 100%; min-height: 54px; background: #C49A58; color: #29231F; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .lst-cta-full:hover { background: #CFA765; }
        .lst-btn-back { background: none; border: none; color: #FFF8EE; width: 40px; height: 40px; min-width: 40px; min-height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
        .lst-btn-back:hover { background: rgba(255, 248, 238, 0.1); border-radius: 50%; }
        .lst-cat-card { display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; background: #322A25; border: 1px solid rgba(255, 248, 238, 0.08); border-radius: 16px; padding: 12px; min-height: 76px; cursor: pointer; box-shadow: 0 8px 22px rgba(0, 0, 0, 0.25); touch-action: manipulation; }
        .lst-cat-card:hover { background: #3A312A; }
        .lst-cat-card:active { transform: scale(0.99); }
        .lst-cat-thumb { width: 56px; height: 56px; min-width: 56px; border-radius: 12px; overflow: hidden; background: #3E342C; display: flex; align-items: center; justify-content: center; }
        .lst-cat-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .lst-cat-thumb strong { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 22px; letter-spacing: 3px; color: #E4C687; }
        .lst-cat-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .lst-cat-info strong { color: #FFF8EE; font-size: 16px; line-height: 1.3; font-weight: 500; }
        .lst-cat-info small { color: #4E443B; font-size: 12px; }
        .lst-cat-card svg { color: #E4C687; flex-shrink: 0; pointer-events: none; }
        .lst-carousel-shell { position: relative; display: flex; align-items: center; gap: 6px; min-width: 0; }
        .lst-carousel { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 4px 2px 8px; scrollbar-width: none; min-width: 0; -webkit-overflow-scrolling: touch; }
        .lst-carousel::-webkit-scrollbar { display: none; }
        .lst-c-card { flex: 0 0 240px; scroll-snap-align: start; background: #322A25; border: 1px solid rgba(255, 248, 238, 0.08); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 8px 22px rgba(0, 0, 0, 0.25); }
        .lst-c-media { display: block; width: 100%; height: 190px; padding: 0; border: none; background: #3E342C; cursor: pointer; overflow: hidden; position: relative; }
        .lst-c-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.4s ease; }
        .lst-c-media .lst-ai-tag { position: absolute; top: 10px; right: 10px; background: rgba(20, 15, 12, 0.66); color: #FBF6EC; font-size: 10px; letter-spacing: 0.5px; padding: 4px 10px; border-radius: 999px; }
        .lst-c-media:hover img { transform: scale(1.04); }
        .lst-c-media-fallback { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; height: 100%; }
        .lst-c-media-fallback strong { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 38px; letter-spacing: 4px; color: #E4C687; line-height: 1; }
        .lst-c-media-fallback small { font-size: 10px; letter-spacing: 2px; color: #E4C687; }
        .lst-c-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
        .lst-c-name { background: none; border: none; padding: 0; text-align: left; font-family: 'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif; letter-spacing: 0.02em; font-size: 18px; font-weight: 400; color: #FFF8EE; cursor: pointer; }
        .lst-c-desc { color: #4E443B; font-size: 12px; line-height: 1.55; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .lst-c-meta { color: #E4C687; font-size: 13px; font-weight: 600; margin: auto 0 0; padding-top: 10px; }
        .lst-c-cta { margin-top: 4px; justify-content: center; }
        .lst-carousel-arrow { display: none; width: 36px; height: 36px; min-width: 36px; border-radius: 50%; border: 1px solid rgba(255, 248, 238, 0.14); background: #221D19; color: #E4C687; cursor: pointer; align-items: center; justify-content: center; padding: 0; }
        .lst-carousel-arrow:hover { background: #322A25; }
        @media (max-width: 640px) {
          .lst-bottom-nav { max-width: 100%; }
          .lst-c-card { flex-basis: 76%; }
          .lst-carousel { scroll-padding-left: 2px; }
        }
        @media (min-width: 900px) { .lst-carousel-arrow { display: flex; } }
      `}</style>
      {/* IDIOMA + SESIÓN · fila superior compacta */}
      {!['adminPanel','adminLogin'].includes(currentScreen) && <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 1000, display: 'flex', alignItems: 'center', gap: '12px' }}>
        {currentScreen === 'clientPortal' && (
          <button type="button" className="lst-app-header-btn" onClick={handleLogout} aria-label={t('logout')} style={{ width: 44, height: 44, minWidth: 44, minHeight: 44, background: '#221D19', border: '1px solid rgba(212, 175, 55, 0.4)', color: '#E4C687' }}>
            <LogOut size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        )}
        <div style={{ position: 'relative' }}>
          <button type="button" aria-haspopup="listbox" aria-expanded={langMenuOpen} aria-label="Language / Idioma" onClick={() => setLangMenuOpen(open => !open)} style={{ width: 44, height: 44, minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#221D19', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '999px', color: '#FFF8EE', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', cursor: 'pointer', padding: 0 }}>
            <Globe size={16} strokeWidth={1.7} style={{ color: '#E4C687' }} aria-hidden="true" />{currentLang.toUpperCase()}
          </button>
          {langMenuOpen && <>
            <div aria-hidden="true" onClick={() => setLangMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 998, background: 'transparent' }} />
            <div role="listbox" aria-label="Language / Idioma" style={{ position: 'absolute', top: '52px', right: 0, zIndex: 999, background: '#221D19', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '12px', padding: '6px', minWidth: '160px', maxHeight: '56vh', overflowY: 'auto', boxShadow: '0 16px 38px rgba(0, 0, 0, 0.5)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {([['es', 'Español'], ['en', 'English'], ['fr', 'Français'], ['it', 'Italiano'], ['pt', 'Português'], ['de', 'Deutsch'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['cs', 'Čeština'], ['nb', 'Norsk'], ['sv', 'Svenska'], ['ar', 'العربية']] as const).map(([code, label]) => (
                <button key={code} type="button" role="option" aria-selected={currentLang === code} onClick={() => { setCurrentLang(code); setLangMenuOpen(false); }} style={{ textAlign: 'left', background: currentLang === code ? 'rgba(201, 158, 82, 0.16)' : 'transparent', border: 'none', borderLeft: currentLang === code ? '2px solid #C99E52' : '2px solid transparent', color: currentLang === code ? '#E4C687' : '#FFF8EE', fontSize: '13px', padding: '10px 12px', minHeight: '44px', borderRadius: '8px', cursor: 'pointer' }}>{label}</button>
              ))}
            </div>
          </>}
        </div>
      </div>}

      {!['clientPin', 'clientRegistration', 'adminLogin', 'adminPanel'].includes(currentScreen) && (
        <nav className="lst-bottom-nav lst-with-bonos" aria-label={t('navMain')} onClickCapture={event => { if (visualBookingBusyRef.current) { event.preventDefault(); event.stopPropagation(); } }} style={visualBookingBusy ? { pointerEvents: 'none', opacity: 0.6 } : undefined}>
          <button type="button" className={currentScreen === 'clientPortal' ? 'lst-bottom-active' : ''} aria-current={currentScreen === 'clientPortal' ? 'page' : undefined} onClick={() => { setViewServiceDetail(null); setCurrentScreen('clientPortal'); window.scrollTo({top:0,behavior:'auto'}); }}> 
            <Home size={20} strokeWidth={1.7} aria-hidden="true" /><span>{t('navHome')}</span>
          </button>
          <button type="button" className={(currentScreen === 'catalogBooking' || currentScreen === 'categoryScreen' || currentScreen === 'serviceDetail' || currentScreen === 'visualAgenda') ? 'lst-bottom-active' : ''} aria-current={(currentScreen === 'catalogBooking' || currentScreen === 'categoryScreen' || currentScreen === 'serviceDetail' || currentScreen === 'visualAgenda') ? 'page' : undefined} onClick={() => { setViewServiceDetail(null); setCurrentScreen('catalogBooking'); window.scrollTo({top:0,behavior:'auto'}); }}> 
            <Scissors size={20} strokeWidth={1.7} aria-hidden="true" /><span>{t('navServices')}</span>
          </button>
          <button type="button" className={currentScreen === 'myAppointmentsPage' ? 'lst-bottom-active' : ''} aria-current={currentScreen === 'myAppointmentsPage' ? 'page' : undefined} onClick={() => { setViewServiceDetail(null); setCurrentScreen('myAppointmentsPage'); window.scrollTo({top:0,behavior:'auto'}); }}> 
            <CalendarDays size={20} strokeWidth={1.7} aria-hidden="true" /><span>{t('navAppointments')}</span>
          </button>
          <button type="button" aria-haspopup="dialog" aria-label={({es:'Tienda online',en:'Shop',fr:'Boutique',it:'Negozio',pt:'Loja online',de:'Shop',nl:'Webshop',pl:'Sklep',cs:'Obchod',nb:'Butikk',sv:'Butik',ar:'المتجر'} as Record<string,string>)[currentLang] || 'Tienda online'} onClick={() => clientShopDialogRef.current?.showModal()}>
            <ShoppingBag size={20} strokeWidth={1.7} aria-hidden="true" /><span style={{whiteSpace:"normal",lineHeight:1.15,textAlign:"center"}}>{({es:'Tienda online',en:'Shop',fr:'Boutique',it:'Negozio',pt:'Loja online',de:'Shop',nl:'Webshop',pl:'Sklep',cs:'Obchod',nb:'Butikk',sv:'Butik',ar:'المتجر'} as Record<string,string>)[currentLang] || 'Tienda online'}</span>
          </button>
          
          <button type="button" className={currentScreen === 'clientVouchersPage' ? 'lst-bottom-active' : ''} aria-current={currentScreen === 'clientVouchersPage' ? 'page' : undefined} onClick={() => { setViewServiceDetail(null); setCurrentScreen('clientVouchersPage'); window.scrollTo({top:0,behavior:'auto'}); }}>
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8H7.5A2.5 2.5 0 1 1 10 5.5L12 8Zm0 0h4.5A2.5 2.5 0 1 0 14 5.5L12 8Z"/></svg><span className="lst-voucher-label">{t('voucherHeading')}</span>
 </button>
<button type="button" className={currentScreen === 'clientHistoryPage' ? 'lst-bottom-active' : ''} aria-current={currentScreen === 'clientHistoryPage' ? 'page' : undefined} onClick={() => { setCurrentScreen('clientHistoryPage'); window.scrollTo({top:0,behavior:'auto'}); }}>
            <User size={20} strokeWidth={1.7} aria-hidden="true" /><span>{t('navProfile')}</span>
          </button>
        </nav>
      )}
      {!["clientPin","clientRegistration","adminLogin","adminPanel"].includes(currentScreen) && <ShopComingSoon dialogRef={clientShopDialogRef} />}

      {repeatPortalNotice&&['catalogBooking','categoryScreen','serviceDetail'].includes(currentScreen)&&<div role="alert" style={{width:'100%',maxWidth:640,padding:12,margin:'10px auto',border:'1px solid #B9955F',borderRadius:8,color:'#E4C687',fontSize:13,lineHeight:1.6}}>{repeatPortalNotice}<button type="button" onClick={()=>setRepeatPortalNotice('')} style={{display:'block',minHeight:44,marginTop:6,padding:8,background:'transparent',color:'#E4C687',border:'1px solid #846A45',borderRadius:6}}>Entendido</button></div>}
      {selectedServicesToBook.length > 0 && ['catalogBooking', 'categoryScreen', 'serviceDetail'].includes(currentScreen) && (() => {
        const total = getSelectionTotal(selectedServicesToBook);
        const continueBooking = () => {
          const missing = selectedServicesToBook.find(item => item.sub.hasVariants && !!item.sub.variants?.length && !item.variant);
          const error = missing ? tf('requiredVariant', { service: bookingName(missing.sub) }) : getInactiveServiceError(selectedServicesToBook) || getStylingError(selectedServicesToBook) || getTonerError(selectedServicesToBook);
          if (error) {
            alert(error);
            setViewServiceDetail(null);
            setCurrentScreen('catalogBooking');
            window.setTimeout(() => document.getElementById('booking-selection-summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
            return;
          }
          setViewServiceDetail(null);
          setCurrentScreen('visualAgenda');
          window.scrollTo({ top: 0 });
        };
        return <>
          
          <aside className="lst-mobile-booking" aria-label="Resumen de reserva">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', color: '#FFF8EE', fontSize: 14 }}>{selectedServicesToBook.length} {selectedServicesToBook.length === 1 ? 'servicio elegido' : 'servicios elegidos'}</strong>
                <p style={{ margin: '4px 0 0', color: '#D6CBB8', fontSize: 12 }}>{getServiceDuration(selectedServicesToBook)} min{portalShowsPrices && total.total > 0 && <> · {total.orientative ? 'Orientativo: ' : ''}{total.total.toFixed(2).replace('.', ',')} €</>}</p>
              </div>
              <button type="button" onClick={continueBooking} style={{ minHeight: 46, padding: '10px 16px', border: 0, borderRadius: 9, background: '#C49A58', color: '#221D19', fontWeight: 600, cursor: 'pointer' }}>Continuar →</button>
            </div>
            <details key={currentScreen} style={{ marginTop: 6 }}>
              <summary style={{ color: '#E4C687', fontSize: 12, minHeight: 30, cursor: 'pointer', padding: '6px 0' }}>Ver servicios elegidos</summary>
              <div style={{ maxHeight: '25dvh', overflowY: 'auto' }}>
                {selectedServicesToBook.map(item => <div key={item.sub.id} style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid rgba(255,248,238,.12)', fontSize: 12 }}>
                  <span style={{ flex: 1, color: '#FFF8EE', padding: '8px 0' }}>{serviceText(catalog.flatMap(category => category.subservices).find(service => service.id === item.sub.id) || item.sub, 'name')}{item.variant && <> · {variantText(item.variant, item.sub)}</>}</span>
                  <button type="button" aria-label={'Quitar ' + serviceText(item.sub, 'name')} onClick={() => setSelectedServicesToBook(previous => previous.filter(selected => selected.sub.id !== item.sub.id))} style={{ minHeight: 44, minWidth: 44, background: 'none', border: 0, color: '#E4C687', cursor: 'pointer' }}>×</button>
                </div>)}
              </div>
            </details>
          </aside>
        </>;
      })()}

      <PinRecovery locale={currentLang} open={recoveryOpen} initialToken={recoveryToken}
        onClose={()=>{setRecoveryOpen(false);setRecoveryToken('');setCurrentScreen('clientPin');}}
        onSuccess={()=>{clearStudioSession();setCurrentClientRecord(null);setListaClientes([]);setAppointments([]);setPin('');setPinError(false);setCurrentScreen('clientPin');}} />

      {adminStatusRequest&&<div role="dialog" aria-modal="true" aria-labelledby="admin-status-title" aria-busy={adminStatusBusy} style={{position:'fixed',inset:0,zIndex:6000,background:'rgba(20,16,13,.85)',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
        <section style={{width:'100%',maxWidth:420,boxSizing:'border-box',padding:24,border:'1px solid #8C6A4B',borderRadius:12,background:'#322A25',color:'#FFF8EE'}}>
          <h3 id="admin-status-title" style={{fontSize:21,fontWeight:400,color:'#E4C687',margin:'0 0 14px'}}>{adminStatusRequest.status==='cancelled'?'Cancelar cita':'Registrar no presentada'}</h3>
          <p style={{fontSize:14,lineHeight:1.6}}>{adminStatusRequest.appointment.clientName}<br/>{adminStatusRequest.appointment.dateKey.split('-').reverse().join('/')} · {adminStatusRequest.appointment.time}</p>
          <p style={{fontSize:13,lineHeight:1.6,color:'#D6CBB8'}}>El registro se conservará y el hueco se liberará cuando el servidor confirme el cambio.</p>
          {adminStatusError&&<p role="alert" style={{fontSize:13,lineHeight:1.6,color:'#FFB4A9'}}>{adminStatusError}</p>}
          <div style={{display:'flex',gap:10,justifyContent:'flex-end',marginTop:16,flexWrap:'wrap'}}>
            <button type="button" disabled={adminStatusBusy} onClick={()=>{setAdminStatusRequest(null);setAdminStatusError('');}} style={{padding:12,minHeight:44,border:'1px solid #8C6A4B',borderRadius:6,background:'none',color:'#FFF8EE'}}>Volver</button>
            <button type="button" disabled={adminStatusBusy} onClick={()=>void confirmAdminAppointmentStatus()} style={{padding:12,minHeight:44,border:0,borderRadius:6,background:'#C99E52',color:'#29231F',fontWeight:600}}>{adminStatusBusy?'Guardando…':adminStatusRequest.status==='cancelled'?'Confirmar cancelación':'Confirmar no presentada'}</button>
          </div>
        </section>
      </div>}

      {/* 1. ACCESO PIN CLIENTE */}
      {currentScreen === 'clientPin' && portalEntry.restoring && <div style={{width:'100%',maxWidth:420,padding:'70px 0 20px'}}>{renderEntryNotice()}</div>}
      {['clientPortal','myAppointmentsPage'].includes(currentScreen)&&clientVisitsSync.error&&<div role="status" style={{padding:12,color:'#E4C687',fontSize:13,lineHeight:1.6,maxWidth:520}}>{clientVisitsSync.error}<button type="button" onClick={clientVisitsSync.retry} style={{display:'block',minHeight:44,padding:8,border:'1px solid #947749',borderRadius:6,background:'transparent',color:'#E4C687'}}>Reintentar</button></div>}
{['clientPortal','myAppointmentsPage','adminPanel'].includes(currentScreen)&&renderEntryNotice()}
      {languageError&&!['adminPanel','adminLogin'].includes(currentScreen)&&<p role="alert" style={{color:'#E4C687',padding:12,fontSize:13}}>No se pudo cargar el idioma seleccionado. <button type="button" onClick={retryLanguage} style={{minHeight:44,textDecoration:'underline'}}>Reintentar</button></p>}
      {currentScreen === 'clientPin' && !portalEntry.restoring && (
        <main style={{ width: '100%', maxWidth: '460px', boxSizing: 'border-box', padding: '60px 24px 30px', textAlign: 'center' }}>
          <style>{`
            .studio-editorial-pin { background: transparent; border: none; border-bottom: 1px solid #B98A3E; border-radius: 0; color: #FFF8EE; width: 100%; height: 64px; font-family: 'Royal Hefana', 'Cormorant Garamond', Georgia, serif; font-size: 30px; letter-spacing: 18px; text-align: center; box-sizing: border-box; padding: 8px 0 8px 18px; outline: none; }
            .studio-editorial-pin:focus { border-bottom-color: #E4C687; }
            .studio-editorial-enter:hover { background: #E5C158 !important; }
            .studio-editorial-enter:focus-visible, .studio-editorial-logo:focus-visible { outline: 2px solid #B98A3E; outline-offset: 5px; }
            @media (max-width: 600px) { .studio-editorial-logo img { width: 180px !important; height: auto !important; } }
          `}</style>
          <button className="studio-editorial-logo" type="button" onClick={handleLogoClick} aria-label="L’Studio Ana" style={{ display: 'inline-block', border: 'none', background: 'none', padding: 0, cursor: 'pointer', marginBottom: '18px' }}>
            <img src={optimizedImageUrl(brandLogoSrc)} onError={fallbackBrandLogo} decoding="async" alt="L’A · Hair Experience" draggable={false} style={{ width: '210px', height: 'auto', objectFit: 'contain', display: 'block', mixBlendMode: 'screen' }} />
          </button>
          <h1 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', fontSize: '30px', margin: '0 0 12px' }}>L’Studio Ana</h1>
          <p style={{ color: '#D8C29A', fontSize: '10px', letterSpacing: '3px', textTransform: 'uppercase', margin: '0 0 40px', lineHeight: 1.6 }}>{t('subtitle')}</p>
          {renderEntryNotice()}
          <form onSubmit={handleClientPinSubmit} style={{ maxWidth: '280px', margin: '0 auto' }}>
            <label htmlFor="client-access-pin" style={{ display: 'block', color: '#D6CBB8', fontSize: '13px', marginBottom: '10px' }}>{t('enterPin')}</label>
            <input id="client-access-pin" className="studio-editorial-pin" dir="ltr" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" value={pin} onChange={event => { setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 4)); setPinError(false); }} aria-invalid={pinError} aria-describedby={pinError ? 'client-pin-error' : undefined} required />
            {pinError && <p id="client-pin-error" role="alert" style={{ color: '#F2B8AC', fontSize: '13px' }}>{pinRecoveryCopy(currentLang).invalidPin}</p>}
            <button className="studio-editorial-enter" type="submit" disabled={pin.length !== 4} style={{ width: '100%', minHeight: '48px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 'none', borderRadius: '3px', padding: '14px', marginTop: '24px', fontSize: '13px', letterSpacing: '1px', cursor: 'pointer', opacity: pin.length === 4 ? 1 : 0.45 }}>{t('enterPortal')}</button>
          </form>
          <button type="button" onClick={()=>{setRecoveryToken('');setRecoveryOpen(true);}} style={{background:'none',border:0,color:'#E4C687',padding:'14px 4px',minHeight:44,fontSize:12,cursor:'pointer'}}>{pinRecoveryCopy(currentLang).forgot}</button>
          <div style={{ width: '34px', height: '1px', background: 'rgba(212, 175, 55, 0.5)', margin: '30px auto 20px' }} />
          <button type="button" onClick={() => setCurrentScreen('clientRegistration')} style={{ background: 'none', border: 'none', color: '#D8C29A', padding: '12px 4px', minHeight: '44px', fontSize: '12px', cursor: 'pointer', lineHeight: 1.6 }}>{t('firstTimeRegister')}</button>
          <ShopComingSoon />
          {showInstallBanner && <p style={{ color: '#C9BCA9', fontSize: '11px', lineHeight: 1.7, margin: '16px 0 0' }}>{t('installDesc')}</p>}
        </main>
      )}

      {/* 1.1 PANTALLA DE REGISTRO NUEVA CLIENTA */}
      {currentScreen === 'clientRegistration' && (
        <div className="studio-registration" style={{ maxWidth: '440px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '0', padding: '48px 20px 24px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <style>{`
            .studio-registration input { background: #3E342C !important; border: 1px solid rgba(212, 175, 55, 0.22) !important; border-radius: 5px !important; min-height: 46px; box-sizing: border-box; width: 100%; padding: 12px !important; font-size: 16px !important; color: #FFF8EE !important; }
            .studio-registration input:focus { outline: none; border-color: #E4C687 !important; }
            .studio-registration label { font-size: 12px !important; color: #D6CBB8 !important; margin-bottom: 4px; }
            .studio-registration button:focus-visible { outline: 2px solid #B98A3E; outline-offset: 4px; }
          `}</style>
          <img src={optimizedImageUrl(brandLogoSrc)} onError={fallbackBrandLogo} decoding="async" alt="L’A · Hair Experience" style={{ width: '150px', height: 'auto', mixBlendMode: 'screen', display: 'block', margin: '0 auto 12px' }} />
          <h2 style={{ color: '#FFF8EE', fontSize: '25px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: 0, textAlign: 'center' }}>{t('clientRegistrationTitle')}</h2>
          <p style={{ color: '#D6CBB8', fontSize: '13px', lineHeight: 1.7, textAlign: 'center', margin: '0 0 10px 0' }}>{t('clientRegistrationDesc')}</p>
          <RegistrationPrivacyNotice t={t} />
          <form aria-busy={registrationBusy} onSubmit={handleRegistroClientaPortalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <fieldset disabled={registrationBusy} style={{border:0,padding:0,margin:0,display:'contents'}}>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ color: '#D6CBB8', fontSize: '11px', fontWeight: 'bold' }}>{t('nameLabel')}</label>
              <input type="text" placeholder="Ej. Ana" value={regNombre} onChange={(e) => setRegNombre(e.target.value)} onFocus={(e) => e.target.select()} required style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ color: '#D6CBB8', fontSize: '11px' }}>{t('surnamesLabel')}</label>
              <input type="text" placeholder="Ej. García López" value={regApellidos} onChange={(e) => setRegApellidos(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ color: '#D6CBB8', fontSize: '11px' }}>{t('birthDateLabel')}</label>
                <input type="text" placeholder="DD/MM/AAAA" value={regNacimiento} onChange={(e) => setRegNacimiento(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ color: '#D6CBB8', fontSize: '11px' }}>{t('phoneLabel')}</label>
                <PhoneField value={regTelefono} onChange={setRegTelefono} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ color: '#D6CBB8', fontSize: '11px', fontWeight: 'bold' }}>{t('emailLabel')}</label>
              <input type="email" autoComplete="email" placeholder="tucorreo@gmail.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} onFocus={(e) => e.target.select()} required style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ color: '#D6CBB8', fontSize: '11px', fontWeight: 'bold' }}>{t('pinLabel')}</label>
              <input type="password" inputMode="numeric" pattern="[0-9]{4}" placeholder="••••" maxLength={4} value={regPin} onChange={(e) => setRegPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} onFocus={(e) => e.target.select()} required style={{ padding: '10px', backgroundColor: '#3E342C', border: '1px solid #B98A3E', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px', textAlign: 'center', letterSpacing: '4px' }} />
            </div>
            <button type="submit" disabled={registrationBusy} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '14px', minHeight: '48px', borderRadius: '3px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' }}>
              {registrationBusy?'Creando tu ficha…':t('completeRegisterBtn')}
            </button>
                      {registrationError&&<p role="alert" style={{color:'#FFC4B5',fontSize:13,lineHeight:1.5}}>{registrationError}</p>}
            </fieldset>
</form>
          <button disabled={registrationBusy} onClick={() => setCurrentScreen('clientPin')} style={{ background: 'none', border: 'none', color: '#D6CBB8', fontSize: '12px', minHeight: '44px', cursor: 'pointer', textAlign: 'center' }}>
            {t('backToPin')}
          </button>
        </div>
      )}

      {/* 2. PORTAL CLIENTE */}
      {currentScreen === 'clientVouchersPage' && <section className="lst-bonos-page" aria-label={t('voucherAdminHeading')}><VoucherPanel t={t} locale={portalLocale} logoSrc={brandLogoSrc} services={voucherServiceOptions(catalog)} onReserve={(voucher,serviceId)=>{
            setSelectedVoucherId(voucher.id);setSelectedPromotionId(null);setSelectedPromotionOrigin(null);
            const cat=serviceId?catalog.find(c=>c.subservices.some(s=>s.id===serviceId&&s.active!==false)):undefined;
            const sub=cat?.subservices.find(s=>s.id===serviceId&&s.active!==false);
            if(cat&&sub){setViewServiceDetail({cat,sub});setCurrentScreen('serviceDetail');}
            else{setViewServiceDetail(null);setCurrentScreen('catalogBooking');}
            window.scrollTo({top:0,behavior:'smooth'});
          }}/></section>}
{currentScreen === 'clientPortal' && (
        <div className="lst-page" style={{ maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="lst-app-header">
            <span style={{ width: 40, display: 'block' }} aria-hidden="true" />
            <div style={{ textAlign: 'center' }}>
              <h2 className="lst-app-header-title">{bizConfig.name}</h2>
              <p className="lst-app-header-sub">{t('subtitle')}</p>
            </div>
            <button className="lst-app-header-btn" onClick={handleLogout} aria-label={t('logout')}>
              <LogOut size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          {renderPendingPortalRecovery()}
          {bizConfig.homeHeroImage && (
            <figure style={{ margin: 0, borderRadius: '18px', overflow: 'hidden', boxShadow: '0 12px 32px rgba(0, 0, 0, 0.3)', lineHeight: 0 }}>
              <img
                src={optimizedImageUrl(bizConfig.homeHeroImage)}
                srcSet={optimizedImageUrl(bizConfig.homeHeroImage) === '/salon-inicio-fast.webp' ? '/salon-inicio-mobile.webp 640w, /salon-inicio-fast.webp 1086w' : undefined}
                sizes={optimizedImageUrl(bizConfig.homeHeroImage) === '/salon-inicio-fast.webp' ? '(max-width: 560px) calc(100vw - 40px), 520px' : undefined}
                alt={t('homeInterior')}
                decoding="async"
                fetchPriority="high"
                style={{ width: '100%', height: 'min(58vw, 340px)', objectFit: 'cover', objectPosition: `${bizConfig.homeHeroImagePosition?.x ?? 50}% ${bizConfig.homeHeroImagePosition?.y ?? 62}%`, display: 'block' }}
              />
            </figure>
          )}
          <div style={{ padding: '6px 0 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p style={{ color: '#FFF8EE', fontSize: '30px', lineHeight: 1.2, fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.04em', margin: 0 }}>{t('homeWelcome')}</p>
            <p style={{ color: '#D6CBB8', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>{currentLang === 'es' ? t('careIntro') : `${t('hello')}, ${currentClientRecord?.nombre || t('welcome')}. ${t('careIntro')}`}</p>
            <details style={{ color: '#FFF8EE', fontSize: '12px', marginTop: '6px' }}>
              <summary style={{ cursor: 'pointer', padding: '6px 0' }}>{t('myDetails')}</summary>
              <p style={{ overflowWrap: 'anywhere' }}>{currentClientRecord?.email} · ID #{clientDisplayNumber(currentClientRecord)} · {currentClientRecord?.registroId}</p>
            </details>
          </div>
          <AppointmentCountdown visits={clientCountdownAppointments} onView={()=>setCurrentScreen('myAppointmentsPage')} serviceName={id=>{const appointment=clientCountdownAppointments.find(item=>item.id===id);return appointment?appointmentServiceNames(appointment):'';}}/>
          <button type="button" aria-label={t('navAlerts')} aria-expanded={pushPanelOpen} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,minHeight:44,width:"100%",padding:"10px 14px",border:"1px solid rgba(212,175,55,.45)",borderRadius:10,background:"#221D19",color:"#E4C687",fontSize:14,cursor:"pointer"}} onClick={() => { setPushPanelOpen(true); setPushError(null); setPushTestResult(null); void refreshPushStatus(); }}>
            <Bell size={20} strokeWidth={1.7} aria-hidden="true" /><span>{t('navAlerts')}</span>
          </button>
          <React.Suspense fallback={null}><LazyClubClient key={currentClientRecord?.serverId||'client-club'} lang={currentLang}/></React.Suspense>
          
          <section aria-label={t('homeBook')} style={{ background: 'linear-gradient(135deg, #221D19 0%, #322A25 100%)', border: '1px solid rgba(212, 175, 55, 0.45)', borderRadius: '14px', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: 40, height: 40, minWidth: 40, borderRadius: '50%', background: 'rgba(201, 158, 82, 0.14)', border: '1px solid rgba(212, 175, 55, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E4C687' }}><Scissors size={19} strokeWidth={1.7} aria-hidden="true" /></span>
              <div>
                <h3 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.03em', fontSize: '19px', fontWeight: 'normal', margin: 0 }}>{t('homeBook')}</h3>
                <p style={{ color: '#D6CBB8', fontSize: '12px', margin: '2px 0 0', lineHeight: 1.5 }}>{t('homeBookIntro')}</p>
              </div>
            </div>
            <button type="button" onClick={() => { setViewServiceDetail(null); setPortalSearch(''); setPortalSearchExpanded({}); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ width: '100%', minHeight: '52px', background: '#C49A58', color: '#29231F', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>{t('bookNext')} <ArrowRight size={17} strokeWidth={2} aria-hidden="true" /></button>
          </section>
          
          <StudioPortalNews t={t} locale={portalLocale} serviceOptions={catalog.flatMap(cat=>cat.subservices.filter(sub=>sub.active!==false).map(sub=>({id:sub.id,label:bookingName(sub)})))} onService={(id,action)=>{
            const cat=catalog.find(category=>category.subservices.some(sub=>sub.id===id&&sub.active!==false));
            const sub=cat?.subservices.find(service=>service.id===id&&service.active!==false);
            if(!cat||!sub)return;
            setViewServiceDetail({cat,sub});setCurrentScreen('serviceDetail');window.scrollTo({top:0,behavior:'smooth'});
          }} promotions={bizConfig.promotions} onReserve={promotion => {
              const currentPromotion = bizConfig.promotions?.find(item => item.id === promotion.id);
              const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
              if (!currentPromotion || !currentPromotion.active || (currentPromotion.startDate && currentPromotion.startDate > today) || (currentPromotion.endDate && currentPromotion.endDate < today)) {
                alert('Esta promoción ya no está disponible.'); return false;
              }
              const ids = promotionServiceIds(currentPromotion);
              const services = ids.map(id => catalog.flatMap(category => category.subservices).find(service => service.id === id && service.active !== false));
              if (!ids.length || services.some(service => !service)) { alert('Uno de los servicios de esta promoción no está disponible. Contacta con el Studio.'); return false; }
              const selection = services.map(service => ({ sub: service!, variant: null }));
              if (selection.some(item => item.sub.isCutGoService) && selection.some(item => item.sub.isStylingService && !item.sub.isCutGoService)) {
                alert('Esta promoción combina peinado y Cut & Go. Contacta con el Studio para revisar los servicios incluidos.'); return false;
              }
              setSelectedPromotionOrigin({ id: currentPromotion.id, title: currentPromotion.title });
              setSelectedPromotionId(currentPromotion.discountPercent ? currentPromotion.id : null);
              setSelectedServicesToBook(selection);
              setViewServiceDetail(null);
              setPortalSearch('');
              setPortalSearchExpanded({});
              setCurrentScreen('catalogBooking');
              window.setTimeout(() => document.getElementById('booking-selection-summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
              return true;
            }} promotionServiceOptions={catalog.flatMap(cat => cat.subservices.filter(sub => sub.active !== false).map(sub => ({ id: sub.id, label: bookingName(sub) })))} />
          <StudioVisitLinks t={t} phone={bizConfig.phone} whatsapp={bizConfig.studioWhatsapp||bizConfig.phone} mapsUrl={bizConfig.googleMapsUrl} address={bizConfig.location} hoursLabel={t('studioHours')} callLabel={t('callStudio')} heading={<h3 style={{ color: '#FFF8EE', fontSize: '19px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', margin: 0 }}>{t('homeSeeYou')}</h3>}><div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column' }}>
              {STUDIO_WEEK_DAYS.map(({key})=>({day:new Intl.DateTimeFormat(portalLocale,{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,0,7+Number(key)))),time:studioScheduleLabel(bizConfig,Number(key))})).map((row, index) => (
                <div key={row.day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px', padding: '13px 0', borderTop: index === 0 ? 'none' : '1px solid rgba(255, 248, 238, 0.08)' }}>
                  <span style={{ color: '#FFF8EE', fontSize: '14px', lineHeight: 1.5 }}>{row.day}</span>
                  <span style={{ color: '#FFF8EE', fontSize: '14px', lineHeight: 1.5, textAlign: 'right', whiteSpace: 'normal' }}>
                    {row.time==='Cerrado'?t('studioClosed'):row.time}
                  </span>
                </div>
              ))}
            </div></StudioVisitLinks>
          
          
          <StudioReviewsCard t={t} locale={portalLocale} googleUrl={bizConfig.googleReviewUrl||''} mapsUrl={bizConfig.googleMapsUrl||''} saving={feedbackSaving}><NpsFeedbackForm t={t} locale={portalLocale} score={selectedRating} comment={feedbackComment} saving={feedbackSaving} error={feedbackError} submitted={feedbackSubmitted}
            googleUrl={bizConfig.googleReviewUrl||''} contactUrl={(()=>{const digits=String(bizConfig.studioWhatsapp||bizConfig.phone||'').replace(/\D/g,'');return /^\d{9,15}$/.test(digits)?'https://wa.me/'+(digits.length===9?'34':'')+digits+'?text='+encodeURIComponent('Hola Ana, me gustaría comentar mi experiencia en L’Studio Ana.'):null;})()}
            onScore={handleRatingSelect} onComment={setFeedbackComment} onSubmit={handleSendFeedback} onRestart={()=>{setSelectedRating(null);setFeedbackComment('');setFeedbackError('');setFeedbackSubmitted(false);feedbackRequestId.current=null;}}/></StudioReviewsCard>
          <footer aria-label="Contacto y redes sociales" style={{ borderTop: '1px solid #302f29', paddingTop: '22px', paddingBottom: '96px' }}>
            <p style={{ color: '#D8C29A', fontSize: '11px', letterSpacing: '1.5px', textAlign: 'center', margin: '0 0 14px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}>SÍGUENOS</p>
            <nav style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
              {[{ key: 'ig', href: bizConfig.instagramUrl, label: 'Instagram', Icon: Instagram },
{ key: 'fb', href: bizConfig.facebookUrl, label: 'Facebook', Icon: Facebook },
{ key: 'tt', href: bizConfig.tiktokUrl, label: 'TikTok', Icon: Music2 }].filter(link => !!link.href).map(({ key, href, label, Icon }) => (
                <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label} style={{ minWidth: '86px', minHeight: '44px', padding: '8px 12px', borderRadius: '10px', background: 'rgba(234, 220, 199, 0.06)', border: '1px solid rgba(212, 175, 55, 0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '5px', textDecoration: 'none' }}>
                  <Icon size={20} strokeWidth={1.5} style={{ color: '#E4C687' }} aria-hidden="true" />
                  <span style={{ color: '#FFF8EE', fontSize: '11px', lineHeight: 1.2 }}>{label}</span>
                </a>
              ))}
            </nav>
          </footer>
        </div>
      )}

      {/* 2.1 MIS CITAS — pantalla dedicada con el detalle completo */}
      {currentScreen === 'myAppointmentsPage' && (
        <div className="lst-page" style={{ maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="lst-app-header">
            <button type="button" onClick={() => setCurrentScreen('clientPortal')} aria-label="Volver" style={{ width: 44, height: 44, minWidth: 44, minHeight: 44, background: '#221D19', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '999px', color: '#E4C687', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" /></button>
            <div style={{ textAlign: 'center' }}>
              <h2 className="lst-app-header-title">{t('navAppointments')}</h2>
              <p className="lst-app-header-sub">{bizConfig.name}</p>
            </div>
            <span style={{ width: 44, display: 'block' }} aria-hidden="true" />
          </div>
          <section aria-label="Detalle de tus citas" style={{ background: '#344239', border: '1px solid #64745D', borderRadius: '14px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '10px' }}>
              <span style={{ color: '#E4C687', fontSize: '11px', letterSpacing: '1px' }}>TU PRÓXIMA CITA</span>
              <span style={{ backgroundColor: 'rgba(255, 248, 238, 0.08)', color: '#E0E8D9', fontSize: '10px', padding: '3px 9px', borderRadius: '20px' }}>{clientAppointmentStatus}</span>
            </div>
            {clientNextAppointment ? <>
              {renderPromotionBadge(clientNextAppointment)}
              <div style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', fontSize: '19px', lineHeight: 1.35 }}>
                {new Date(`${clientNextAppointment.dateKey}T12:00:00`).toLocaleDateString(portalLocale, { weekday: 'long', day: 'numeric', month: 'long' })}
                <span style={{ color: '#E4C687' }}> · {clientNextAppointment.time}</span>
              </div>
              <p style={{ color: '#E0E8D9', margin: 0, lineHeight: 1.5, fontSize: '13px', overflowWrap: 'anywhere' }}>{appointmentServiceNames(clientNextAppointment)}</p>
              <p style={{ color: '#E0E8D9', margin: 0, fontSize: '12px' }}>{tf('appointmentStylist',{name:'Ana · L’Studio Ana — Hair Experience'})}</p>
              <p style={{color:'#E0E8D9',fontSize:12,lineHeight:1.6,margin:0}}>{t('appointmentPolicy24h')}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', paddingTop: '2px' }}>
                <button type="button" onClick={() => { setRepeatAppointmentMode(false); setRescheduleModalAppt(clientNextAppointment); setNewRescheduleTime(clientNextAppointment.time); setNewRescheduleDate(clientNextAppointment.dateKey); }} style={{ background: 'transparent', border: '1px solid #88927B', color: '#F0D89E', minHeight: '44px', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}>{t('changeDate')}</button>
                <button type="button" onClick={() => {setCancellationError('');setCancelApptModal(clientNextAppointment);}} style={{ background: 'transparent', border: '1px solid #D58D7C', color: '#FFC4B5', minHeight: '44px', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>{t('appointmentCancel')}</button>
                <a href={`https://wa.me/${phoneDigits(bizConfig.studioWhatsapp || bizConfig.phone)}?text=${encodeURIComponent(`Hola Ana, quiero consultar mi cita del ${clientNextAppointment.dateKey.split('-').reverse().join('/')} a las ${clientNextAppointment.time}.`)}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', color: '#E4C687', padding: '10px 0', minHeight: '44px', fontSize: '12px' }}>{t('askAppointment')}</a>
              </div>
            </> : <>
              <p style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', fontSize: '17px', margin: 0 }}>{t('experienceStart')}</p>
              <p style={{ color: '#E0E8D9', fontSize: '12px', lineHeight: 1.5, margin: 0 }}>{t('noUpcoming')}</p>
            </>}
          </section>
          {clientUpcomingAppointments.length > 1 && (
            <section aria-label={t('appointmentOtherUpcoming')} style={{ background: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '14px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ color: '#E4C687', fontSize: '11px', letterSpacing: '1px' }}>{t('appointmentOtherUpcoming')} ({(clientUpcomingAppointments.length - 1).toLocaleString(portalLocale)})</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {clientUpcomingAppointments.slice(1).map(appointment => <article key={appointment.id} style={{ background: '#344239', border: '1px solid #64745D', borderRadius: '8px', padding: '10px' }}>
                  {renderPromotionBadge(appointment)}
                  <strong style={{ fontSize: '12px', color: '#FFF8EE' }}>{new Date(`${appointment.dateKey}T12:00:00`).toLocaleDateString(portalLocale, { weekday: 'long', day: 'numeric', month: 'long' })} · {appointment.time}</strong>
                  <p style={{ color: '#E0E8D9', fontSize: '11px', margin: '4px 0 8px', overflowWrap: 'anywhere' }}>{appointmentServiceNames(appointment)}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <button type="button" onClick={() => { setRepeatAppointmentMode(false); setRescheduleModalAppt(appointment); setNewRescheduleTime(appointment.time); setNewRescheduleDate(appointment.dateKey); }} style={{ background: 'transparent', border: '1px solid #88927B', color: '#F0D89E', minHeight: '40px', padding: '6px 12px', borderRadius: '7px', cursor: 'pointer', fontSize: '11px' }}>{t('changeDate')}</button>
                    <button type="button" onClick={() => {setCancellationError('');setCancelApptModal(appointment);}} style={{ background: 'transparent', border: '1px solid #D58D7C', color: '#FFC4B5', minHeight: '40px', padding: '6px 12px', borderRadius: '7px', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}>{t('appointmentCancel')}</button>
                  </div>
                </article>)}
              </div>
            </section>
          )}
          <AppointmentRepeatCard client={currentClientRecord} hasCompletedAppointment={!!currentClientRecord?.serverId&&appointments.some(a=>a.clientId===currentClientRecord.serverId&&!!a.completedAt&&isActiveAppointment(a)&&a.saturdayApproval?.status!=='rejected')} showPrices={portalShowsPrices} onProceed={draft=>{
            if(visualBookingBusy||pendingBookingBusy)return;
            if(studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'||currentClientRecord?.serverId!==draft.clientId||studioApi.storedClientId()!==draft.clientId)return;
            if(portalSendMarker){window.alert('Antes de repetir la visita, comprueba la reserva pendiente en Mis citas.');return;}
            const config={...bizConfigRef.current,...draft.settings} as BusinessConfig;
            setBizConfig(config);bizConfigRef.current=config;setCatalog(draft.catalog);setRepeatPortalDraft(draft);
          }} onCatalog={() => { setViewServiceDetail(null); setPortalSearch(''); setPortalSearchExpanded({}); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><section aria-label="Reservar otra cita" style={{ background: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '14px', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.03em', fontSize: '17px', fontWeight: 'normal', margin: 0 }}>{t('homeBook')}</h3>
            <p style={{ color: '#E0E8D9', fontSize: '12px', margin: '2px 0 0', lineHeight: 1.5 }}>{t('homeBookIntro')}</p>
            <button type="button" onClick={() => { setViewServiceDetail(null); setPortalSearch(''); setPortalSearchExpanded({}); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ width: '100%', minHeight: '52px', background: '#C49A58', color: '#29231F', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>{t('bookNext')} <ArrowRight size={17} strokeWidth={2} aria-hidden="true" /></button>
          </section></AppointmentRepeatCard>
        </div>
      )}

      {/* 2.2. CATÁLOGO & RESERVA SINCRONIZADO CON LA INTRANET */}
      {currentScreen === 'catalogBooking' && (
        <div className="lst-page" style={{ maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookingSuccessMsg && (
            <div style={{ padding: '15px', backgroundColor: '#8FC98F', border: '1px solid #3E6B47', color: '#2E7D32', borderRadius: '8px', fontSize: '12px', textAlign: 'center', lineHeight: '1.5', fontWeight: 'bold' }}>
              {bookingSuccessMsg}
            </div>
          )}
          <div className="lst-app-header">
            <span style={{ width: 40, display: 'block' }} aria-hidden="true" />
            <div style={{ textAlign: 'center' }}>
              <h2 className="lst-app-header-title">{bizConfig.name}</h2>
              <p className="lst-app-header-sub">{t('subtitle')}</p>
            </div>
            <button className="lst-app-header-btn" onClick={() => setCurrentScreen('clientPortal')} aria-label={t('backToPortal')}>
              <LogOut size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          <div>
            <h1 style={{ fontSize: '26px', lineHeight: 1.25, fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', color: '#FFF8EE', margin: '0 0 8px', fontWeight: 400 }}>{t('experienceTitle')}</h1>
            <p style={{ color: '#F0E6D2', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>{t('experienceIntro')}</p>
          </div>
          <section aria-label={t('searchServices')} style={{ background: '#322A25', border: '1px solid rgba(196,154,88,.3)', borderRadius: 12, padding: 14 }}>
            <label htmlFor="portal-service-search" style={{ display: 'block', color: '#FFF8EE', fontSize: 14, marginBottom: 8 }}>{currentLang==='es'?'Buscar servicios':t('searchServices')}</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input id="portal-service-search" type="search" value={portalSearch} maxLength={100} onChange={event => setPortalSearch(event.target.value)} placeholder={currentLang==='es'?'¿Qué servicio estás buscando?':t('searchPlaceholder')} autoComplete="off" style={{ width: '100%', minWidth: 0, minHeight: 46, fontSize: 16, padding: '10px 12px', borderRadius: 8, background: '#221D19', color: '#FFF8EE', border: '1px solid rgba(196,154,88,.5)', boxSizing: 'border-box' }} />
              {portalSearch && <button type="button" aria-label={t('clearSearch')} onClick={() => { setPortalSearch(''); document.getElementById('portal-service-search')?.focus(); }} style={{ minWidth: 44, minHeight: 46, borderRadius: 8, background: '#221D19', border: '1px solid rgba(196,154,88,.4)', color: '#E4C687', cursor: 'pointer' }}>×</button>}
            </div>
            
          </section>
          
          {portalSearchQuery && <section aria-label={t('searchResults')}>
 {currentLang==='es'&&<SearchAnswers query={portalSearch} resultCount={portalSearchCount} showPrices={portalShowsPrices} whatsapp={bizConfig.studioWhatsapp||bizConfig.phone} onAppointments={()=>{setViewServiceDetail(null);setCurrentScreen('myAppointmentsPage');}} onHome={()=>{setViewServiceDetail(null);setCurrentScreen('clientPortal');}} services={catalog.flatMap(category=>category.subservices.filter(service=>portalServiceMatches(category,service)).map(service=>({id:category.id+':'+service.id,name:bookingName(service),duration:service.duration||'',price:clientPrice(service.price),includes:serviceText(service,'includesText'),hasVariants:!!service.hasVariants})))}/>}

            <p role="status" aria-live="polite" style={{ color: '#D6CBB8', fontSize: 13, margin: '0 0 12px' }}>{t('searchResults')}: {portalSearchCount}</p>
            {(!portalSearchCount&&!(currentLang==='es'&&searchHelpTopics(portalSearch).length)) && <p style={{ color: '#FFF8EE', lineHeight: 1.6 }}>{t('noSearchResults')}</p>}
            <div style={{ display: 'grid', gap: 10 }}>{catalog.flatMap(category => category.subservices.filter(service => portalServiceMatches(category, service)).map(service => <button key={category.id + ':' + service.id} type="button" onClick={() => { setActiveCatalogTab(category.id); setViewServiceDetail({ cat: category, sub: service }); setCurrentScreen('serviceDetail'); window.scrollTo({ top: 0 }); }} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: 14, textAlign: 'start', background: '#322A25', color: '#FFF8EE', border: '1px solid rgba(255,248,238,.12)', borderRadius: 12, cursor: 'pointer', minHeight: 70 }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <small style={{ display: 'block', color: '#D6CBB8', fontSize: 11, marginBottom: 5 }}>{categoryText(category)}</small>
                <strong style={{ display: 'block', fontSize: 15, lineHeight: 1.5 }}>{portalServiceTitle(service)}</strong>
                {portalServiceTitle(service) !== serviceText(service, 'name') && <span style={{ display: 'block', color: '#D6CBB8', fontSize: 12, marginTop: 4 }}>{serviceText(service, 'name')}</span>}
                <span style={{ display: 'block', color: '#E4C687', fontSize: 12, marginTop: 6 }}>{service.hasVariants ? t('chooseOption') : (portalShowsPrices ? clientPrice(service.price) + ' · ' : '') + service.duration}</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            </button>))}</div>
          </section>}

          {!portalSearchQuery && <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', fontSize: '20px', fontWeight: 400, margin: '4px 0 2px' }}>{t('categoryChoose')}</h2>
            {catalog.map(cat => {
                const count = cat.subservices.filter(sub => sub.active !== false).length;
                const firstService = cat.subservices.find(sub => sub.active !== false);
                const slogan = categorySlogan(cat);
                return (
                  <button key={cat.id} type="button" className="lst-cat-card" onClick={() => { setActiveCatalogTab(cat.id); setViewServiceDetail(null); setCurrentScreen('categoryScreen'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <span className="lst-cat-thumb" aria-hidden="true">
                      {(cat.imageUrl || firstService?.imageUrl)
                        ? <img src={optimizedImageUrl((cat.imageUrl || firstService!.imageUrl))} alt="" loading="lazy" decoding="async" style={{ objectPosition: `${(cat.imageUrl ? cat.imagePosition?.x : firstService!.imagePosition?.x) ?? 50}% ${(cat.imageUrl ? cat.imagePosition?.y : firstService!.imagePosition?.y) ?? 50}%` }} />
                        : <strong>LS</strong>}
                    </span>
                    <span className="lst-cat-info">
                      <strong>{categoryText(cat)}</strong>
                      {!!slogan && <span style={{ display: 'block', color: '#E5D7BF', fontSize: 12, lineHeight: 1.5, marginTop: 5, whiteSpace: 'normal' }}>{slogan}</span>}
                      <small>{count.toLocaleString(portalLocale)} {t(count === 1 ? 'categoryServiceSingular' : 'servicesCount')}</small>
                    </span>
                    <ChevronRight size={20} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

          </>}
          {selectedServicesToBook.length > 0 && <section id="booking-selection-summary" aria-label={catalogUi('selection')} style={{ backgroundColor: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', padding: '20px', borderRadius: 12 }}>
            <h2 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', fontSize: '20px', margin: '0 0 14px', fontWeight: 400 }}>{catalogUi('selection')}</h2>
            {renderPromotionSummary()}
            {selectedServicesToBook.map(item => <div key={item.sub.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '10px 0', borderBottom: '1px solid #E4DCCF' }}>
              <div style={{ fontSize: '13px', lineHeight: 1.6, color: '#E4C687', flex: 1, minWidth: 0 }}>{portalServiceTitle(item.sub)}{item.variant && <span> · {variantText(item.variant, item.sub)}</span>}<span style={{ display: 'block', color: '#E4C687' }}>{item.sub.hasVariants && !item.variant ? t('chooseOption') : (portalShowsPrices ? (item.variant?.price || item.sub.price) + ' · ' : '') + (item.variant?.duration || item.sub.duration)}</span>
                {(() => {
                  const currentSub = catalog.flatMap(category => category.subservices).find(service => service.id === item.sub.id) || item.sub;
                  if (!currentSub.hasVariants || !currentSub.variants?.length) return null;
                  const selectedId = currentSub.variants.some(variant => variant.id === item.variant?.id) ? item.variant!.id : '';
                  return <label style={{ display: 'block', marginTop: 10 }}>
                    <span style={{ display: 'block', marginBottom: 6 }}>{t('chooseOption')}</span>
                    <select
                      aria-label={t('chooseOption') + ': ' + serviceText(currentSub, 'name')}
                      value={selectedId}
                      onChange={event => {
                        const variant = currentSub.variants!.find(option => option.id === event.target.value) || null;
                        setSelectedServicesToBook(previous => previous.map(selected => selected.sub.id === currentSub.id ? { ...selected, sub: currentSub, variant } : selected));
                      }}
                      style={{ width: '100%', boxSizing: 'border-box', minHeight: 48, padding: '10px 8px', background: '#221D19', color: '#FFF8EE', border: '1px solid #C49A58', borderRadius: 8, fontSize: 14 }}
                    >
                      <option value="">{t('chooseOption')}</option>
                      {currentSub.variants.map(variant => <option key={variant.id} value={variant.id}>
                        {variantText(variant, currentSub)}{portalShowsPrices ? ' · ' + clientPrice(variant.price) : ''} · {variant.duration}
                      </option>)}
                    </select>
                  </label>;
                })()}
              </div>
              <button type="button" aria-label={'Quitar ' + bookingName(item.sub)} onClick={() => setSelectedServicesToBook(previous => previous.filter(selected => selected.sub.id !== item.sub.id))} style={{ background: 'none', border: 'none', color: '#D6CBB8', cursor: 'pointer', padding: '10px', minHeight: '44px', minWidth: '44px', fontSize: '12px' }}>{t('remove')}</button>
            </div>)}
            <p style={{ color: '#D6CBB8', fontSize: '13px', margin: '14px 0 0' }}>Duración total: {getServiceDuration(selectedServicesToBook)} min</p>
            {(() => {
              const totalSel = getSelectionTotal(selectedServicesToBook);
              if (portalShowsPrices && totalSel.total > 0 && !totalSel.orientative) return <p style={{ color: '#FFF8EE', fontSize: '14px', margin: '6px 0 0' }}>Importe total: {totalSel.total.toFixed(2).replace('.', ',')} €</p>;
              if (portalShowsPrices && totalSel.total > 0) return <p style={{ color: '#E4C687', fontSize: '12px', margin: '6px 0 0' }}>Importe orientativo: {totalSel.total.toFixed(2).replace('.', ',')} € · algún servicio tiene precio orientativo o requiere diagnóstico; el importe final se confirma en el estudio.</p>;
              return <p style={{ color: '#E4C687', fontSize: '12px', margin: '6px 0 0' }}>El importe se confirma en el estudio: algún servicio requiere diagnóstico.</p>;
            })()}
            {selectedServicesToBook.some(item => (catalog.flatMap(c => c.subservices).find(sub => sub.id === item.sub.id) || item.sub).requiresAssessment) && <p style={{ color: '#E4C687', fontSize: '12px', margin: 0 }}>Tu selección requiere valoración previa. Elegir fecha y hora registra una solicitud; Ana debe aprobarla antes de confirmar la cita.</p>}
            {renderFinishChoices(selectedServicesToBook)}
            {getTonerError(selectedServicesToBook) && <p role="alert" style={{ color: '#E4C687', fontSize: '12px', margin: 0 }}>{getTonerError(selectedServicesToBook)}</p>}
            {getStylingError(selectedServicesToBook) && <p role="alert" style={{ color: '#E4C687', fontSize: '12px', margin: 0 }}>{getStylingError(selectedServicesToBook)}</p>}
            <button type="button" onClick={() => {
              const missing = selectedServicesToBook.find(item => item.sub.hasVariants && !!item.sub.variants?.length && !item.variant);
              if (missing) { alert(tf('requiredVariant', { service: bookingName(missing.sub) })); return; }
              const conditionError = getInactiveServiceError(selectedServicesToBook) || getStylingError(selectedServicesToBook) || getTonerError(selectedServicesToBook);
              if (conditionError) { alert(conditionError); return; }
              const finishError = getInactiveServiceError(selectedServicesToBook) || getStylingError(selectedServicesToBook) || getTonerError(selectedServicesToBook); if (finishError) { alert(finishError); return; } setCurrentScreen('visualAgenda');
            }} style={{ background: '#C49A58', color: '#29231F', border: 'none', padding: '14px', borderRadius: 8, fontSize: '13px', fontWeight: '600', cursor: 'pointer', textAlign: 'center', minHeight: '48px' }}>
              {t('chooseDateTime')}
            </button>
          </section>}
        </div>
      )}

      {/* CATEGORIA · CARRUSEL DE SERVICIOS */}
      {currentScreen === 'categoryScreen' && (() => {
        const activeCategory = catalog.find(cat => cat.id === activeCatalogTab) || catalog[0];
        const activeServices = activeCategory ? activeCategory.subservices.filter(sub => sub.active !== false) : [];
        const activeSlogan = activeCategory ? categorySlogan(activeCategory) : '';
        const openDetail = (sub: SubService) => { setViewServiceDetail({ cat: activeCategory!, sub }); setCurrentScreen('serviceDetail'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        return (
        <div className="lst-page" style={{ maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="lst-app-header">
            <button type="button" className="lst-btn-back" onClick={() => setCurrentScreen('catalogBooking')} aria-label={t('backToCatalog')}><ChevronLeft size={20} strokeWidth={1.7} aria-hidden="true" /></button>
            <div style={{ textAlign: 'center' }}>
              <h2 className="lst-app-header-title">{bizConfig.name}</h2>
              <p className="lst-app-header-sub">{t('subtitle')}</p>
            </div>
            <span style={{ width: 40, display: 'block' }} aria-hidden="true" />
          </div>
          {activeCategory && <>
            <header style={{ padding: '2px 0 0' }}>
              <p style={{ color: '#D8C29A', fontSize: '11px', letterSpacing: '1.5px', margin: '0 0 4px' }}>{t('experienceTitle')}</p>
              <h1 style={{ fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', color: '#FFF8EE', fontSize: '27px', fontWeight: 400, lineHeight: 1.2, margin: 0 }}>{categoryText(activeCategory)}</h1>
              {!!activeSlogan && <p style={{ color: '#E5D7BF', fontSize: 14, lineHeight: 1.5, margin: '8px 0 0' }}>{activeSlogan}</p>}
            </header>
            {activeServices.length === 0 ? <p style={{ color: '#F0E6D2', fontSize: '13px', margin: 0 }}>{t('categoryEmpty')}</p> : <>
            <p style={{ color: '#D6CBB8', fontSize: '13px', margin: 0, textAlign: 'center' }}><span id="lst-carousel-count" role="status">{categoryPosition(1, activeServices.length)}</span></p>
            <div className="lst-carousel-shell">
              <button type="button" className="lst-carousel-arrow" aria-label={t('previousWeek')} onClick={() => scrollCarousel(-1)}><ChevronLeft size={18} strokeWidth={2} aria-hidden="true" /></button>
              <div className="lst-carousel" tabIndex={0} role="region" aria-label={categoryText(activeCategory)}
                ref={node => { carouselScrollerRef.current = node; if (node && activeCategory) node.scrollLeft = carouselPosRef.current[activeCategory.id] || 0; }}
                onScroll={event => {
                  const el = event.currentTarget;
                  if (activeCategory) carouselPosRef.current[activeCategory.id] = el.scrollLeft;
                  const card = el.querySelector('.lst-c-card') as HTMLElement | null;
                  if (!card) return;
                  const step = card.offsetWidth + 14 || 1;
                  const index = Math.min(activeServices.length - 1, Math.max(0, Math.round(el.scrollLeft / step)));
                  const counter = document.getElementById('lst-carousel-count');
                  if (counter) counter.textContent = categoryPosition(index + 1, activeServices.length);
                  const dots = document.querySelectorAll('#lst-carousel-dots button');
                  dots.forEach((dot, dotIndex) => { (dot as HTMLElement).style.opacity = dotIndex === index ? '1' : '0.35'; });
                }}
                onKeyDown={event => {
                  if (event.key === 'ArrowRight') { event.preventDefault(); scrollCarousel(1); }
                  if (event.key === 'ArrowLeft') { event.preventDefault(); scrollCarousel(-1); }
                }}>
                {activeServices.map(sub => {
                  const name = serviceText(sub, 'name') || sub.name;
                  const title = portalServiceTitle(sub);
                  return (
                    <article key={sub.id} id={"portal-service-" + sub.id} className="lst-c-card">
                      <button type="button" className="lst-c-media" onClick={() => openDetail(sub)} aria-label={title + ' · ' + t('viewService')}>
                        {sub.imageUrl
                          ? <>
                            <img src={optimizedImageUrl(sub.imageUrl)} alt={title} loading="lazy" decoding="async" style={{ objectPosition: `${sub.imagePosition?.x ?? 50}% ${sub.imagePosition?.y ?? 50}%` }} />
                            {sub.imageIsAiPlaceholder && <span className="lst-ai-tag">{serviceCardLabel(currentLang, 'imageIllustrative')}</span>}
                          </>
                          : <span className="lst-c-media-fallback"><strong>LS</strong><small>{bizConfig.name}</small></span>}
                      </button>
                      <div className="lst-c-body">
                        <h2 className="lst-c-name" style={{ margin: '0 0 8px', color: '#E4C687', fontSize: 19, lineHeight: 1.3, cursor: 'default' }}>{title}</h2>
                        {name.trim() !== title.trim() && <p style={{ color: '#F0E6D2', fontSize: 14, lineHeight: 1.5, margin: '0 0 8px' }}>{name}</p>}
                        {!!serviceText(sub, 'slogan').trim() && <p className="lst-c-desc" style={{ color: '#BFCDB9', fontSize: 13, lineHeight: 1.5 }}>{serviceText(sub, 'slogan')}</p>}
                        <div className="lst-c-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '6px 12px', width: '100%' }}>
                          {portalShowsPrices && <span>{sub.price}</span>}
                          {sub.duration && <span style={{ marginLeft: 'auto', textAlign: 'right', color: '#D6CBB8', fontSize: 12, fontWeight: 400 }}>{sub.duration}</span>}
                        </div>
                        <div className="lst-c-cta" style={{ display: 'flex' }}>
                          <button type="button" className="lst-btn-ver" style={{ width: '100%', justifyContent: 'center' }} onClick={() => openDetail(sub)}>{t('viewService')} <ArrowRight size={15} strokeWidth={2} aria-hidden="true" /></button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              <button type="button" className="lst-carousel-arrow" aria-label={t('nextWeek')} onClick={() => scrollCarousel(1)}><ChevronRight size={18} strokeWidth={2} aria-hidden="true" /></button>
            </div>
            <div id="lst-carousel-dots" style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              {activeServices.map((sub, index) => (
                <button key={sub.id} type="button" aria-label={t('viewService') + ' · ' + portalServiceTitle(sub)}
                  onClick={() => { const el = carouselScrollerRef.current; if (!el) return; const card = el.querySelector('.lst-c-card') as HTMLElement | null; if (card) el.scrollTo({ left: index * (card.offsetWidth + 14), behavior: 'smooth' }); }}
                  style={{ width: 10, height: 10, minWidth: 10, padding: 0, borderRadius: '50%', border: 'none', background: '#B8863B', opacity: index === 0 ? 1 : 0.35, cursor: 'pointer' }} />
              ))}
            </div>
            </>}
            {selectedServicesToBook.length > 0 && (
              <button type="button" onClick={() => {
                const missing = selectedServicesToBook.find(item => item.sub.hasVariants && !!item.sub.variants?.length && !item.variant);
                if (missing) { alert(tf('requiredVariant', { service: bookingName(missing.sub) })); return; }
                const finishError = getInactiveServiceError(selectedServicesToBook) || getStylingError(selectedServicesToBook) || getTonerError(selectedServicesToBook); if (finishError) { alert(finishError); return; } setCurrentScreen('visualAgenda');
              }} style={{ background: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: 12, minHeight: '54px', padding: '16px', fontSize: '14px', fontWeight: 600, color: '#E4C687', cursor: 'pointer' }}>
                {t('reviewSelection')} ({selectedServicesToBook.length}) → {t('chooseDateTime')}
              </button>
            )}
          </>}
        </div>
        );
      })()}

      {/* FICHA DE SERVICIO */}
      {currentScreen === 'serviceDetail' && viewServiceDetail && (() => {
        const originalDetailSub = catalog.flatMap(category => category.subservices).find(service => service.id === viewServiceDetail.sub.id) || viewServiceDetail.sub;
        // Every service keeps its own configured variants, independently of add-ons.
        const detailSub = originalDetailSub;
        const detailDescription = serviceText(detailSub, 'description');
        const detailTitle = portalServiceTitle(detailSub);
        const detailNames = [detailSub.name, bookingName(detailSub)];
        const isViabilityTest = detailNames.some(name => /test.*viabilidad|viabilidad.*resistencia/i.test(name));
        const isVisagismStudy = detailNames.some(name => /estudio.*visagismo/i.test(name));
        let visibleDescription = detailDescription;
        if (isViabilityTest) {
          visibleDescription = detailDescription.replace(/[ \t]*(?:\r?\n[ \t]*)*Imagen de referencia[ \t]*:[ \t]*Peluquer[ií]a Yesbeauty\b(?:[ \t]*[·–-][ \t]*https?:\/\/\S+)?/gi, '').trim();
        } else if (isVisagismStudy) {
          visibleDescription = detailDescription.replace(/[ \t]*(?:\r?\n[ \t]*)*Imagen de referencia[ \t]*:[ \t]*Sal[oó]n CHRIS\b(?:[ \t]*[·–-][ \t]*https?:\/\/\S+)?/gi, '').trim();
        }
        const imageCredit = detailSub.imageCredit?.trim();
        const hideImageCredit = imageCredit && /^imagen de referencia\b/i.test(imageCredit) &&
          (isViabilityTest || isVisagismStudy);
        const detailImage = detailSub.imageUrl;
        const detailSelection = selectedServicesToBook.find(item => item.sub.id === detailSub.id);
        // lst-all-variants-compact-v1: one compact layout for standard catalog variants.
        const normalizeColorLength = (value:string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-–—]+/g,' ').replace(/\s+/g,' ').trim();
        const compactColorVariants = detailSub.variants?.length === 4 && (
          detailNames.some(name => /\bcolor(?:acion)?\s+integral\b/.test(normalizeColorLength(name))) ||
          ['color corto','color medio','color largo','color extra largo'].every(name => detailSub.variants?.some(variant => normalizeColorLength(variant.name) === name))
        );
        const compactVariantDescription = detailSub.variants?.find(variant=>variant.id===detailSelection?.variant?.id);
        const addonPending = addonError(selectedServicesToBook, catalog);
        const stylingPending = !!addonPending && selectedServicesToBook.some(item => {
          const owner = latestSub(item.sub);
          return owner.addonGroups?.some(group => group.mode === 'required' && (/peinad|styl[yi]ng/i.test(group.title) || catalog.some(category => category.subservices.some(service => service.active !== false && service.id !== owner.id && group.serviceIds.includes(service.id) && addonOptionIsStyling(service)))) &&
            !selectedServicesToBook.some(choice => {
              const service = latestSub(choice.sub);
              return service.id !== owner.id && group.serviceIds.includes(service.id) && service.active !== false &&
                (!service.hasVariants || !service.variants?.length || service.variants.some(variant => variant.id === choice.variant?.id));
            }));
        });
        return (
        <div className="lst-page" style={{ maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="lst-app-header">
            <button type="button" className="lst-btn-back" onClick={() => { setViewServiceDetail(null); setCurrentScreen('categoryScreen'); }} aria-label={t('backToCatalog')}><ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" /></button>
            <div style={{ textAlign: 'center' }}>
              <h2 className="lst-app-header-title">{bizConfig.name}</h2>
              <p className="lst-app-header-sub">{t('subtitle')}</p>
            </div>
            <span style={{ width: 40, display: 'block' }} aria-hidden="true" />
          </div>
          {detailImage
            ? <button type="button" style={{ display: 'block', width: '100%', padding: 0, border: 'none', background: 'none', cursor: 'zoom-in', position: 'relative' }} onClick={() => setLightboxImage(detailImage)} aria-label={serviceCardLabel(currentLang, 'imageEnlarge')}><img className="lst-card-media" style={{ height: 280, borderRadius: 14, objectPosition: `${viewServiceDetail.sub.imagePosition?.x ?? 50}% ${viewServiceDetail.sub.imagePosition?.y ?? 50}%` }} src={optimizedImageUrl(detailImage)} alt={serviceText(detailSub, 'name') || detailSub.name} />{viewServiceDetail.sub.imageIsAiPlaceholder && <span className="lst-ai-tag">{serviceCardLabel(currentLang, 'imageIllustrative')}</span>}</button>
            : <div className="studio-service-media studio-service-media-empty" style={{ height: 280, borderRadius: 14 }} aria-hidden="true"><span>LS</span><small>{bizConfig.name}</small></div>}
          <header style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="lst-detail-eyebrow">{categoryText(viewServiceDetail.cat)}</span>
            <h1 className="lst-detail-title">{detailTitle}</h1>
            {(serviceText(detailSub, 'name') || detailSub.name).trim() !== detailTitle.trim() && <p style={{ color: '#F0E6D2', fontSize: 14, lineHeight: 1.5, margin: '8px 0' }}>{serviceText(detailSub, 'name') || detailSub.name}</p>}
            {!!visibleDescription && <p className="lst-detail-desc">{visibleDescription}</p>}
            {imageCredit && !hideImageCredit && <p style={{ fontSize: 10, color: '#D6CBB8', lineHeight: 1.5 }}>{imageCredit}</p>}
          </header>
          {([
            { field: 'includesText', title: t('serviceIncludesTitle'), icon: Scissors },
            { field: 'achievedText', title: t('resultsLabel'), icon: Sparkles },
            { field: 'forWhomText', title: serviceCardLabel(currentLang, 'suitableFor'), icon: UserRoundSearch },
            { field: 'conditionsText', title: t('serviceConditionsTitle'), icon: Info },
          ] as const).map(({ field, title, icon: Icon }) => {
            const text = serviceText(detailSub, field).trim();
            if (!text) return null;
            return <section key={field} style={{ background: '#322A25', border: '1px solid rgba(255,248,238,0.08)', borderRadius: 12, padding: '14px 16px' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 500, color: '#E4C687', margin: '0 0 7px' }}><Icon size={17} aria-hidden="true" />{title}</h2>
              <p style={{ color: '#F0E6D2', fontSize: 13, lineHeight: 1.65, margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text}</p>
            </section>;
          })}
          {(detailSub.requiresAssessment || tonerLabel(detailSub) || stylingLabel(detailSub) || detailSub.showAlertBadge) && (
            <section className="studio-ficha-section">
              <h2>{t('serviceConditionsTitle')}</h2>
              {detailSub.requiresAssessment && <div className="studio-ficha-condition"><strong>{serviceCardLabel(currentLang, 'assessment')}</strong><span>{serviceCardLabel(currentLang, 'approval')}</span></div>}
              {tonerLabel(detailSub) && <div className="studio-ficha-condition"><strong>{serviceCardLabel(currentLang, 'toner')}</strong><span>{tonerLabel(detailSub)}</span></div>}
              {stylingLabel(detailSub) && <div className="studio-ficha-condition"><strong>{serviceCardLabel(currentLang, 'styling')}</strong><span>{stylingLabel(detailSub)}</span></div>}
              {detailSub.showAlertBadge && <div className="studio-ficha-condition"><strong>{serviceCardLabel(currentLang, 'notice')}</strong><span>{serviceText(detailSub, 'alertText') || serviceCardLabel(currentLang, 'addStyling')}</span></div>}
            </section>
          )}
          <div className="lst-price-box"><Info size={17} strokeWidth={1.7} aria-hidden="true" /> {portalShowsPrices ? clientPrice(detailSelection?.variant?.price || detailSub.price) + ' · ' : ''} {detailSelection?.variant?.duration || detailSub.duration}</div>
          {detailSub.hasVariants && detailSub.variants && detailSub.variants.length > 0 && (
            <section className="studio-ficha-section">
              <h2>{t('serviceOptionsTitle')}</h2>
              <HighlightOptions key={detailSub.id} service={detailSub} language={catalogLanguage} title={detailTitle} selected={detailSelection?.variant} onSelect={variant => setSelectedServicesToBook(previous => previous.some(item => item.sub.id === detailSub.id) ? previous.map(item => item.sub.id === detailSub.id ? { ...item, sub:detailSub, variant } : item) : [...previous, { sub: detailSub, variant }])}><div className="lst-all-variants-compact" style={{display:'grid',gridTemplateColumns:`repeat(${Math.max(1,Math.min(4,detailSub.variants.length))},minmax(0,1fr))`,gap:4,width:'100%',minWidth:0,alignItems:'stretch'}}>
                {detailSub.variants.map(variant => (
                  <button key={variant.id} type="button" aria-pressed={detailSelection?.variant?.id === variant.id}
                    onClick={() => setSelectedServicesToBook(previous => previous.some(item => item.sub.id === detailSub.id) ? previous.map(item => item.sub.id === detailSub.id ? { ...item, sub:detailSub, variant } : item) : [...previous, { sub: detailSub, variant }])}
                    className="lst-all-variant-compact"
                    aria-label={variantText(variant,detailSub) + ' · ' + variant.duration}
                    style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,width:'100%',minWidth:0,minHeight:52,boxSizing:'border-box',margin:0,padding:'6px 3px',border:'1.5px solid #C5A059',borderRadius:7,background:detailSelection?.variant?.id===variant.id?'#D6B16C':'#322A25',color:detailSelection?.variant?.id===variant.id?'#29231F':'#E4C687',fontSize:11,lineHeight:1.25,textAlign:'center',whiteSpace:'normal',overflowWrap:'anywhere',cursor:'pointer',boxShadow:detailSelection?.variant?.id===variant.id?'inset 0 0 0 1px #E4C687':'none'}}>
                    <strong style={{fontWeight:700,color:'inherit'}}>{compactColorVariants && catalogLanguage==='es' ? variantText(variant, detailSub).replace(/^Color\s+/i,'') : variantText(variant, detailSub)}</strong>
                    <span style={{color:'inherit',fontSize:11}}>{portalShowsPrices ? clientPrice(variant.price) + ' · ' : ''}{variant.duration}</span>
                  </button>
                ))}
              </div></HighlightOptions>
              {compactVariantDescription && variantText(compactVariantDescription,detailSub,'description') && <p style={{margin:'10px 0 0',fontSize:12,lineHeight:1.5,color:'#D6CBB8',overflowWrap:'anywhere'}}>{variantText(compactVariantDescription,detailSub,'description')}</p>}
            </section>
          )}
          {detailSelection && renderFinishChoices(selectedServicesToBook,undefined,detailSub.id)}
          {detailSelection ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {/* lst-selection-detail-clear-v1: current service and full booking selection are separate. */}
              <div style={{ background: '#322A25', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: 10, padding: '12px 14px', display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span aria-hidden="true" style={{ color: '#E4C687', fontSize: 17 }}>✓</span>
                  <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                    <strong style={{ display: 'block', color: '#E4C687', fontSize: 14 }}>{detailTitle}</strong>
                    {detailSelection.variant && <span style={{ display: 'block', color: '#FFF8EE', fontSize: 13, marginTop: 3 }}>{variantText(detailSelection.variant, detailSub)}</span>}
                    <span style={{ display: 'block', fontSize: 12, color: '#D6CBB8', marginTop: 3 }}>{detailSub.hasVariants && detailSub.variants?.length && !detailSelection.variant ? t('chooseOption') : (detailSelection.variant?.duration || detailSub.duration)}{portalShowsPrices && (!detailSub.hasVariants || !detailSub.variants?.length || detailSelection.variant) && <> · {clientPrice(detailSelection.variant?.price || detailSub.price)}</>}</span>
                  </div>
                  <button type="button" aria-label={t('remove') + ' ' + detailTitle} onClick={() => setSelectedServicesToBook(previous => previous.filter(item => item.sub.id !== detailSub.id))} style={{ background: 'none', border: 'none', color: '#D6CBB8', fontSize: 12, cursor: 'pointer', padding: '10px', minHeight: 44 }}>{t('remove')}</button>
                </div>
                <details key={detailSub.id} style={{ borderTop: '1px solid rgba(197,160,89,.25)', paddingTop: 6 }}>
                  <summary style={{ color: '#E4C687', fontSize: 13, cursor: 'pointer', padding: '10px 0', lineHeight: 1.4 }}>{catalogLanguage === 'es' ? 'Ver servicios seleccionados' : t('reviewSelection')} ({selectedServicesToBook.length.toLocaleString(portalLocale)})</summary>
                  <div style={{ display: 'grid', gap: 0 }}>
                    {selectedServicesToBook.map(item => {
                      const sub = latestSub(item.sub);
                      const name = portalServiceTitle(sub);
                      const variant = sub.variants?.find(option => option.id === item.variant?.id) || item.variant;
                      return <div key={sub.id} style={{ display: 'flex', gap: 8, alignItems: 'center', borderTop: '1px solid rgba(197,160,89,.16)', padding: '6px 0' }}>
                        <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', fontSize: 13, lineHeight: 1.5, color: '#FFF8EE' }}>
                          {name}{variant && <span style={{ display: 'block', color: '#E4C687' }}>{variantText(variant, sub)}</span>}
                          <span style={{ display: 'block', fontSize: 12, color: '#D6CBB8' }}>{sub.hasVariants && sub.variants?.length && !variant ? t('chooseOption') : (variant?.duration || sub.duration)}{portalShowsPrices && (!sub.hasVariants || !sub.variants?.length || variant) && <> · {clientPrice(variant?.price || sub.price)}</>}</span>
                        </div>
                        <button type="button" aria-label={t('remove') + ' ' + name} onClick={() => setSelectedServicesToBook(previous => previous.filter(selected => selected.sub.id !== sub.id))} style={{ minHeight: 44, padding: '8px', background: 'none', border: 0, color: '#E4C687', fontSize: 12, cursor: 'pointer' }}>{t('remove')}</button>
                      </div>;
                    })}
                  </div>
                </details>
              </div>
              {/* lst-completa-experiencia-v1: un único botón principal; acceso al catálogo conservado */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button type="button" onClick={() => { setViewServiceDetail(null); setCurrentScreen('catalogBooking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ background: 'none', border: 'none', color: '#E4C687', cursor: 'pointer', fontSize: 13, textDecoration: 'underline', textUnderlineOffset: 4, minHeight: 44, alignSelf: 'center', padding: '8px 12px' }}>{experienceCopy(catalogLanguage).catalog}</button>
                <button type="button" onClick={event => {
                  if (addonPending) {
                    const pending = event.currentTarget.closest('.lst-page')?.querySelector<HTMLElement>(
                      stylingPending ? '[data-addon-pending="styling"]' : '[data-addon-pending]'
                    );
                    if (pending) { pending.focus(); return; }
                    alert(addonPending);
                    return;
                  }
                  const missing = selectedServicesToBook.find(item => item.sub.hasVariants && !!item.sub.variants?.length && !item.variant);
                  if (missing) { alert(tf('requiredVariant', { service: portalServiceTitle(missing.sub) })); return; }
                  const finishError = getInactiveServiceError(selectedServicesToBook) || getStylingError(selectedServicesToBook) || getTonerError(selectedServicesToBook);
                  if (finishError) { alert(finishError); return; }
                  setCurrentScreen('visualAgenda');
                }} className={addonPending ? 'lst-cta-full lst-addon-pending-cta' : 'lst-cta-full'} style={{ flex: 1 }}>
                  {addonPending ? (stylingPending ? catalogUi('chooseStyling') : catalogUi('completeSelection')) : t('chooseDateTime')}
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => { if (detailSub.hasVariants && !!detailSub.variants?.length) { alert(tf('requiredVariant', { service: detailSub.name })); return; } setSelectedServicesToBook(previous => previous.some(item => item.sub.id === detailSub.id) ? previous : [...previous, { sub: detailSub, variant: null }]); }} className="lst-cta-full">{chooseServiceLabel} <ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></button>
          )}
        </div>
        );
      })()}

      {lightboxImage && (
        <div role="dialog" aria-modal="true" aria-label="Imagen ampliada del servicio" onClick={() => setLightboxImage(null)} style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(28, 22, 18, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', cursor: 'zoom-out' }}>
          <img src={optimizedImageUrl(lightboxImage)} alt="Imagen ampliada del servicio" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '12px', objectFit: 'contain' }} />
        </div>
      )}

      {/* AGENDA CLIENTAS · SEMANA Y HORAS DISPONIBLES */}
      {currentScreen === 'visualAgenda' && (
        <fieldset className="lst-mobile-reservation-form" disabled={visualBookingBusy} aria-busy={visualBookingBusy} style={{ margin: 0, minWidth: 0, maxWidth: '520px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {renderPendingPortalRecovery()}
          <button type="button" onClick={() => { setReservationPolicyChecked(saturdayNeedsAcceptance && acceptedSaturdayPolicy === saturdayPolicyKey); setReservationPolicyOpen(true); }} style={{ alignSelf: 'flex-end', color: '#E4C687', background: 'none', border: 'none', textDecoration: 'underline', padding: 10, minHeight: 44, cursor: 'pointer' }}>{t('bookingPolicies')}</button>
          <button type="button" onClick={() => setCurrentScreen('catalogBooking')} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#D8C29A', padding: '10px 0', cursor: 'pointer' }}>{t('backServices')}</button>
          <div><h2 style={{ fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.02em', color: '#FFF8EE', fontSize: '28px', fontWeight: 'normal', margin: '0 0 8px' }}>{t('chooseMoment')}</h2><p style={{ color: '#D6CBB8', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>{t('fullSlots')} · {getServiceDuration(selectedServicesToBook)} min.</p></div>
          {<section aria-label={t('bookingProfessional')} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ color: '#FFF8EE', fontSize: '15px', margin: 0 }}>{t('bookingProfessional')}</h3>
            <div aria-live="polite">
              {professionalsLoading && <p style={{ color: '#D6CBB8', fontSize: 13 }}>{t('bookingProfessionalLoading')}</p>}
              {professionalsError && <p role="alert" style={{ color: '#F5C7B8', fontSize: 13 }}>{professionalsError}</p>}
              {!professionalsLoading && !professionalsError && !activeEmployees.length && <p style={{ color: '#D6CBB8', fontSize: 13 }}>{t('bookingNoneAvailable')}</p>}
              {(professionalsError || (!professionalsLoading && !activeEmployees.length)) && <button type="button" className="studio-btn-ghost" onClick={() => setProfessionalsReload(value => value + 1)}>{t('portalRetry')}</button>}
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {activeEmployees.map(emp => (
                <button key={emp.id} type="button" aria-pressed={selectedProfessionalId === emp.id} onClick={() => setSelectedProfessionalId(prev => prev === emp.id ? null : emp.id)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 14px', background: selectedProfessionalId === emp.id ? '#C49A58' : '#322A25', color: selectedProfessionalId === emp.id ? '#29231F' : '#FFF8EE', border: '1px solid rgba(255,248,238,0.12)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', minHeight: '48px' }}>
                  {emp.photo ? <img src={optimizedImageUrl(emp.photo)} alt={emp.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} /> : <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#3E342C', display: 'grid', placeItems: 'center', fontSize: 14, color: '#E4C687' }}>{emp.name.charAt(0).toUpperCase()}</span>}
                  <span>{emp.name.trim()}</span>
                </button>
              ))}
              <button type="button" aria-pressed={selectedProfessionalId === null} onClick={() => setSelectedProfessionalId(null)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 14px', background: selectedProfessionalId === null ? '#C49A58' : '#322A25', color: selectedProfessionalId === null ? '#29231F' : '#FFF8EE', border: '1px solid rgba(255,248,238,0.12)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', minHeight: '48px' }}>
                <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#3E342C', display: 'grid', placeItems: 'center', fontSize: 13, color: '#E4C687' }}>—</span>
                <span>{t('bookingNoPreference')}</span>
              </button>
            </div>
          </section>}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <button type="button" aria-label={t('previousWeek')} onClick={() => { const day = new Date(bookingDate); day.setDate(day.getDate() - 7); choosePortalDate(day,false); }} style={{ padding: '12px', background: '#322A25', color: '#FFF8EE', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '8px', cursor: 'pointer' }}>←</button>
            <span style={{ color: '#FFF8EE', fontSize: '14px', textAlign: 'center' }}>{portalWeekStart.toLocaleDateString(portalLocale, { month: 'long', year: 'numeric' })}</span>
            <button type="button" aria-label={t('nextWeek')} onClick={() => { const day = new Date(bookingDate); day.setDate(day.getDate() + 7); choosePortalDate(day,false); }} style={{ padding: '12px', background: '#322A25', color: '#FFF8EE', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '8px', cursor: 'pointer' }}>→</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '5px' }}>
            {portalWeekDays.map(day => {
              const selected = formatDateKey(day) === formatDateKey(bookingDate);
              const available = portalAvailableTimes(day).length > 0;
              return <button type="button" key={formatDateKey(day)} aria-pressed={selected} onClick={() => choosePortalDate(day)} style={{ minHeight: '70px', padding: '8px 1px', backgroundColor: selected ? '#C49A58' : '#322A25', color: selected ? '#29231F' : '#FFF8EE', opacity: portalDateAllowed(day) ? 1 : 0.35, border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '9px', cursor: 'pointer' }}><span style={{ fontSize: '10px', display: 'block' }}>{day.toLocaleDateString(portalLocale, { weekday: 'short' })}</span><strong style={{ fontSize: '18px', display: 'block', margin: '5px 0' }}>{day.getDate()}</strong><span aria-label={portalIntervalReady(portalAvailability,availabilityToken,formatDateKey(day))?(available?t('slotsAvailable'):t('noSlots')):t('portalCheckingTimes')} style={{ fontSize: '10px' }}>{portalIntervalReady(portalAvailability,availabilityToken,formatDateKey(day))?(available?'●':'—'):'…'}</span></button>;
            })}
          </div>
          <label style={{ color: '#C9BCA9', fontSize: '13px' }}>{t('otherDate')}<input ref={portalDateInputRef} aria-label={t('otherDate')} type="date" value={formatDateKey(bookingDate)} onChange={e => { if (e.target.value) choosePortalDate(new Date(`${e.target.value}T12:00:00`)); }} style={{ display: 'block', marginTop: '8px', padding: '12px', backgroundColor: '#3E342C', color: '#FFF8EE', border: '1px solid rgba(255, 248, 238, 0.08)', borderRadius: '8px', boxSizing: 'border-box', width: '100%' }} /></label>
          <section><h3 style={{ color: '#FFF8EE', fontSize: '16px', margin: '0 0 16px' }}>{bookingDate.toLocaleDateString(portalLocale, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            <button type="button" className="studio-btn-ghost" onClick={()=>setAvailabilityReload(value=>value+1)} disabled={portalAvailability?.loading} style={{marginBottom:12}}>{t('portalRefreshTimes')}</button>
            {!availabilityReady ? <div role={portalAvailability?.error?'alert':'status'} style={{color:'#E4C687',fontSize:14,lineHeight:1.6}}>{portalAvailability?.error?localActionError(portalAvailability.error,'portalErrorAvailability',portalAvailability.errorKey):t('portalCheckingTimes')}{portalAvailability?.error&&<button type="button" onClick={()=>setAvailabilityReload(value=>value+1)} className="studio-btn-ghost">{t('portalRetry')}</button>}</div> : !portalTimes.length ? <p style={{ color: '#D6CBB8', fontSize: '14px', lineHeight: 1.6 }}>{t('noSlotsDay')}</p> : ['morning', 'afternoon'].map(period => {
              const times = portalTimes.filter(time => period === 'morning' ? Number(time.slice(0, 2)) < 14 : Number(time.slice(0, 2)) >= 14);
              return times.length ? <div key={period} style={{ marginBottom: '18px' }}><p style={{ color: '#C9BCA9', fontSize: '12px' }}>{t(period)}</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))', gap: '9px' }}>{times.map(time => <button type="button" key={time} aria-pressed={time === selectedVisualTime} onClick={() => { setSelectedVisualTime(time); if (window.matchMedia('(max-width: 640px)').matches) window.requestAnimationFrame(() => { const review=document.getElementById('lst-mobile-reservation-review'); if (!review) return; review.focus({preventScroll:true}); review.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }); }} style={{ minHeight: '48px', backgroundColor: time === selectedVisualTime ? '#C49A58' : '#322A25', color: time === selectedVisualTime ? '#29231F' : '#FFF8EE', border: '1px solid rgba(255, 248, 238, 0.12)', borderRadius: '8px', fontSize: '15px', cursor: 'pointer' }}>{time}</button>)}</div></div> : null;
            })}
            {availabilityReady && canShowSlotAlert &&
              <SlotAlertRequest key={formatDateKey(bookingDate)} day={formatDateKey(bookingDate)}
                allowRequest={!hasPortalTimes} t={t} locale={portalLocale}
                selection={selectedServicesToBook.map(({ sub, variant }) => ({
                  id: sub.id, variantId: variant?.id ?? null,
                  name: portalServiceTitle(latestSub(sub), true) + (variant ? ' · ' + variantText(variant, sub) : ''),
                }))} />}
          </section>
          {/* lst-mobile-experience-v2 · mejora móvil sin nuevas consultas */}
          {/* lst-reserva-intuitiva-v1 */}
          <div className="lst-booking-review lst-booking-simple" id="lst-mobile-reservation-review" tabIndex={-1} aria-label={t('bookingSimpleSummary')}>
            {(portalTimes.includes(selectedVisualTime) || (!!selectedVisualTime && visualBookingAttemptRef.current?.signature === visualBookingSignature())) && <>
              <h3 className="lst-review-title">{t('bookingSimpleTitle')}</h3>
              <section className="lst-review-card" aria-label={t('bookingSimpleSummary')}>
                <div className="lst-review-kicker">{t('bookingSimpleSummary')}</div>
                <ul className="lst-booking-review-services" aria-label={catalogUi('selection')}>
              {selectedServicesToBook.map(({ sub, variant }) => <li key={sub.id}>
                <strong>{portalServiceTitle(latestSub(sub), true)}</strong>
                {variant && <span> · {variantText(variant, sub)}</span>}
              </li>)}
            </ul>
                <div className="lst-review-date"><CalendarDays size={17} aria-hidden="true"/><span>{bookingDate.toLocaleDateString(portalLocale, { weekday:'long', day:'numeric', month:'long' })}</span></div>
                <div className="lst-review-date"><Clock3 size={17} aria-hidden="true"/><strong>{selectedVisualTime}</strong></div>
                {(() => { const totalSel = getSelectionTotal(selectedServicesToBook); if (!portalShowsPrices || totalSel.total <= 0) return null; return <p style={{ color: totalSel.orientative ? '#E4C687' : '#FFF8EE', fontSize: '13px', margin: 0 }}>{totalSel.orientative ? t('bookingEstimate') : t('bookingTotal')}: {new Intl.NumberFormat(portalLocale,{style:'currency',currency:'EUR'}).format(totalSel.total)}{totalSel.orientative ? ' · '+t('bookingConfirmInStudio') : ''}</p>; })()}
              </section>
              <details className="lst-booking-disclosure">
              <summary id="booking-client-note-title"><MessageCircle size={17} aria-hidden="true"/> <span>{t('bookingSimpleNote')} <small>{bookingClientNote ? `${bookingClientNote.length}/500` : t('bookingOptional')}</small></span><ChevronDown size={16} className="lst-review-chevron" aria-hidden="true"/></summary>
              <div style={{padding:'0 12px 12px'}}>
                <textarea id="booking-client-note" maxLength={500} rows={2} value={bookingClientNote} disabled={visualBookingBusy||!!visualBookingAttemptRef.current} onChange={event=>setBookingClientNote(event.target.value)} placeholder={t('bookingNotePlaceholder')} aria-labelledby="booking-client-note-title" aria-describedby={visualBookingAttemptRef.current ? 'booking-client-note-pending' : undefined} style={{display:'block',width:'100%',boxSizing:'border-box',padding:10,border:'1px solid #806340',borderRadius:6,background:'#29231F',color:'#FFF8EE',fontSize:16,resize:'vertical'}}/>
                {visualBookingAttemptRef.current && <small id="booking-client-note-pending" style={{display:'block',color:'#D6CBB8',lineHeight:1.5}}>{t('bookingNotePending')}</small>}
              </div>
            </details>
              <BookingVoucher bookingReview t={t} locale={portalLocale} selectedId={selectedVoucherId} onChange={setSelectedVoucherId} services={selectedServicesToBook} dateKey={formatDateKey(bookingDate)} promotionId={selectedPromotionId}/>
              <label className="lst-review-whatsapp">
                <input type="checkbox" checked={whatsappConsent} onChange={e => setWhatsappConsent(e.target.checked)} />
                <span><strong>{t('bookingSimpleWhatsApp')}</strong> <small>{t('bookingOptional')}</small><span className="lst-review-wa-detail">{t('bookingSimpleWhatsAppDetail')}</span></span>
              </label>
            </>}
            {renderPromotionSummary()}
            {visualBookingError && <p role="alert" style={{ color: '#FFC4B5', fontSize: 13, lineHeight: 1.5 }}>{visualBookingError}</p>}
{visualBookingBusy && <p role="status" style={{ color: '#E4C687', fontSize: 13 }}>{t('bookingSaving')}</p>}
            <button type="button" onClick={handleConfirmarCitaVisual} disabled={visualBookingBusy || (!portalTimes.includes(selectedVisualTime) && visualBookingAttemptRef.current?.signature !== visualBookingSignature())} style={{ width: '100%', minHeight: '54px', padding: '14px', backgroundColor: portalTimes.includes(selectedVisualTime) ? '#C49A58' : '#322A25', color: portalTimes.includes(selectedVisualTime) ? '#29231F' : '#C9BCA9', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer' }}>{visualBookingBusy ? t('bookingSaving') : visualBookingError && visualBookingAttemptRef.current?.signature === visualBookingSignature() ? t('bookingCheckRetry') : !selectedVisualTime ? t('chooseHour') : getApprovalReason(selectedServicesToBook, formatDateKey(bookingDate)) ? t('requestAppointment') : serviceDepositAmount(selectedServicesToBook, getServiceDuration(selectedServicesToBook)) > 0 ? t('continueBooking') : t('bookingSimpleConfirm')}</button>
          </div>
        </fieldset>
      )}

      {/* 2.3. PASAPORTE DE EXPERIENCIAS DE AUTOR */}
      {currentScreen === 'clientHistoryPage' && <ClientProfileCompact key={currentClientRecord?.serverId||'client-profile'} client={currentClientRecord} catalog={catalog} logoSrc={brandLogoSrc} t={t} locale={portalLocale} compactVisitText={compactVisitText} onBack={()=>setCurrentScreen('clientPortal')} showPrices={portalShowsPrices} onRepeat={draft=>{
            if(visualBookingBusy||pendingBookingBusy)return;
            if(studioApi.currentToken()!==draft.token||studioApi.storedRole()!=='client'||currentClientRecord?.serverId!==draft.clientId||studioApi.storedClientId()!==draft.clientId)return;
            if(portalSendMarker){window.alert('Antes de repetir la visita, comprueba la reserva pendiente en Mis citas.');return;}
            const config={...bizConfigRef.current,...draft.settings} as BusinessConfig;
            setBizConfig(config);bizConfigRef.current=config;setCatalog(draft.catalog);setRepeatPortalDraft(draft);
          }} onBook={()=>setCurrentScreen('catalogBooking')} onReserve={(voucher,serviceId)=>{
            setSelectedVoucherId(voucher.id);setSelectedPromotionId(null);setSelectedPromotionOrigin(null);
            const cat=serviceId?catalog.find(c=>c.subservices.some(s=>s.id===serviceId&&s.active!==false)):undefined;
            const sub=cat?.subservices.find(s=>s.id===serviceId&&s.active!==false);
            if(cat&&sub){setViewServiceDetail({cat,sub});setCurrentScreen('serviceDetail');}
            else{setViewServiceDetail(null);setCurrentScreen('catalogBooking');}
            window.scrollTo({top:0,behavior:'smooth'});
          }}/>}

      {/* 3. INTRANET ADMIN LOGIN */}
      {currentScreen === 'adminLogin' && (
        <main style={{ maxWidth: '460px', width: '100%', padding: '50px 24px 30px', boxSizing: 'border-box', textAlign: 'center' }}>
          <style>{`
            .studio-admin-access-input:focus { border-bottom-color: #E4C687 !important; outline: none; }
            .studio-admin-access-button:focus-visible { outline: 2px solid #E4C687; outline-offset: 4px; }
            .studio-admin-access-button:hover { background: #CFA765 !important; }
            @media (max-width: 600px) { .studio-admin-access-logo { width: 170px !important; } }
          `}</style>
          <img className="studio-admin-access-logo" src={optimizedImageUrl(brandLogoSrc)} onError={fallbackBrandLogo} decoding="async" alt="L’A · Hair Experience" style={{ width: '190px', height: 'auto', display: 'block', margin: '0 auto 22px', mixBlendMode: 'screen' }} />
          <h1 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '32px', fontWeight: 'normal', margin: '0 0 10px' }}>360studio</h1>
          <p style={{ color: '#D8C29A', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '3px', lineHeight: 1.6, margin: '0 0 36px' }}>Intranet privada · L’Studio Ana</p>
          <form onSubmit={handleAdminLoginSubmit} style={{ maxWidth: '280px', margin: '0 auto' }}>
            <label htmlFor="studio-admin-access-pin" style={{ color: '#D6CBB8', fontSize: '13px', display: 'block', marginBottom: '10px' }}>Introduce tu PIN maestro</label>
            <input className="studio-admin-access-input" id="studio-admin-access-pin" type="password" inputMode="numeric" pattern="[0-9]{4}" autoComplete="off" required value={adminPin} onChange={event => { setAdminPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 4)); setAdminError(false); setAdminLoginMessage(''); }} maxLength={4} aria-invalid={adminError} aria-describedby={adminError ? 'studio-admin-access-error' : undefined} style={{ width: '100%', boxSizing: 'border-box', height: '64px', background: 'rgba(255, 248, 238, 0.05)', border: '1px solid ' + (adminError ? '#E8A49B' : 'rgba(228, 198, 135, 0.55)'), borderRadius: '10px', color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", textAlign: 'center', fontSize: '30px', letterSpacing: '18px', padding: '8px 0 8px 18px' }} />
            {adminError && <p id="studio-admin-access-error" role="alert" style={{ color: '#F2B8AC', fontSize: '13px', margin: '12px 0 0' }}>{adminLoginMessage || 'No se pudo completar el acceso.'}</p>}
            <button className="studio-admin-access-button" type="submit" disabled={adminPin.length !== 4 || adminLoginBusy} style={{ width: '100%', minHeight: '48px', background: '#C49A58', color: '#29231F', border: 'none', borderRadius: '10px', padding: '14px', marginTop: '24px', fontSize: '14px', fontWeight: 600, letterSpacing: '1px', cursor: 'pointer', opacity: adminPin.length === 4 ? 1 : 0.45 }}>{adminLoginBusy ? 'Verificando…' : 'Acceder'}</button>
          </form>
          <div style={{ width: '34px', height: '1px', background: 'rgba(212, 175, 55, 0.5)', margin: '30px auto 16px' }} />
          <button type="button" onClick={() => { setAdminPin(''); setAdminError(false); setCurrentScreen('clientPin'); }} style={{ background: 'none', border: 'none', color: '#D8C29A', fontSize: '12px', padding: '12px', minHeight: '44px', cursor: 'pointer' }}>Volver al portal</button>
        </main>
      )}

      {/* 4. PANEL DE ADMINISTRACIÓN */}
      {currentScreen === 'adminPanel' && liveHeaderStatus}
      {currentScreen === 'adminPanel' && <React.Suspense fallback={<div role="status" style={{padding:32,color:'#E4C687',textAlign:'center'}}>Cargando la intranet…</div>}><LazyAdminPanelView liveHeaderStatus={liveHeaderStatus} onlineBookingAlerts={onlineBookingAlerts} clientForAppointment={clientForAppointment} onStartClientAppointment={startClientAppointment} onCancelClientAppointment={() => setClientForAppointment(null)} onLogout={handleLogout} onPromotionsSaved={syncFromServer} bookingName={bookingName} appointmentServiceNames={appointmentServiceNames} compactVisitText={compactVisitText} AGENDA_SWATCHES={AGENDA_SWATCHES} DEFAULT_BRAND_LOGO={DEFAULT_BRAND_LOGO} DEFAULT_HEADER_LOGO={DEFAULT_HEADER_LOGO} FINISH_COPY={FINISH_COPY} TRANSLATIONS={TRANSLATIONS} activeEmployees={activeEmployees} adminCatalogSearch={adminCatalogSearch} adminCatalogStatus={adminCatalogStatus} adminTab={adminTab} agendaExpanded={agendaExpanded} agendaDensity={agendaDensity} setAgendaDensity={setAgendaDensity} setAgendaFitRow={setAgendaFitRow} agendaLayoutRef={agendaLayoutRef} agendaSwatch={agendaSwatch} agendaViewMode={agendaViewMode} anioMini={anioMini} appointmentSearch={appointmentSearch} appointmentSearchQuery={appointmentSearchQuery} appointmentSearchResults={appointmentSearchResults} appointments={appointments} attemptClock={attemptClock} bizConfig={bizConfig} bookingAttempts={bookingAttempts} busquedaCliente={busquedaCliente} cambiarMesMiniCal={cambiarMesMiniCal} catalog={catalog} catalogEditorId={catalogEditorId} catalogEditorTab={catalogEditorTab} catalogHasChanges={catalogHasChanges} catalogSavedMsg={catalogSavedMsg} catalogTranslationLang={catalogTranslationLang} clientStatusBusy={clientStatusBusy} clientStatusError={clientStatusError} clientStatusFilter={clientStatusFilter} clientsPageCount={clientsPageCount} configHasPendingChanges={configHasPendingChanges} configSubTab={configSubTab} crmPeriod={crmPeriod} crmView={crmView} dashboardEnd={dashboardEnd} dashboardStart={dashboardStart} demandEnd={demandEnd} demandFilter={demandFilter} demandStart={demandStart} detractorReplies={detractorReplies} diaSeleccionadoObj={diaSeleccionadoObj} diasRejillaMini={diasRejillaMini} effectiveClientsPage={effectiveClientsPage} emailConfigStatus={emailConfigStatus} employeePhotoBusy={employeePhotoBusy} enableDoubleBooking={enableDoubleBooking} enableOutOfHours={enableOutOfHours} expandedCategories={expandedCategories} expandedClientId={expandedClientId} fallbackHeaderLogo={fallbackHeaderLogo} fechaSeleccionada={fechaSeleccionada} feedbackList={feedbackList} feedbackRatingFilter={feedbackRatingFilter} feedbackStatusBusy={feedbackStatusBusy} filteredClientRows={filteredClientRows} formatDateKey={formatDateKey} googleCalendarConnected={googleCalendarConnected} googleCalendarSyncActive={googleCalendarSyncActive} handleAddCategorySubmit={handleAddCategorySubmit} handleAddSubserviceSubmit={handleAddSubserviceSubmit} handleAddVariant={handleAddVariant} handleCategoryPhotoDelete={handleCategoryPhotoDelete} handleCategoryPhotoSelect={handleCategoryPhotoSelect} handleCellClick={handleCellClick} handleClientStatus={handleClientStatus} handleDeleteClient={handleDeleteClient} handleDeleteCategory={handleDeleteCategory} handleDeleteSubservice={handleDeleteSubservice} handleDeleteVariant={handleDeleteVariant} handleFeedbackResolution={handleFeedbackResolution} onSaveClientNotes={saveClientNotes} handleGuardarNuevoCliente={handleGuardarNuevoCliente} handleMoveCategory={handleMoveCategory} handleSaveCatalogMaster={handleSaveCatalogMaster} handleSaveSection={handleSaveSection} handleServicePhotoDelete={handleServicePhotoDelete} handleServicePhotoSelect={handleServicePhotoSelect} handleToggleVariants={handleToggleVariants} handleUpdateCategoryCode={handleUpdateCategoryCode} handleUpdateCategoryTitle={handleUpdateCategoryTitle} headerLogoSrc={headerLogoSrc} holidaysList={holidaysList} hoursList={hoursList} isActiveAppointment={isActiveAppointment} isAddingCategory={isAddingCategory} isAddingClient={isAddingClient} isAddingSub={isAddingSub} isDateBlockedByHoliday={isDateBlockedByHoliday} isFinish={isFinish} isTimeSlotOccupied={isTimeSlotOccupied} listaClientes={listaClientes} logoUploadBusy={logoUploadBusy} logoUploadMessage={logoUploadMessage} lostDemandsList={lostDemandsList} mailboxError={mailboxError} mailboxFilter={mailboxFilter} mesMini={mesMini} newCatCode={newCatCode} newCatTitle={newCatTitle} newHolidayEnd={newHolidayEnd} newHolidayReason={newHolidayReason} newHolidayStart={newHolidayStart} newHolidayType={newHolidayType} newSubAchieved={newSubAchieved} newSubAlertBadge={newSubAlertBadge} newSubAlertText={newSubAlertText} newSubDesc={newSubDesc} newSubDur={newSubDur} newSubIncludes={newSubIncludes} newSubName={newSubName} newSubPrice={newSubPrice} newSubPriceType={newSubPriceType} newVariantDuration={newVariantDuration} newVariantName={newVariantName} newVariantPrice={newVariantPrice} nombresMeses={nombresMeses} normalizeCatalogSearch={normalizeCatalogSearch} normalizeEmail={normalizeEmail} novoApellidos={novoApellidos} novoDiagnostico={novoDiagnostico} novoEmail={novoEmail} novoEmailMode={novoEmailMode} novoTitularId={novoTitularId} novoParentesco={novoParentesco} novoNacimiento={novoNacimiento} novoNombre={novoNombre} novoPin={novoPin} novoTelefono={novoTelefono} openPassportEditor={openPassportEditor} opportunityPage={opportunityPage} opportunitySearch={opportunitySearch} opportunityStatus={opportunityStatus} photoUploadBusy={photoUploadBusy} renderAgendaLinks={renderAgendaLinks} renderDurationAgenda={renderDurationAgenda} returnToAppointmentId={returnToAppointmentId} saveErrorMsg={saveErrorMsg} saveState={saveState} savedMsg={savedMsg} semanaActual={semanaActual} setAdminCatalogSearch={setAdminCatalogSearch} setAdminCatalogStatus={setAdminCatalogStatus} setAdminTab={setAdminTab} setAgendaExpanded={setAgendaExpanded} setAgendaSidePanel={setAgendaSidePanel} setAgendaSwatch={setAgendaSwatch} setAgendaViewMode={setAgendaViewMode} setAppointmentSearch={setAppointmentSearch} setBookingAttempts={setBookingAttempts} setBusquedaCliente={setBusquedaCliente} setCatalog={setCatalog} setCatalogEditorId={setCatalogEditorId} setCatalogEditorTab={setCatalogEditorTab} setCatalogTranslationLang={setCatalogTranslationLang} setClientDetailsDraft={setClientDetailsDraft} setClientStatusFilter={setClientStatusFilter} setClientsPage={setClientsPage} setConfigSubTab={setConfigSubTab} setCrmPeriod={setCrmPeriod} setCrmView={setCrmView} setCurrentScreen={next => setCurrentScreen(previous => typeof next === 'function' ? next(previous === 'clientVouchersPage' ? 'clientPortal' : previous) : next)} setDashboardEnd={setDashboardEnd} setDashboardStart={setDashboardStart} setDemandEnd={setDemandEnd} setDemandFilter={setDemandFilter} setDemandStart={setDemandStart} setDetractorReplies={setDetractorReplies} setEnableDoubleBooking={setEnableDoubleBooking} setEnableOutOfHours={setEnableOutOfHours} setExpandedCategories={setExpandedCategories} setExpandedClientId={setExpandedClientId} setFechaSeleccionada={setFechaSeleccionada} setFeedbackRatingFilter={setFeedbackRatingFilter} setGoogleCalendarConnected={setGoogleCalendarConnected} setGoogleCalendarSyncActive={setGoogleCalendarSyncActive} setHolidaysList={setHolidaysList} setIsAddingCategory={setIsAddingCategory} setIsAddingClient={setIsAddingClient} setIsAddingSub={setIsAddingSub} setLogoUploadMessage={setLogoUploadMessage} setLostDemandsList={setLostDemandsList} setMailboxFilter={setMailboxFilter} setMesNavegacion={setMesNavegacion} setModalServices={setModalServices} setNewCatCode={setNewCatCode} setNewCatTitle={setNewCatTitle} setNewHolidayEnd={setNewHolidayEnd} setNewHolidayReason={setNewHolidayReason} setNewHolidayStart={setNewHolidayStart} setNewHolidayType={setNewHolidayType} setNewSubAchieved={setNewSubAchieved} setNewSubAlertBadge={setNewSubAlertBadge} setNewSubAlertText={setNewSubAlertText} setNewSubDesc={setNewSubDesc} setNewSubDur={setNewSubDur} setNewSubIncludes={setNewSubIncludes} setNewSubName={setNewSubName} setNewSubPrice={setNewSubPrice} setNewSubPriceType={setNewSubPriceType} setNewVariantDuration={setNewVariantDuration} setNewVariantName={setNewVariantName} setNewVariantPrice={setNewVariantPrice} setNovoApellidos={setNovoApellidos} setNovoDiagnostico={setNovoDiagnostico} setNovoEmail={setNovoEmail} setNovoEmailMode={setNovoEmailMode} setNovoTitularId={setNovoTitularId} setNovoParentesco={setNovoParentesco} setNovoNacimiento={setNovoNacimiento} setNovoNombre={setNovoNombre} setNovoPin={setNovoPin} setNovoTelefono={setNovoTelefono} setOpportunityPage={setOpportunityPage} setOpportunitySearch={setOpportunitySearch} setOpportunityStatus={setOpportunityStatus} setPendingPanelFilter={setPendingPanelFilter} setPreviewServiceId={setPreviewServiceId} setPreviewVariantId={setPreviewVariantId} setReturnToAppointmentId={setReturnToAppointmentId} setSelectedServicesToBook={setSelectedServicesToBook} setTempConfig={setTempConfig} setViewApptModal={setViewApptModal} t={t} tempConfig={tempConfig} timeBlocks={timeBlocks} trafficEvents={trafficEvents} translationLanguagePicker={translationLanguagePicker} updateEmployee={updateEmployee} updateServiceTranslation={updateServiceTranslation} updateSubserviceField={updateSubserviceField} uploadEmployeePhoto={uploadEmployeePhoto} uploadStudioLogo={uploadStudioLogo} visibleClientRows={visibleClientRows} whatsappConfigStatus={whatsappConfigStatus} workingRanges={workingRanges} /></React.Suspense>}

      {staffCanManageAppointments && appointmentToCharge?.serverId && <React.Suspense fallback={<p role="status">Abriendo caja…</p>}>
        <LazyAppointmentCashDialog key={appointmentToCharge.serverId}
          quickServices={cashQuickServices(catalog, [], bookingName, formatDateKey(new Date()))}
          clientName={appointmentToCharge.clientName}
          onClose={() => setAppointmentToCharge(null)}
          onOpenCash={() => {
            setAppointmentToCharge(null);
            setViewApptModal(null);
            setAgendaExpanded(false);
            setAdminTab('cash');
          }}
          onReturnToAgenda={() => {
            setAppointmentToCharge(null);
            setViewApptModal(null);
            setAgendaExpanded(false);
            setAdminTab('agenda');
          }}
          appointment={{
            id: appointmentToCharge.serverId,
            description: (appointmentServiceNames(appointmentToCharge) || 'Servicio de salón').slice(0, 200),
            finalCents: appointmentCashPrice(appointmentToCharge),
            services: (appointmentToCharge.services || []).map(item => {
              const promotion = appointmentToCharge.promotion?.serviceId === item.sub.id ? appointmentToCharge.promotion : null;
              const amount = promotion ? promotion.finalAmount : exactPrice(item.variant?.price ?? item.sub.price);
              return {
                label: bookingName(item.sub) + (item.variant?.name ? ' · ' + item.variant.name : ''),
                amountCents: amount === null || (!promotion && item.sub.priceType && item.sub.priceType !== 'fijo') ? null : Math.round(amount * 100),
                referenceCents: amount === null ? null : Math.round(amount * 100),
                priceLabel: promotion ? 'Precio promocional' : item.sub.priceType === 'desde' ? 'Desde' : item.sub.priceType === 'aprox' ? 'Aproximado' : item.sub.priceType === 'consultar' ? 'Consultar' : 'Precio',
              };
            }),
            depositCents: appointmentToCharge.advancePayment?.status === 'confirmed' ? Math.round(appointmentToCharge.advancePayment.amount * 100) : 0,
            giftApplied: appointmentToCharge.voucher?.kind === 'gift' &&
              (appointmentToCharge.voucher.state === 'held' || appointmentToCharge.voucher.state === 'consumed'),
            giftCard: !appointmentToCharge.completedAt && isActiveAppointment(appointmentToCharge) && appointmentToCharge.clientId
              ? { clientId: appointmentToCharge.clientId, saved: () => refreshAppointmentAfterVoucher(appointmentToCharge.serverId!) }
              : undefined,
            voucherCents: appointmentToCharge.voucher?.state === 'held' || appointmentToCharge.voucher?.state === 'consumed' ? appointmentToCharge.voucher.amountCents : 0,
            hasUnknownVoucher: !!appointmentToCharge.voucherId && ((!appointmentToCharge.voucher?.state ||
              (appointmentToCharge.voucher.state !== 'released' && !Number.isSafeInteger(appointmentToCharge.voucher.amountCents)))),
            unavailable: !isActiveAppointment(appointmentToCharge) || appointmentToCharge.advancePayment?.status === 'pending' ||
              appointmentToCharge.saturdayApproval?.status === 'pending' || appointmentToCharge.saturdayApproval?.status === 'rejected',
          }} />
      </React.Suspense>}
      {catalogEditorId && currentScreen === 'adminPanel' && adminTab === 'catalog' && <div onClick={() => setCatalogEditorId(null)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 1700 }} />}
      {registeredAppointment && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', display: 'grid', placeItems: 'center', padding: '16px', zIndex: 3000 }}>
        <div role="dialog" aria-modal="true" aria-labelledby="appointment-registered-title" style={{ width: '100%', maxWidth: '440px', boxSizing: 'border-box',
          background: '#322A25', border: '1px solid rgba(228, 198, 135, 0.45)', borderRadius: '14px', padding: '26px', color: '#FFF8EE' }}>
          {/* lst-booking-confirmation-clear-v1 */}<h3 id="appointment-registered-title" style={{ margin: '0 0 14px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '26px', fontWeight: 'normal', color: '#E4C687' }}>{registeredAppointment.saturdayApproval?.status==='pending'?'Solicitud recibida':registeredAppointment.advancePayment?.status==='pending'?'Reserva pendiente de pago':'Cita confirmada'}</h3>
          <p style={{ lineHeight: 1.7 }}>{registeredAppointment.clientName}<br />
            {registeredAppointment.dateKey.split('-').reverse().join('/')} · {registeredAppointment.time}</p>
          <p style={{ color: '#D6CBB8', lineHeight: 1.6, fontSize: '13px' }}>{appointmentServiceNames(registeredAppointment)}</p>
          <p style={{ color: '#E4C687', lineHeight: 1.6 }}>{registeredAppointment.saturdayApproval?.status === 'pending'
            ? 'Tu solicitud está registrada. La cita queda pendiente de la confirmación de Ana.'
            : registeredAppointment.advancePayment?.status === 'pending'
            ? 'Tu solicitud está registrada. La cita queda pendiente de comprobar la reserva anticipada por Bizum.'
            : 'Tu cita ya está en la agenda. Puedes consultarla en Mis citas.'}</p>
          {currentScreen!=='adminPanel'&&registeredAppointment.saturdayApproval?.status!=='pending'&&registeredAppointment.advancePayment?.status==='pending'&&<div style={{border:'1px solid #B98A3E',borderRadius:8,padding:12,marginTop:12,lineHeight:1.55}}>
            <strong style={{color:'#E4C687'}}>{tf('bookingPayBizum',{amount:new Intl.NumberFormat(portalLocale,{style:'currency',currency:'EUR'}).format(registeredAppointment.advancePayment.amount),phone:bizConfig.bizumNumber})}</strong>
            <p style={{margin:'8px 0'}}>{t('paymentConceptHelp')}</p><div dir="ltr" style={{overflowWrap:'anywhere'}}>{advancePaymentConcept(registeredAppointment)}</div>
            <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(advancePaymentConcept(registeredAppointment));alert(t('copiedConcept'));}catch{alert(t('copyFailed'));}}} style={{padding:8,marginTop:8}}>{t('copyConcept')}</button>
            <p style={{marginBottom:0,color:'#D6CBB8'}}>{t('paymentPendingExplanation')}</p>
          </div>}
          {currentScreen==='adminPanel'&&(<p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6 }}>WhatsApp no se envía automáticamente. El botón abre un mensaje preparado; debes pulsar «Enviar» en WhatsApp.</p>) }
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
            {currentScreen!=='adminPanel'&&<button type="button" onClick={()=>{setViewApptModal(registeredAppointment);setRegisteredAppointment(null);setCurrentScreen('myAppointmentsPage');}} style={{minHeight:44,padding:'12px 16px',background:'#C49A58',color:'#29231F',border:'1px solid #C49A58',borderRadius:7,fontWeight:600,cursor:'pointer'}}>Ver mi cita</button>}{currentScreen==='adminPanel'&&(<button type="button" onClick={() => {
              const admin = currentScreen === 'adminPanel';
              const rawPhone = admin ? registeredAppointment.phone : (bizConfig.studioWhatsapp || bizConfig.phone);
              const phone = phoneDigits(rawPhone);
              if (!phone) { alert('Revisa el teléfono antes de abrir WhatsApp.'); return; }
              const date = registeredAppointment.dateKey.split('-').reverse().join('/');
              const pending = registeredAppointment.saturdayApproval?.status === 'pending' || registeredAppointment.advancePayment?.status === 'pending';
              const text = admin
                ? 'Hola ' + registeredAppointment.clientName + '. Hemos registrado tu ' + (pending ? 'solicitud de cita' : 'cita') +
                  ' en L’Studio Ana para el ' + date + ' a las ' + registeredAppointment.time + '. ' +
                  (registeredAppointment.saturdayApproval?.status === 'pending' ? 'Está pendiente de la confirmación de Ana.' :
                    registeredAppointment.advancePayment?.status === 'pending' ? 'Está pendiente de comprobar tu reserva anticipada por Bizum.' : '¡Te esperamos!')
                : 'Hola Ana, soy ' + registeredAppointment.clientName + '. He registrado una solicitud para el ' + date +
                  ' a las ' + registeredAppointment.time + '. Servicios: ' + hideServicePriceText(getAppointmentServiceNames(registeredAppointment, catalog)) +
                  '. ¿Puedes revisar mi reserva?';
              window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
            }} style={{ padding: '12px', background: '#8FC98F', color: '#2C5538', border: '1px solid #3E6B47', borderRadius: '7px', cursor: 'pointer' }}>
              {currentScreen === 'adminPanel' ? 'Abrir WhatsApp de la persona' : 'Enviar solicitud a Ana por WhatsApp'}
            </button>)}
            <button autoFocus type="button" onClick={() => setRegisteredAppointment(null)} style={{minHeight:44,padding:'12px 16px',background:'transparent',color:'#E4C687',border:'1px solid #947749',borderRadius:7,cursor:'pointer'}}>Entendido</button>
          </div>
        </div>
      </div>}

      {previewService && (() => {
        const variant = previewService.hasVariants ? previewService.variants?.find(item => item.id === previewVariantId) : undefined;
        const category = catalog.find(item => item.subservices.some(service => service.id === previewService.id));
        const tags = [previewService.requiresAssessment ? 'Valoración previa' : '', stylingLabel(previewService), tonerLabel(previewService)].filter(Boolean);
        return <div onClick={() => setPreviewServiceId(null)} onKeyDown={event => { if (event.key === 'Escape') setPreviewServiceId(null); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', backdropFilter: 'blur(5px)',
            display: 'grid', placeItems: 'center', padding: '16px', zIndex: 2200 }}>
          <article role="dialog" aria-modal="true" aria-labelledby="catalog-preview-title" onClick={event => event.stopPropagation()}
            style={{ width: '100%', maxWidth: '590px', maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box',
              background: '#322A25', color: '#FFF8EE', border: '1px solid rgba(228, 198, 135, 0.45)', borderRadius: '16px', boxShadow: '0 20px 60px rgba(60, 50, 40, 0.12)' }}>
            <div style={{ position: 'sticky', top: 0, zIndex: 2, padding: '14px 22px', background: '#322A25',
              borderBottom: '1px solid rgba(255, 248, 238, 0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#D6CBB8', fontSize: '11px', letterSpacing: '1px' }}>VISTA PREVIA · CATÁLOGO</span>
              <button autoFocus type="button" onClick={() => setPreviewServiceId(null)} aria-label="Cerrar vista previa"
                style={{ minHeight: '40px', padding: '9px 12px', background: '#3E342C', color: '#D6CBB8',
                  border: '1px solid #3A312A', borderRadius: '7px', fontSize: '12px', cursor: 'pointer' }}>Cerrar ×</button>
            </div>
            <div style={{ padding: '20px' }}>
              <p style={{ color: '#E4C687', fontSize: '10px', letterSpacing: '2px', margin: '0 0 12px', lineHeight: 1.7 }}>L’STUDIO ANA · {category?.title || 'HAIR EXPERIENCE'}</p>
              <h2 id="catalog-preview-title" style={{ fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', fontSize: '22px', lineHeight: 1.2,
                margin: '0 0 18px', overflowWrap: 'anywhere' }}>{previewService.name}</h2>
              {previewService.active === false && <p style={{ color: '#E4C687', fontSize: '12px' }}>Servicio desactivado · Oculto para nuevas reservas</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '16px', paddingBottom: '20px', borderBottom: '1px solid rgba(255, 248, 238, 0.16)' }}>
                <strong style={{ color: '#E4C687', fontSize: '18px', fontWeight: 'normal' }}>{variant?.price || previewService.price}</strong>
                <span style={{ color: '#D6CBB8', fontSize: '12px' }}>{variant?.duration || previewService.duration}</span>
                {variant && <span style={{ color: '#D6CBB8', fontSize: '12px' }}>{variant.name}</span>}
              </div>
              {previewService.description && <p style={{ color: '#D6CBB8', fontSize: '13px', lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: '22px 0' }}>{previewService.description}</p>}
              {!!tags.length && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', margin: '18px 0' }}>
                {tags.map(tag => <span key={tag} style={{ fontSize: '11px', color: '#E4C687', padding: '7px 10px', border: '1px solid #C5A059', borderRadius: '20px', lineHeight: 1.4 }}>{tag}</span>)}
              </div>}
              {previewService.showAlertBadge && previewService.alertText && <p style={{ fontSize: '13px', lineHeight: 1.7, padding: '12px 14px',
                borderLeft: '2px solid #C99E52', background: '#3E342C', color: '#FFF8EE', margin: '18px 0', whiteSpace: 'pre-wrap' }}>{previewService.alertText}</p>}
              {previewService.hasVariants && !!previewService.variants?.length && <section style={{ margin: '25px 0' }}>
                <h3 style={{ fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '16px', fontWeight: 'normal', margin: '0 0 12px' }}>Elige tu opción</h3>
                <HighlightOptions key={previewService.id} service={previewService} selected={previewService.variants?.find(item=>item.id===previewVariantId)} onSelect={item=>setPreviewVariantId(item.id)}><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '9px' }}>
                  {previewService.variants.map(item => <button key={item.id} type="button" aria-pressed={item.id === previewVariantId}
                    onClick={() => setPreviewVariantId(item.id)} style={{ textAlign: 'left', padding: '14px', borderRadius: '9px', cursor: 'pointer',
                      background: item.id === previewVariantId ? '#3E342C' : '#322A25', color: '#FFF8EE',
                      border: item.id === previewVariantId ? '1px solid #8F6D24' : '1px solid rgba(255, 248, 238, 0.18)' }}>
                    <strong style={{ display: 'block', color: '#E4C687', fontSize: '13px' }}>{item.name}</strong>
                    {item.description && <span style={{ display: 'block', color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, marginTop: '8px' }}>{item.description}</span>}
                    <span style={{ display: 'block', fontSize: '13px', marginTop: '13px' }}>{item.price}</span>
                    <span style={{ display: 'block', fontSize: '12px', color: '#D6CBB8', marginTop: '5px' }}>{item.duration}</span>
                  </button>)}
                </div></HighlightOptions>
              </section>}
              {([{ title: '¿Qué incluye?', text: previewService.includesText }, { title: '¿Qué te llevas?', text: previewService.achievedText }, { title: '¿Es para ti?', text: previewService.forWhomText }, { title: 'Condiciones del servicio', text: previewService.conditionsText }]
                .filter(section => !!section.text?.trim()).map(section => <section key={section.title} style={{ borderTop: '1px solid #C5A059', paddingTop: '20px', marginTop: '22px' }}>
                  <h3 style={{ color: '#E4C687', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '16px', fontWeight: 'normal', margin: '0 0 10px' }}>{section.title}</h3>
                  <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: 0, overflowWrap: 'anywhere' }}>{section.text}</p>
                </section>))}
              <footer style={{ marginTop: '26px', borderTop: '1px solid #C5A059', paddingTop: '16px', color: '#D6CBB8', fontSize: '11px', lineHeight: 1.7 }}>
                Esta vista permite revisar el servicio y sus opciones sin crear una cita. Guarda el catálogo para conservar los cambios.
              </footer>
            </div>
          </article>
        </div>;
      })()}
      {clientDetailsDraft && currentScreen === 'adminPanel' && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', display: 'grid', placeItems: 'center', zIndex: 2450, padding: '16px' }}>
        <form role="dialog" aria-modal="true" aria-labelledby="client-details-title" onSubmit={saveClientDetails}
          style={{ background: '#322A25', border: '1px solid #C5A059', borderRadius: '12px', padding: '22px',
            width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box' }}>
          <h3 id="client-details-title" style={{ color: '#E4C687' }}>Datos y acceso · {clientDetailsDraft.nombre}</h3>
          {(['nombre', 'apellidos', 'telefono', 'email', 'pinAcceso', 'fechaNacimiento'] as const).map(field => <label key={field} style={{ display: 'block', color: '#D6CBB8', fontSize: '13px', marginBottom: '12px' }}>
            {({ nombre: 'Nombre', apellidos: 'Apellidos', telefono: 'Teléfono', email: 'Email', pinAcceso: 'PIN de acceso · 4 números', fechaNacimiento: 'Fecha de nacimiento' })[field]}
            {field === 'telefono' ? <PhoneField value={clientDetailsDraft.telefono} onChange={telefono => setClientDetailsDraft({ ...clientDetailsDraft, telefono })} /> : <input value={clientDetailsDraft[field]} type={field === 'email' ? 'email' : field === 'pinAcceso' ? 'password' : 'text'}
              required={field === 'nombre' || field === 'email' || field === 'pinAcceso'}
              maxLength={field === 'pinAcceso' ? 4 : undefined} inputMode={field === 'pinAcceso' ? 'numeric' : undefined}
              onChange={event => setClientDetailsDraft({ ...clientDetailsDraft, [field]: field === 'pinAcceso' ? event.target.value.replace(/[^0-9]/g, '').slice(0, 4) : event.target.value })}
              style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '11px', marginTop: '6px', background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', fontSize: '15px' }} />}
          </label>)}
          {clientDetailsDraft.serverId && (()=>{
            const savedClient=listaClientes.find(c=>c.serverId===clientDetailsDraft.serverId);
            if(!savedClient)return null;
            return <ClientFamilyEditor key={savedClient.serverId} client={savedClient} clients={listaClientes} onSaved={result=>{
              const changes={email:result.email,emailHolderId:result.emailHolderId,familyRelationship:result.familyRelationship,relatedClientId:result.relatedClientId,relatedRelationship:result.relatedRelationship};
              setListaClientes(prev=>prev.map(c=>c.serverId===result.id?{...c,...changes}:c));
              setClientDetailsDraft(prev=>prev?.serverId===result.id?{...prev,...changes}:prev);
              setAppointments(prev=>prev.map(a=>a.clientId===result.id&&!a.completedAt&&isActiveAppointment(a)&&normalizeEmail(a.email)===normalizeEmail(savedClient.email)?{...a,email:result.email}:a));
              void syncFromServer().catch(()=>{});
            }}/>;
          })()}
          <p style={{color:'#D6CBB8',fontSize:12,lineHeight:1.6}}>El botón Guardar parentesco conserva los demás datos del formulario. Guarda los datos de contacto por separado.</p>
          <button type="submit" style={{ padding: '12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', border: 0, borderRadius: '6px', cursor: 'pointer' }}>Guardar datos</button>
          <button type="button" onClick={() => setClientDetailsDraft(null)} style={{ padding: '12px', marginLeft: '10px', background: 'none', color: '#D6CBB8', border: '1px solid #3A312A', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
        </form>
      </div>}

      {passportDraft && currentScreen === 'adminPanel' && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 2400 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="passport-editor-title" style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '14px', padding: '22px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', boxSizing: 'border-box', color: '#FFF8EE' }}>
            <h3 id="passport-editor-title" style={{ color: '#E4C687', marginTop: 0 }}>Pasaporte · {passportDraft.nombre} {passportDraft.apellidos}</h3>
            <fieldset disabled={passportSaving} style={{border:0,padding:0,margin:0,minWidth:0}}>
            <p style={{ fontSize: '13px', color: '#D6CBB8', lineHeight: 1.6 }}>Estos datos serán visibles en el portal de la persona. Incluye solo las notas que quieras compartir en el portal.</p>
            {passportDraft.serverId && <HairAssessmentEditor key={passportDraft.serverId} clientId={passportDraft.serverId}/>}
            {passportDraft.serverId && <MethodLinkAdmin key={passportDraft.serverId} clientId={passportDraft.serverId} clientName={passportDraft.nombre+' '+passportDraft.apellidos} evolutionVisits={passportDraft.pastVisits||[]}/>}
            <details className="studio-hair-adn-fold" style={{ marginBottom: 16 }}>
              <summary>DNI capilar / diagnóstico</summary>
              <div className="studio-hair-adn-fold-content">
                <textarea aria-label="DNI capilar / diagnóstico" value={passportDraft.dniCapilar || ''}
                  onChange={event => setPassportDraft({ ...passportDraft, dniCapilar: event.target.value })}
                  rows={3} style={{ display: 'block', width: '100%', boxSizing: 'border-box', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', padding: '10px', fontSize: '14px' }}/>
              </div>
            </details>
            <NextVisitEditor key={passportDraft.serverId||passportDraft.registroId} value={passportDraft.proximaVisitaSugerida||""} visits={passportDraft.pastVisits} onChange={value=>setPassportDraft(current=>current?{...current,proximaVisitaSugerida:value}:current)}/>
            <h4 style={{ color: '#E4C687' }}>Historial de visitas</h4>
            {(passportDraft.pastVisits || []).map((visit, index) => <div key={index} style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', padding: '14px', borderRadius: '8px', marginBottom: '12px' }}>
              {(['date', 'service', 'stylist', 'notes'] as const).map(field => <label key={field} style={{ display: 'block', marginBottom: '10px', fontSize: '12px' }}>{({ date: 'Fecha', service: 'Servicio realizado', stylist: 'Profesional', notes: 'Notas para la persona' })[field]}<input type="text" value={visit[field]} onChange={e => setPassportDraft({ ...passportDraft, pastVisits: (passportDraft.pastVisits || []).map((item, i) => i === index ? { ...item, [field]: e.target.value } : item) })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', marginTop: '5px', backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '6px', color: '#FFF8EE' }} /></label>)}
              <button type="button" onClick={() => { if (window.confirm('¿Quitar esta visita del historial? Se aplicará al guardar.')) setPassportDraft({ ...passportDraft, pastVisits: (passportDraft.pastVisits || []).filter((_, i) => i !== index) }); }} style={{ color: '#C0392B', background: 'none', border: '1px solid #74433e', padding: '8px', borderRadius: '5px', cursor: 'pointer' }}>Borrar visita</button>
            </div>)}
            <button type="button" onClick={() => setPassportDraft({ ...passportDraft, pastVisits: [...(passportDraft.pastVisits || []), { id:crypto.randomUUID(),date: formatDateKey(new Date()), service: '', stylist: 'Ana', notes: '' }] })} style={{ padding: '10px', cursor: 'pointer' }}>+ Añadir visita realizada</button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
              <button type="button" onClick={savePassport} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '12px 16px', borderRadius: '6px', cursor: 'pointer' }}>Guardar pasaporte</button>
              <button type="button" onClick={() => setPassportDraft(null)} style={{ padding: '12px', cursor: 'pointer' }}>Cancelar</button>
              <button type="button" onClick={() => { if (window.confirm('¿Vaciar diagnóstico, cuidados, fechas recomendadas e historial? La ficha y sus citas se conservan. Debes guardar para aplicar.')) setPassportDraft({ ...passportDraft, dniCapilar: '', prescripcionCasa: '', ultimaVisita: '', proximaVisitaSugerida: '', pastVisits: [] }); }} style={{ background: 'none', border: '1px solid #74433e', color: '#C0392B', padding: '12px', borderRadius: '6px', cursor: 'pointer' }}>Vaciar pasaporte</button>
            </div>
            </fieldset>
          </div>
        </div>
      )}
      {reservationPolicyOpen && <dialog ref={reservationPolicyDialog} aria-labelledby="reservation-policy-title" onCancel={e => { e.preventDefault(); leaveReservationPolicy(); }} style={{ width: 'min(480px, calc(100% - 32px))', maxHeight: '85dvh', overflowY: 'auto', boxSizing: 'border-box', padding: 24, border: '1px solid #C5A059', borderRadius: 16, background: '#29231F', color: '#FFF8EE', boxShadow: '0 20px 80px #0008' }}>
        <style>{`dialog::backdrop { background: rgba(0,0,0,.72); }`}</style>
        <p style={{ fontSize: 11, letterSpacing: 2, color: '#E4C687', margin: '0 0 10px' }}>L’Studio Ana · {t('bookingPolicies')}</p>
        <h2 id="reservation-policy-title" style={{ fontFamily: 'Georgia, serif', fontSize: 25, fontWeight: 400, lineHeight: 1.3, margin: '0 0 12px', color: '#FFF8EE' }}>{t('bookingSaturdayApproval')}</h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: '#D6CBB8', margin: '0 0 16px' }}>{t('bookingSaturdayIntro')}</p>
        <div style={{ background: '#3A312A', border: '1px solid #C49A58', borderLeft: '4px solid #C49A58', padding: 14, borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <Clock3 size={22} aria-hidden="true" style={{ color: '#E4C687', flexShrink: 0, marginTop: 2 }} />
          <div><strong style={{ display: 'block', color: '#E4C687', fontSize: 16, lineHeight: 1.4 }}>{t('bookingPendingApproval')}</strong><p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.6, color: '#FFF8EE' }}>{t('bookingApprovalNotice')}</p></div>
        </div>
        <details style={{ marginTop: 12, color: '#D6CBB8', fontSize: 12 }}><summary style={{ cursor: 'pointer', padding: '8px 0', minHeight: 28 }}>{t('serviceConditionsTitle')}</summary><p style={{ whiteSpace: 'pre-line', fontSize: 13, lineHeight: 1.6, marginTop: 6 }}>{saturdayPolicyText}</p></details>
        {saturdayNeedsAcceptance && <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginTop: 8, background: reservationPolicyChecked ? 'rgba(196,154,88,.12)' : 'transparent', border: '1px solid rgba(196,154,88,.35)', borderRadius: 10, fontSize: 14, lineHeight: 1.5, color: '#FFF8EE', cursor: 'pointer' }}><input autoFocus type="checkbox" checked={reservationPolicyChecked} onChange={e => setReservationPolicyChecked(e.target.checked)} style={{ width: 23, height: 23, flexShrink: 0, accentColor: '#C49A58', margin: 0 }} /> {t('bookingUnderstand')}</label>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" onClick={leaveReservationPolicy} style={{ flex: 1, minHeight: 48, padding: 12, border: '1px solid #C5A059', borderRadius: 8, background: 'transparent', color: '#FFF8EE', cursor: 'pointer' }}>{t('otherDate')}</button>
          <button type="button" disabled={saturdayNeedsAcceptance && !reservationPolicyChecked} onClick={() => { if (saturdayNeedsAcceptance) setAcceptedSaturdayPolicy(saturdayPolicyKey); setReservationPolicyOpen(false); }} style={{ flex: 1, minHeight: 48, padding: 12, border: 'none', borderRadius: 8, background: '#C5A059', color: '#121212', opacity: saturdayNeedsAcceptance && !reservationPolicyChecked ? .45 : 1, cursor: 'pointer' }}>{saturdayNeedsAcceptance ? t('portalContinue') : t('portalUnderstood')}</button>
        </div>
      </dialog>}

      {saturdayRequestModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 2100 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="saturday-request-title" style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', maxWidth: '440px', width: '100%', color: '#FFF8EE' }}>
            <h3 id="saturday-request-title" style={{ color: '#E4C687' }}>{t('reviewTitle')}</h3>
            <p>{saturdayRequestModal.saturdayApproval?.reason === 'saturday' || saturdayRequestModal.saturdayApproval?.reason === 'both'
              ? (currentLang === 'es' || currentScreen === 'adminPanel'
                ? 'Las citas de los sábados necesitan la confirmación de Ana. Puedes registrar tu solicitud, pero la cita solo quedará confirmada cuando Ana la acepte.'
                : t('reviewExplanation'))
              : t('reviewExplanation')}</p>
            <p>{saturdayRequestModal.dateKey.split('-').reverse().join('/')} · {saturdayRequestModal.time}</p>
            <p>{appointmentServiceNames(saturdayRequestModal)}</p>
            {!saturdayRequestModal.depositWaived && serviceDepositAmount(saturdayRequestModal.services,saturdayRequestModal.durationMinutes)>0 && <p>{tf('reviewDeposit', {amount: serviceDepositAmount(saturdayRequestModal.services,saturdayRequestModal.durationMinutes)+' €'})}</p>}
            <p style={{ color: '#D6CBB8', fontSize: '12px' }}>{t('localRequestNotice')}</p>
            {pendingBookingError && <p role="alert" style={{color:'#F5C7B8',fontSize:13,lineHeight:1.6}}>{pendingBookingError}</p>}
            <button type="button" disabled={pendingBookingBusy} onClick={() => setSaturdayRequestModal(null)} style={{ padding: '10px', marginRight: '10px' }}>{t('backAction')}</button>
            <button type="button" disabled={pendingBookingBusy} onClick={registerSaturdayRequest} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', padding: '12px', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>{pendingBookingBusy ? t('bookingSaving') : t('registerRequest')}</button>
          </div>
        </div>
      )}
      {advancePaymentModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 2000 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="advance-payment-title" style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', maxWidth: '440px', width: '100%', maxHeight: '85vh', overflowY: 'auto', color: '#FFF8EE' }}>
            <h3 id="advance-payment-title" style={{ color: '#E4C687', marginTop: 0 }}>{t('depositTitle')} · {advancePaymentModal.advancePayment?.amount} €</h3>
            <p>{tf('bookingPayBizum', {amount: new Intl.NumberFormat(portalLocale,{style:'currency',currency:'EUR'}).format(advancePaymentModal.advancePayment?.amount ?? 0),phone:bizConfig.bizumNumber})}</p>
            <p>{advancePaymentModal.dateKey.split('-').reverse().join('/')} · {advancePaymentModal.time} · {advancePaymentModal.durationMinutes} min</p>
            <p>{t('paymentConceptHelp')}</p>
            <div dir="ltr" style={{ padding: '12px', border: '1px solid #B98A3E', borderRadius: '6px', overflowWrap: 'anywhere' }}>{advancePaymentConcept(advancePaymentModal)}</div>
            <p style={{ color: '#D6CBB8' }}>{t('paymentPendingExplanation')}</p>
            <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(advancePaymentConcept(advancePaymentModal)); alert(t('copiedConcept')); } catch { alert(t('copyFailed')); } }} style={{ padding: '10px', marginBottom: '12px', cursor: 'pointer' }}>{t('copyConcept')}</button>
            {pendingBookingError && <p role="alert" style={{color:'#F5C7B8',fontSize:13,lineHeight:1.6}}>{pendingBookingError}</p>}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" disabled={pendingBookingBusy} onClick={() => setAdvancePaymentModal(null)} style={{ padding: '10px', cursor: 'pointer' }}>{t('backAction')}</button>
              <button type="button" disabled={pendingBookingBusy} onClick={savePendingAdvanceAppointment} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>{pendingBookingBusy ? t('bookingSaving') : t('registerPayment')}</button>
            </div>
          </div>
        </div>
      )}

      {editingBlock && currentScreen==='adminPanel' && <div style={{position:'fixed',inset:0,zIndex:2600,background:'rgba(0,0,0,.85)',display:'grid',placeItems:'center',padding:16}}>
        <form role="dialog" aria-modal="true" aria-label="Editar bloqueo de agenda" onSubmit={event=>{event.preventDefault();void saveEditedBlock(editingBlock,editingBlockDate,editingBlockTime,editingBlockDuration,editingBlockReason);}} style={{width:'min(430px,100%)',padding:22,boxSizing:'border-box',background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:12,display:'grid',gap:14}}>
          <h3 style={{color:'#E4C687',margin:0}}>Editar bloqueo</h3>
          <label>Día<input type="date" value={editingBlockDate} disabled={editingBlockBusy} onChange={event=>setEditingBlockDate(event.target.value)} required style={{display:'block',width:'100%',boxSizing:'border-box',minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #B9955F'}}/></label>
          <label>Hora de inicio<input type="time" value={editingBlockTime} step={300} disabled={editingBlockBusy} onChange={event=>setEditingBlockTime(event.target.value)} required style={{display:'block',width:'100%',boxSizing:'border-box',minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #B9955F'}}/></label>
          <label>Duración en minutos<input type="number" value={editingBlockDuration} min={5} max={720} step={5} disabled={editingBlockBusy} onChange={event=>setEditingBlockDuration(Number(event.target.value))} required style={{display:'block',width:'100%',boxSizing:'border-box',minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #B9955F'}}/></label>
          <label>Motivo<input value={editingBlockReason} maxLength={240} disabled={editingBlockBusy} onChange={event=>setEditingBlockReason(event.target.value)} required style={{display:'block',width:'100%',boxSizing:'border-box',minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #B9955F'}}/></label>
          {!!editingBlockError&&<p role="alert" style={{color:'#FFB4A9',fontSize:13,margin:0}}>{editingBlockError}</p>}
          {(editingBlock.pendingSync||editingBlock.invalidInterval)&&<p style={{fontSize:12,color:'#E4C687',margin:0}}>Este bloqueo antiguo necesita sincronización. No se modificará automáticamente.</p>}
          <button type="submit" disabled={editingBlockBusy||!editingBlock.serverId||!!editingBlock.pendingSync||!!editingBlock.invalidInterval} style={{minHeight:44,border:0,borderRadius:8,background:'#C99E52',color:'#29231F',fontWeight:700}}>{editingBlockBusy?'Guardando…':'Guardar cambios'}</button>
          <div style={{display:'flex',justifyContent:'space-between',gap:12}}><button type="button" disabled={editingBlockBusy} onClick={()=>setEditingBlock(null)} style={{padding:10,color:'#FFF8EE',background:'transparent',border:'1px solid #806340',borderRadius:7}}>Cerrar</button><button type="button" disabled={editingBlockBusy} onClick={async()=>{if(await deleteTimeBlock(editingBlock))setEditingBlock(null);}} style={{padding:10,color:'#FFB4A9',background:'transparent',border:'1px solid #806340',borderRadius:7}}>Eliminar bloqueo</button></div>
        </form>
      </div>}
      {slotAction && currentScreen === 'adminPanel' && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', display: 'grid', placeItems: 'center', zIndex: 2500, padding: '16px' }}>
        <div role="dialog" aria-modal="true" aria-labelledby="slot-action-title" style={{ background: '#322A25', border: '1px solid #C5A059', borderRadius: '12px', padding: '22px', width: '100%', maxWidth: '400px', boxSizing: 'border-box' }}>
          <h3 id="slot-action-title" style={{ color: '#E4C687' }}>{blockMode ? 'Bloquear tiempo' : '¿Qué quieres hacer?'}</h3>
          <p>{slotAction.date.toLocaleDateString('es-ES')} · {slotAction.time}</p>
          {!blockMode ? <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => { handleCellClick(slotAction.date, slotAction.day, slotAction.time); setSlotAction(null); }} style={{ padding: '12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', border: 0, cursor: 'pointer' }}>Nueva cita</button>
            <button type="button" onClick={() => setBlockMode(true)} style={{ padding: '12px', cursor: 'pointer' }}>Bloquear tiempo</button>
          </div> : <form onSubmit={event=>{event.preventDefault();void saveTimeBlock();}}>
            <fieldset disabled={timeBlockSaving} style={{border:0,padding:0,margin:0,minWidth:0}}>
              <label style={{display:'block',marginBottom:14}}>Motivo<input autoFocus maxLength={240} value={blockReason} onChange={event=>setBlockReason(event.target.value)} placeholder="Comida, descanso, gestión…" style={{display:'block',width:'100%',boxSizing:'border-box',padding:10,marginTop:6,background:'#322A25',color:'#FFF8EE',border:'1px solid #3A312A'}}/></label>
              <label>Duración (minutos)<input type="number" min="5" max="720" step="5" required value={blockDuration} onChange={event=>setBlockDuration(Number(event.target.value))} style={{display:'block',padding:10,margin:'6px 0 16px',background:'#322A25',color:'#FFF8EE',border:'1px solid #3A312A'}}/></label>
              {timeBlockError&&<p role="alert" style={{color:'#FFB4A9',fontSize:13,lineHeight:1.6}}>{timeBlockError}</p>}
              <button type="submit" style={{padding:12,background:'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)',border:0,cursor:'pointer'}}>{timeBlockSaving?'Guardando…':'Guardar bloqueo'}</button>
              {timeBlocks.some(block=>block.id===blockDraftId.current&&(block.pendingSync||block.invalidInterval))&&<button type="button" onClick={async()=>{const block=timeBlocks.find(item=>item.id===blockDraftId.current);if(block&&await deleteTimeBlock(block)){blockDraftId.current='';setSlotAction(null);}}} style={{display:'block',marginTop:10,padding:10,background:'none',border:'1px solid #8B704A',color:'#E4C687'}}>Retirar bloqueo antiguo</button>}
            </fieldset>
          </form>}
          <button type="button" disabled={timeBlockSaving} onClick={() => setSlotAction(null)} style={{ marginTop: '16px', background: 'none', border: 0, color: '#D6CBB8', cursor: 'pointer', padding: '10px' }}>Cancelar</button>
        </div>
      </div>}

      {agendaSidePanel && currentScreen === 'adminPanel' && <div onKeyDown={event => { if (event.key === 'Escape') setAgendaSidePanel(null); }} onClick={() => setAgendaSidePanel(null)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 900 }}>
        <aside role="dialog" aria-modal="true" aria-labelledby="agenda-side-title" onClick={event => event.stopPropagation()}
          style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 'min(440px, 92vw)', overflowY: 'auto',
            boxSizing: 'border-box', padding: '20px', background: '#322A25', borderRight: '1px solid #B98A3E' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <h3 id="agenda-side-title" style={{ color: '#E4C687', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal' }}>{agendaSidePanel === 'day' ? 'Citas del día' : pendingPanelFilter === 'approval' ? 'Solicitudes por aprobar' : pendingPanelFilter === 'payment' ? 'Bizum por confirmar' : 'Solicitudes y pagos pendientes'}</h3>
            <button autoFocus type="button" onClick={() => setAgendaSidePanel(null)} style={{ padding: '10px', background: 'none', color: '#D6CBB8', border: '1px solid #3A312A', borderRadius: '5px', cursor: 'pointer' }}>Cerrar</button>
          </div>
          {agendaSidePanel === 'day' ? (
                <details open style={{ marginTop: '12px', padding: '14px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '12px' }}>
                  <summary style={{ color: '#E4C687', fontSize: '13px', cursor: 'pointer' }}>Ver lista de citas del día</summary>
                  <p style={{ color: '#D6CBB8', fontSize: '13px', margin: '0 0 16px' }}>{fechaSeleccionada.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {appointments.filter(item => item.dateKey === formatDateKey(fechaSeleccionada)).sort((a, b) => a.time.localeCompare(b.time)).map(item => <button type="button" key={item.id} onClick={() => setViewApptModal(item)} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '16px', textAlign: 'left', backgroundColor: adminAppointmentColor(item).background, border: `1px solid ${adminAppointmentColor(item).border}`, borderRadius: '10px', padding: '16px', cursor: 'pointer', color: '#FFF8EE', width: '100%' }}>
                      <div style={{ minWidth: '55px' }}><strong style={{ fontSize: '19px' }}>{item.time}</strong><span style={{ display: 'block', color: '#D6CBB8', fontSize: '12px', marginTop: '6px' }}>{item.durationMinutes || 45} min</span></div>
                      <div style={{ flex: '1 1 180px', fontSize: '14px', lineHeight: 1.6, overflowWrap: 'anywhere' }}><strong>{item.clientName}</strong><span style={{ display: 'block', color: '#D6CBB8' }}>{appointmentServiceNames(item)}</span><span style={{ display: 'block', fontSize: '12px', color: '#D6CBB8', marginTop: '8px' }}>{item.lifecycleStatus === 'cancelled' ? 'Cancelada' : item.lifecycleStatus === 'no_show' ? 'No presentada' : item.completedAt ? 'Realizada' : item.saturdayApproval?.status === 'pending' ? 'Pendiente de aprobación' : item.advancePayment?.status === 'pending' ? 'Pendiente de Bizum' : 'Confirmada'} · Ver detalles</span></div>
                    </button>)}
                    {!appointments.some(item => item.dateKey === formatDateKey(fechaSeleccionada)) && <p style={{ color: '#D6CBB8', fontSize: '14px', lineHeight: 1.6 }}>No hay citas registradas para este día. Puedes crear una con «Nueva cita» o elegir un hueco en el calendario.</p>}
                  </div>
                </details>
          ) : (
                <details open style={{ marginTop: '14px', padding: '16px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '10px' }}>
                  <summary style={{ color: '#E4C687', cursor: 'pointer', fontSize: '14px' }}>Revisar solicitudes y pagos pendientes</summary>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
{pendingPanelFilter !== 'payment' && <h4 style={{ color: '#E4C687', fontSize: '13px' }}>Solicitudes por aprobar</h4>}                    {appointments.filter(item => pendingPanelFilter !== 'payment' && isActiveAppointment(item) && item.saturdayApproval?.status === 'pending').map(item => <button type="button" key={item.id} onClick={() => setViewApptModal(item)} style={{ textAlign: 'left', padding: '14px', background: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', color: '#FFF8EE', cursor: 'pointer', fontSize: '13px', lineHeight: 1.7 }}><strong>{item.clientName}</strong> · {item.dateKey.split('-').reverse().join('/')} · {item.time}<span style={{ display: 'block', color: item.saturdayApproval?.status === 'pending' ? '#B3823B' : '#4A6FA5' }}>{item.lifecycleStatus === 'cancelled' ? 'Cancelada' : item.lifecycleStatus === 'no_show' ? 'No presentada' : item.completedAt ? 'Realizada' : item.saturdayApproval?.status === 'pending' ? 'Pendiente de aprobación' : 'Pendiente de Bizum'}</span></button>)}{pendingPanelFilter !== 'approval' && <h4 style={{ color: '#4A6FA5', fontSize: '13px' }}>Bizum por confirmar</h4>}                    {appointments.filter(item => pendingPanelFilter !== 'approval' && isActiveAppointment(item) && item.advancePayment?.status === 'pending' && item.saturdayApproval?.status !== 'pending').map(item => <button type="button" key={item.id} onClick={() => setViewApptModal(item)} style={{ textAlign: 'left', padding: '14px', background: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', color: '#FFF8EE', cursor: 'pointer', fontSize: '13px', lineHeight: 1.7 }}><strong>{item.clientName}</strong> · {item.dateKey.split('-').reverse().join('/')} · {item.time}<span style={{ display: 'block', color: item.saturdayApproval?.status === 'pending' ? '#B3823B' : '#4A6FA5' }}>{item.lifecycleStatus === 'cancelled' ? 'Cancelada' : item.lifecycleStatus === 'no_show' ? 'No presentada' : item.completedAt ? 'Realizada' : item.saturdayApproval?.status === 'pending' ? 'Pendiente de aprobación' : 'Pendiente de Bizum'}</span></button>)}
                    {!appointments.some(item => isActiveAppointment(item) && ((pendingPanelFilter !== 'payment' && item.saturdayApproval?.status === 'pending') || (pendingPanelFilter !== 'approval' && item.saturdayApproval?.status !== 'pending' && item.advancePayment?.status === 'pending'))) && <p style={{ color: '#D6CBB8', fontSize: '13px' }}>No hay solicitudes ni pagos pendientes.</p>}
                  </div>
                </details>
          )}
        </aside>
      </div>}

      {/* MODAL NUEVA CITA ADMIN */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', maxWidth: '560px', boxSizing: 'border-box', width: '100%', maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ color: '#E4C687', fontSize: '16px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: 0 }}>{editingAppointment ? 'Editar servicios · 360studio' : 'Nueva cita · 360studio'}</h3>
            <p style={{ color: '#E4C687', fontSize: '14px', margin: 0 }}>{targetDateObj.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} · {targetTime}</p>
            <form onSubmit={handleSaveModalAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <fieldset disabled={adminBookingSaving} style={{border:0,padding:0,margin:0,minWidth:0,display:'flex',flexDirection:'column',gap:'12px'}}>
              <label htmlFor="lst-quick-appointment-hour" style={{color:'#E4C687',fontSize:13}}>Hora de la cita
    <input id="lst-quick-appointment-hour" type="time" step={60} required value={targetTime} onChange={event=>setTargetTime(event.target.value)} style={{display:'block',width:'100%',boxSizing:'border-box',padding:11,marginTop:6,background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6,fontSize:16}} />
  </label><h4 style={{ color: '#FFF8EE', fontSize: '16px', margin: '8px 0' }}>1. Datos de la persona</h4>
              {!editingAppointment && <section style={{ background: '#322A25', border: '1px solid #3A312A', borderRadius: '8px', padding: '12px' }}>
                <label htmlFor="new-appointment-client-search" style={{ color: '#E4C687', fontSize: '13px' }}>Buscar ficha registrada</label>
                <input id="new-appointment-client-search" type="search" value={modalClientSearch} onChange={event => setModalClientSearch(event.target.value)}
                  placeholder="Nombre, teléfono o email" style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '11px', marginTop: '8px',
                    background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', fontSize: '15px' }} />
                {!!modalClientSearch.trim() && <div style={{ maxHeight: '180px', overflowY: 'auto', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {listaClientes.filter(client => {
                    const query = normalizeCatalogSearch(modalClientSearch);
                    const digits = modalClientSearch.replace(/[^0-9]/g, '');
                    return normalizeCatalogSearch(client.nombre + ' ' + client.apellidos + ' ' + client.email).includes(query) ||
                      (!!digits && /^[+()\s\d.-]+$/.test(modalClientSearch) && client.telefono.replace(/[^0-9]/g, '').includes(digits));
                  }).map(client => <button type="button" key={client.idNum} onClick={() => {
                    setModalClientName((client.nombre + ' ' + client.apellidos).trim()); setModalPhone(client.telefono); setModalEmail(client.email); setModalSelectedClientId(client.serverId||null);
                    setQuickClientMode(false); setQuickClientPin(''); setQuickClientMessage('Ficha seleccionada: ' + client.registroId); setModalClientSearch('');
                  }} style={{ textAlign: 'left', padding: '10px', background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', borderRadius: '5px', cursor: 'pointer' }}>
                    <strong>{client.nombre} {client.apellidos}</strong><span style={{ display: 'block', color: '#D6CBB8', fontSize: '11px', marginTop: '4px' }}>{internationalPhone(client.telefono)} · {client.email}</span>
                  </button>)}
                  {!listaClientes.some(client => {
                    const query = normalizeCatalogSearch(modalClientSearch), digits = modalClientSearch.replace(/[^0-9]/g, '');
                    return normalizeCatalogSearch(client.nombre + ' ' + client.apellidos + ' ' + client.email).includes(query) ||
                      (!!digits && /^[+()\s\d.-]+$/.test(modalClientSearch) && client.telefono.replace(/[^0-9]/g, '').includes(digits));
                  }) && <p role="status" style={{ color: '#D6CBB8', fontSize: '12px' }}>No encontramos una ficha. Puedes darla de alta aquí.</p>}
                </div>}
                <button type="button" onClick={() => { setQuickClientMode(previous => !previous); setQuickClientMessage(''); setQuickClientPin(''); }}
                  style={{ marginTop: '10px', padding: '9px', background: 'transparent', color: '#E4C687', border: '1px solid #C5A059', borderRadius: '5px', cursor: 'pointer' }}>
                  {quickClientMode ? 'Cancelar alta de ficha' : '+ Dar de alta nueva cliente'}
                </button>
                {quickClientMessage && <p role="status" style={{ color: '#2E7D32', fontSize: '12px', lineHeight: 1.5 }}>{quickClientMessage}</p>}
              </section>}

              <label style={{ color: '#D6CBB8', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>Nombre y apellidos<input type="text" placeholder="Nombre y Apellidos" value={modalClientName} onChange={(e) => setModalClientName(e.target.value)} required style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} /></label>
              <label style={{ color: '#D6CBB8', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>Teléfono<PhoneField value={modalPhone} onChange={setModalPhone} /></label>
              <label style={{ color: '#D6CBB8', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>Correo electrónico<input type="email" placeholder="Correo electrónico" value={modalEmail} onChange={(e) => setModalEmail(e.target.value)} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} /></label>
              {quickClientMode && <section style={{ padding: '12px', border: '1px solid #C5A059', borderRadius: '8px' }}>
                <p style={{ color: '#D6CBB8', fontSize: '12px' }}>Usaremos el nombre, teléfono y correo indicados arriba para crear la ficha.</p>
                <label style={{ display: 'block', color: '#E4C687', fontSize: '12px' }}>Apellidos<input value={quickClientSurname} onChange={event => setQuickClientSurname(event.target.value)}
                  style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', margin: '6px 0 12px', background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '5px' }} /></label>
                <label style={{ display: 'block', color: '#E4C687', fontSize: '12px' }}>PIN de cliente · 4 números<input type="password" inputMode="numeric" maxLength={4} value={quickClientPin}
                  onChange={event => setQuickClientPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                  style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', margin: '6px 0 12px', background: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '5px' }} /></label>
                <button type="button" onClick={saveQuickClient} style={{ padding: '11px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', border: 0, borderRadius: '5px', cursor: 'pointer' }}>Crear ficha y continuar</button>
                <p style={{ color: '#D6CBB8', fontSize: '11px' }}>Crear la ficha no reserva la cita. Guarda después los servicios y el horario.</p>
              </section>}
              <h4 style={{ color: '#FFF8EE', fontSize: '16px', margin: '14px 0 4px' }}>2. Servicios de la cita</h4>
              <select aria-label="Categoría del servicio" value={modalCatIndex} onChange={(e) => {
                setModalCatIndex(Number(e.target.value));
                setModalSubIndex(0);
                const sub = catalog[Number(e.target.value)]?.subservices[0];
                setModalSelectedVariant(sub?.variants?.[0] || null);
              }} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }}>
                {catalog.map((cat, idx) => (<option key={cat.id} value={idx}>{cat.code} &lt; {cat.title}</option>))}
              </select>
              <select aria-label="Servicio" value={modalSubIndex} onChange={(e) => {
                const sIdx = Number(e.target.value);
                setModalSubIndex(sIdx);
                const sub = catalog[modalCatIndex]?.subservices[sIdx];
                setModalSelectedVariant(sub?.variants?.[0] || null);
              }} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }}>
                {catalog[modalCatIndex]?.subservices.map((sub, idx) => isStraighteningSupplement(sub)?null:(<option key={sub.id} value={idx}>{bookingName(sub)}{sub.active === false ? " · Oculto en el portal" : ""}</option>))}
              </select>
              {catalog[modalCatIndex]?.subservices[modalSubIndex]?.hasVariants && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ color: '#E4C687', fontSize: '13px', fontWeight: 'bold' }}>Selecciona Variante:</label>
                  <select value={modalSelectedVariant?.id || ""} onChange={(e) => {
                    const v = catalog[modalCatIndex]?.subservices[modalSubIndex]?.variants?.find(item => item.id === e.target.value);
                    setModalSelectedVariant(v || null);
                  }} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }}>
                    {catalog[modalCatIndex]?.subservices[modalSubIndex]?.variants?.map(v => (
                      <option key={v.id} value={v.id}>{v.name} - {v.price} / {v.duration}</option>
                    ))}
                  </select>
                </div>
              )}
              <button type="button" onClick={handleAddModalService} style={{ background: 'none', border: '1px solid #C5A059', color: '#E4C687', padding: '10px', borderRadius: '6px', cursor: 'pointer' }}>+ Añadir servicio a la cita</button>
              {(() => {
                const selected = modalServices.length ? null : getModalService(false);
                const displayed = selected ? [selected] : modalServices;
                if (!displayed.length) return null;
                const totals = getSelectionTotal(displayed);
                return <div aria-live="polite" style={{ border: '1px solid #3A312A', borderRadius: '6px', padding: '10px', color: '#FFF8EE', fontSize: '14px' }}>
                  <strong>Servicios de esta cita</strong>
                  {displayed.map(item => (
                    <div key={item.sub.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '8px' }}>
                      <div style={{flex:1,minWidth:0}}><span>{bookingName(item.sub)}{item.variant ? ` (${item.variant.name})` : ''} · {item.variant?.duration || item.sub.duration}</span>
                        <React.Suspense fallback={<span>{item.variant?.price??item.sub.price}</span>}><LazyAppointmentDiscountEditor item={item} name={bookingName(item.sub)} allowPriceEdit={!editingAppointment} locked={!!(editingAppointment?.promotion||editingAppointment?.voucherId||editingAppointment?.completedAt||editingAppointment?.advancePayment)} onChange={next=>setModalServices(previous=>previous.length?previous.map(entry=>entry.sub.id===item.sub.id?next:entry):[next])}/></React.Suspense>
                      </div>
                      {modalServices.length>0&&<button type="button" aria-label={`Quitar ${bookingName(item.sub)}`} onClick={() => setModalServices(previous => previous.filter(entry => entry.sub.id !== item.sub.id))} style={{ background: 'none', border: '1px solid #3A312A', color: '#D6CBB8', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}>Quitar</button>}
                    </div>
                  ))}
                  <p style={{color:'#E4C687'}}>Total de servicios: {totals.total.toFixed(2).replace('.',',')} €{totals.orientative?' · Orientativo':''}</p>
                  <p style={{ color: '#E4C687', marginBottom: 0 }}>Tiempo de servicio: {getServiceDuration(displayed)} min · Buffer: {getBufferDuration(displayed)} min · Agenda: {getModalDuration(displayed)} min</p>
                </div>;
              })()}
              <small style={{ color: '#D6CBB8' }}>Selecciona cada servicio y pulsa «Añadir servicio». Si repites uno, se actualiza su variante. Se guardarán los servicios de la lista; sin lista, se guardará el servicio seleccionado.</small>
{staffCanManageAppointments&&<StraighteningProductPicker catalog={catalog} items={modalServices} onChange={setModalServices} disabled={adminBookingSaving}/>}

              <section style={{padding:12,border:'1px solid #806340',borderRadius:8,color:'#FFF8EE'}}>
                <label style={{display:'flex',alignItems:'center',gap:10,minHeight:44,cursor:'pointer'}}><input type="checkbox" checked={modalWaiveDeposit} disabled={!!editingAppointment?.completedAt||editingAppointment?.advancePayment?.status==='confirmed'} onChange={e=>setModalWaiveDeposit(e.target.checked)} style={{width:20,height:20,accentColor:'#C99E52'}}/>No solicitar anticipo en esta cita · Cliente de confianza</label>
                <small style={{display:'block',color:'#D6CBB8',lineHeight:1.6}}>{editingAppointment?.advancePayment?.status==='confirmed'?'El anticipo ya está pagado y no se modifica desde aquí.':modalWaiveDeposit?'Se guardará «Anticipo exento por administración». El servicio se cobrará en el salón y la valoración previa, si corresponde, se mantiene.':'Si no la marcas, se aplica la regla habitual de Bizum para esta cita.'}</small>
              </section>
              <QuickEmailPreview disabled={adminBookingSaving} getDraft={() => {
                if(quickClientMode){alert('Termina primero el alta de la ficha.');return null;}
                const selected = modalServices.length ? modalServices : (() => {const item=getModalService();return item?[item]:[];})();
                const duration = getModalDuration(selected);
                const needsAssessment = selected.some(item => item.sub.requiresAssessment) && !(editingAppointment?.services || []).some(item => item.sub.requiresAssessment);
                const approvalPending = editingAppointment ? needsAssessment || editingAppointment.saturdayApproval?.status === 'pending' : Boolean(getApprovalReason(selected,formatDateKey(targetDateObj)));
                const paymentPending = !modalWaiveDeposit && (editingAppointment ? editingAppointment.advancePayment ? editingAppointment.advancePayment.status === 'pending' : !approvalPending && serviceDepositAmount(selected,duration)>0 : serviceDepositAmount(selected,duration)>0);
                return {clientName:modalClientName,toEmail:modalEmail,dateKey:formatDateKey(targetDateObj),time:targetTime,services:selected,pending:approvalPending||paymentPending,isUpdate:!!editingAppointment,promotion:editingAppointment?.promotion,voucher:editingAppointment?.voucher};
              }} />
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" disabled={adminBookingSaving} onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: '1px solid #3A312A', color: '#D6CBB8', padding: '8px 14px', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" disabled={adminBookingSaving} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>{adminBookingSaving ? 'Guardando…' : editingAppointment ? 'Guardar cambios' : 'Guardar Cita'}</button>
                <button type="submit" value="cash" disabled={adminBookingSaving}
                  style={{ background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',padding:'8px 14px',borderRadius:6,minHeight:44,fontWeight:650,cursor:'pointer' }}>Guardar y cobrar</button>
              </div>
            </fieldset>
            </form>
          </div>
        </div>
      )}

      {pushPanelOpen && !['clientPin', 'clientRegistration', 'adminLogin', 'adminPanel'].includes(currentScreen) && <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(0,0,0,.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div role="dialog" aria-modal="true" aria-label={t('pushPanelTitle')} style={{ width: '100%', maxWidth: 460, maxHeight: '85dvh', overflowY: 'auto', background: '#221D19', color: '#FFF8EE', padding: 20, borderRadius: 14, border: '1px solid #C49A58', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: 22, color: '#E4C687', margin: 0 }}>{t('pushPanelTitle')}</h2>
            <button type="button" aria-label={t('portalClose')} onClick={() => setPushPanelOpen(false)} style={{ minWidth: 44, minHeight: 44, background: 'transparent', color: '#E4C687', border: '1px solid #67543C', borderRadius: 8 }}>✕</button>
          </div>
          <p style={{ color: '#D6CBB8', fontSize: 13, lineHeight: 1.6 }}>{t('pushPanelIntro')}</p>
          <PrivacyPermissionsEntry t={t} />
          
          {renderClientPushPanel()}
          <p style={{ color: '#D6CBB8', fontSize: 12, lineHeight: 1.6 }}>{t('pushPanelDelivery')}</p>
        </div>
      </div>}
      {/* MODAL DETALLE CITA */}
      {viewApptModal && Boolean(studioApi.currentToken()) && ['admin','client'].includes(studioApi.storedRole()||'') && !['clientPin','adminLogin','clientRegistration'].includes(currentScreen) && !recoveryOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000 }}>
          {staffCanManageAppointments ? (<><style>{`
.lst-appt-dialog {width:min(780px,100%);max-width:100%;box-sizing:border-box;max-height:calc(100dvh - 40px);display:flex;flex-direction:column;background:#322A25;border:1px solid #C5A059;border-radius:16px;box-shadow:0 24px 80px #0008;overflow:hidden;color:#FFF8EE;}
.lst-appt-head {display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid #655039;flex-shrink:0;}
.lst-appt-head>div {min-width:0;flex:1;}
.lst-appt-head>div>p:first-child {font-size:10px!important;letter-spacing:1.4px!important;}
.lst-appt-head h3 {font-size:21px!important;margin:5px 0 0!important;line-height:1.25;overflow-wrap:anywhere;}
.lst-appt-head p {line-height:1.4;}
.lst-appt-head>div>span {padding:3px 8px;border:1px solid #67543C;border-radius:20px;}

.lst-appt-quick{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:10px;align-items:start;margin-top:10px}
.lst-appt-quick>div{min-width:0}
.lst-appt-quick .lst-bonos .vb-panel{display:block;margin:0;padding:8px 10px;border-radius:8px;background:#30271F}
.lst-appt-quick .lst-bonos .vb-panel>summary{font-size:12px;min-height:44px;padding:0;display:list-item;align-content:center;line-height:1.4}
.lst-appt-quick .lst-bonos .vb-panel[open]{max-height:210px;overflow-y:auto}
.lst-appt-quick .lst-bonos .vb-panel>label{margin-top:8px}
.lst-appt-quick .lst-bonos .vb-panel>small{display:block;margin:8px 0}
.lst-appt-quick .lst-bonos{font-size:12px}
.lst-appt-quick .lst-arrival-options>summary{font-size:11px;color:#E4C687;cursor:pointer;min-height:30px;padding:4px 0}
.lst-appt-quick .lst-arrival-options>div{max-height:190px;overflow-y:auto;padding:4px 0;overscroll-behavior:contain}
@media(max-width:540px){.lst-appt-quick{grid-template-columns:1fr;gap:7px}.lst-appt-quick .lst-bonos .vb-panel{padding:3px 10px}.lst-appt-quick .lst-arrival-options>div{max-height:22dvh}.lst-appt-quick .lst-bonos .vb-panel[open]{max-height:24dvh}}

.lst-appt-body {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);gap:14px;padding:16px 18px;overflow-y:auto;min-height:0;overscroll-behavior:contain;}
.lst-appt-column {display:flex;flex-direction:column;gap:10px;min-width:0;}
.lst-appt-column h4 {margin-bottom:8px!important;font-size:13px!important;}
.lst-appt-column>section>div {padding:10px!important;font-size:13px!important;}
.lst-appt-column>div,.lst-appt-column>section,.lst-appt-column>aside {overflow-wrap:anywhere;}
.lst-appt-column>div>p {font-size:17px!important;letter-spacing:.02em!important;}
.lst-appt-footer {display:flex;flex-wrap:wrap;align-items:center;gap:7px;padding:10px 18px;border-top:1px solid #655039;background:#29231F;flex-shrink:0;}
.lst-appt-footer>div {display:contents!important;}
.lst-appt-footer button {font-size:12px!important;min-height:44px;padding:9px 11px!important;}
.lst-appt-notices {border:1px solid #655039;border-radius:8px;padding:9px 11px;min-width:0;}
.lst-appt-notices summary {cursor:pointer;color:#E4C687;font-size:13px;min-height:30px;line-height:1.4;}
.lst-appt-notices[open] {display:flex;flex-direction:column;gap:10px;}
.lst-appt-manage>div {display:flex;flex-direction:column;gap:8px;margin-top:8px;}
.lst-appt-manage button {text-align:left;font-size:12px!important;min-height:44px;padding:10px!important;}
.lst-appt-more {position:relative;}
.lst-appt-more>summary {cursor:pointer;color:#D6CBB8;font-size:12px;min-height:44px;display:flex;align-items:center;padding:0 8px;}
.lst-appt-more>div {position:absolute;bottom:100%;right:0;background:#221D19;border:1px solid #67543C;border-radius:9px;padding:8px;display:flex;flex-direction:column;gap:8px;width:190px;box-shadow:0 8px 24px #0008;z-index:5;}
@media(max-width:620px){.lst-appt-dialog{max-height:calc(100dvh - 24px)}.lst-appt-body{grid-template-columns:1fr;padding:12px;gap:12px}.lst-appt-head{padding:12px}.lst-appt-head h3{font-size:20px!important}.lst-appt-footer{padding:8px 10px;max-height:28dvh;overflow-y:auto}.lst-appt-more>div{position:static;width:auto}}
`}</style><div className="lst-appt-dialog lst-appt-organized-v1" role="dialog" aria-modal="true" aria-label="Detalle de la cita"><header className="lst-appt-head"><div><p style={{ color: '#E4C687', fontSize: '13px', letterSpacing: '2px', margin: 0 }}>360studio · DETALLE DE LA CITA</p>
<h3 style={{ color: '#FFF8EE', fontSize: '26px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', margin: 0 }}>{viewApptModal.clientName}</h3>
<p style={{ color: '#E4C687', fontSize: 14, margin: '7px 0 0' }}>{viewApptModal.dateKey.split('-').reverse().join('/')} · {viewApptModal.time} · {viewApptModal.durationMinutes || 45} min</p>
<span style={{ display: 'inline-block', fontSize: 11, color: '#E4C687', marginTop: 7 }}>{viewApptModal.lifecycleStatus === 'cancelled' ? 'Cancelada' : viewApptModal.lifecycleStatus === 'no_show' ? 'No presentada' : viewApptModal.completedAt ? 'Finalizada' : viewApptModal.saturdayApproval?.status === 'rejected' ? 'Solicitud rechazada' : viewApptModal.saturdayApproval?.status === 'pending' ? 'Pendiente de aprobación' : viewApptModal.advancePayment?.status === 'pending' ? 'Anticipo pendiente' : 'Confirmada'}</span>
{viewApptModal.professionalName && <span className="lst-appt-professional" style={{display:'block'}}>Profesional: {viewApptModal.professionalName}</span>}</div><button type="button" autoFocus onClick={() => setViewApptModal(null)} aria-label="Cerrar detalle de la cita" style={{background:'transparent',border:'1px solid #655039',borderRadius:8,color:'#FFF8EE',minWidth:40,minHeight:40,cursor:'pointer'}}>✕</button></header><div className="lst-appt-body"><div className="lst-appt-column"><section>
              <h4 style={{ color: '#E4C687', fontSize: '14px', margin: '0 0 12px' }}>Servicios reservados</h4>
              {viewApptModal.services?.length ? viewApptModal.services.map((item, index) => <div key={index} style={{ backgroundColor: '#322A25', padding: '14px', border: '1px solid #3A312A', borderRadius: '8px', marginBottom: '8px', fontSize: '14px', lineHeight: 1.6, color: '#FFF8EE' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><strong>{bookingName(item.sub)}</strong>{viewApptModal.promotion?.serviceId === item.sub.id && renderPromotionBadge(viewApptModal)}</div>{item.variant && <span style={{ display: 'block', color: '#D6CBB8' }}>{item.variant.name}</span>}{renderBookedServicePrice(viewApptModal, item)}</div>) : <p style={{ color: '#E4C687', fontSize: '14px', lineHeight: 1.6, overflowWrap: 'anywhere' }}>{appointmentServiceNames(viewApptModal)}</p>}
            
{staffCanManageAppointments&&!viewApptModal.completedAt&&isActiveAppointment(viewApptModal)&&viewApptModal.services?.some(item=>isStraightening(item.sub))&&(<button type="button" onClick={() => {
              setEditingAppointment(viewApptModal);
              setTargetDateObj(new Date(viewApptModal.dateKey + 'T12:00:00'));
              setTargetDayName(viewApptModal.dayName); setTargetTime(viewApptModal.time);
              setModalClientName(viewApptModal.clientName); setModalPhone(viewApptModal.phone); setModalEmail(viewApptModal.email);
              setModalServices(viewApptModal.services || []); setModalWaiveDeposit(!!viewApptModal.depositWaived);
              setModalCatIndex(0); setModalSubIndex(0); setModalSelectedVariant(catalog[0]?.subservices[0]?.variants?.[0] || null);
              setViewApptModal(null); setIsModalOpen(true);
            }} style={{ background: '#322A25', color: '#FFF8EE', border: '1px solid #C5A059',
              borderRadius: '8px', padding: '12px', cursor: 'pointer' }}>Producto adicional · Alisado</button>)}
</section>
{viewApptModal.serverId && <section className="lst-appt-reception" aria-label="Caja de la cita">
  <button type="button" aria-haspopup="dialog"
    style={{minHeight:42, padding:'8px 14px', border:'1px solid #C5A059', borderRadius:8, background:'#322A25', color:'#FFF8EE'}}
    onClick={() => openSavedAppointmentCash(viewApptModal)}>Cobrar tickets</button>
</section>}
<section className="lst-appt-contact"><h4 className="lst-appt-section-title">Contacto</h4><div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', color: '#D6CBB8', fontSize: '13px', overflowWrap: 'anywhere' }}>
              <a href={`tel:${internationalPhone(viewApptModal.phone)}`} style={{ color: '#E4C687', padding: '8px 0' }}>{internationalPhone(viewApptModal.phone)}</a>
              {validRecipientPhone(viewApptModal.phone) && <a href={'https://wa.me/' + phoneDigits(viewApptModal.phone)} target="_blank" rel="noopener noreferrer" style={{ color: '#E4C687', padding: '8px 0' }}>Abrir WhatsApp</a>}
              <span style={{ padding: '8px 0' }}>{viewApptModal.email}</span>
            </div></section>
{viewApptModal.clientNote&&<section aria-label="Nota de la persona" style={{padding:12,border:'1px solid #B9955F',borderRadius:8,background:'#322A25',color:'#FFF8EE'}}><strong style={{color:'#E4C687',fontSize:13}}>Nota de la persona</strong><p style={{margin:'8px 0 0',whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:14,lineHeight:1.6}}>{viewApptModal.clientNote}</p></section>}
<details className="lst-appt-notices"><summary>Notas internas{viewApptModal.internalNotes ? ' · Con notas' : ''}</summary><section style={{ padding: '14px', background: '#322A25', border: '1px solid #3A312A', borderRadius: '8px' }}>
              <label htmlFor="appointment-internal-notes" style={{ color: '#E4C687', fontSize: '13px' }}>Notas internas · Solo 360studio</label>
              <textarea id="appointment-internal-notes" disabled={notesSaving} value={appointmentNoteDraft} onChange={event => setAppointmentNoteDraft(event.target.value)}
                rows={3} placeholder="Detalles para preparar o hacer seguimiento de esta cita"
                style={{ width: '100%', boxSizing: 'border-box', margin: '10px 0', padding: '10px', background: '#322A25',
                  color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', fontSize: '14px', resize: 'vertical' }} />
              <button type="button" disabled={notesSaving} onClick={saveAppointmentNotes} style={{ padding: '10px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 0, borderRadius: '6px', cursor: 'pointer' }}>{notesSaving ? 'Guardando…' : 'Guardar notas'}</button>
              {notesFeedback && <p role="status" style={{ color: '#E4C687', fontSize: 12, lineHeight: 1.5 }}>{notesFeedback}</p>}
            </section></details>
<details className="lst-appt-notices lst-appt-manage"><summary>Ficha, repetir o editar servicios</summary><div>{currentScreen === 'adminPanel' && <button type="button" onClick={() => {
              const email = normalizeEmail(viewApptModal.email);
              const matches = email ? listaClientes.filter(client => normalizeEmail(client.email) === email) : [];
              if (matches.length !== 1) {
                alert(matches.length > 1 ? 'Hay varias fichas con este email. Revisa sus datos en Clientes.' :
                  'No hay una ficha vinculada al email de esta cita. Revisa o registra la persona en Clientes.');
                return;
              }
              const client = matches[0];
              setReturnToAppointmentId(viewApptModal.id);
              setBusquedaCliente(client.registroId || client.email);
 setAgendaSidePanel(null); setViewApptModal(null);
              setAdminTab('clients'); setAgendaExpanded(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} style={{ padding: '12px', background: '#322A25', color: '#FFF8EE',
              border: '1px solid #C5A059', borderRadius: '8px', cursor: 'pointer' }}>Ficha de cliente · Diagnóstico y fórmulas</button>}
{currentScreen === 'adminPanel' && <button type="button" onClick={() => {
              if (!viewApptModal.services?.length) { alert('Esta cita antigua no tiene servicios estructurados. Crea una nueva cita y selecciona sus servicios.'); return; }
              const services = viewApptModal.services.map(item => {
                const category = catalog.find(category => category.subservices.some(service => service.id === item.sub.id));
                const sub = category?.subservices.find(service => service.id === item.sub.id);
                const variant = item.variant ? sub?.variants?.find(variant => variant.id === item.variant!.id) : null;
                return sub && category && (!item.variant || variant) ? { categoryId: category.id, categoryName: category.title, sub, variant: variant || null } : null;
              });
              if (services.some(item => !item)) { alert('Algún servicio o variante ya no existe. Crea una nueva cita con el catálogo actual.'); return; }
              const currentServices = services.filter((item): item is NonNullable<typeof item> => item !== null);
              const error = getInactiveServiceError(currentServices) || getStylingError(currentServices) || getTonerError(currentServices);
              if (error) { alert(error); return; }
              setRepeatAppointmentMode(true);
              setRescheduleModalAppt({ ...viewApptModal, services: currentServices, durationMinutes: getModalDuration(currentServices) });
              const next = new Date(); next.setHours(12, 0, 0, 0); next.setDate(next.getDate() + 1);
              setNewRescheduleDate(formatDateKey(next)); setNewRescheduleTime('');
              setViewApptModal(null);
            }} style={{ padding: '12px', background: '#322A25', color: '#FFF8EE', border: '1px solid #C5A059',
              borderRadius: '8px', cursor: 'pointer' }}>Repetir cita</button>}
{!viewApptModal.completedAt && isActiveAppointment(viewApptModal) && <button type="button" onClick={() => {
              setEditingAppointment(viewApptModal);
              setTargetDateObj(new Date(viewApptModal.dateKey + 'T12:00:00'));
              setTargetDayName(viewApptModal.dayName); setTargetTime(viewApptModal.time);
              setModalClientName(viewApptModal.clientName); setModalPhone(viewApptModal.phone); setModalEmail(viewApptModal.email);
              setModalServices(viewApptModal.services || []); setModalWaiveDeposit(!!viewApptModal.depositWaived);
              setModalCatIndex(0); setModalSubIndex(0); setModalSelectedVariant(catalog[0]?.subservices[0]?.variants?.[0] || null);
              setViewApptModal(null); setIsModalOpen(true);
            }} style={{ background: '#322A25', color: '#FFF8EE', border: '1px solid #C5A059',
              borderRadius: '8px', padding: '12px', cursor: 'pointer' }}>Editar servicios y duración</button>}</div></details></div><aside className="lst-appt-column"><section className="lst-appt-reception"><h4 className="lst-appt-section-title">Recepción</h4>{currentScreen === 'adminPanel' && <AppointmentArrivalTools key={(viewApptModal.serverId||viewApptModal.id)+':'+viewApptModal.lifecycleStatus+':'+String(viewApptModal.completedAt||'')} id={viewApptModal.serverId||viewApptModal.id} onCancel={()=>changeAppointmentStatus(viewApptModal,'cancelled')} />}
{!viewApptModal.completedAt && isActiveAppointment(viewApptModal) && (() => {
  const url = delayWhatsAppUrl(viewApptModal.phone);
  return <details className="lst-appt-notices"><summary>Avisar de un retraso de la persona</summary><section style={{ padding: '8px 0', background: '#29231F' }}>
    <p style={{ margin: '0 0 8px', color: '#E4C687', fontSize: '13px', fontWeight: 600 }}>¿La persona lleva 10 minutos de retraso?</p>
    {url ? <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 14px', minHeight: '44px', boxSizing: 'border-box', background: '#8FC98F', color: '#193923', borderRadius: '8px', fontWeight: 600, fontSize: '13px', textDecoration: 'none' }}><MessageCircle size={17} />WhatsApp · Cliente con retraso</a> : <p style={{ color: '#E4C687', fontSize: '12px', margin: 0 }}>Añade un teléfono válido a la cita para preparar el aviso.</p>}
    <p style={{ margin: '8px 0 0', color: '#D6CBB8', fontSize: '12px' }}>Envía este aviso solo si han pasado 10 minutos y la persona no ha llegado. Revísalo y pulsa Enviar en WhatsApp.</p>
  </section></details>;
})()}
{renderCourtesyAction(viewApptModal)}</section><section className="lst-appt-benefits"><h4 className="lst-appt-section-title">Bonos y ventajas</h4><div>            {currentScreen==='adminPanel'&&<AppointmentVoucherTools key={viewApptModal.serverId||viewApptModal.id} appointment={viewApptModal} onSaved={() => refreshAppointmentAfterVoucher(viewApptModal.serverId!)}/>}</div>
{currentScreen==='adminPanel'&&<ParkingPanel key={'parking-'+(viewApptModal.serverId||viewApptModal.id)} reference={viewApptModal.serverId||viewApptModal.id} duration={viewApptModal.durationMinutes||0}/>}</section>
{viewApptModal.depositWaived&&<p style={{fontSize:12,color:adminAppointmentText(viewApptModal)}}>Anticipo exento por administración{!viewApptModal.completedAt&&' · Importe del servicio pendiente de cobro en el salón.'}</p>}
{viewApptModal.saturdayApproval && ['pending', 'accepted', 'rejected'].includes(String(viewApptModal.saturdayApproval.status)) && isActiveAppointment(viewApptModal) && (
              <div style={{ border: '1px solid #C5A059', padding: '12px', borderRadius: '8px', color: '#FFF8EE' }}>
                <strong>{approvalTitle(viewApptModal.saturdayApproval.reason)}: {viewApptModal.saturdayApproval.status === 'pending' ? 'Pendiente de aprobación' : viewApptModal.saturdayApproval.status === 'accepted' ? 'Aceptado por Ana' : 'Rechazado'}</strong>
                <p>{viewApptModal.saturdayApproval.reference}</p>
                {approvalSaveError?.id === viewApptModal.id && <p role="alert" style={{ color: '#FFC4B5', fontSize: 13 }}>{approvalSaveError.message}</p>}
                {approvalSavingId === viewApptModal.id && <p role="status" style={{ color: '#E4C687', fontSize: 13 }}>Guardando la decisión en el Studio…</p>}
                {viewApptModal.saturdayApproval.status === 'pending' && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button type="button" disabled={approvalSavingId !== null} onClick={() => void saveAppointmentApproval(viewApptModal, 'accepted')}
                      style={{ padding: '10px', minHeight: 44, background: '#C99E52', color: '#29231F', border: '1px solid #C99E52', borderRadius: 6, cursor: approvalSavingId ? 'wait' : 'pointer', opacity: approvalSavingId ? 0.65 : 1 }}>
                      {approvalSavingId === viewApptModal.id ? 'Guardando…' : 'Aceptar solicitud'}
                    </button>
                    <button type="button" disabled={approvalSavingId !== null} onClick={() => void saveAppointmentApproval(viewApptModal, 'rejected')}
                      style={{ padding: '10px', minHeight: 44, background: '#322A25', color: '#FFF8EE', border: '1px solid #C99E52', borderRadius: 6, cursor: approvalSavingId ? 'wait' : 'pointer', opacity: approvalSavingId ? 0.65 : 1 }}>
                      {approvalSavingId === viewApptModal.id ? 'Guardando…' : 'Rechazar solicitud'}
                    </button>
                  </div>
                )}
                {viewApptModal.saturdayApproval.status === 'accepted' && phoneDigits(viewApptModal.phone) && <a style={{ color: '#E4C687' }} target="_blank" rel="noreferrer" href={`https://wa.me/${phoneDigits(viewApptModal.phone)}?text=${encodeURIComponent(viewApptModal.advancePayment?.status === 'pending' ? `Hola ${viewApptModal.clientName}. Ana ha aceptado tu solicitud para el ${viewApptModal.dateKey.split('-').reverse().join('/')} a las ${viewApptModal.time}. Para confirmar, realiza un Bizum de ${viewApptModal.advancePayment?.amount} € al ${bizConfig.bizumNumber}. Concepto: ${advancePaymentConcept(viewApptModal)}. Confirmaremos al comprobar el pago.` : generateWhatsAppMessage(viewApptModal.clientName, viewApptModal.dateKey.split('-').reverse().join('/'), viewApptModal.time))}`}>Abrir WhatsApp para avisar a la persona</a>}
              </div>
            )}
{viewApptModal.promotionOrigin && !viewApptModal.promotion && <p style={{ color: '#E4C687', fontSize: 13 }}>Promoción: {viewApptModal.promotionOrigin.title}</p>}
{viewApptModal.promotion && <section style={{ border: '1px solid #C99E52', padding: 12, borderRadius: 8, color: '#E4C687', fontSize: 13 }}><strong>Promoción aplicada · {viewApptModal.promotion.title}</strong><p>{viewApptModal.promotion.serviceName} · {viewApptModal.promotion.variantName}</p><p>{viewApptModal.promotion.originalAmount.toFixed(2)} € → {viewApptModal.promotion.finalAmount.toFixed(2)} € (−{viewApptModal.promotion.percent} %)</p>{viewApptModal.promotion.totalAfter != null && <p>{viewApptModal.promotion.orientative ? 'Total orientativo' : 'Total acordado'}: {viewApptModal.promotion.totalAfter.toFixed(2)} €</p>}<small>Descuento solo en este servicio. Los demás mantienen su precio.</small></section>}
{viewApptModal.advancePayment && ['pending', 'confirmed', 'received', 'paid'].includes(String(viewApptModal.advancePayment.status)) && Number(viewApptModal.advancePayment.amount) > 0 && isActiveAppointment(viewApptModal) && (
              <div style={{ border: '1px solid #C5A059', borderRadius: '8px', padding: '12px', color: '#FFF8EE', fontSize: '14px' }}>
                <strong>Reserva anticipada: {viewApptModal.advancePayment.amount} € · {['confirmed', 'received', 'paid'].includes(String(viewApptModal.advancePayment.status)) ? 'Pago confirmado' : 'Pendiente de pago'}</strong>
                <p>Código: {viewApptModal.advancePayment.reference}</p>
                {bizumSaveError?.id === viewApptModal.id && <p role="alert" style={{ color: '#FFC4B5', fontSize: 13, lineHeight: 1.5 }}>{bizumSaveError.message}</p>}
                {bizumSavingId === viewApptModal.id && <p role="status" style={{ color: '#E4C687', fontSize: 13 }}>Comprobando y guardando el anticipo en el Studio…</p>}
                {/* lst-bizum-reminder-v1 */}
                {staffCanManageAppointments && viewApptModal.advancePayment.status === 'pending' &&
                  (!viewApptModal.saturdayApproval || ['accepted','not_required'].includes(String(viewApptModal.saturdayApproval.status))) &&
                  (phoneDigits(viewApptModal.phone) && bizConfig.bizumNumber?.trim() ? (
                    <a target="_blank" rel="noopener noreferrer"
                      href={`https://wa.me/${phoneDigits(viewApptModal.phone)}?text=${encodeURIComponent(`Hola ${viewApptModal.clientName}. Te recordamos que tu cita en L’Studio Ana del ${viewApptModal.dateKey.split('-').reverse().join('/')} a las ${viewApptModal.time} está aceptada, pero aún está pendiente la reserva anticipada de ${viewApptModal.advancePayment.amount} €. Para confirmarla, realiza un Bizum al ${bizConfig.bizumNumber}. Concepto: ${advancePaymentConcept(viewApptModal)}. Si ya lo has realizado, muchas gracias; te confirmaremos la reserva cuando comprobemos el pago. ¡Gracias!`)}`}
                      style={{display:'block',boxSizing:'border-box',width:'fit-content',maxWidth:'100%',margin:'8px 0',padding:'10px 12px',minHeight:40,background:'#245F40',color:'#FFF8EE',borderRadius:6,fontWeight:700,fontSize:13,textDecoration:'none',lineHeight:1.5}}>
                      Recordar Bizum pendiente · WhatsApp
                    </a>
                  ) : <p style={{fontSize:12,color:'#E4C687'}}>Para recordar el Bizum, revisa el teléfono del cliente y el número de Bizum del Studio.</p>)}
                
                {staffCanManageAppointments && viewApptModal.advancePayment.status==='pending' &&
                  (!viewApptModal.saturdayApproval || ['accepted','not_required'].includes(String(viewApptModal.saturdayApproval.status))) &&
                  !!bizConfig.bizumNumber?.trim() &&
                  <button type="button" onClick={()=>void shareBizumCard(viewApptModal)}
                    style={{display:'block',margin:'8px 0',padding:'10px 12px',minHeight:44,background:'#245F40',color:'#FFF8EE',border:0,borderRadius:6,fontWeight:700,fontSize:13,cursor:'pointer'}}>
                    Compartir tarjeta Bizum
                  </button>}
                {viewApptModal.advancePayment.status === 'pending' && (
                  <button type="button" disabled={bizumSavingId !== null} onClick={() => void confirmBizumReceived(viewApptModal)}
                    style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', padding: '10px', border: 'none', borderRadius: '6px', cursor: bizumSavingId ? 'wait' : 'pointer', opacity: bizumSavingId ? 0.65 : 1 }}>
                    {bizumSavingId === viewApptModal.id ? 'Guardando confirmación…' : 'Confirmar Bizum recibido'}
                  </button>
                )}
              </div>
            )}
{!isActiveAppointment(viewApptModal) && <p style={{ color: '#D6CBB8', fontSize: '12px' }}>El registro se conserva en «Citas del día» y en el buscador. No ocupa un hueco ni se añade como visita realizada al pasaporte.</p>}
<details className="lst-appt-notices"><summary>Notificaciones · Email, WhatsApp y push</summary>
{!viewApptModal.completedAt && currentScreen === 'adminPanel' && (
              <section style={{ padding: '14px', background: '#322A25', border: '1px solid #3A312A', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h4 style={{ color: '#E4C687', fontSize: '14px', margin: 0 }}>Emails automáticos de la cita</h4>
                  <button type="button" onClick={loadAppointmentEmails} style={{ padding: '8px 12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 0, borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>{appointmentEmailsLoading ? 'Cargando…' : 'Consultar estado'}</button>
                </div>
                {!validRecipientEmail(viewApptModal.email) && <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.6, margin: '10px 0 0' }}>Esta reserva no tiene una dirección de email válida: no se enviará ningún correo. Revisa el email de la persona.</p>}
                {appointmentEmailsError && <p style={{ color: '#C0392B', fontSize: '12px', margin: '10px 0 0' }}>{appointmentEmailsError}</p>}
                {appointmentEmails.length > 0 && (
                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {appointmentEmails.map(row => (
                      <div key={row.id} style={{ fontSize: '12px', lineHeight: 1.6, color: '#FFF8EE', background: '#29231F', border: '1px solid #3A312A', borderRadius: '6px', padding: '10px' }}>
                        <strong>{emailKindLabel(row.kind)}</strong> · <span style={{ color: emailStatusColor(row.status) }}>{emailStatusLabel(row.status)}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px' }}>{row.subject}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px' }}>Para: {row.to_email || '(sin email)'} · Programado: {new Date(row.scheduled_at).toLocaleString('es-ES')}{row.sent_at ? ` · Enviado: ${new Date(row.sent_at).toLocaleString('es-ES')} (${row.provider})` : ''}{row.attempts ? ` · Intentos: ${row.attempts}` : ''}</span>
                        {row.last_error && <span style={{ display: 'block', color: '#C0392B', marginTop: '4px' }}>{row.last_error}</span>}
                      </div>
                    ))}
                  </div>
                )}
                {appointmentEmails.length === 0 && !appointmentEmailsLoading && !appointmentEmailsError && validRecipientEmail(viewApptModal.email) && <p style={{ color: '#D6CBB8', fontSize: '12px', margin: '10px 0 0' }}>Pulsa «Consultar estado» para ver los emails programados y enviados de esta cita.</p>}
              </section>
            )}
{!viewApptModal.completedAt && currentScreen === 'adminPanel' && (
              <section style={{ padding: '14px', background: '#322A25', border: '1px solid #3A312A', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h4 style={{ color: '#E4C687', fontSize: '14px', margin: 0 }}>WhatsApp automático de la cita</h4>
                  <button type="button" onClick={loadAppointmentWhatsApp} style={{ padding: '8px 12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 0, borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>{appointmentWhatsAppLoading ? 'Cargando…' : 'Consultar estado'}</button>
                </div>
                {!validRecipientPhone(viewApptModal.phone) && <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.6, margin: '10px 0 0' }}>Esta reserva no tiene un teléfono válido: no se enviará ningún WhatsApp. Revisa el teléfono de la persona.</p>}
                {appointmentWhatsAppError && <p style={{ color: '#C0392B', fontSize: '12px', margin: '10px 0 0' }}>{appointmentWhatsAppError}</p>}
                {appointmentWhatsApp.length > 0 && (
                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {appointmentWhatsApp.map(row => (
                      <div key={row.id} style={{ fontSize: '12px', lineHeight: 1.6, color: '#FFF8EE', background: '#29231F', border: '1px solid #3A312A', borderRadius: '6px', padding: '10px' }}>
                        <strong>{emailKindLabel(row.kind)}</strong> · <span style={{ color: whatsappStatusColor(row.status) }}>{whatsappStatusLabel(row.status)}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px', whiteSpace: 'pre-line' }}>{row.body_text}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px' }}>Para: {row.to_phone} · Programado: {new Date(row.scheduled_at).toLocaleString('es-ES')}{row.sent_at ? ` · Enviado: ${new Date(row.sent_at).toLocaleString('es-ES')}` : ''}{row.delivered_at ? ` · Entregado: ${new Date(row.delivered_at).toLocaleString('es-ES')}` : ''}{row.attempts ? ` · Intentos: ${row.attempts}` : ''}</span>
                        {row.last_error && <span style={{ display: 'block', color: '#C0392B', marginTop: '4px' }}>{row.last_error}</span>}
                      </div>
                    ))}
                  </div>
                )}
                {appointmentWhatsApp.length === 0 && !appointmentWhatsAppLoading && !appointmentWhatsAppError && validRecipientPhone(viewApptModal.phone) && <p style={{ color: '#D6CBB8', fontSize: '12px', margin: '10px 0 0' }}>Pulsa «Consultar estado» para ver los WhatsApp programados y enviados de esta cita.</p>}
                {appointmentWhatsApp.some(row => row.kind === 'confirmation' && (row.status === 'failed' || row.status === 'skipped') && (row.attempts ?? 0) < 5) && (
                  <button type="button" onClick={async () => {
                    const appointmentId = viewApptModal.serverId;
                    if (!appointmentId) { alert('Guarda la reserva primero para poder reintentar su confirmación.'); return; }
                    try {
                      const result = await studioApi.retryWhatsAppConfirmation(studioApi.currentToken()!, appointmentId);
                      alert(result.retried > 0 ? 'Confirmación reencolada y enviada de nuevo. Consulta el estado en unos segundos.' : 'No hay ninguna confirmación con error que se pueda reintentar.');
                      loadAppointmentWhatsApp();
                    } catch { alert('No se pudo reintentar la confirmación. Inténtalo de nuevo en unos segundos.'); }
                  }} style={{ marginTop: '10px', padding: '8px 12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 0, borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Reintentar confirmación</button>
                )}
              </section>
            )}
{!viewApptModal.completedAt && currentScreen === 'adminPanel' && (
              <section style={{ padding: '14px', background: '#322A25', border: '1px solid #3A312A', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h4 style={{ color: '#E4C687', fontSize: '14px', margin: 0 }}>Notificaciones push de la cita</h4>
                  <button type="button" onClick={loadAppointmentPushes} style={{ padding: '8px 12px', background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 0, borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>{appointmentPushesLoading ? 'Cargando…' : 'Consultar estado'}</button>
                </div>
                {appointmentPushesError && <p style={{ color: '#C0392B', fontSize: '12px', margin: '10px 0 0' }}>{appointmentPushesError}</p>}
                {appointmentPushes.length > 0 && (
                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {appointmentPushes.map(row => (
                      <div key={row.id} style={{ fontSize: '12px', lineHeight: 1.6, color: '#FFF8EE', background: '#29231F', border: '1px solid #3A312A', borderRadius: '6px', padding: '10px' }}>
                        <strong>{pushKindLabel(row.kind)}</strong> · <span style={{ color: pushStatusColorAdmin(row.status) }}>{pushStatusLabelAdmin(row.status)}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px' }}>Dispositivo: {row.studio_push_subscriptions?.user_agent || '(sin datos)'} · Intentos: {row.attempts}</span>
                        <span style={{ display: 'block', color: '#D6CBB8', marginTop: '4px' }}>Programado: {new Date(row.created_at).toLocaleString('es-ES')}{row.delivered_at ? ` · Entregado: ${new Date(row.delivered_at).toLocaleString('es-ES')}` : ''}</span>
                        {row.last_error && <span style={{ display: 'block', color: '#C0392B', marginTop: '4px' }}>{row.last_error}</span>}
                      </div>
                    ))}
                  </div>
                )}
                {appointmentPushes.length === 0 && !appointmentPushesLoading && !appointmentPushesError && <p style={{ color: '#D6CBB8', fontSize: '12px', margin: '10px 0 0' }}>Pulsa «Consultar estado» para ver los envíos push de esta cita.</p>}
              </section>
            )}
<div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '5px', borderTop: '1px solid rgba(212, 175, 55, 0.2)', paddingTop: '12px' }}>
              <span style={{ color: '#E4C687', fontSize: '13px', fontWeight: 'bold' }}>Abrir mensaje de WhatsApp o copiar texto:</span>              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {phoneDigits(viewApptModal.phone) && <a href={`https://wa.me/${phoneDigits(viewApptModal.phone)}?text=${encodeURIComponent(generateWhatsAppMessage(viewApptModal.clientName, viewApptModal.dateKey.split('-').reverse().join('/'), viewApptModal.time))}`} target="_blank" rel="noreferrer" style={{ backgroundColor: '#8FC98F', color: '#2C5538', padding: '10px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  WhatsApp
                </a>}
                <button type="button" onClick={() => {
                  const textoEmail = generateWhatsAppMessage(viewApptModal.clientName, viewApptModal.dateKey.split('-').reverse().join('/'), viewApptModal.time);
                  navigator.clipboard.writeText(textoEmail);
                  alert('¡Texto del recordatorio copiado al portapapeletas!');
                }} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', padding: '10px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', textAlign: 'center', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  Copiar Mensaje
                </button>
              </div>
            </div></details></aside></div><footer className="lst-appt-footer">{viewApptModal.completedAt ? <p style={{ color: '#D6CBB8', fontSize: '13px', lineHeight: 1.6 }}>Servicio finalizado. Puedes gestionar el historial desde Clientes → Editar pasaporte e historial.</p> : <button type="button" disabled={completingAppointmentId!==null} onClick={() => markAppointmentCompleted(viewApptModal)} style={{ backgroundColor: '#8FC98F', border: '1px solid #3E6B47', color: '#2C5538', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', minHeight: '44px', fontSize: '14px' }}>{completingAppointmentId?'Guardando visita…':'Finalizar servicio'}</button>}
<button type="button" onClick={() => { setRepeatAppointmentMode(false); setRescheduleModalAppt(viewApptModal); setNewRescheduleDate(viewApptModal.dateKey); setNewRescheduleTime(viewApptModal.time); setViewApptModal(null); }} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', minHeight: '44px', fontSize: '14px' }}>Cambiar cita</button><details className="lst-appt-more"><summary>Más acciones</summary><div>{!viewApptModal.completedAt && isActiveAppointment(viewApptModal) && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button type="button" disabled={adminStatusBusy||viewApptModal.lifecycleStatus==='cancelled'} onClick={() => changeAppointmentStatus(viewApptModal, 'cancelled')} style={{ padding: '10px', border: '1px solid #3A312A', color: '#C0392B', background: '#322A25', borderRadius: '6px', cursor: 'pointer' }}>{viewApptModal.lifecycleStatus === 'cancelled' ? 'Cita cancelada' : 'Cancelar cita'}</button>

            </div>}{!viewApptModal.completedAt && isActiveAppointment(viewApptModal) && (<button type="button" onClick={() => changeAppointmentStatus(viewApptModal, 'no_show')} style={{ padding: '10px', border: '1px solid #C5A059', color: '#D6CBB8', background: '#322A25', borderRadius: '6px', cursor: 'pointer' }}>No se presentó</button>)}
<button disabled={deletingAppointmentId !== null} onClick={(e) => void handleDeleteAppointment(viewApptModal.id, e)} style={{ backgroundColor: '#F2DCD8', border: '1px solid #C0392B', color: '#8A2F23', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: 'bold' }}>{deletingAppointmentId === viewApptModal.id ? 'Eliminando…' : 'Eliminar cita'}</button></div></details></footer></div></>) : (<ClientAppointmentDetail
            title="Mi cita"
            date={viewApptModal.dateKey.split('-').reverse().join('/')}
            time={viewApptModal.time}
            status={viewApptModal.lifecycleStatus==='cancelled'?'Cancelada':viewApptModal.lifecycleStatus==='no_show'?'No realizada':viewApptModal.completedAt?'Realizada':viewApptModal.saturdayApproval?.status==='rejected'?'Solicitud no aceptada':viewApptModal.saturdayApproval?.status==='pending'?'Pendiente de aprobación':viewApptModal.advancePayment?.status==='pending'?'Anticipo pendiente':'Confirmada'}
            promotion={renderPromotionBadge(viewApptModal)}
            services={<>{viewApptModal.services?.length?viewApptModal.services.map((item,index)=><div key={index} style={{padding:'10px 0',borderBottom:'1px solid #655039',fontSize:14,lineHeight:1.6}}><strong>{bookingName(item.sub)}</strong>{item.variant&&<span style={{display:'block',color:'#D6CBB8',fontSize:12}}>{item.variant.name}</span>}{renderBookedServicePrice(viewApptModal,item)}</div>):<p style={{fontSize:14,lineHeight:1.6}}>{appointmentServiceNames(viewApptModal)}</p>}{viewApptModal.clientNote&&<section aria-label="Tu nota para esta cita" style={{padding:12,border:'1px solid #655039',borderRadius:7,marginTop:10}}><strong>Tu nota para esta cita</strong><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginBottom:0}}>{viewApptModal.clientNote}</p></section>}</>}
            canModify={!viewApptModal.completedAt&&isActiveAppointment(viewApptModal)&&viewApptModal.saturdayApproval?.status!=='rejected'&&canManageAppointment(viewApptModal)}
            policy={!viewApptModal.completedAt&&isActiveAppointment(viewApptModal)&&viewApptModal.saturdayApproval?.status!=='rejected'?policyNotice():null}
            onChange={()=>{setRepeatAppointmentMode(false);setRescheduleError('');setRescheduleModalAppt(viewApptModal);setNewRescheduleDate(viewApptModal.dateKey);setNewRescheduleTime(viewApptModal.time);setViewApptModal(null);}}
            onCancel={()=>{setCancellationError('');setCancelApptModal(viewApptModal);setViewApptModal(null);}}
            onClose={()=>setViewApptModal(null)}
          />)}
        </div>
      )}

      {/* MODAL MODIFICAR HORA DE CITA */}
      {rescheduleModalAppt && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1100 }}>
          <div role="dialog" aria-modal="true" aria-label={t('changeDate')} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', maxWidth: '500px', width: '100%', boxSizing: 'border-box', maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ color: '#E4C687', fontSize: '24px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: 0 }}>{repeatAppointmentMode ? t('appointmentRepeatAction') : t('changeDate')}</h3>
            <p style={{ color: '#D6CBB8', fontSize: '14px', margin: 0 }}>{t('navProfile')}: <strong style={{ color: '#FFF8EE' }}>{rescheduleModalAppt.clientName}</strong></p>
            <div style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '9px', padding: '14px', color: '#D6CBB8', fontSize: '13px', lineHeight: 1.7 }}>
              {(repeatAppointmentMode ? t('appointmentSource') : t('appointmentCurrent')) + ':'} {new Date(rescheduleModalAppt.dateKey+'T12:00:00').toLocaleDateString(portalLocale)} · {rescheduleModalAppt.time}<br />
              {tf('appointmentDuration',{minutes:rescheduleModalAppt.durationMinutes||45})} · {t(repeatAppointmentMode?'appointmentRepeatNote':'appointmentKeepServices')}
            </div>
            {!repeatAppointmentMode&&!canManageAppointment(rescheduleModalAppt)?<>
              {policyNotice()}
              <button type="button" onClick={()=>setRescheduleModalAppt(null)} style={{background:'transparent',border:'1px solid #655039',borderRadius:8,color:'#FFF8EE',minHeight:44,padding:12,cursor:'pointer'}}>{t('navAppointments')}</button>
            </>:<>
            {!staffCanManageAppointments&&<p style={{fontSize:12,color:'#E4C687',lineHeight:1.6,margin:0}}>{t('appointmentPolicy24h')}</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: '#E4C687', fontSize: '14px', fontWeight: 'bold' }}>{t('appointmentNewDate')}</label>
              <input type="date" disabled={rescheduleSaving||(!repeatAppointmentMode&&!canManageAppointment(rescheduleModalAppt))} value={newRescheduleDate} onChange={(e) => { setNewRescheduleDate(e.target.value); setNewRescheduleTime(''); setRescheduleError(''); }} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '16px', minHeight: 44 }} />
            </div>
            <section aria-label={t('chooseHour')}>
              <p style={{ color: '#E4C687', fontSize: 14, margin: '0 0 8px' }}>{t('fullSlots')}</p>
              {clientRescheduleActive&&<div style={{fontSize:13,color:'#E4C687',lineHeight:1.6,marginBottom:10}}>
                {!rescheduleAvailabilityReady&&<p role={rescheduleAvailability?.error?'alert':'status'}>{rescheduleAvailability?.error?localActionError(rescheduleAvailability.error,'portalErrorAvailability',rescheduleAvailability.errorKey):t('portalCheckingTimes')}</p>}
                <button type="button" className="studio-btn-ghost" disabled={rescheduleSaving||rescheduleAvailability?.loading} onClick={()=>setRescheduleAvailabilityReload(value=>value+1)}>{rescheduleAvailability?.error?t('portalRetry'):t('portalRefreshTimes')}</button>
              </div>}
              {(!clientRescheduleActive||rescheduleAvailabilityReady)&&<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, maxHeight: '32vh', overflowY: 'auto', padding: 3 }}>
                {Array.from({ length: Math.ceil(1440 / agendaStep) }, (_, index) => minuteTime(index * agendaStep))
                  .filter(time => /^\d{4}-\d{2}-\d{2}$/.test(newRescheduleDate) && (enableOutOfHours || isAgendaTimeWorking(new Date(newRescheduleDate + 'T12:00:00'), time, rescheduleModalAppt.durationMinutes || 45)))
                  .map(time => {
                    const unavailable = (!repeatAppointmentMode&&!canManageAppointment(rescheduleModalAppt)) || (!staffCanManageAppointments&&!canChangePortalAppointment({dateKey:newRescheduleDate,time})) || isDateBlockedByHoliday(newRescheduleDate) || timeBlockConflict(newRescheduleDate, time, rescheduleModalAppt.durationMinutes || 45) ||
                      (!!getRescheduleConflict(repeatAppointmentMode ? { ...rescheduleModalAppt, id: '' } : rescheduleModalAppt, newRescheduleDate, time) && !enableDoubleBooking);
                    const selected = newRescheduleTime === time;
                    return <button key={time} type="button" disabled={rescheduleSaving || unavailable} aria-pressed={selected} onClick={() => { setNewRescheduleTime(time); setRescheduleError(''); }}
                      style={{ minHeight: 52, borderRadius: 8, border: selected ? '2px solid #E4C687' : '1px solid #67543C', background: selected ? '#C49A58' : '#221D19', color: selected ? '#221D19' : '#FFF8EE', opacity: unavailable ? .4 : 1, cursor: unavailable ? 'not-allowed' : 'pointer' }}>
                      <strong>{time}</strong><small style={{ display: 'block', fontSize: 10, marginTop: 3 }}>{unavailable ? t('noSlots') : selected ? t('appointmentSelectedSlot') : t('slotsAvailable')}</small>
                    </button>;
                  })}
              </div>}
              <p style={{ color: '#D6CBB8', fontSize: 12 }}>{t('appointmentKeepServices')}</p>
              {newRescheduleTime && <p style={{ color: '#E4C687', fontSize: 14 }}>{t('appointmentNewDate')}: {new Date(newRescheduleDate+'T12:00:00').toLocaleDateString(portalLocale)} · {newRescheduleTime}</p>}
              {rescheduleError && <p role="alert" style={{ color: '#FFB4A9', fontSize: 13 }}>{rescheduleError}</p>}
            </section>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button type="button" disabled={rescheduleSaving} onClick={() => setRescheduleModalAppt(null)} style={{ background: 'none', border: '1px solid #3A312A', color: '#D6CBB8', padding: '8px 14px', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}>{t('portalClose')}</button>
              <button type="button" disabled={rescheduleSaving||(clientRescheduleActive&&!rescheduleAvailabilityReady)||(!repeatAppointmentMode&&!canManageAppointment(rescheduleModalAppt))} onClick={async () => {
                if (rescheduleSavingRef.current) return;
                if(!repeatAppointmentMode&&!canManageAppointment(rescheduleModalAppt)){setRescheduleError(localActionError(CANCELLATION_NOTICE,'portalErrorChange'));return;}
                if(!staffCanManageAppointments&&!canChangePortalAppointment({dateKey:newRescheduleDate,time:newRescheduleTime})){setRescheduleError(t('appointmentPolicy24h'));return;}
                if (!repeatAppointmentMode && !isActiveAppointment(rescheduleModalAppt)) { alert(t('appointmentInactive')); return; }
                if (!/^\d{4}-\d{2}-\d{2}$/.test(newRescheduleDate) || !/^\d{2}:\d{2}$/.test(newRescheduleTime)) { alert(t('chooseDateTime')); return; }
                if (isDateBlockedByHoliday(newRescheduleDate)) { alert(t('salonClosed')); return; }
                if (timeBlockConflict(newRescheduleDate, newRescheduleTime, rescheduleModalAppt.durationMinutes || 45)) { alert(t('portalErrorSlot')); return; }
                const conflict = getRescheduleConflict(repeatAppointmentMode ? { ...rescheduleModalAppt, id: '' } : rescheduleModalAppt, newRescheduleDate, newRescheduleTime);
                if (conflict && !enableDoubleBooking) { alert(t('portalErrorSlot')); return; }
                const date = new Date(`${newRescheduleDate}T12:00:00`);
                if (!enableOutOfHours && !isAgendaTimeWorking(date, newRescheduleTime, rescheduleModalAppt.durationMinutes || 45)) {
                  alert(t('portalErrorSlot')); return;
                }
                if (repeatAppointmentMode) {
                  if (new Date(newRescheduleDate + 'T' + newRescheduleTime + ':00').getTime() <= Date.now()) { alert(t('appointmentFuture')); return; }
                  const services = (rescheduleModalAppt.services || []).map(clearAppointmentDiscount);
                  const error = getInactiveServiceError(services) || getStylingError(services) || getTonerError(services);
                  if (error) { alert(error); return; }
                  const repeated: Appointment = {
                    id: repeatDraftId.current || (repeatDraftId.current = crypto.randomUUID()), bookingChannel: 'admin', dateKey: newRescheduleDate, time: newRescheduleTime,
                    dayName: date.toLocaleDateString('es-ES', { weekday: 'long' }),
                    clientName: rescheduleModalAppt.clientName, phone: rescheduleModalAppt.phone, email: rescheduleModalAppt.email,
                    durationMinutes: rescheduleModalAppt.durationMinutes, services,
                    professionalId: rescheduleModalAppt.professionalId, professionalName: rescheduleModalAppt.professionalName,
                    selectedVariant: services[0]?.variant || null,
                    serviceCategory: Array.from(new Set(services.map(item => item.categoryName))).join(' + '),
                    serviceSubcategory: 'RESERVADO ' + services.map(item => bookingName(item.sub) + (item.variant ? ' (' + item.variant.name + ')' : '')).join(' + '),
                    remindersStatus: { email48h: false, whatsapp48h: false, whatsapp24h: false, whatsapp2h: false }
                  };
                  // Repetir desde la intranet es una reserva directa de administración.
                  if (serviceDepositAmount(repeated.services,repeated.durationMinutes)>0) {
                    repeated.advancePayment = createAdvancePayment(repeated.services,repeated.durationMinutes);
                    repeated.serviceSubcategory = repeated.serviceSubcategory.replace(/^RESERVADO/, 'PENDIENTE BIZUM');
                    setRescheduleModalAppt(null); setRepeatAppointmentMode(false); setAdvancePaymentModal(repeated); return;
                  }
                  rescheduleSavingRef.current = true; setRescheduleSaving(true); setRescheduleError('');
                  try {
                    const saved = await persistPendingAppointment(repeated);
                    setAppointments(previous => [...previous.filter(item => item.id !== saved.id && !(saved.serverId && item.serverId === saved.serverId)), saved]);
                    setFechaSeleccionada(date); setRescheduleModalAppt(null); setRepeatAppointmentMode(false); setViewApptModal(saved);
                    repeatDraftId.current = '';
                  } catch (error) {
                    setRescheduleError(localActionError(error,'portalErrorBooking'));
                  } finally { rescheduleSavingRef.current = false; setRescheduleSaving(false); }
                  return;
                }
                rescheduleSavingRef.current = true; setRescheduleSaving(true); setRescheduleError('');
                try {
                  const token = studioApi.currentToken();
                  if (!studioApi.serverConfigured || !token) throw new Error('Necesitas conexión y una sesión válida para guardar el cambio.');
                  const source = rescheduleModalAppt;
                  const row=await persistVerifiedAppointmentMove(token,source.serverId||source.id,newRescheduleDate,newRescheduleTime,date.toLocaleDateString('es-ES',{weekday:'long'}));
                  const saved=mapServerAppointment(row);
                  setAppointments(previous => previous.map(item => item.id === source.id || item.serverId === saved.serverId ? saved : item));
                  setFechaSeleccionada(date); setRescheduleModalAppt(null); setViewApptModal(saved);
                } catch (error) {
                  setRescheduleAvailabilityReload(value=>value+1);
                  setRescheduleError(localActionError(error,'portalErrorChange'));
                } finally { rescheduleSavingRef.current = false; setRescheduleSaving(false); }

              }} style={{ background: 'linear-gradient(135deg, #C99E52 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '8px 14px', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>{rescheduleSaving ? t('portalSaving') : repeatAppointmentMode ? t('appointmentCreateNew') : t('appointmentSaveChange')}</button>
            </div>
            </>}
          </div>
        </div>
      )}
      {cancelApptModal && (
        <div role="dialog" aria-modal="true" aria-label={t('appointmentCancel')} style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(28, 22, 18, 0.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#221D19', border: '1px solid rgba(212, 175, 55, 0.45)', borderRadius: '16px', padding: '24px', maxWidth: '420px', width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '88vh', overflowY: 'auto' }}>
            <h3 style={{ color: '#C99E52', fontSize: '24px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: 0 }}>{t('appointmentCancel')}</h3>
            <div style={{ backgroundColor: 'rgba(255, 248, 238, 0.06)', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '9px', padding: '14px', color: '#FFF8EE', fontSize: '13px', lineHeight: 1.7 }}>
              {new Date(cancelApptModal.dateKey+'T12:00:00').toLocaleDateString(portalLocale)} · {cancelApptModal.time}<br />
              <span style={{ color: '#D6CBB8' }}>{(cancelApptModal.services?.length ? cancelApptModal.services.map(item => (staffCanManageAppointments ? bookingName(item.sub) : portalServiceTitle(item.sub)) + (item.variant ? ` (${staffCanManageAppointments ? item.variant.name : variantText(item.variant,item.sub)})` : '')).join(' + ') : appointmentServiceNames(cancelApptModal))}</span>
            </div>
            {!canManageAppointment(cancelApptModal)&&policyNotice()}
            {cancellationError&&<p role="alert" style={{fontSize:13,color:'#FFB4A9',lineHeight:1.6}}>{cancellationError}</p>}
            {cancelApptModal.advancePayment?.status === 'pending' && (
              <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.6, margin: 0, background: 'rgba(201, 158, 82, 0.1)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '8px', padding: '10px 12px' }}>
                {tf('appointmentCancelDeposit',{amount:new Intl.NumberFormat(portalLocale,{style:'currency',currency:'EUR'}).format(cancelApptModal.advancePayment.amount),reference:cancelApptModal.advancePayment.reference})}
              </p>
            )}
            {canManageAppointment(cancelApptModal)&&<>
            <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: 0 }}>{t('appointmentCancelEffect')}</p>
            {!staffCanManageAppointments&&<p style={{fontSize:12,color:'#E4C687',lineHeight:1.6,margin:0}}>{t('appointmentPolicy24h')}</p>}
            </>}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: '4px' }}>
              <button type="button" disabled={cancellationBusy} onClick={() => {setCancelApptModal(null);setCancellationError('');}} style={{ background: 'none', border: '1px solid rgba(212, 175, 55, 0.4)', color: '#FFF8EE', padding: '12px 16px', minHeight: '44px', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>{t('appointmentKeep')}</button>
              {canManageAppointment(cancelApptModal)&&<button type="button" disabled={cancellationBusy||!canManageAppointment(cancelApptModal)} onClick={() => void handleConfirmCancelAppointment(cancelApptModal)} style={{ background: '#9B3C2D', border: 'none', color: '#FFF8EE', padding: '12px 16px', minHeight: '44px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>{cancellationBusy?t('appointmentCancelling'):t('voucherConfirmCancel')}</button>}
            </div>
          </div>
        </div>
      )}
    </div>
    </MaintenancePortal>
  );
}


// No appointment details travel over Broadcast; rows are read through the authenticated API.
function useLiveAgenda(enabled:boolean,onRows:(rows:Record<string,any>[],blocks:Record<string,any>[])=>void){
  const [status,setStatus]=useState('Conexión de la agenda…');
  const [notice,setNotice]=useState('');
  const applyRef=useRef(onRows);applyRef.current=onRows;
  const refreshRef=useRef<()=>void>(()=>{});
  useEffect(()=>{
    if(!enabled)return;
    let stopped=false,client:ReturnType<typeof createClient>|null=null,channel:ReturnType<ReturnType<typeof createClient>['channel']>|null=null;
    let timer:ReturnType<typeof setTimeout>|undefined,busy=false,again=false,ready=false,liveSubscribed=false,connectionFailed=false;
    let ids=new Set<string>();
    const token=studioApi.currentToken();
    const refresh=async()=>{
      if(stopped||!token||document.hidden)return;
      if(busy){again=true;return;}
      busy=true;
      try{
        const data=await studioApi.syncAll<{appointments?:Record<string,any>[];timeBlocks?:Record<string,any>[];role?:string}>(token,['appointments','timeBlocks']);
        if(stopped||studioApi.currentToken()!==token)return;
        if(data.role!=='admin'||!Array.isArray(data.appointments)||!Array.isArray(data.timeBlocks))throw new Error('No se pudo actualizar la agenda.');
        const nextIds=new Set(data.appointments.map(row=>String(row.id)));
        const added=ready?data.appointments.filter(row=>!ids.has(String(row.id))):[];
        ids=nextIds;ready=true;
        applyRef.current(data.appointments,data.timeBlocks!);
        setStatus(liveSubscribed?'Agenda conectada en directo':connectionFailed?'Agenda actualizada · sin conexión en directo':'Agenda actualizada · conexión en curso');
        if(added.length)setNotice(added.length===1?'Nueva cita recibida':'Nuevas citas recibidas: '+added.length);
      }catch(error){if(!stopped)setStatus('No se pudo actualizar la agenda. Pulsa Actualizar.');}
      finally{busy=false;if(again&&!stopped){again=false;void refresh();}}
    };
    const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>void refresh(),250);};
    refreshRef.current=()=>void refresh();
    let connectionGeneration=0;
    const connect=async()=>{
      const generation=++connectionGeneration;connectionFailed=false;
      if(!token||document.hidden||stopped)return;
      try{
        const [config,{createClient}]=await Promise.all([studioApi.fetchAgendaLive(token),import('@supabase/supabase-js')]);
        if(stopped||document.hidden||generation!==connectionGeneration)return;
        client=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||import.meta.env.VITE_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
        channel=client.channel(config.topic,{config:{private:false}})
          .on('broadcast',{event:'appointments_changed'},schedule)
          .subscribe((state)=>{
            if(stopped||generation!==connectionGeneration)return;
            if(state==='SUBSCRIBED'){liveSubscribed=true;connectionFailed=false;setStatus('Actualizando agenda…');void refresh();}
            else if(state==='CHANNEL_ERROR'||state==='TIMED_OUT'||state==='CLOSED'){liveSubscribed=false;connectionFailed=true;setStatus('Conexión de agenda interrumpida. Pulsa Actualizar.');}
          });
      }catch(error){if(!stopped&&generation===connectionGeneration){connectionFailed=true;setStatus((error instanceof Error?error.message:'No se pudo conectar la agenda en directo.')+' Pulsa Actualizar.');}}
    };
    const disconnect=()=>{connectionGeneration++;liveSubscribed=false;if(client&&channel)void client.removeChannel(channel);channel=null;if(client)client.realtime.disconnect();client=null;};
    const visibility=()=>{if(document.hidden){disconnect();setStatus('Agenda en pausa mientras esta pestaña está oculta');}else void connect();};
    const focus=()=>{if(!document.hidden)void refresh();};
    refreshRef.current=()=>{setStatus('Reconectando la agenda…');disconnect();void connect();void refresh();};
    document.addEventListener('visibilitychange',visibility);window.addEventListener('focus',focus);
    void connect();
    const onlineFallbackTimer=window.setInterval(()=>{if(!document.hidden)void refresh();},30000);
    return()=>{window.clearInterval(onlineFallbackTimer);stopped=true;clearTimeout(timer);disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('focus',focus);refreshRef.current=()=>{};};
  },[enabled]);
  return {status,notice,dismiss:()=>setNotice(''),refresh:()=>refreshRef.current()};
}
// lst-client-list-v1

// lst-weekly-hours-installed-v1

// lst-bizum-catalog-only-v1

// lst-opinions-installed-v1

// lst-crm-client-access-v1

// lst-lost-demand-v1

// lst-bonos-bottom-nav-v1

// lst-google-reviews-card-v1

// lst-promos-in-news-v1

// lst-visit-links-icons-v1

// lst-unified-search-v1

// lst-repeat-in-appointments-v1

// lst-booking-initial-date-sync-v1

// lst-agenda-soft-states-v1

// lst-appointment-move-refresh-v1
// lst-shop-separate-tab-v1

// lst-shop-portal-nav-v1
