import ShopRealOrders from './ShopRealOrders'; // lst-shop-real-orders-v1
import ShopTestOrders from './ShopTestOrders'; // lst-shop-test-orders-v1
import ShopAdminPreview from './ShopAdminPreview'; // lst-shop-admin-preview-v1
import ShopOpeningControl from './ShopOpeningControl'; // lst-shop-opening-v1
import ShopOrderAlerts from './ShopOrderAlerts'; // lst-shop-alerts-v1
import ShopComingSoon from './ShopComingSoon'; // lst-shop-coming-soon-v1
// lst-prefijos-internacionales-v1
import PhoneField, { internationalPhone, phoneDigits } from './PhoneField';
import ProductInventory from './Products';
import ClientRecordDetail from './ClientRecordDetail';
import {ReservationPolicyCard,ReservationPolicyDirectory,useReservationPolicies} from './ClientReservationPolicy'; // lst-reservation-policy-ui-v1
import {StraighteningProductConfig,isStraighteningSupplement} from './StraighteningProduct'; // lst-straightening-product-v1
import { cashQuickServices } from './cashQuickServices';
import CashPriceEditor from './CashPriceEditor'; // lst-cash-price-editor-v1
// lst-online-booking-alerts-v1
import {OnlineBookingBadge,OnlineBookingPanel,OnlineBookingToast,type OnlineAlerts} from './OnlineBookingAlerts';
import { AgendaSlotAlerts } from './SlotAlerts';
import CatalogServiceOrder,{moveCatalogService} from './CatalogServiceOrder'; // lst-service-order-controls-v1
import {HighlightsVariantEditor, hasAdditionalHighlightModes} from './HighlightOptions'; // lst-soft-full-length-picker-v1
// lst-quick-open-direct-v1
import ParkingPanel from './ParkingPanel'; // lst-parking-admin-v1
import WeeklyHoursEditor from './WeeklyHoursEditor';
import {PrivacyDocumentsPanel} from './ClientPermissions';
import {BookingLinksPanel} from './BookingLinks';
import BirthdayPanel from './BirthdayPanel';
import ClientExcelExport from './ClientExcelExport';
import {clientVisitSummary} from './clientListSummary';
import {captureOfflineSnapshot,OfflineHeaderButton} from './OfflineIntranet';
import {privateStorage} from './PrivateSessionGate';
import { StudioNews, VoucherPanel, voucherServiceOptions, NpsSummary, feedbackGroup, feedbackGroupLabel, feedbackInPeriod } from './App';
import * as StudioAppFeatures from './App';
import { AddonEditor } from './ServiceAddons';
import { PackBreakdownCard, usePackBreakdowns } from './PackBreakdown';
import React, { useState, useEffect, useRef } from 'react';
import { Maximize2, Minimize2, Home, Scissors, CalendarDays, User, LogOut, BookOpen, ArrowRight, ArrowLeft, UserRoundSearch, Sparkles, Info, ChevronLeft, ChevronRight, ImagePlus, Trash2, Globe, MapPin, MessageCircle, Clock3, Instagram, Facebook, Music2 } from 'lucide-react';
import * as studioApi from './studioApi';
import OfficialHolidaysView from './OfficialHolidaysView';
import PromotionsView from './PromotionsView';
import type { StudioEmployee, BusinessConfig, ServiceVariant, Appointment, StylingPolicy, FinishKind, ServiceTranslation, SubService, CatalogCategory, ClientRecord, LostDemandRecord, FeedbackRecord, HolidayBlock } from './App';
const LazyCashRegister = React.lazy(() => import('./CashRegister'));
// lst-new-appointment-day-slot-v1
export function quickBookingStart(ranges: {start:number;end:number}[], extraTimes: string[], stepValue: number, blocked: (time:string)=>boolean, occupied: (time:string)=>boolean): string | null {
  const step = Number.isFinite(stepValue) ? Math.max(5,Math.round(stepValue)) : 15;
  const times = new Set<string>();
  const text = (minute:number) => String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
  for(const range of ranges){
    if(!Number.isInteger(range.start)||!Number.isInteger(range.end)||range.start<0||range.end>1440||range.start>=range.end)continue;
    for(let minute=range.start;minute<range.end;minute+=step)times.add(text(minute));
  }
  for(const time of extraTimes)if(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))times.add(time);
  return [...times].sort().find(time=>!blocked(time)&&!occupied(time)) || null;
}

function clientDisplayNumber(client: {registroId?: string} | null | undefined): string {
  const match = /^LSTUDIO-(\d+)$/.exec(client?.registroId || '');
  return match ? String(Number(match[1])) : 'Pendiente';
}
const isCutCategory = (category: {id: string; title: string}) => category.id === 'c2' || /cort[eo]/i.test(category.title);
const LazyTimeClockAdmin=React.lazy(()=>import('./TimeClock').then(m=>({default:m.TimeClockAdmin})));
const LazyLostDemandBoard=React.lazy(()=>import('./LostDemandBoard'));

const LazyClubAdmin=React.lazy(()=>import('./ClubAdmin'));
const LazyMaintenanceSettings=React.lazy(()=>import('./MaintenanceSettings'));
const LazyStudioControlCenter=React.lazy(()=>import('./StudioControlCenter'));
const LazyCrmView=React.lazy(()=>import('./CrmView'));


interface Props {
  liveHeaderStatus: React.ReactNode;
  onlineBookingAlerts: OnlineAlerts;
 onLogout: () => void;
 onPromotionsSaved?: () => Promise<unknown>;
 bookingName: (sub: SubService) => string;
 appointmentServiceNames: (appointment: Appointment) => string;
 compactVisitText: (text: string) => string;
  agendaExpanded: boolean;
  // lst-agenda-pantalla-v1
  agendaDensity: 'fit' | 'compact' | 'normal' | 'large';
  setAgendaFitRow: React.Dispatch<React.SetStateAction<number>>;
  setAgendaDensity: React.Dispatch<React.SetStateAction<'fit' | 'compact' | 'normal' | 'large'>>;
  adminTab: "agenda" | "clients" | "catalog" | "config" | "detractors" | "crm" | "demands" | "holidays" | "news" | "vouchers" | "club" | "cash" | "products" | "shop";
  headerLogoSrc: string;
  bizConfig: BusinessConfig;
  fallbackHeaderLogo: (event: React.SyntheticEvent<HTMLImageElement>) => void;
  t: (key: string) => string;
  setCurrentScreen: React.Dispatch<React.SetStateAction<"clientPin" | "clientRegistration" | "clientPortal" | "myAppointmentsPage" | "catalogBooking" | "categoryScreen" | "serviceDetail" | "visualAgenda" | "clientHistoryPage" | "adminLogin" | "adminPanel">>;
  setAdminTab: React.Dispatch<React.SetStateAction<"agenda" | "clients" | "catalog" | "config" | "detractors" | "crm" | "demands" | "holidays" | "news" | "vouchers" | "club" | "cash" | "products" | "shop">>;
  renderAgendaLinks: () => JSX.Element;
  feedbackList: FeedbackRecord[];
  activeEmployees: StudioEmployee[];
  agendaLayoutRef: React.MutableRefObject<HTMLDivElement | null>;
  AGENDA_SWATCHES: readonly [{ readonly id: "champagne"; readonly label: "Champán"; readonly panel: "#322A25"; readonly soft: "#3E342C"; readonly border: "#3A312A"; }, { readonly id: "sage"; readonly label: "Salvia"; readonly panel: "#C2CDBD"; readonly soft: "#D6DECE"; readonly border: "#9DAD93"; }, { readonly id: "terracotta"; readonly label: "Terracota"; readonly panel: "#D9A98A"; readonly soft: "#E8C4A8"; readonly border: "#C08B65"; }, { readonly id: "blush"; readonly label: "Rosa tostado"; readonly panel: "#DCB4A4"; readonly soft: "#EBCFC3"; readonly border: "#C69785"; }, { readonly id: "stone"; readonly label: "Piedra"; readonly panel: "#CFC8BC"; readonly soft: "#E0DAD0"; readonly border: "#B0A899"; }];
  agendaSwatch: "champagne" | "sage" | "terracotta" | "blush" | "stone";
  setAgendaSwatch: React.Dispatch<React.SetStateAction<"champagne" | "sage" | "terracotta" | "blush" | "stone">>;
  setAgendaExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  setFechaSeleccionada: React.Dispatch<React.SetStateAction<Date>>;
  agendaViewMode: "day" | "week";
  setAgendaViewMode: React.Dispatch<React.SetStateAction<"day" | "week">>;
  isDateBlockedByHoliday: (dateKey: string) => boolean;
  formatDateKey: (d: Date) => string;
  fechaSeleccionada: Date;
  hoursList: string[];
  isTimeSlotOccupied: (dateKey: string, timeStr: string) => boolean;
  clientForAppointment: ClientRecord | null;
  onStartClientAppointment: (client: ClientRecord) => void;
  onCancelClientAppointment: () => void;
  handleCellClick: (targetDate: Date, dayName: string, time: string, openFormOnly?: boolean) => void;
  diaSeleccionadoObj: { name: string; dateObj: Date; dateFormatted: string; };
  appointments: Appointment[];
  isActiveAppointment: (appointment: Appointment) => boolean;
  setAgendaSidePanel: React.Dispatch<React.SetStateAction<"day" | "pending" | null>>;
  setPendingPanelFilter: React.Dispatch<React.SetStateAction<"all" | "approval" | "payment">>;
  appointmentSearch: string;
  setAppointmentSearch: React.Dispatch<React.SetStateAction<string>>;
  appointmentSearchQuery: string;
  appointmentSearchResults: Appointment[];
  setViewApptModal: React.Dispatch<React.SetStateAction<Appointment | null>>;
  setMesNavegacion: React.Dispatch<React.SetStateAction<Date>>;
  semanaActual: { name: string; dateObj: Date; dateFormatted: string; }[];
  renderDurationAgenda: (days: { name: string; dateObj: Date; dateFormatted: string; }[]) => JSX.Element;
  cambiarMesMiniCal: (delta: number) => void;
  nombresMeses: string[];
  mesMini: number;
  anioMini: number;
  diasRejillaMini: (Date | null)[];
  googleCalendarSyncActive: boolean;
  setGoogleCalendarSyncActive: React.Dispatch<React.SetStateAction<boolean>>;
  googleCalendarConnected: boolean;
  setGoogleCalendarConnected: React.Dispatch<React.SetStateAction<boolean>>;
  enableOutOfHours: boolean;
  setEnableOutOfHours: React.Dispatch<React.SetStateAction<boolean>>;
  enableDoubleBooking: boolean;
  setEnableDoubleBooking: React.Dispatch<React.SetStateAction<boolean>>;
  setConfigSubTab: React.Dispatch<React.SetStateAction<"marca" | "precios" | "empleados" | "schedule" | "reservas" | "avisos" | "backup" | "general" | "anticipada" | "enlaces" | "fichajes" | "holidays" | "maintenance" | "control">>;
  configSubTab: "marca" | "precios" | "empleados" | "schedule" | "reservas" | "avisos" | "backup" | "general" | "anticipada" | "enlaces" | "fichajes" | "holidays" | "maintenance" | "control";
  saveState: "idle" | "saving" | "saved" | "error";
  configHasPendingChanges: boolean;
  handleSaveSection: (sectionName: string) => Promise<void>;
  saveErrorMsg: string | null;
  savedMsg: string | null;
  tempConfig: BusinessConfig;
  setTempConfig: React.Dispatch<React.SetStateAction<BusinessConfig>>;
  employeePhotoBusy: string | null;
  uploadEmployeePhoto: (id: string, file?: File) => Promise<void>;
  updateEmployee: (id: string, patch: Partial<StudioEmployee>) => void;
  catalog: CatalogCategory[];
  emailConfigStatus: studioApi.EmailConfigStatus | null;
  whatsappConfigStatus: studioApi.WhatsAppConfigStatus | null;
  DEFAULT_BRAND_LOGO: "/studio-brand-default.webp";
  DEFAULT_HEADER_LOGO: "/studio-header-default.webp";
  logoUploadBusy: "brandLogoUrl" | "headerLogoUrl" | null;
  uploadStudioLogo: (key: "brandLogoUrl" | "headerLogoUrl", file: File) => Promise<void>;
  setLogoUploadMessage: React.Dispatch<React.SetStateAction<string>>;
  logoUploadMessage: string;
  setIsAddingCategory: React.Dispatch<React.SetStateAction<boolean>>;
  catalogHasChanges: boolean;
  handleSaveCatalogMaster: () => Promise<void>;
  adminCatalogSearch: string;
  setAdminCatalogSearch: React.Dispatch<React.SetStateAction<string>>;
  normalizeCatalogSearch: (value: string) => string;
  adminCatalogStatus: "active" | "inactive" | "all";
  setAdminCatalogStatus: React.Dispatch<React.SetStateAction<"active" | "inactive" | "all">>;
  catalogSavedMsg: string | null;
  isAddingCategory: boolean;
  handleAddCategorySubmit: (e: React.FormEvent) => void;
  newCatCode: string;
  setNewCatCode: React.Dispatch<React.SetStateAction<string>>;
  newCatTitle: string;
  setNewCatTitle: React.Dispatch<React.SetStateAction<string>>;
  expandedCategories: { [key: string]: boolean; };
  setExpandedCategories: React.Dispatch<React.SetStateAction<{ [key: string]: boolean; }>>;
  translationLanguagePicker: () => JSX.Element;
  catalogTranslationLang: string;
  setCatalog: React.Dispatch<React.SetStateAction<CatalogCategory[]>>;
  photoUploadBusy: boolean;
  handleCategoryPhotoSelect: (catId: string, file: File | undefined) => Promise<void>;
  handleCategoryPhotoDelete: (catId: string) => Promise<void>;
  handleUpdateCategoryCode: (catId: string, newCode: string) => void;
  handleUpdateCategoryTitle: (catId: string, newTitle: string) => void;
  handleMoveCategory: (index: number, direction: number) => void;
  handleDeleteCategory: (catId: string) => void;
  setPreviewServiceId: React.Dispatch<React.SetStateAction<string | null>>;
  setPreviewVariantId: React.Dispatch<React.SetStateAction<string>>;
  catalogEditorId: string | null;
  setCatalogEditorId: React.Dispatch<React.SetStateAction<string | null>>;
  setCatalogEditorTab: React.Dispatch<React.SetStateAction<"data" | "options" | "booking" | "languages">>;
  catalogEditorTab: "data" | "options" | "booking" | "languages";
  setCatalogTranslationLang: React.Dispatch<React.SetStateAction<string>>;
  TRANSLATIONS: Record<string, Record<string, string>>;
  updateServiceTranslation: (categoryId: string, serviceId: string, field: keyof ServiceTranslation, value: string) => void;
  setSelectedServicesToBook: React.Dispatch<React.SetStateAction<{ sub: SubService; variant: ServiceVariant | null; }[]>>;
  setModalServices: React.Dispatch<React.SetStateAction<{ categoryId: string; categoryName: string; sub: SubService; variant: ServiceVariant | null; }[]>>;
  handleToggleVariants: (catId: string, subId: string) => void;
  handleDeleteSubservice: (catId: string, subId: string) => void;
  handleDeleteVariant: (catId: string, subId: string, varId: string) => void;
  handleAddVariant: (catId: string, subId: string, e: React.FormEvent) => void;
  newVariantName: string;
  setNewVariantName: React.Dispatch<React.SetStateAction<string>>;
  newVariantPrice: string;
  setNewVariantPrice: React.Dispatch<React.SetStateAction<string>>;
  newVariantDuration: string;
  setNewVariantDuration: React.Dispatch<React.SetStateAction<string>>;
  FINISH_COPY: Record<StylingPolicy, string>;
  isFinish: (sub: SubService, kind: FinishKind) => boolean;
  handleServicePhotoSelect: (categoryId: string, subId: string, file: File | undefined) => Promise<void>;
  handleServicePhotoDelete: (categoryId: string, subId: string) => Promise<void>;
  updateSubserviceField: (categoryId: string, subId: string, patch: Partial<SubService>) => void;
  isAddingSub: string | null;
  handleAddSubserviceSubmit: (catId: string, e: React.FormEvent) => void;
  newSubName: string;
  setNewSubName: React.Dispatch<React.SetStateAction<string>>;
  newSubDesc: string;
  setNewSubDesc: React.Dispatch<React.SetStateAction<string>>;
  newSubDur: string;
  setNewSubDur: React.Dispatch<React.SetStateAction<string>>;
  newSubPriceType: "desde" | "aprox" | "fijo" | "consultar";
  setNewSubPriceType: React.Dispatch<React.SetStateAction<"desde" | "aprox" | "fijo" | "consultar">>;
  newSubPrice: string;
  setNewSubPrice: React.Dispatch<React.SetStateAction<string>>;
  newSubIncludes: string;
  setNewSubIncludes: React.Dispatch<React.SetStateAction<string>>;
  newSubAchieved: string;
  setNewSubAchieved: React.Dispatch<React.SetStateAction<string>>;
  newSubAlertBadge: boolean;
  setNewSubAlertBadge: React.Dispatch<React.SetStateAction<boolean>>;
  newSubAlertText: string;
  setNewSubAlertText: React.Dispatch<React.SetStateAction<string>>;
  setIsAddingSub: React.Dispatch<React.SetStateAction<string | null>>;
  returnToAppointmentId: string | null;
  setReturnToAppointmentId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsAddingClient: React.Dispatch<React.SetStateAction<boolean>>;
  isAddingClient: boolean;
  handleGuardarNuevoCliente: (e: React.FormEvent) => void;
  novoNombre: string;
  setNovoNombre: React.Dispatch<React.SetStateAction<string>>;
  novoApellidos: string;
  setNovoApellidos: React.Dispatch<React.SetStateAction<string>>;
  novoNacimiento: string;
  setNovoNacimiento: React.Dispatch<React.SetStateAction<string>>;
  novoTelefono: string;
  setNovoTelefono: React.Dispatch<React.SetStateAction<string>>;
  novoEmail: string;
  novoEmailMode: 'own' | 'family' | 'none';
  novoTitularId: string;
  novoParentesco: string;
  setNovoTitularId: (value: string) => void;
  setNovoParentesco: (value: string) => void;
  setNovoEmail: React.Dispatch<React.SetStateAction<string>>;
  setNovoEmailMode: React.Dispatch<React.SetStateAction<'own' | 'family' | 'none'>>;
  novoPin: string;
  setNovoPin: React.Dispatch<React.SetStateAction<string>>;
  novoDiagnostico: string;
  setNovoDiagnostico: React.Dispatch<React.SetStateAction<string>>;
  busquedaCliente: string;
  setBusquedaCliente: React.Dispatch<React.SetStateAction<string>>;
  clientStatusFilter: "active" | "all" | "archived";
  setClientStatusFilter: React.Dispatch<React.SetStateAction<"active" | "all" | "archived">>;
  filteredClientRows: ClientRecord[];
  clientStatusError: string;
  visibleClientRows: ClientRecord[];
  expandedClientId: number | null;
  setExpandedClientId: React.Dispatch<React.SetStateAction<number | null>>;
  setClientDetailsDraft: React.Dispatch<React.SetStateAction<ClientRecord | null>>;
  openPassportEditor: (client: ClientRecord) => void;
  clientStatusBusy: number | null;
  handleClientStatus: (client: ClientRecord) => Promise<void>;
  handleDeleteClient: (client: ClientRecord) => Promise<void>;
  onSaveClientNotes: (idNum: number, notes: string) => void;
  effectiveClientsPage: number;
  setClientsPage: React.Dispatch<React.SetStateAction<number>>;
  clientsPageCount: number;
  mailboxFilter: "pending" | "all" | "resolved";
  setMailboxFilter: React.Dispatch<React.SetStateAction<"pending" | "all" | "resolved">>;
  mailboxError: string;
  feedbackRatingFilter: "all" | "detractor" | "passive" | "promoter" | "legacy";
  setFeedbackRatingFilter: React.Dispatch<React.SetStateAction<"all" | "detractor" | "passive" | "promoter" | "legacy">>;
  detractorReplies: { [key: string]: string; };
  setDetractorReplies: React.Dispatch<React.SetStateAction<{ [key: string]: string; }>>;
  feedbackStatusBusy: string | null;
  handleFeedbackResolution: (fb: FeedbackRecord) => Promise<void>;
  dashboardStart: string;
  dashboardEnd: string;
  listaClientes: ClientRecord[];
  workingRanges: (date: Date) => { start: number; end: number; }[];
  timeBlocks: { id: string; dateKey: string; time: string; durationMinutes: number; reason: string; }[];
  lostDemandsList: LostDemandRecord[];
  setDashboardStart: React.Dispatch<React.SetStateAction<string>>;
  setDashboardEnd: React.Dispatch<React.SetStateAction<string>>;
  crmView: "resumen" | "clientas" | "servicios" | "informes";
  setCrmView: React.Dispatch<React.SetStateAction<"resumen" | "clientas" | "servicios" | "informes">>;
  trafficEvents: { id: string; type: string; visitor: string; session: string; at: string; source: string; }[];
  crmPeriod: "hoy" | "7d" | "30d" | "personalizado";
  demandStart: string;
  demandEnd: string;
  bookingAttempts: { id: string; email: string; name: string; services: string; date: string; time: string; step: string; updatedAt: string; registered?: boolean; contactedAt?: string; recoveredAt?: string; reachedDate?: boolean; reachedTime?: boolean; }[];
  attemptClock: number;
  normalizeEmail: (value: unknown) => string;
  opportunitySearch: string;
  opportunityStatus: "pending" | "all" | "contacted" | "recovered";
  demandFilter: "all" | "no_slots" | "unfinished" | "contacted" | "recovered";
  opportunityPage: number;
  setLostDemandsList: React.Dispatch<React.SetStateAction<LostDemandRecord[]>>;
  setBookingAttempts: React.Dispatch<React.SetStateAction<{ id: string; email: string; name: string; services: string; date: string; time: string; step: string; updatedAt: string; registered?: boolean; contactedAt?: string; recoveredAt?: string; reachedDate?: boolean; reachedTime?: boolean; }[]>>;
  setCrmPeriod: React.Dispatch<React.SetStateAction<"hoy" | "7d" | "30d" | "personalizado">>;
  setOpportunityPage: React.Dispatch<React.SetStateAction<number>>;
  setDemandStart: React.Dispatch<React.SetStateAction<string>>;
  setDemandEnd: React.Dispatch<React.SetStateAction<string>>;
  setOpportunityStatus: React.Dispatch<React.SetStateAction<"pending" | "all" | "contacted" | "recovered">>;
  setOpportunitySearch: React.Dispatch<React.SetStateAction<string>>;
  setDemandFilter: React.Dispatch<React.SetStateAction<"all" | "no_slots" | "unfinished" | "contacted" | "recovered">>;
  newHolidayStart: string;
  newHolidayEnd: string;
  holidaysList: HolidayBlock[];
  newHolidayReason: string;
  newHolidayType: "festivo" | "vacaciones";
  setHolidaysList: React.Dispatch<React.SetStateAction<HolidayBlock[]>>;
  setNewHolidayStart: React.Dispatch<React.SetStateAction<string>>;
  setNewHolidayEnd: React.Dispatch<React.SetStateAction<string>>;
  setNewHolidayReason: React.Dispatch<React.SetStateAction<string>>;
  setNewHolidayType: React.Dispatch<React.SetStateAction<"festivo" | "vacaciones">>;
}

// Data export is explicit and read-only. No session credentials are written to the file.
type StudioBackupSnapshot={snapshotVersion:1;exportedAt:string;tables:Record<string,Record<string,unknown>[]>;counts:Record<string,number>;missingOptional:string[];excluded:string[]};
type StudioBackupSource={snapshot:StudioBackupSnapshot;source:string;media:{bucket:string;path:string;url:string}[]};
type StudioBackupFile={format:'lstudio-business-backup';version:2;createdAt:string;source:string;snapshot:StudioBackupSnapshot;local:Record<string,string>;media:{included:boolean;expected:number;files:{bucket:string;path:string;mime:string;size:number;sha256:string;base64:string}[]}};
type BackupEnvelope={format:'lstudio-encrypted-backup';version:2;cipher:'AES-GCM';kdf:'PBKDF2-SHA256';iterations:600000;compression:'gzip'|'none';salt:string;iv:string;data:string};
const BACKUP_MAX_BYTES=128*1024*1024;
const BACKUP_MAX_MEDIA=64*1024*1024;
const BACKUP_CORE_TABLES=['studio_clients','studio_passports','studio_visits','studio_appointments','studio_catalog','studio_settings','studio_closures','studio_time_blocks','studio_feedback'];
const backupBuffer=(bytes:Uint8Array):ArrayBuffer=>new Uint8Array(bytes).buffer;
function backupBase64(bytes:Uint8Array):string {
  let binary='';for(let offset=0;offset<bytes.length;offset+=16384)binary+=String.fromCharCode(...bytes.subarray(offset,offset+16384));return btoa(binary);
}
function backupUnbase64(text:string):Uint8Array {
  if(typeof text!=='string'||text.length>BACKUP_MAX_BYTES*1.5||!/^[A-Za-z0-9+/]*={0,2}$/.test(text)||text.length%4!==0)throw new Error('El archivo no tiene un formato válido.');
  return Uint8Array.from(atob(text),char=>char.charCodeAt(0));
}
const backupSha256=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',backupBuffer(bytes)))).map(value=>value.toString(16).padStart(2,'0')).join('');
async function backupReadStream(stream:ReadableStream<Uint8Array>,limit:number):Promise<Uint8Array> {
  const reader=stream.getReader();const chunks:Uint8Array[]=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw new Error('La copia supera el tamaño admitido por este navegador.');chunks.push(value);}}
  catch(error){try{await reader.cancel();}catch{}throw error;}finally{reader.releaseLock();}
  const output=new Uint8Array(size);let offset=0;for(const chunk of chunks){output.set(chunk,offset);offset+=chunk.byteLength;}return output;
}
async function backupKey(password:string,salt:Uint8Array):Promise<CryptoKey>{
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),{name:'PBKDF2'},false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:backupBuffer(salt),iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function backupHeader(envelope:Omit<BackupEnvelope,'data'>):Uint8Array {
  return new TextEncoder().encode(JSON.stringify({format:envelope.format,version:envelope.version,cipher:envelope.cipher,kdf:envelope.kdf,iterations:envelope.iterations,compression:envelope.compression,salt:envelope.salt,iv:envelope.iv}));
}
async function encryptStudioBackup(document:StudioBackupFile,password:string):Promise<Blob>{
  if(password.length<12)throw new Error('La contraseña de la copia debe tener al menos 12 caracteres.');
  let bytes=new TextEncoder().encode(JSON.stringify(document));
  if(bytes.byteLength>BACKUP_MAX_BYTES)throw new Error('La copia supera 128 MB. Prueba una copia de datos sin fotos.');
  let compression:'gzip'|'none'='none';
  if(typeof CompressionStream!=='undefined'){
    bytes=new Uint8Array(await backupReadStream(new Blob([backupBuffer(bytes)]).stream().pipeThrough(new CompressionStream('gzip')),BACKUP_MAX_BYTES));compression='gzip';
  }
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const header:Omit<BackupEnvelope,'data'>={format:'lstudio-encrypted-backup',version:2,cipher:'AES-GCM',kdf:'PBKDF2-SHA256',iterations:600000,compression,salt:backupBase64(salt),iv:backupBase64(iv)};
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv:backupBuffer(iv),additionalData:backupBuffer(backupHeader(header)),tagLength:128},await backupKey(password,salt),backupBuffer(bytes));
  return new Blob([JSON.stringify({...header,data:backupBase64(new Uint8Array(encrypted))})],{type:'application/octet-stream'});
}
async function openStudioBackup(file:File,password:string):Promise<StudioBackupFile>{
  if(file.size>180*1024*1024)throw new Error('El archivo supera el tamaño admitido.');
  let envelope:BackupEnvelope;
  try{envelope=JSON.parse(await file.text());}catch{throw new Error('El archivo no es una copia cifrada válida.');}
  if(envelope?.format!=='lstudio-encrypted-backup'||envelope.version!==2||envelope.cipher!=='AES-GCM'||envelope.kdf!=='PBKDF2-SHA256'||envelope.iterations!==600000||!['gzip','none'].includes(envelope.compression))throw new Error('Esta versión o formato de copia no es compatible.');
  const salt=backupUnbase64(envelope.salt),iv=backupUnbase64(envelope.iv),encrypted=backupUnbase64(envelope.data);
  if(salt.byteLength!==16||iv.byteLength!==12)throw new Error('La copia tiene datos de protección no válidos.');
  let bytes:Uint8Array;
  try{bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:backupBuffer(iv),additionalData:backupBuffer(backupHeader(envelope)),tagLength:128},await backupKey(password,salt),backupBuffer(encrypted)));}
  catch{throw new Error('La contraseña no es correcta o el archivo está dañado.');}
  if(envelope.compression==='gzip'){
    if(typeof DecompressionStream==='undefined')throw new Error('Abre esta copia con un navegador actualizado que admita descompresión.');
    bytes=await backupReadStream(new Blob([backupBuffer(bytes)]).stream().pipeThrough(new DecompressionStream('gzip')),BACKUP_MAX_BYTES);
  }
  if(bytes.byteLength>BACKUP_MAX_BYTES)throw new Error('La copia supera el tamaño admitido.');
  let document:StudioBackupFile;try{document=JSON.parse(new TextDecoder().decode(bytes));}catch{throw new Error('La copia no contiene datos válidos.');}
  await validateStudioBackup(document);return document;
}
async function validateStudioBackup(document:StudioBackupFile):Promise<void>{
  if(document?.format!=='lstudio-business-backup'||document.version!==2||document.snapshot?.snapshotVersion!==1||!Number.isFinite(Date.parse(document.createdAt)))throw new Error('El contenido de la copia no es válido.');
  for(const table of BACKUP_CORE_TABLES)if(!Array.isArray(document.snapshot.tables?.[table]))throw new Error('Faltan datos esenciales: '+table);
  for(const [table,rows]of Object.entries(document.snapshot.tables))if(!Array.isArray(rows)||document.snapshot.counts?.[table]!==rows.length)throw new Error('El recuento de datos no coincide: '+table);
  if(document.snapshot.tables.studio_birthday_settings?.some(row=>Object.prototype.hasOwnProperty.call(row,'unsubscribe_secret')))throw new Error('La copia contiene una clave operativa de cumpleaños. Actualiza el exportador antes de continuar.');
  if(document.snapshot.tables.studio_clock_staff?.some(row=>['pin_salt','pin_hash'].some(key=>Object.prototype.hasOwnProperty.call(row,key))))throw new Error('La copia contiene credenciales de fichaje. Actualiza el exportador antes de continuar.');
  if(!document.media||typeof document.media.included!=='boolean'||!Array.isArray(document.media.files)||!Number.isInteger(document.media.expected)||document.media.expected<0)throw new Error('El índice de fotos no es válido.');
  if(!document.media.included&&document.media.files.length)throw new Error('El índice de fotos no coincide con el tipo de copia.');
  if(document.media.included&&document.media.files.length!==document.media.expected)throw new Error('Faltan fotos en esta copia.');
  if(document.snapshot.tables.studio_method_publications?.some(row=>Object.prototype.hasOwnProperty.call(row,'publish_hash')))throw new Error('La copia contiene una credencial METHOD. Actualiza el exportador.');
  let total=0;const paths=new Set<string>();
  for(const asset of document.media.files){
    if(!['service-images','client-photos','product-images'].includes(asset.bucket)||typeof asset.path!=='string'||!asset.path||asset.path.split('/').some(part=>part==='..'||part==='.')||paths.has(asset.bucket+'/'+asset.path))throw new Error('El índice de fotos tiene rutas no válidas.');paths.add(asset.bucket+'/'+asset.path);
    const bytes=backupUnbase64(asset.base64);total+=bytes.byteLength;
    if(total>BACKUP_MAX_MEDIA||bytes.byteLength!==asset.size||await backupSha256(bytes)!==asset.sha256)throw new Error('Una foto está incompleta o dañada.');
  }
}
async function collectStudioBackup(source:StudioBackupSource,withPhotos:boolean,signal:AbortSignal,progress:(message:string)=>void):Promise<StudioBackupFile>{
  if(source.snapshot?.snapshotVersion!==1||!Array.isArray(source.media))throw new Error('El servidor no devolvió una copia válida.');
  const origin=new URL(source.source);if(origin.protocol!=='https:')throw new Error('Origen de copia no válido.');
  const files:StudioBackupFile['media']['files']=[];let total=0;
  if(withPhotos)for(let index=0;index<source.media.length;index++){
    if(signal.aborted)throw new DOMException('Copia cancelada','AbortError');
    const asset=source.media[index],url=new URL(asset.url);
    const validPath=asset.bucket==='service-images'?url.pathname.startsWith('/storage/v1/object/public/service-images/'):asset.bucket==='product-images'?url.pathname.startsWith('/storage/v1/object/public/product-images/'):asset.bucket==='client-photos'&&url.pathname.startsWith('/storage/v1/object/sign/client-photos/');
    if(url.origin!==origin.origin||!validPath)throw new Error('La dirección de una foto no pertenece al almacenamiento del Studio.');
    progress(`Descargando foto ${index+1} de ${source.media.length}…`);
    const timeout=new AbortController();const abort=()=>timeout.abort();signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,30000);
    try{
      const response=await fetch(url.href,{signal:timeout.signal,cache:'no-store',credentials:'omit'});
      if(!response.ok||!response.body)throw new Error('No se pudo copiar '+asset.path+'. No se descargará una copia parcial con fotos.');
      const bytes=await backupReadStream(response.body,8*1024*1024);total+=bytes.byteLength;
      if(total>BACKUP_MAX_MEDIA)throw new Error('Las fotos superan 64 MB. Descarga los datos sin fotos y conserva aparte los archivos de Storage.');
      files.push({bucket:asset.bucket,path:asset.path,mime:response.headers.get('content-type')||'application/octet-stream',size:bytes.byteLength,sha256:await backupSha256(bytes),base64:backupBase64(bytes)});
    }finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
  }
  const local:Record<string,string>={};
  for(const key of ['lst_lost_demands_detailed','lst_booking_attempts','lst_traffic_events','lst_app_visits','lst_studio_clientes_ids','lst_studio_appointments','lst_feedback_list','lst_holidays_list','lst_time_blocks','lst_clientas_respaldo_20261028']){try{const value=privateStorage.getItem(key);if(value!==null)local[key]=value;}catch{}}
  const document:StudioBackupFile={format:'lstudio-business-backup',version:2,createdAt:new Date().toISOString(),source:origin.origin,snapshot:source.snapshot,local,media:{included:withPhotos,expected:source.media.length,files}};
  await validateStudioBackup(document);return document;
}
type PreparedStudioBackup={file:File;url:string;name:string;ownerToken:string};
function canSharePrepared(file:File):boolean{
  try{return typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});}catch{return false;}
}
const OptionalAppUsageStats=(StudioAppFeatures as unknown as {AppUsageStats?:React.ComponentType}).AppUsageStats;

function StudioBackupPanel({hasUnsavedChanges}:{hasUnsavedChanges:boolean}){
  const [password,setPassword]=useState(''),[repeat,setRepeat]=useState(''),[withPhotos,setWithPhotos]=useState(false);
  const [file,setFile]=useState<File|null>(null),[openPassword,setOpenPassword]=useState('');
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const [summary,setSummary]=useState<{date:string;clients:number;appointments:number;passports:number;visits:number;photos:number;included:boolean;source:string;birthdaySettings:boolean;birthdayPreferences:number|null;birthdayDeliveries:number|null;bookingLinks:number|null;privacyDocuments:number|null;privacyRecords:number|null;privacyEvents:number|null;clockStaff:number|null;clockShifts:number|null;clockEvents:number|null;clockSettings:boolean}|null>(null);
  const [prepared,setPrepared]=useState<PreparedStudioBackup|null>(null);
  const preparedRef=useRef<PreparedStudioBackup|null>(null);
  const lock=useRef(false),controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>{controller.current?.abort();if(preparedRef.current)URL.revokeObjectURL(preparedRef.current.url);},[]);
  const showSummary=(data:StudioBackupFile)=>setSummary({date:data.createdAt,clients:data.snapshot.tables.studio_clients.length,appointments:data.snapshot.tables.studio_appointments.length,passports:data.snapshot.tables.studio_passports.length,visits:data.snapshot.tables.studio_visits.length,photos:data.media.files.length,included:data.media.included,source:data.source,birthdaySettings:Array.isArray(data.snapshot.tables.studio_birthday_settings),birthdayPreferences:data.snapshot.tables.studio_birthday_preferences?.length??null,birthdayDeliveries:data.snapshot.tables.studio_birthday_deliveries?.length??null,bookingLinks:data.snapshot.tables.studio_booking_links?.length??null,privacyDocuments:data.snapshot.tables.studio_privacy_documents?.length??null,privacyRecords:data.snapshot.tables.studio_client_permissions?.length??null,privacyEvents:data.snapshot.tables.studio_permission_events?.length??null,clockStaff:data.snapshot.tables.studio_clock_staff?.length??null,clockShifts:data.snapshot.tables.studio_clock_shifts?.length??null,clockEvents:data.snapshot.tables.studio_clock_events?.length??null,clockSettings:Array.isArray(data.snapshot.tables.studio_clock_settings)});
  const download=async()=>{
    if(lock.current)return;setError('');setSummary(null);
    if(hasUnsavedChanges){setError('Guarda los cambios del catálogo y la configuración antes de crear la copia.');return;}
    if(password.length<12||password!==repeat){setError('Escribe dos veces la misma contraseña de al menos 12 caracteres.');return;}
    const token=studioApi.currentToken();if(!token||studioApi.storedRole()!=='admin'){setError('Accede a la intranet para crear la copia.');return;}
    lock.current=true;setBusy(true);const control=new AbortController();controller.current=control;
    try{
      setMessage('Leyendo los datos guardados del Studio…');
      const source=await studioApi.fetchStudioBackup<StudioBackupSource>(token,withPhotos);
      if(control.signal.aborted)throw new DOMException('Copia cancelada','AbortError');
      const data=await collectStudioBackup(source,withPhotos,control.signal,setMessage);
      setMessage('Protegiendo la copia con tu contraseña…');const blob=await encryptStudioBackup(data,password);
      if(control.signal.aborted)throw new DOMException('Copia cancelada','AbortError');
      if(studioApi.currentToken()!==token||studioApi.storedRole()!=='admin')throw new Error('La sesión ha cambiado. Entra en la intranet y prepara otra copia.');
      const name=`LStudio_${withPhotos?'datos-y-fotos':'datos'}_${new Date().toISOString().replace(/[:.]/g,'-')}.lstbackup`;
      const file=new File([blob],name,{type:'application/octet-stream'});
      const next:PreparedStudioBackup={file,url:URL.createObjectURL(file),name,ownerToken:token};
      if(preparedRef.current)URL.revokeObjectURL(preparedRef.current.url);
      preparedRef.current=next;setPrepared(next);
      showSummary(data);setPassword('');setRepeat('');setMessage('Copia preparada y cifrada. Todavía no está guardada: pulsa «Guardar copia» y elige dónde conservarla.');
    }catch(value){setMessage('');setError(value instanceof Error?value.message:'No se pudo crear la copia.');}
    finally{lock.current=false;setBusy(false);controller.current=null;}
  };
  const savePrepared=async()=>{
    if(lock.current||!prepared)return;
    if(studioApi.currentToken()!==prepared.ownerToken||studioApi.storedRole()!=='admin'){
      setError('Entra de nuevo en la intranet y prepara otra copia.');return;
    }
    lock.current=true;setBusy(true);setError('');
    try{
      const picker=(window as any).showSaveFilePicker;
      if(typeof picker==='function'){
        // Called directly in this click, before any network request or encryption.
        const handle=await picker.call(window,{suggestedName:prepared.name});
        const writable=await handle.createWritable();
        try{await writable.write(prepared.file);await writable.close();}
        catch(error){try{await writable.abort();}catch{}throw error;}
        setMessage('Archivo guardado. Utiliza «Verificar una copia» y selecciona el archivo que acabas de guardar.');
      }else if(canSharePrepared(prepared.file)){
        await navigator.share({files:[prepared.file],title:'Copia de seguridad L’Studio Ana'});
        setMessage('El sistema ha cerrado el menú de guardado. Comprueba el archivo en Archivos o Descargas y utiliza «Verificar una copia».');
      }else{
        setMessage('Pulsa «Descargar archivo cifrado» debajo. Si el navegador muestra una vista previa, utiliza su opción de guardar en Archivos o Descargas.');
      }
    }catch(value){
      if((value as {name?:string})?.name==='AbortError')setMessage('Guardado cancelado. La copia sigue preparada: puedes volver a guardarla sin descargar otra vez las fotos.');
      else setError('No se pudo completar el guardado. La copia sigue preparada. Prueba «Descargar archivo cifrado» o abre la intranet en el navegador habitual.');
    }finally{lock.current=false;setBusy(false);}
  };
  const downloadPrepared=(event:React.MouseEvent<HTMLAnchorElement>)=>{
    if(lock.current||!prepared||studioApi.currentToken()!==prepared.ownerToken||studioApi.storedRole()!=='admin'){
      event.preventDefault();if(!lock.current)setError('Entra en la intranet y prepara otra copia.');return;
    }
    setError('');setMessage('Descarga solicitada al navegador. Comprueba que el archivo aparezca en Archivos o Descargas antes de dar la copia por guardada.');
  };
  const verify=async()=>{
    if(lock.current||!file)return;lock.current=true;setBusy(true);setError('');setSummary(null);setMessage('Abriendo y verificando la copia…');
    try{const data=await openStudioBackup(file,openPassword);showSummary(data);setOpenPassword('');setMessage('Copia abierta y comprobada. No se ha modificado ningún dato de la app.');}
    catch(value){setMessage('');setError(value instanceof Error?value.message:'No se pudo verificar la copia.');}
    finally{lock.current=false;setBusy(false);}
  };
  const input:React.CSSProperties={display:'block',width:'100%',boxSizing:'border-box',padding:10,marginTop:6,background:'#29231F',color:'#FFF8EE',border:'1px solid #8C6A4B',borderRadius:6};
  const button:React.CSSProperties={padding:12,minHeight:44,background:'#C99E52',color:'#29231F',border:0,borderRadius:6,fontWeight:600,cursor:busy?'wait':'pointer'};
  return <section style={{display:'flex',flexDirection:'column',gap:12}} aria-busy={busy}>
    <p style={{fontSize:13,color:'#D6CBB8',margin:0}}>Guarda su contraseña. No incluye el código de la app.</p>
    {hasUnsavedChanges&&<p style={{fontSize:13,color:'#E4C687'}}>Tienes cambios sin guardar. Guarda el catálogo y la configuración antes de exportar.</p>}
    <details><summary style={{cursor:'pointer',fontSize:15,color:'#E4C687',padding:'10px 0'}}>Crear copia</summary><div style={{display:'grid',gap:12,marginTop:12}}>
    <label style={{fontSize:13}}>Contraseña de la copia<input type="password" autoComplete="new-password" minLength={12} disabled={busy} value={password} onChange={event=>setPassword(event.target.value)} style={input}/></label>
    <label style={{fontSize:13}}>Repite la contraseña<input type="password" autoComplete="new-password" disabled={busy} value={repeat} onChange={event=>setRepeat(event.target.value)} style={input}/></label>
    <label style={{fontSize:13,lineHeight:1.6}}><input type="checkbox" disabled={busy} checked={withPhotos} onChange={event=>setWithPhotos(event.target.checked)}/> Incluir fotos de servicios, productos, logos y galerías privadas</label>
    <button type="button" disabled={busy||hasUnsavedChanges} onClick={()=>void download()} style={button}>{busy?'Un momento…':withPhotos?'1. Preparar copia con fotos':'1. Preparar copia de datos'}</button>
    </div></details>
    {prepared&&<div style={{padding:14,border:'1px solid #B9955F',borderRadius:8,display:'grid',gap:10}}>
      <strong style={{fontSize:13,color:'#E4C687'}}>Tu copia está lista para guardar</strong>
      <span style={{fontSize:11,overflowWrap:'anywhere'}}>{prepared.name}</span>
      <button type="button" disabled={busy} onClick={()=>void savePrepared()} style={button}>2. Guardar copia</button>
      <a href={prepared.url} download={prepared.name} target="_blank" rel="noopener noreferrer" onClick={downloadPrepared} aria-disabled={busy} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',minHeight:44,color:'#E4C687',fontSize:13,textDecoration:'underline'}}>Descargar archivo cifrado</a>
      <p style={{fontSize:12,lineHeight:1.6,margin:0}}>En el móvil, elige «Guardar en Archivos» si aparece el menú del sistema. La copia permanece preparada mientras sigas en esta pantalla; volver a guardarla no descarga otra vez las fotos.</p>
    </div>}
    <details style={{borderTop:'1px solid #655039',paddingTop:12}}>
      <summary style={{cursor:'pointer',fontSize:14,color:'#E4C687'}}>Verificar una copia</summary>
      <p style={{fontSize:12,lineHeight:1.6}}>Abre el archivo descargado y comprueba sus registros y las fotos incluidas. Esta opción no restaura ni sobrescribe datos.</p>
      <input type="file" accept=".lstbackup" disabled={busy} onChange={event=>{setFile(event.target.files?.[0]||null);setSummary(null);setError('');}} style={{maxWidth:'100%',fontSize:12}}/>
      <label style={{display:'block',fontSize:13,marginTop:12}}>Contraseña de esa copia<input type="password" autoComplete="off" disabled={busy} value={openPassword} onChange={event=>setOpenPassword(event.target.value)} style={input}/></label>
      <button type="button" disabled={busy||!file||!openPassword} onClick={()=>void verify()} style={{...button,marginTop:12}}>Abrir y verificar</button>
    </details>
    {message&&<p role="status" aria-live="polite" style={{fontSize:13,color:'#E4C687',lineHeight:1.6,margin:0}}>{message}</p>}
    {error&&<p role="alert" style={{fontSize:13,color:'#FFB4A9',lineHeight:1.6,margin:0}}>{error}</p>}
    {summary&&<div style={{background:'#29231F',border:'1px solid #655039',borderRadius:8,padding:12,fontSize:13,lineHeight:1.8}}>
      <strong>{new Date(summary.date).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})}</strong><br/>
      {summary.clients} clientes · {summary.appointments} citas · {summary.passports} pasaportes · {summary.visits} visitas<br/>
      {summary.included?`${summary.photos} fotos incluidas`:'Copia de datos sin archivos de fotos'}<br/>
      <div style={{margin:'8px 0',borderTop:'1px solid #655039',paddingTop:8}}>
        Cumpleaños: {summary.birthdaySettings&&summary.birthdayPreferences!==null&&summary.birthdayDeliveries!==null?`${summary.birthdayPreferences} preferencias · ${summary.birthdayDeliveries} registros de envío`:'No incluidos en esta copia'}<br/>
        Enlaces de reserva: {summary.bookingLinks!==null?`${summary.bookingLinks} configuración guardada`:'No incluidos en esta copia'}<br/>
        Privacidad y permisos: {summary.privacyDocuments!==null&&summary.privacyRecords!==null&&summary.privacyEvents!==null?`${summary.privacyDocuments} textos · ${summary.privacyRecords} preferencias · ${summary.privacyEvents} registros de historial`:'No incluidos en esta copia'}<br/>
        Fichajes: {summary.clockSettings&&summary.clockStaff!==null&&summary.clockShifts!==null&&summary.clockEvents!==null?`${summary.clockStaff} personas · ${summary.clockShifts} jornadas · ${summary.clockEvents} eventos`:'No incluidos en esta copia'}
      </div>
      <span style={{fontSize:11,color:'#D6CBB8',overflowWrap:'anywhere'}}>Origen: {summary.source}</span>
    </div>}
    <details style={{fontSize:13,color:'#D6CBB8',lineHeight:1.6}}><summary style={{cursor:'pointer'}}>Ayuda de la copia</summary><div style={{display:'grid',gap:10,marginTop:10}}>
    <p style={{fontSize:13,lineHeight:1.6,margin:0}}>Prepara una copia de las personas, citas, pasaportes, historial guardado, catálogo, promociones, ajustes y bloqueos desde el servidor. La copia se protege con una contraseña que eliges tú.</p>
    <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6,margin:0}}>También conserva una sección de datos locales de este dispositivo, incluidas las fórmulas que todavía no se sincronizan.</p>
    <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6,margin:0}}>Guarda esa contraseña por separado: si la pierdes, no podremos abrir la copia. No uses tu PIN de acceso.</p>
    <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6,margin:0}}>Las fotos aumentan el tamaño y consumen transferencia al descargarlas. Las imágenes externas o incluidas en el código de la app se conservan como enlaces.</p>
    <p style={{fontSize:12,color:'#D6CBB8',lineHeight:1.6,margin:0}}>No incluye sesiones, claves de envío ni el código de la aplicación. La restauración automática todavía no está incluida. Conserva también una copia del código y la configuración técnica.</p>
    </div></details>
  </section>;
}

export default function AdminPanelView(props: Props) {
 const [cashPricesOpen,setCashPricesOpen]=useState(false);
 const openOnlineBooking=(appointment:Appointment)=>{props.setAdminTab('agenda');props.setFechaSeleccionada(new Date(appointment.dateKey+'T12:00:00'));props.setAgendaViewMode('day');props.setViewApptModal(appointment);};
 const [npsPeriod,setNpsPeriod]=useState<'30d'|'90d'|'all'>('30d');
 const { onLogout, onPromotionsSaved, bookingName, appointmentServiceNames, compactVisitText, AGENDA_SWATCHES, DEFAULT_BRAND_LOGO, DEFAULT_HEADER_LOGO, FINISH_COPY, activeEmployees, adminCatalogSearch, adminCatalogStatus, adminTab, agendaExpanded, agendaLayoutRef, agendaSwatch, agendaViewMode, anioMini, appointmentSearch, appointmentSearchQuery, appointmentSearchResults, appointments, attemptClock, bizConfig, bookingAttempts, busquedaCliente, cambiarMesMiniCal, catalog, catalogEditorId, catalogEditorTab, catalogHasChanges, catalogSavedMsg, clientStatusBusy, clientStatusError, clientStatusFilter, clientsPageCount, configHasPendingChanges, configSubTab, crmPeriod, crmView, dashboardEnd, dashboardStart, demandEnd, demandFilter, demandStart, detractorReplies, diaSeleccionadoObj, diasRejillaMini, effectiveClientsPage, emailConfigStatus, employeePhotoBusy, enableDoubleBooking, enableOutOfHours, expandedCategories, expandedClientId, fallbackHeaderLogo, fechaSeleccionada, feedbackList, feedbackRatingFilter, feedbackStatusBusy, filteredClientRows, formatDateKey, googleCalendarConnected, googleCalendarSyncActive, handleAddCategorySubmit, handleAddSubserviceSubmit, handleAddVariant, handleCategoryPhotoDelete, handleCategoryPhotoSelect, handleCellClick, handleClientStatus, handleDeleteClient, handleDeleteCategory, handleDeleteSubservice, handleDeleteVariant, handleFeedbackResolution, onSaveClientNotes, handleGuardarNuevoCliente, handleMoveCategory, handleSaveCatalogMaster, handleSaveSection, handleServicePhotoDelete, handleServicePhotoSelect, handleToggleVariants, handleUpdateCategoryCode, handleUpdateCategoryTitle, headerLogoSrc, holidaysList, hoursList, isActiveAppointment, isAddingCategory, isAddingClient, isAddingSub, isDateBlockedByHoliday, isFinish, isTimeSlotOccupied, listaClientes, logoUploadBusy, logoUploadMessage, lostDemandsList, mailboxError, mailboxFilter, mesMini, newCatCode, newCatTitle, newHolidayEnd, newHolidayReason, newHolidayStart, newHolidayType, newSubAchieved, newSubAlertBadge, newSubAlertText, newSubDesc, newSubDur, newSubIncludes, newSubName, newSubPrice, newSubPriceType, newVariantDuration, newVariantName, newVariantPrice, nombresMeses, normalizeCatalogSearch, normalizeEmail, novoApellidos, novoDiagnostico, novoEmail, novoEmailMode, novoTitularId, novoParentesco, novoNacimiento, novoNombre, novoPin, novoTelefono, openPassportEditor, opportunityPage, opportunitySearch, opportunityStatus, photoUploadBusy, renderAgendaLinks, renderDurationAgenda, returnToAppointmentId, saveErrorMsg, saveState, savedMsg, semanaActual, setAdminCatalogSearch, setAdminCatalogStatus, setAdminTab, setAgendaExpanded, setAgendaSidePanel, setAgendaSwatch, setAgendaViewMode, setAppointmentSearch, setBookingAttempts, setBusquedaCliente, setCatalog, setCatalogEditorId, setCatalogEditorTab, setClientDetailsDraft, setClientStatusFilter, setClientsPage, setConfigSubTab, setCrmPeriod, setCrmView, setCurrentScreen, setDashboardEnd, setDashboardStart, setDemandEnd, setDemandFilter, setDemandStart, setDetractorReplies, setEnableDoubleBooking, setEnableOutOfHours, setExpandedCategories, setExpandedClientId, setFechaSeleccionada, setFeedbackRatingFilter, setGoogleCalendarConnected, setGoogleCalendarSyncActive, setHolidaysList, setIsAddingCategory, setIsAddingClient, setIsAddingSub, setLogoUploadMessage, setLostDemandsList, setMailboxFilter, setMesNavegacion, setModalServices, setNewCatCode, setNewCatTitle, setNewHolidayEnd, setNewHolidayReason, setNewHolidayStart, setNewHolidayType, setNewSubAchieved, setNewSubAlertBadge, setNewSubAlertText, setNewSubDesc, setNewSubDur, setNewSubIncludes, setNewSubName, setNewSubPrice, setNewSubPriceType, setNewVariantDuration, setNewVariantName, setNewVariantPrice, setNovoApellidos, setNovoDiagnostico, setNovoEmail, setNovoEmailMode, setNovoTitularId, setNovoParentesco, setNovoNacimiento, setNovoNombre, setNovoPin, setNovoTelefono, setOpportunityPage, setOpportunitySearch, setOpportunityStatus, setPendingPanelFilter, setPreviewServiceId, setPreviewVariantId, setReturnToAppointmentId, setSelectedServicesToBook, setTempConfig, setViewApptModal, t, tempConfig, timeBlocks, trafficEvents, updateEmployee, updateSubserviceField, uploadEmployeePhoto, uploadStudioLogo, visibleClientRows, whatsappConfigStatus, workingRanges } = props;
  const reservationPolicyState=useReservationPolicies(adminTab==='clients'&&studioApi.storedRole()==='admin');
  const [portalBlockedIds,setPortalBlockedIds]=useState<string[]>([]);
  const [portalBlockLoading,setPortalBlockLoading]=useState(false);
  const [portalBlockBusy,setPortalBlockBusy]=useState<string|null>(null);
  const [portalBlockError,setPortalBlockError]=useState('');
  const portalBlockBusyRef=useRef(false);
  useEffect(()=>{
    if(adminTab!=='clients')return;
    const token=studioApi.currentToken();
    if(!token||studioApi.storedRole()!=='admin')return;
    let cancelled=false;
    setPortalBlockLoading(true);setPortalBlockError('');
    void studioApi.listClientPortalBlocks(token).then(result=>{
      if(!cancelled)setPortalBlockedIds(result.blockedIds);
    }).catch(error=>{
      if(!cancelled)setPortalBlockError(error instanceof Error?error.message:'No se pudieron consultar los accesos.');
    }).finally(()=>{if(!cancelled)setPortalBlockLoading(false);});
    return ()=>{cancelled=true;};
  },[adminTab]);
  const togglePortalBlock=async(client:ClientRecord)=>{
    if(portalBlockBusyRef.current||portalBlockLoading||!client.serverId)return;
    const blocked=portalBlockedIds.includes(client.serverId);
    const fullName=[client.nombre,client.apellidos].join(' ').trim();
    if(!window.confirm(blocked
      ?`¿Permitir de nuevo que ${fullName} acceda al portal? Su ficha y sus citas se conservarán.`
      :`¿Bloquear el acceso de ${fullName} al portal? No podrá iniciar sesión ni reservar desde su cuenta. Su ficha, citas y cobros se conservarán.`))return;
    const token=studioApi.currentToken();
    if(!token||studioApi.storedRole()!=='admin'){
      setPortalBlockError('Entra de nuevo en la intranet para gestionar los accesos.');return;
    }
    portalBlockBusyRef.current=true;setPortalBlockBusy(client.serverId);setPortalBlockError('');
    try{
      await studioApi.setClientPortalBlock(token,client.serverId,!blocked);
      const latest=await studioApi.listClientPortalBlocks(token);
      setPortalBlockedIds(latest.blockedIds);
    }catch(error){
      setPortalBlockError(error instanceof Error?error.message:'No se pudo completar el cambio. Actualiza el listado antes de reintentar.');
      try{const latest=await studioApi.listClientPortalBlocks(token);setPortalBlockedIds(latest.blockedIds);}catch{}
    }finally{portalBlockBusyRef.current=false;setPortalBlockBusy(null);}
  };

 const packBreakdowns = usePackBreakdowns(adminTab === 'catalog' ? catalogEditorId : null);
 useEffect(()=>{
   captureOfflineSnapshot({
     appointments:appointments.map(item=>({id:item.id,date:item.dateKey,time:item.time,name:item.clientName,services:appointmentServiceNames(item),duration:item.durationMinutes||0,state:item.lifecycleStatus==='cancelled'?'Cancelada':item.lifecycleStatus==='no_show'?'No presentada':item.completedAt?'Finalizada':item.saturdayApproval?.status==='rejected'?'Rechazada':item.saturdayApproval?.status==='pending'?'Pendiente de aprobación':item.advancePayment?.status==='pending'?'Pendiente de anticipo':'Confirmada'})),
     clients:listaClientes.map(item=>({name:(item.nombre+' '+item.apellidos).trim(),phone:item.telefono,email:item.email})),
     blocks:timeBlocks.map(item=>({dateKey:item.dateKey,time:item.time,durationMinutes:item.durationMinutes,reason:item.reason})),
   });
 },[appointments,listaClientes,timeBlocks,appointmentServiceNames]);

 const [agendaMenuFolded,setAgendaMenuFolded]=useState(false);
 const agendaScrollRef=useRef<HTMLDivElement|null>(null);
 const agendaControlsRef=useRef<HTMLDivElement|null>(null);
 const agendaRightRef=useRef<HTMLDivElement|null>(null);
 const rightPanelToggle=useRef<HTMLButtonElement|null>(null);
 const closeSummary=()=>{setAgendaExpanded(true);rightPanelToggle.current?.focus();};
 const rangeStart=agendaViewMode==='week'?semanaActual[0]?.dateObj:fechaSeleccionada;
 const rangeEnd=agendaViewMode==='week'?semanaActual[semanaActual.length-1]?.dateObj:fechaSeleccionada;
 const fullDate=(d:Date)=>d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
 const rangeLabel=rangeStart&&rangeEnd?(agendaViewMode==='day'?fechaSeleccionada.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):rangeStart.getMonth()===rangeEnd.getMonth()&&rangeStart.getFullYear()===rangeEnd.getFullYear()?rangeStart.getDate()+'–'+fullDate(rangeEnd):fullDate(rangeStart)+' – '+fullDate(rangeEnd)):'';
 const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
 const [summaryNow, setSummaryNow] = useState(() => new Date());
 useEffect(() => { const timer = window.setInterval(() => setSummaryNow(new Date()), 30000); return () => window.clearInterval(timer); }, []);
 const madridParts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(summaryNow);
 const part = (type: string) => madridParts.find(item => item.type === type)?.value || '';
 const todaySummaryKey = `${part('year')}-${part('month')}-${part('day')}`;
 const nowSummaryMinute = Number(part('hour')) * 60 + Number(part('minute'));
 const appointmentMinute = (item: Appointment) => { const [h, m] = item.time.split(':').map(Number); return h * 60 + m; };
 const validSummaryAppointments = appointments.filter(item => isActiveAppointment(item) && item.saturdayApproval?.status !== 'rejected');
 const todaySummary = validSummaryAppointments.filter(item => item.dateKey === todaySummaryKey).slice().sort((a, b) => a.time.localeCompare(b.time));
 const confirmedTodaySummary = todaySummary.filter(item => !item.completedAt && item.saturdayApproval?.status !== 'pending' && item.advancePayment?.status !== 'pending');
 const ongoingSummary = confirmedTodaySummary.find(item => appointmentMinute(item) <= nowSummaryMinute && appointmentMinute(item) + (item.durationMinutes || 45) > nowSummaryMinute);
 const nextSummary = ongoingSummary || confirmedTodaySummary.find(item => appointmentMinute(item) > nowSummaryMinute);
 const approvalSummaryCount = validSummaryAppointments.filter(item => !item.completedAt && item.saturdayApproval?.status === 'pending').length;
 const paymentSummaryCount = validSummaryAppointments.filter(item => !item.completedAt && item.advancePayment?.status === 'pending').length;
 const selectedDayKey = formatDateKey(fechaSeleccionada);
 const mobileDayAppointments = appointments.filter(item => item.dateKey === selectedDayKey)
   .slice().sort((a, b) => a.time.localeCompare(b.time));
 const openMobileBooking = () => {
   if(isDateBlockedByHoliday(formatDateKey(fechaSeleccionada))){alert('El día seleccionado está bloqueado. Elige otra fecha.');return;}
   setAgendaExpanded(false);
   handleCellClick(fechaSeleccionada,fechaSeleccionada.toLocaleDateString('es-ES',{weekday:'long'}),'',true);
 };
 const mobileAppointmentStatus = (item: Appointment) => {
   if (item.lifecycleStatus === 'cancelled') return 'Cancelada';
   if (item.lifecycleStatus === 'no_show') return 'No presentada';
   if (item.saturdayApproval?.status === 'rejected') return 'Solicitud rechazada';
   if (item.completedAt) return 'Realizada';
   if (item.saturdayApproval?.status === 'pending') return 'Pendiente de aprobación';
   if (item.advancePayment?.status === 'pending') return 'Anticipo pendiente';
   return 'Confirmada';
 };
 const renderCompactDaySummary = () => (<section aria-label="Resumen de hoy">
            <p style={{ color: '#E4C687', fontSize: 11, margin: '0 0 7px' }}>Hoy · {summaryNow.toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <div className="studio-day-summary">
              <button type="button" onClick={() => { setFechaSeleccionada(new Date(todaySummaryKey + 'T12:00:00')); setAgendaViewMode('day'); setAgendaSidePanel('day'); }}>
                <small>Citas de hoy</small><strong>{todaySummary.length}</strong><small>{todaySummary.filter(item => !!item.completedAt).length} realizadas · Incluye solicitudes pendientes</small>
              </button>
              {nextSummary&&<button type="button" disabled={!nextSummary} onClick={() => { if (nextSummary) setViewApptModal(nextSummary); }}>
                <small>{ongoingSummary ? 'En horario de cita' : 'Próxima cita confirmada'}</small><strong>{nextSummary?.time || '—'}</strong>
                <small style={{ fontWeight: 700 }}>{nextSummary ? nextSummary.clientName : 'Sin más citas confirmadas hoy'}</small>
              </button>}
              {!nextSummary&&<p className="studio-summary-empty">Sin más citas confirmadas hoy</p>}
              </div><div className="studio-summary-pending">
              <button type="button" data-pending={approvalSummaryCount>0} onClick={() => { setPendingPanelFilter('approval'); setAgendaSidePanel('pending'); }}>
                <small>Solicitudes por aceptar</small><strong>{approvalSummaryCount}</strong><small>Todas las fechas · Toca para revisar</small>
              </button>
              <button type="button" data-pending={paymentSummaryCount>0} onClick={() => { setPendingPanelFilter('payment'); setAgendaSidePanel('pending'); }}>
                <small>Anticipos por comprobar</small><strong>{paymentSummaryCount}</strong><small>Todas las fechas · Toca para revisar</small>
              </button>
            </div>
          </section>);
 const [promotionsOpen, setPromotionsOpen] = useState(false);
 // lst-agenda-fixed-v3: calcular desde la altura efectiva del contenedor, no desde el scroll del documento.
 useEffect(()=>{
   if(adminTab!=='agenda'||promotionsOpen)return;
   const scroll=agendaScrollRef.current,controls=agendaControlsRef.current,right=agendaRightRef.current;
   if(!scroll||!controls||!right)return;
   const shell=scroll.closest<HTMLElement>('.studio-admin-shell');
   if(!shell)return;
   const root=shell.parentElement;
   const header=shell.querySelector('.studio-admin-header');
   const status=root?.querySelector('.studio-live-status');
   const desktop=window.matchMedia('(min-width:1100px) and (min-height:400px)');
   let frame=0;
   const px=(v:string)=>parseFloat(v)||0;
   const update=()=>{
     if(!window.matchMedia('(min-width:701px)').matches){scroll.style.removeProperty('--lst-agenda-height');right.style.removeProperty('--lst-side-height');props.setAgendaFitRow(30);return;}
     if(!desktop.matches||props.agendaDensity!=='fit'){
       const available=Math.max(150,Math.floor(window.innerHeight-scroll.getBoundingClientRect().top-18));
       scroll.style.setProperty('--lst-agenda-height',available+'px');
       right.style.setProperty('--lst-side-height',Math.max(150,Math.floor(window.innerHeight-right.getBoundingClientRect().top-18))+'px');
       props.setAgendaFitRow(30);return;
     }
     scroll.style.removeProperty('--lst-agenda-height');right.style.removeProperty('--lst-side-height');
     const grid=scroll.querySelector<HTMLElement>('.studio-agenda-grid');
     if(!grid||!grid.firstElementChild||!hoursList.length)return;
     const gridRect=grid.getBoundingClientRect(),scrollRect=scroll.getBoundingClientRect();
     const gs=getComputedStyle(grid),ss=getComputedStyle(scroll);
     const heading=Math.max(...Array.from(grid.children).slice(0,1+(agendaViewMode==='week'?semanaActual.length:1)).map(el=>el.getBoundingClientRect().height));
     const overhead=gridRect.top-scrollRect.top+heading+px(gs.paddingTop)+px(gs.paddingBottom)+px(gs.borderBottomWidth)+px(gs.borderTopWidth)+px(ss.paddingBottom)+px(ss.borderBottomWidth)+1;
     const available=scrollRect.height-overhead;
     const row=Math.max(1,Math.floor((available/hoursList.length)*100)/100);
     props.setAgendaFitRow(prev=>Math.abs(prev-row)<0.009?prev:row);
     scroll.scrollTop=0;scroll.scrollLeft=0;
   };
   const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
   const observer=new ResizeObserver(schedule);
   [root,shell,header,status,controls,scroll,scroll.querySelector('.asl-legend'),scroll.querySelector('.studio-agenda-grid > div:first-child')].forEach(el=>{if(el)observer.observe(el);});
   window.addEventListener('resize',schedule);schedule();
   return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);};
 },[adminTab,promotionsOpen,agendaExpanded,agendaMenuFolded,props.agendaDensity,hoursList.length,agendaViewMode,props.clientForAppointment]);
 const holidayWriteRef = useRef(false);
 const [holidayWriteBusy, setHolidayWriteBusy] = useState(false);
 return (<div className={`studio-admin-shell ${!promotionsOpen && agendaExpanded && adminTab === 'agenda' ? 'lst-agenda-right-folded' : ''} ${!promotionsOpen && adminTab === 'agenda' ? 'lst-agenda-workspace lst-agenda-fija-lateral lst-agenda-fixed-v3' : ''} ${agendaMenuFolded&&!promotionsOpen&&adminTab==='agenda'?'lst-agenda-menu-folded':''}`} style={{ maxWidth: '1680px', width: '100%', backgroundColor: 'transparent', border: 'none', borderRadius: '16px', padding: '25px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <style>{`
            .studio-desktop-nav { display: none; }
            

            .studio-agenda-day-heading.studio-agenda-today { background: #C49A58 !important; color: #29231F !important; border-bottom: 2px solid #B98A3E !important; }
            .studio-agenda-slot.studio-agenda-today { background: rgba(201, 158, 82, 0.16) !important; }
            .studio-mini-day { border-radius: 50% !important; width: 25px; height: 25px; padding: 0 !important; justify-self: center; }

            @media (max-width: 700px) {
              .studio-admin-shell { padding: 12px !important; border-radius: 10px !important; }
              .studio-admin-header h2 { font-size: 24px !important; }
              .studio-admin-header button { min-height: 44px; }
              .studio-mobile-nav button { min-height: 44px !important; font-size: 13px !important; }
              .studio-agenda-toolbar { gap: 8px; }
              .studio-agenda-toolbar > div { flex-wrap: wrap !important; gap: 8px !important; }
              .studio-agenda-toolbar button, .studio-agenda-toolbar input { min-height: 44px; box-sizing: border-box; }
              .studio-agenda-stat { min-height: 44px !important; padding-right: 10px !important; }
              .studio-calendar-main input { font-size: 16px !important; }
              .studio-agenda-day-heading { position: sticky; top: 0; z-index: 6; }
              .studio-agenda-appointment { padding: 9px !important; }
              .studio-agenda-appointment strong { font-size: 14px !important; }
              .studio-agenda-appointment span { font-size: 12px !important; }
              .studio-calendar-tools { position: static !important; }
              .studio-mini-day { width: 32px !important; height: 32px !important; }
              .studio-agenda-scroll { padding: 6px !important; max-height: 65vh; overflow: auto !important; overscroll-behavior: contain; }
            }
.studio-admin-shell { background: transparent !important; border-color: #3A312A !important; color: #FFF8EE; font-family: 'Garet', 'Poppins', sans-serif; }
            .studio-admin-header { border-color: #3A312A !important; }
            .studio-admin-header h2 { color: #E4C687 !important; font-weight: normal; }
            .studio-desktop-nav { background: #322A25 !important; border-color: rgba(255, 248, 238, 0.08) !important; border-radius: 10px !important; }
            .studio-desktop-nav button { transition: background .18s, color .18s; }
            .studio-desktop-nav button:hover { background: rgba(201, 158, 82, 0.08) !important; }
            .studio-desktop-nav button[aria-current=page] { background: #C49A58 !important; border-color: #C49A58 !important; color: #29231F !important; }
            .studio-calendar-main { gap: 11px !important; }
            .studio-agenda-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
            .studio-agenda-toolbar > div { margin: 0 !important; }
            .studio-agenda-toolbar > .studio-agenda-view-switch { display: flex !important; }
            .studio-agenda-toolbar h2 { display: none; }
            .studio-agenda-toolbar button { min-height: 38px; border-color: rgba(234, 220, 199, 0.35) !important; font-size: 12px !important; color: #E4C687 !important; background: #322A25 !important; }
            .studio-agenda-toolbar button[aria-pressed=true] { background: rgba(201, 158, 82, 0.12) !important; color: #FFF8EE !important; border-color: #E4C687 !important; }
            .studio-agenda-toolbar .studio-new-appointment { background: linear-gradient(135deg, #C99E52 0%, #B3823B 100%) !important; border-color: #B8972E !important; color: #29231F !important; font-weight: 600; }
            .studio-agenda-stat { border: none !important; background: transparent !important; padding: 4px 12px 4px 0 !important; gap: 6px !important; }
            .studio-agenda-stat span { font-size: 11px !important; color: #D6CBB8 !important; }
            .studio-agenda-stat strong { font-size: 13px !important; }
            .studio-calendar-tools { background: #322A25 !important; border-color: rgba(255, 248, 238, 0.08) !important; border-radius: 10px !important; }
            .studio-calendar-tools hr { border-color: #3A312A !important; }
            .studio-calendar-tools summary { color: #D6CBB8 !important; }
            .studio-calendar-tools > summary { list-style: none; font-size: 12px !important; letter-spacing: .3px; }
            .studio-calendar-tools .studio-calendar-settings { padding: 12px 0 4px; border-top: 1px solid #3A312A; margin-top: 12px; }
            .studio-calendar-settings summary { cursor: pointer; font-size: 11px; margin-bottom: 10px; }
            .studio-agenda-grid { background: rgba(41, 35, 31, 0.5); gap: 1px !important; }
            .studio-agenda-day-heading { background: #322A25 !important; color: #FFF8EE !important; padding: 10px 5px !important; }
            .studio-agenda-slot { transition: background .15s; border: none !important; }
            .studio-agenda-slot:not(:disabled):hover { background: #322A25 !important; }
            .studio-agenda-slot:not(:disabled):hover::after { content: '+'; color: #E4C687; font-size: 15px; }
            .studio-agenda-slot:focus-visible, .studio-agenda-appointment:focus-visible { outline: 2px solid #B98A3E; outline-offset: -2px; }
            .studio-agenda-appointment { padding: 7px 8px !important; border-radius: 4px !important; transition: filter .15s; }
            .studio-agenda-appointment:hover { filter: brightness(1.17); }

            .studio-admin-shell { padding: 16px !important; gap: 14px !important; }
            .studio-admin-header { padding-bottom: 10px !important; }
            .studio-admin-header h2 { font-size: 23px !important; margin-bottom: 2px !important; }
            .studio-admin-header p { font-size: 11px !important; }
            .studio-desktop-nav > p { font-size: 9px !important; letter-spacing: 1px !important; padding: 0 7px !important; margin-bottom: 7px !important; }
            .studio-desktop-nav > button { min-height: 42px !important; padding: 10px 8px !important; font-size: 12px !important; }
            .studio-agenda-layout { gap: 12px !important; }
            @media (min-width: 1100px) {
              .studio-agenda-layout { display: grid !important; grid-template-columns: minmax(0, 1fr) 205px; align-items: start !important; }
              .studio-agenda-layout > .studio-calendar-main { grid-column: 1; grid-row: 1; }
              .studio-agenda-layout > .studio-agenda-secondary { grid-column: 1; grid-row: 2; }
              .studio-agenda-layout > .studio-calendar-tools { grid-column: 2; grid-row: 1 / 3; position: sticky; top: 16px; min-width: 0; padding: 10px !important; }
              .studio-calendar-tools button, .studio-calendar-tools span { font-size: 11px !important; }
              .studio-calendar-tools > summary { font-size: 12px !important; line-height: 1.5; }
            }
            .studio-calendar-tools { flex-basis: 100% !important; width: 100% !important; }
            .studio-calendar-tools > summary { color: #E4C687; font-size: 13px; cursor: pointer; padding: 4px; }
            .studio-calendar-tools:not([open]) { display: block !important; padding: 10px 14px !important; }
            .studio-calendar-tools[open] > summary { margin-bottom: 14px; }
            .studio-calendar-main { width: 100% !important; flex-basis: 100% !important; }

            .studio-admin-content { min-width: 0; background: #322A25; border: 1px solid rgba(255, 248, 238, 0.08); border-radius: 16px; padding: 18px 14px; color: #FFF8EE; }
            @media (min-width: 1100px) {
              .studio-admin-shell { display: grid !important; grid-template-columns: 155px minmax(0, 1fr); column-gap: 16px !important; align-items: start; }
              .studio-admin-header { grid-column: 1 / -1; }
              .studio-mobile-nav { display: none !important; }
              .studio-desktop-nav { display: flex; flex-direction: column; gap: 5px; position: sticky; top: 20px; padding: 12px 7px; border: 1px solid rgba(255, 248, 238, 0.08); border-radius: 14px; background: #322A25; }
              .studio-calendar-tools { width: 100% !important; flex-shrink: 0; }
              .studio-calendar-main { flex-basis: 100% !important; }
            }
            @media (max-width: 1099px) {
              .studio-calendar-tools { width: 100% !important; }
              .studio-calendar-main { flex-basis: 100% !important; }
            }

            .studio-mobile-daily-agenda, .studio-mobile-booking-bar { display: none; }
            @media (max-width: 700px) {
              .studio-agenda-toolbar > .studio-agenda-view-switch,
              .studio-agenda-toolbar > .studio-new-appointment,
              .studio-agenda-toolbar > button[aria-pressed],
              .studio-desktop-agenda-heading, .studio-agenda-scroll,
              .studio-agenda-layout > .studio-calendar-tools { display: none !important; }
              .studio-agenda-layout { padding-bottom: 90px; }
              .studio-mobile-daily-agenda { display: flex; flex-direction: column; gap: 10px; }
              .studio-mobile-hours { border: 1px solid #67543C; border-radius: 10px; overflow: hidden; padding: 5px; background: #221D19; }
              .studio-mobile-hours .studio-agenda-grid { min-width: 0 !important; grid-template-columns: 44px minmax(0, 1fr) !important; }
              .studio-mobile-hours .studio-agenda-slot:not(:disabled) { border: 1px dashed rgba(228,198,135,.2) !important; }
              .studio-mobile-hours .studio-agenda-slot:not(:disabled)::after { content: "+"; color: #E4C687; font-size: 15px; }
              .studio-mobile-day-navigation { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
              .studio-mobile-day-navigation button { min-height: 44px; min-width: 44px; border: 1px solid #67543C; border-radius: 8px; background: #221D19; color: #E4C687; }
              .studio-mobile-appointment { display: flex; width: 100%; gap: 12px; text-align: left; padding: 14px; box-sizing: border-box; border: 1px solid #67543C; border-radius: 12px; background: #221D19; color: #FFF8EE; cursor: pointer; }
              .studio-mobile-appointment:focus-visible { outline: 2px solid #E4C687; outline-offset: 2px; }
              .studio-mobile-appointment small { display: block; color: #D6CBB8; line-height: 1.5; margin-top: 4px; }
              .studio-mobile-booking-bar { display: flex; position: fixed; z-index: 80; left: 0; right: 0; bottom: 0; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: #221D19; border-top: 1px solid #67543C; }
              .studio-mobile-booking-bar button { width: 100%; min-height: 48px; border: 0; border-radius: 10px; background: linear-gradient(135deg,#E4C687,#B3823B); color: #221D19; font-size: 16px; font-weight: 700; }
            }


            .studio-day-summary { display: grid; grid-template-columns: minmax(0,1fr); gap: 5px; margin-bottom: 12px; }
            .studio-day-summary button { text-align: left; padding: 8px 10px; min-height: 48px; min-width: 0; border: 1px solid #67543C; border-radius: 7px; background: #221D19; color: #FFF8EE; cursor: pointer; overflow-wrap: anywhere; display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; column-gap: 7px; }
            .studio-day-summary button:disabled { opacity: 1; cursor: default; }
            .studio-day-summary button:focus-visible { outline: 2px solid #E4C687; outline-offset: 2px; }
            .studio-day-summary small { display: block; color: #D6CBB8; font-size: 11px; line-height: 1.4; }
            .studio-day-summary strong { color: #E4C687; font-size: 17px; margin: 0; grid-column: 2; grid-row: 1; }
            .studio-day-summary button small:nth-of-type(n+2) { grid-column: 1 / -1; font-size: 10px; }
            .studio-day-summary button:first-child small:nth-of-type(2), .studio-day-summary button:nth-child(n+3) small:nth-of-type(2) { display: none; }
            .studio-mobile-summary { display: none; }
            @media(max-width:700px) {
              .studio-mobile-summary { display: block; padding: 9px 10px; border: 1px solid #67543C; border-radius: 8px; }
              .studio-mobile-summary > summary { color: #E4C687; font-size: 12px; cursor: pointer; min-height: 32px; align-content: center; }
              .studio-mobile-summary[open] > summary { margin-bottom: 10px; }
              .studio-mobile-summary .studio-day-summary { grid-template-columns: repeat(2,minmax(0,1fr)); margin-bottom: 0; }
            }

            .studio-admin-header { gap:12px; padding-bottom:8px !important; min-height:42px; }
            .studio-admin-header h2 { font-size:18px !important; margin:0 !important; }
            .studio-admin-header button { min-height:40px; }
            .studio-agenda-layout.summary-closed { grid-template-columns:minmax(0,1fr) !important; }
            .studio-calendar-tools[hidden] { display:none !important; }
            .studio-calendar-tools { box-shadow:none !important; }
            .studio-summary-header { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; color:#E4C687; font-size:14px; }
            .studio-summary-header button { min-height:36px; min-width:36px; background:transparent; border:1px solid #67543C; border-radius:7px; color:#E4C687; cursor:pointer; }
            .studio-day-summary { margin-bottom:10px; }
            .studio-summary-empty { margin:2px 0; color:#D6CBB8; font-size:11px; line-height:1.5; }
            .studio-summary-pending { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; margin-bottom:14px; }
            .studio-summary-pending button { padding:7px 8px; border:1px solid #655039; border-radius:7px; background:transparent; color:#FFF8EE; text-align:left; cursor:pointer; min-width:0; }
            .studio-summary-pending button[data-pending=true] { border-color:#C5A059; background:#443623; }
            .studio-summary-pending small { font-size:10px; display:block; color:#D6CBB8; line-height:1.4; }
            .studio-summary-pending small:nth-of-type(2) { display:none; }
            .studio-summary-pending strong { display:block; color:#E4C687; font-size:16px; margin-top:3px; }
            .studio-agenda-datebar { display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap; }
            .studio-agenda-date-navigation { display:flex; align-items:center; gap:8px; }
            .studio-agenda-date-navigation button { min-height:40px; min-width:40px; font-size:23px; border:1px solid #655039; border-radius:8px; color:#E4C687; background:transparent; cursor:pointer; }
            .studio-agenda-date-navigation h3 { margin:0; font-size:15px; line-height:1.4; font-weight:500; color:#E4C687; text-align:center; }
            .studio-agenda-help { position:relative; font-size:12px; color:#D6CBB8; }
            .studio-agenda-help summary { cursor:pointer; padding:8px; }
            .studio-agenda-help p { position:absolute; right:0; top:32px; z-index:12; margin:0; background:#29231F; border:1px solid #806340; padding:12px; border-radius:8px; width:250px; line-height:1.6; }
            .studio-agenda-legend { display:flex; gap:14px; flex-wrap:wrap; color:#D6CBB8; font-size:10px; }
            .studio-agenda-legend span { display:inline-flex; align-items:center; gap:6px; }
            .studio-agenda-legend i { display:inline-block; width:12px; height:12px; border:1px solid #655039; border-radius:3px; }
            .studio-agenda-legend .is-free { background:#3B3026; }
            .studio-agenda-legend .is-outside { background:repeating-linear-gradient(135deg,#27221E,#27221E 3px,#3A332C 3px,#3A332C 4px); }
            .studio-agenda-legend .is-closed { background:#573A34; border-color:#A57463; }
            .studio-agenda-legend .is-blocked { background:#4B4034; border-style:dashed; }
            .studio-agenda-day-heading.studio-agenda-today { background:#493A28 !important; color:#F1D8A3 !important; border-bottom:2px solid #C5A059 !important; }
            .studio-agenda-slot.is-free { background:#332B24 !important; }
            .studio-agenda-slot.studio-agenda-today.is-free { background:#3C3024 !important; }
            .studio-agenda-slot.is-outside { background:repeating-linear-gradient(135deg,#27221E,#27221E 7px,#302923 7px,#302923 8px) !important; }
            .studio-agenda-slot.is-closed { background:repeating-linear-gradient(135deg,#3D2C29,#3D2C29 7px,#49332F 7px,#49332F 8px) !important; color:#E9B6A4 !important; }
            .studio-agenda-slot.is-blocked { background:#4B4034 !important; }
            .studio-agenda-slot:not(:disabled):hover { background:#51412E !important; }
            .studio-agenda-slot.is-outside:not(:disabled):hover::after { content:'+'; }
            .studio-agenda-now { border-top-color:#E5A185 !important; }
            .studio-mini-day:focus-visible, .lst-agenda-right-toggle:focus-visible { outline:2px solid #E4C687; outline-offset:2px; }
            .studio-agenda-scroll { padding:8px !important; }
            @media(max-width:700px) { .studio-summary-toggle { display:none !important; } .studio-admin-brand { width:120px !important; height:32px !important; } .studio-admin-header h2 { font-size:16px !important; } .studio-mobile-summary .studio-summary-pending { margin:10px 0 0; } }
/* lst-agenda-pantalla-v1: exclusivamente distribución de la agenda de ordenador. */
            .lst-agenda-menu-toggle { display:none; }
            .lst-agenda-controls,.lst-agenda-control-row { display:contents; }
            .lst-agenda-density { display:none; }
            @media (min-width:701px) {
              .lst-agenda-workspace { max-width:100% !important; padding:6px 8px !important; gap:7px !important; }
              .lst-agenda-workspace .studio-admin-header { min-height:36px; padding-bottom:4px !important; }
              .lst-agenda-workspace .studio-admin-content { padding:8px !important; }
              .lst-agenda-workspace .studio-calendar-main { gap:5px !important; overflow:visible !important; }
              .lst-agenda-workspace .studio-agenda-layout { gap:8px !important; }
              .lst-agenda-controls { display:flex; flex-direction:column; gap:5px; min-width:0; }
              .lst-agenda-control-row { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; min-width:0; }
              .lst-agenda-control-row > .studio-agenda-toolbar { flex:1 1 540px; min-width:0; gap:5px; }
              .lst-agenda-controls .pk-inventory { gap:5px; }
              .lst-agenda-controls .pk-inventory > .pk-stock { min-height:34px; padding:5px 8px; }
              .lst-agenda-controls .studio-agenda-toolbar button { min-height:34px; padding:5px 9px !important; }
              .lst-agenda-controls .studio-agenda-toolbar input { padding:5px !important; min-width:128px !important; }
              .lst-agenda-control-row > .studio-agenda-search { flex:1 1 270px; min-width:0; }
              .lst-agenda-controls #agenda-search { padding:6px 8px !important; }
              .lst-agenda-control-row > .studio-agenda-datebar { flex:1 1 390px; gap:5px; }
              .lst-agenda-controls .studio-agenda-date-navigation { gap:5px; }
              .lst-agenda-controls .studio-agenda-date-navigation button { min-height:32px; min-width:32px; }
              .lst-agenda-controls .studio-agenda-help summary { padding:4px; }
              .lst-agenda-controls .slot-alert-agenda { margin:0 !important; }
              .lst-agenda-controls .slot-alert-agenda > summary { padding:6px 0 !important; }
              .lst-agenda-density { display:inline-flex; align-items:center; gap:5px; font-size:12px; color:#E4C687; }
              .lst-agenda-density select,.lst-agenda-menu-toggle { min-height:32px; border:1px solid #655039; border-radius:6px; background:#322A25; color:#E4C687; padding:4px 7px; cursor:pointer; }
              .lst-agenda-workspace .studio-agenda-scroll { max-height:var(--lst-agenda-height,65vh); overflow:auto !important; overscroll-behavior:contain; padding:5px !important; box-sizing:border-box; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-day-heading,.lst-agenda-workspace .studio-agenda-scroll .studio-agenda-grid > div:first-child { position:sticky; top:0; z-index:9; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-grid > div:first-child { background:#322A25; }
              .lst-agenda-workspace .studio-agenda-scroll .studio-agenda-day-heading { padding:5px !important; }
              .lst-agenda-workspace .studio-agenda-legend { gap:8px; }
              .lst-agenda-workspace .studio-calendar-tools { max-height:calc(100vh - 100px); overflow:auto; overscroll-behavior:contain; }
            }
            @media (min-width:1100px) {
              .lst-agenda-workspace { grid-template-columns:155px minmax(0,1fr); column-gap:8px !important; }
              .lst-agenda-workspace .studio-desktop-nav { top:8px; max-height:calc(100vh - 24px); overflow:auto; }
              .lst-agenda-workspace .studio-desktop-nav > button { min-height:36px !important; padding:7px 8px !important; }
              .lst-agenda-workspace .lst-agenda-menu-toggle { display:inline-flex; align-items:center; }
              .lst-agenda-workspace.lst-agenda-menu-folded { grid-template-columns:minmax(0,1fr) !important; }
              .lst-agenda-workspace.lst-agenda-menu-folded > .studio-desktop-nav { display:none !important; }

              .lst-agenda-workspace .studio-calendar-tools { top:8px; gap:8px !important; }
            }

/* lst-agenda-fija-lateral-v2 */
.lst-agenda-right { display:contents; }
.lst-agenda-quick { display:flex; flex-direction:column; gap:7px; min-width:0; width:100%; box-sizing:border-box; }
.lst-agenda-quick h3 { font-size:12px; color:#E4C687; margin:0; font-weight:600; }
@media (max-width:1099px) {
  .lst-agenda-quick { order:-1; }

}
@media (max-width:700px) { .lst-agenda-quick .lst-agenda-density {display:none;} .lst-agenda-right > .studio-calendar-tools { display:none!important; } .lst-agenda-top .studio-agenda-date-navigation { display:none; } }
@media (min-width:1100px) {
  .lst-agenda-fija-lateral .studio-admin-header { min-height:32px!important; padding:0 0 3px!important; gap:6px; }
  .lst-agenda-fija-lateral .studio-admin-header button { min-height:28px; }
  .lst-agenda-fija-lateral .studio-admin-brand { height:30px!important; }
  .lst-agenda-fija-lateral .studio-desktop-nav { gap:3px!important; padding:7px!important; max-height:calc(100dvh - 78px); }
  .lst-agenda-fija-lateral .studio-desktop-nav > button { min-height:31px!important; padding:5px 7px!important; }
  .lst-agenda-fija-lateral .studio-admin-content { padding:5px!important; }
  .lst-agenda-fija-lateral .studio-agenda-layout { grid-template-columns:minmax(0,1fr) clamp(205px,19vw,252px)!important; gap:6px!important; align-items:start!important; }
  .lst-agenda-fija-lateral .studio-agenda-layout.summary-closed { grid-template-columns:minmax(0,1fr) clamp(205px,19vw,252px)!important; }
  .lst-agenda-fija-lateral .studio-calendar-main { gap:4px!important; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar { display:flex; flex-wrap:wrap; gap:4px!important; align-items:center; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar button { min-height:27px!important; padding:3px 6px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar input { padding:3px 4px!important; min-width:108px!important; max-width:135px; }
  .lst-agenda-fija-lateral .lst-agenda-top .studio-agenda-toolbar > label { gap:4px!important; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation { flex:1 1 152px; min-width:0; gap:3px!important; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation h3 { flex:1; font-size:12px!important; line-height:1.15; }
  .lst-agenda-fija-lateral .studio-agenda-date-navigation button { min-width:24px!important; font-size:17px!important; }
  .lst-agenda-fija-lateral .lst-agenda-right { display:flex; flex-direction:column; grid-column:2; grid-row:1; min-width:0; max-height:var(--lst-side-height,82vh); overflow:auto; overflow-x:hidden; scrollbar-width:thin; overscroll-behavior:contain; gap:5px; }
  .lst-agenda-fija-lateral .lst-agenda-right > .studio-calendar-tools { position:static!important; max-height:none!important; overflow:visible!important; flex:0 0 auto!important; padding:7px!important; gap:5px!important; }
  .lst-agenda-fija-lateral .studio-summary-header { margin:0 0 5px; }
  .lst-agenda-fija-lateral .studio-summary-header button { min-height:24px;min-width:24px; }
  .lst-agenda-fija-lateral .studio-day-summary { gap:3px;margin-bottom:4px; }
  .lst-agenda-fija-lateral .studio-day-summary button { min-height:27px;padding:4px 5px; }
  .lst-agenda-fija-lateral .studio-day-summary small { line-height:1.2; }
  .lst-agenda-fija-lateral .studio-summary-pending { gap:3px;margin-bottom:5px; }
  .lst-agenda-fija-lateral .studio-summary-pending button { padding:4px 5px; }
  .lst-agenda-fija-lateral .studio-calendar-tools .studio-mini-day { min-height:0!important; padding:2px 0!important; font-size:10px!important; line-height:1.1; }
  .lst-agenda-fija-lateral .studio-calendar-tools .studio-calendar-settings { margin-top:3px;padding:3px 0; }
  .lst-agenda-fija-lateral .lst-agenda-quick { background:#322A25; border:1px solid #655039; border-radius:9px; padding:7px; gap:4px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .pk-inventory { display:grid; grid-template-columns:minmax(0,1fr); gap:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .pk-stock { min-height:25px!important; padding:3px 5px!important; font-size:11px!important; justify-content:center; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-controls { display:flex; flex-wrap:wrap; gap:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-button { min-height:25px!important; padding:3px 5px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-online-panel { position:fixed; top:12px; right:12px; left:auto; width:min(380px,calc(100vw - 24px)); max-height:75vh; z-index:120; }
  .lst-agenda-fija-lateral .lst-agenda-quick .slot-alert-agenda { margin:0!important; padding:4px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .slot-alert-agenda > summary { padding:3px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-search > div:first-child { flex-wrap:wrap; gap:3px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick #agenda-search { flex-basis:100%!important; width:100%; padding:5px!important; font-size:11px!important; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-agenda-density { display:flex; justify-content:space-between; gap:4px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .lst-agenda-density select { min-width:0; min-height:25px; padding:2px 4px; font-size:11px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-help summary { padding:3px; }
  .lst-agenda-fija-lateral .lst-agenda-quick .studio-agenda-help p { position:static; width:auto; padding:6px; overflow-wrap:anywhere; }
  .lst-agenda-fija-lateral .studio-agenda-scroll { padding:3px!important; box-sizing:border-box; }
  .lst-agenda-fit-mode .studio-agenda-scroll .asl-legend { margin:0 0 3px!important; gap:6px!important; padding:0!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-grid { min-width:0!important; row-gap:0!important; padding:2px!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-day-heading,.lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-grid > div:first-child { padding:3px 2px!important; font-size:11px!important; line-height:1.15; min-width:0; overflow-wrap:anywhere; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-slot { min-height:0!important; padding:0!important; font-size:9px;line-height:1;overflow:hidden; }
  .lst-agenda-fit-mode .studio-agenda-scroll .lst-fit-hour { min-height:0; font-size:9px!important; line-height:1; overflow:hidden; }
  .lst-agenda-fit-mode .studio-agenda-scroll .lst-fit-dense .lst-fit-hour-minor { color:transparent!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment { min-height:0!important; padding:2px 3px!important; gap:1px!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment > strong { font-size:11px!important; line-height:1.1!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll .studio-agenda-appointment > span:not([data-agenda-resize]) { font-size:9px!important; line-height:1.1!important; }
  .lst-agenda-fit-mode .studio-agenda-scroll [data-agenda-resize],.lst-agenda-fit-mode .studio-agenda-scroll [data-block-resize] { height:6px!important; font-size:8px!important; }
}
@media print { .lst-agenda-fija-lateral .lst-agenda-right { max-height:none!important; overflow:visible!important; } .lst-agenda-fija-lateral .studio-agenda-scroll { max-height:none!important; overflow:visible!important; } }

/* lst-agenda-fixed-v3: cabecera centrada y espacio de trabajo fijo, solo en ordenador. */
.lst-agenda-range-center {display:none;}
.lst-agenda-header-actions {display:contents;}
@media screen and (min-width:1100px) {
  .lst-agenda-fixed-v3 .studio-admin-header {display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr) minmax(0,1fr);align-items:center;gap:8px;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {display:flex;justify-content:flex-end;align-items:center;gap:5px;flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {display:flex;justify-content:center;min-width:0;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {display:flex;align-items:center;justify-content:center;gap:12px!important;flex:0 1 auto;min-width:0;width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-family:'Garet','Poppins',Arial,sans-serif!important;font-size:clamp(17px,1.65vw,24px)!important;font-weight:600!important;letter-spacing:0!important;line-height:1.2!important;color:#F1D8A3!important;text-shadow:none!important;text-wrap:balance;text-align:center;flex:0 1 auto;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {flex:0 0 29px;min-height:29px!important;min-width:29px!important;font-size:23px!important;line-height:1;}
  .lst-agenda-fixed-v3 .lst-agenda-top .lst-agenda-range-inline {display:none!important;}
  .lst-agenda-fixed-v3 .lst-agenda-top .studio-agenda-toolbar {justify-content:flex-start;}
  .lst-agenda-fixed-v3 .studio-desktop-nav > p {letter-spacing:1px!important;margin-bottom:3px!important;padding:0 4px!important;}
  .lst-agenda-fixed-v3 .studio-desktop-nav > button {min-height:29px!important;padding:4px 6px!important;font-size:12px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-right,.lst-agenda-fixed-v3 .lst-agenda-right > *, .lst-agenda-fixed-v3 .lst-agenda-quick > * {min-width:0;max-width:100%;box-sizing:border-box;}
  .lst-agenda-fixed-v3 .lst-agenda-right .studio-calendar-tools > div {min-width:0;}
  .lst-agenda-fixed-v3 .studio-calendar-tools .studio-mini-day {min-width:0!important;}
  .lst-agenda-fixed-v3 .lst-agenda-right .studio-day-summary small {overflow-wrap:anywhere;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-online-controls {flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-online-button {white-space:normal;}
  .lst-agenda-fixed-v3 .lst-agenda-quick #agenda-search {min-width:0!important;box-sizing:border-box;}
  .lst-agenda-fixed-v3 .lst-agenda-quick .lst-agenda-density select {max-width:calc(100% - 45px);}
}
@media screen and (min-width:1100px) and (min-height:400px) {
  body:has(.lst-agenda-fixed-v3.lst-agenda-fit-mode) {overflow:hidden;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) {height:100dvh!important;min-height:0!important;max-height:100dvh!important;box-sizing:border-box!important;padding:4px 6px!important;overflow:clip;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) > .studio-live-status {flex:0 0 auto;padding:0 8px!important;gap:5px!important;font-size:10px!important;}
  div:has(> .lst-agenda-fixed-v3.lst-agenda-fit-mode) > .studio-live-status button {min-height:23px!important;padding:2px 6px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode {flex:1 1 0;min-height:0;height:auto!important;grid-template-rows:auto minmax(0,1fr);align-items:stretch!important;box-sizing:border-box;padding:3px 4px!important;gap:4px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode > .studio-desktop-nav {grid-row:2;align-self:start;position:static!important;max-height:100%!important;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;gap:2px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode > .studio-admin-content {grid-row:2;display:flex;flex-direction:column;min-height:0;min-width:0;padding:4px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-layout {flex:1 1 0;min-height:0;grid-template-rows:minmax(0,1fr);align-items:stretch!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-calendar-main {min-height:0;height:100%;box-sizing:border-box;gap:3px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-top {flex:0 0 auto;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-scroll {flex:1 1 0;min-height:0;max-height:none!important;height:auto!important;overflow:hidden!important;overscroll-behavior:none!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-grid {row-gap:0!important;min-height:0;box-sizing:border-box;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-grid > div:first-child,.lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-day-heading {position:static!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-slot {box-sizing:border-box;min-height:0!important;min-width:0!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment {padding:1px 3px!important;gap:0!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment > div:first-child {gap:1px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-agenda-appointment > div:first-child > strong {font-size:9px!important;line-height:1.1!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-right {height:100%;max-height:none!important;min-height:0;overflow-y:auto;overflow-x:hidden;gap:3px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-right > .studio-calendar-tools {gap:3px!important;padding:5px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-day-summary {gap:2px;margin-bottom:2px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-summary-pending {margin-bottom:3px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .studio-summary-pending button {padding:3px!important;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick {gap:3px;padding:5px;flex:0 0 auto;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .pk-inventory {grid-template-columns:minmax(0,1fr);gap:2px;}
  .lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .pk-stock,.lst-agenda-fixed-v3.lst-agenda-fit-mode .lst-agenda-quick .lst-online-button {min-height:23px!important;padding:2px 4px!important;}
}

/* lst-agenda-brand-center-v4: dos líneas centradas, compactas, sin alterar la vista móvil. */
@media screen and (min-width:1100px) {
  .lst-agenda-fixed-v3 .studio-admin-header {grid-template-columns:minmax(0,1fr) minmax(0,4fr) minmax(0,1fr)!important;grid-template-rows:auto auto;column-gap:6px!important;row-gap:2px!important;padding:0 0 3px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 {grid-column:2;grid-row:1;justify-self:center;justify-content:center;flex-wrap:nowrap!important;gap:12px!important;min-width:0;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 .studio-admin-brand {width:clamp(170px,19vw,228px)!important;height:42px!important;max-width:65%;object-fit:contain;image-rendering:auto;flex-shrink:0;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 h2 {font-size:clamp(24px,2.1vw,30px)!important;color:#F1D8A3!important;line-height:1.05!important;letter-spacing:.035em!important;white-space:nowrap;margin:0!important;text-shadow:none!important;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {grid-column:3;grid-row:1;justify-self:end;min-width:0;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {grid-column:1/-1;grid-row:2;justify-self:center;width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {width:auto;max-width:100%;gap:10px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-size:clamp(17px,1.55vw,22px)!important;line-height:1.2!important;white-space:normal;flex:0 1 auto;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {min-height:25px!important;min-width:27px!important;flex-basis:27px;}
}

/* lst-header-compact-v5: una fila de marca y acciones, otra para la semana. Solo escritorio. */
.lst-header-live-slot,.lst-header-offline-button {display:none;}
@media screen and (min-width:1100px) {
  .lst-offline-toolbar:has(+ .lst-offline-content .lst-agenda-fixed-v3 .lst-header-offline-button) {display:none!important;}
  div:has(> .lst-agenda-fixed-v3) > .studio-live-status {display:none!important;}
  .lst-agenda-fixed-v3 .studio-admin-header {grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;grid-template-rows:auto auto;column-gap:8px!important;row-gap:9px!important;padding:0 0 4px!important;align-items:center;}
  .lst-agenda-fixed-v3 .lst-header-live-slot {display:block;grid-column:1;grid-row:1;min-width:0;align-self:center;}
  .lst-agenda-fixed-v3 .lst-header-live-slot .studio-live-status {padding:0!important;gap:6px!important;font-size:12px!important;max-width:100%;overflow-wrap:anywhere;}
  .lst-agenda-fixed-v3 .lst-header-live-slot .studio-live-status button {min-height:28px!important;padding:4px 8px!important;font-size:11px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 {grid-column:2;grid-row:1;gap:12px!important;max-width:100%;}
  .lst-agenda-fixed-v3 .lst-agenda-brand-center-v4 .studio-admin-brand {width:clamp(170px,19vw,228px)!important;height:42px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-header-actions {grid-column:3;grid-row:1;justify-self:stretch;justify-content:flex-end;gap:6px!important;flex-wrap:wrap;}
  .lst-agenda-fixed-v3 .lst-header-offline-button {display:inline-flex!important;align-items:center;justify-content:center;min-height:29px!important;padding:4px 9px!important;font-size:11px!important;white-space:nowrap;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center {grid-column:1/-1;grid-row:2;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center .studio-agenda-date-navigation {gap:9px!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center h3 {font-size:clamp(14px,1.3vw,16px)!important;font-weight:600!important;line-height:1.2!important;margin:0!important;}
  .lst-agenda-fixed-v3 .lst-agenda-range-center button {min-height:23px!important;min-width:24px!important;flex-basis:24px;font-size:18px!important;}
}
/* lst-agenda-independent-panels-v1: izquierda y derecha se pliegan por separado. */
@media (min-width:701px) {
  .lst-agenda-workspace.lst-agenda-right-folded .lst-agenda-right {display:none!important;}
}
@media (min-width:1100px) {
  .lst-agenda-fija-lateral.lst-agenda-right-folded .studio-agenda-layout {grid-template-columns:minmax(0,1fr)!important;}
  .lst-agenda-workspace .studio-agenda-toolbar .lst-agenda-menu-toggle {display:inline-flex!important;white-space:nowrap;}
}
@media (max-width:700px) { .lst-agenda-right-toggle {display:none!important;} }

          `}</style>
          <OnlineBookingToast alerts={props.onlineBookingAlerts} serviceNames={appointmentServiceNames} open={openOnlineBooking}/>
          <div className="studio-admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(212, 175, 55, 0.2)', paddingBottom: '15px' }}>
            {!promotionsOpen && adminTab==='agenda' && <div className="lst-header-live-slot">{props.liveHeaderStatus}</div>}
            <div className="lst-agenda-brand-center-v4" style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}><img src={headerLogoSrc} alt={bizConfig.name} decoding="async" className="studio-admin-brand" style={{width:140,height:36,objectFit:'contain',mixBlendMode:'screen'}} onError={fallbackHeaderLogo}/><div>
              <h2 style={{ color: '#E4C687', fontSize: '28px', margin: '0 0 3px 0', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em' }}>{t('adminMasterTitle')}</h2>

            </div>
            </div>
            {!promotionsOpen && adminTab==='agenda' && <div className="lst-agenda-range-center">
                  <nav aria-label="Navegar por fechas de agenda" className="studio-agenda-date-navigation">
                    <button type="button" aria-label={agendaViewMode==='week'?'Semana anterior':'Día anterior'} onClick={() => { const d=new Date(fechaSeleccionada);d.setDate(d.getDate()-(agendaViewMode==='week'?7:1));setFechaSeleccionada(d); }}>‹</button>
                    <h3 aria-live="polite">{rangeLabel}</h3>
                    <button type="button" aria-label={agendaViewMode==='week'?'Semana siguiente':'Día siguiente'} onClick={() => { const d=new Date(fechaSeleccionada);d.setDate(d.getDate()+(agendaViewMode==='week'?7:1));setFechaSeleccionada(d); }}>›</button>
                  </nav>
            </div>}
            <div className="lst-agenda-header-actions">
            {!promotionsOpen && adminTab==='agenda' && <OfflineHeaderButton/>}

            <button type="button" onClick={onLogout} style={{ background: 'none', border: '1px solid rgba(234, 220, 199, 0.4)', color: '#E4C687', padding: '6px 14px', borderRadius: '20px', fontSize: '11px', cursor: 'pointer' }}>
              {t('logout')}
            </button>
            </div>
          </div>
          <nav className="studio-mobile-nav" aria-label="Navegación de 360studio" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
              {([['agenda', 'Agenda'], ['clients', 'Clientes'], ['catalog', 'Catálogo'], ['cash', 'Caja']] as const).map(([tab, label]) => <button type="button" key={tab} aria-current={!promotionsOpen && adminTab === tab ? 'page' : undefined} onClick={() => { setPromotionsOpen(false); setAdminTab(tab); }} style={{ minHeight: '48px', padding: '12px 6px', backgroundColor: !promotionsOpen && adminTab === tab ? '#C49A58' : '#3E342C', color: !promotionsOpen && adminTab === tab ? '#29231F' : '#FFF8EE', border: '1px solid rgba(228, 198, 135, 0.45)', borderRadius: '9px', fontSize: '14px', cursor: 'pointer', fontWeight: 'bold' }}>{label}</button>)}
            </div>
            <button type="button" aria-current={promotionsOpen ? "page" : undefined} onClick={() => { setAgendaExpanded(false); setPromotionsOpen(true); }} style={{minHeight:48,padding:14,borderRadius:9,border:"1px solid #C5A059",background:promotionsOpen ? "#C49A58" : "#322A25",color:promotionsOpen ? "#221D19" : "#FFF8EE",cursor:"pointer"}}>Promociones</button>
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
              {([['products','Inventario'],['shop','Tienda online']] as const).map(([tab,label])=><button type="button" key={tab} aria-current={!promotionsOpen&&adminTab===tab?'page':undefined} onClick={()=>{setPromotionsOpen(false);setAdminTab(tab);}} style={{minHeight:48,padding:'12px 6px',backgroundColor:!promotionsOpen&&adminTab===tab?'#C49A58':'#3E342C',color:!promotionsOpen&&adminTab===tab?'#29231F':'#FFF8EE',border:'1px solid rgba(228,198,135,.45)',borderRadius:9,fontSize:14,fontWeight:'bold',cursor:'pointer'}}>{label}</button>)}
            </div>
            <details style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '9px', padding: '14px' }}>
              <summary style={{ color: '#E4C687', cursor: 'pointer', fontSize: '14px' }}>Más opciones{!['agenda', 'clients', 'catalog', 'cash', 'products', 'shop'].includes(adminTab) ? ' · ' + ({ config: 'Configuración', detractors: 'Buzón', crm: 'CRM e informes', demands: 'Demanda perdida', holidays: 'Vacaciones y festivos', club: 'L’Studio Club', products: 'Inventario', shop: 'Tienda online' } as Record<string, string>)[adminTab] : ''}</summary>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px', marginTop: '14px' }}>
                {([['config', 'Configuración'], ['detractors', `Buzón (${feedbackList.filter(f => !f.resolvedAt).length})`], ['crm', 'CRM e informes'], ['demands', 'Demanda perdida'], ['news', 'Novedades'], ['vouchers', 'Bonos'], ['club', 'L’Studio Club']] as const).map(([tab, label]) => <button type="button" key={tab} aria-current={!promotionsOpen && adminTab === tab ? 'page' : undefined} onClick={() => { setPromotionsOpen(false); setAdminTab(tab); }} style={{ minHeight: '44px', padding: '10px 12px', textAlign: 'left', backgroundColor: !promotionsOpen && adminTab === tab ? '#322A25' : 'transparent', border: '1px solid #C5A059', color: !promotionsOpen && adminTab === tab ? '#F3D994' : '#FFF8EE', borderRadius: '7px', fontSize: '13px', cursor: 'pointer' }}>{label}</button>)}
              </div>
            </details>
          </nav>

          <nav id="lst-studio-management-nav" className="studio-desktop-nav" aria-label="Menú lateral de 360studio">
            {!promotionsOpen && adminTab==='agenda' && !agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-controls="lst-studio-management-nav" aria-expanded={true} onClick={()=>setAgendaMenuFolded(true)}>Plegar menú</button>}
            <p style={{ color: '#C9BCA9', fontSize: '11px', letterSpacing: '2px', padding: '0 12px', margin: '0 0 12px' }}>GESTIÓN DEL STUDIO</p>
            {([['agenda', 'Agenda Maestra'], ['clients', 'Clientes'], ['catalog', 'Catálogo'], ['cash', 'Caja'], ['products', 'Inventario'], ['shop', 'Tienda online'], ['config', 'Configuración'], ['detractors', `Buzón (${feedbackList.filter(f => !f.resolvedAt).length})`], ['crm', 'CRM e informes'], ['demands', 'Demanda perdida'], ['news', 'Novedades'], ['vouchers', 'Bonos'], ['club', 'L’Studio Club']] as const).map(([tab, label]) => <React.Fragment key={tab}><button type="button" key={tab} aria-current={!promotionsOpen && adminTab === tab ? 'page' : undefined} onClick={() => { setPromotionsOpen(false); setAdminTab(tab); }} style={{ width: '100%', textAlign: 'left', minHeight: '48px', padding: '14px', backgroundColor: !promotionsOpen && adminTab === tab ? 'rgba(201, 158, 82, 0.16)' : 'transparent', color: !promotionsOpen && adminTab === tab ? '#F3D994' : '#FFF8EE', border: !promotionsOpen && adminTab === tab ? '1px solid rgba(228, 198, 135, 0.45)' : '1px solid transparent', borderRadius: '9px', fontSize: '14px', cursor: 'pointer' }}>{label}</button></React.Fragment>)}
          <button type="button" aria-current={promotionsOpen ? "page" : undefined} onClick={() => { setAgendaExpanded(false); setPromotionsOpen(true); }} style={{minHeight:48,padding:14,borderRadius:9,border:"1px solid #C5A059",background:promotionsOpen ? "#C49A58" : "#322A25",color:promotionsOpen ? "#221D19" : "#FFF8EE",cursor:"pointer"}}>Promociones</button>
          </nav>
          <main className="studio-admin-content">
          <ShopOrderAlerts showSettings={!promotionsOpen && adminTab==='shop'} onOpen={()=>{setPromotionsOpen(false);setAdminTab('shop');}} />
          {promotionsOpen ? <PromotionsView onSaved={onPromotionsSaved} serviceOptions={catalog.flatMap(cat => cat.subservices.filter(sub => sub.active !== false).map(sub => ({ id: sub.id, label: cat.title + " · " + bookingName(sub) })))} /> : <>
          {activeEmployees.length === 0 && (
            <div style={{ padding: '12px 16px', backgroundColor: '#F2DCD8', border: '1px solid #C0392B', borderRadius: '8px', color: '#8A2F23', fontSize: '13px', lineHeight: 1.6, marginBottom: '4px' }}>
              No hay profesionales configurados. Ve a Configuración → Empleados y añade al menos una persona en activo para que las personas puedan elegir profesional al reservar.
            </div>
          )}
          {adminTab === 'products' && <ProductInventory />}
          {adminTab === 'shop' && <section aria-label="Tienda online">{/* Gestion de LStudio Shop */}<ShopComingSoon admin /><ShopOpeningControl /><ShopAdminPreview /><ShopRealOrders /><ShopTestOrders /></section>}
          {adminTab === 'cash' && studioApi.storedRole() === 'admin' && <div style={{display:'flex',justifyContent:'flex-end',marginBottom:8}}>
            <button type="button" onClick={()=>{if(window.confirm('Abre el editor de tarifas después de terminar cualquier cobro en curso. ¿Continuar?')){setCashPricesOpen(true);setAdminTab('catalog');}}} style={{padding:'9px 14px',minHeight:40,background:'#3E342C',color:'#E4C687',border:'1px solid #947749',borderRadius:8,cursor:'pointer'}}>Editar tarifas de servicios y variantes</button>
          </div>}
          {adminTab === 'cash' && <React.Suspense fallback={<p role="status">Abriendo caja…</p>}><LazyCashRegister
            quickServices={cashQuickServices(catalog, appointments, bookingName, formatDateKey(new Date()))}
            openAgenda={() => { setAgendaExpanded(false); setAdminTab('agenda'); }} openAppointment={id => {
            const appointment = appointments.find(item => item.serverId === id);
            if (appointment) setViewApptModal(appointment);
            else window.alert('La cita no está disponible en la agenda actual.');
          }} /></React.Suspense>}
          {adminTab === 'club' && <React.Suspense fallback={<p role="status">Cargando L’Studio Club…</p>}><LazyClubAdmin/></React.Suspense>}
          {adminTab === 'news' && <StudioNews admin serviceOptions={catalog.flatMap(cat=>cat.subservices.filter(sub=>sub.active!==false).map(sub=>({id:sub.id,label:cat.title+' · '+bookingName(sub)})))}/>}
          {adminTab==='vouchers'&&<VoucherPanel admin logoSrc={bizConfig.brandLogoUrl||DEFAULT_BRAND_LOGO} services={voucherServiceOptions(catalog,true)} clients={listaClientes.filter(c=>!!c.serverId).map(c=>({id:c.serverId!,label:'#'+clientDisplayNumber(c)+' · '+c.nombre+' '+c.apellidos}))}/>}

          {/* TAB 1: AGENDA MAESTRA */}
          {adminTab === 'agenda' && (
            <div ref={agendaLayoutRef} className="studio-agenda-layout has-summary" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <div className="studio-calendar-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '15px', minWidth: 0, overflowX: 'auto' }}>

                {props.clientForAppointment && <div role="status" style={{padding:14,border:'1px solid #C49A58',borderRadius:10,color:'#FFF8EE',display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}><span style={{flex:'1 1 220px'}}>Nueva cita para <strong>{props.clientForAppointment.nombre} {props.clientForAppointment.apellidos}</strong>. Elige el día y pulsa un hueco libre.</span><button type="button" className="studio-btn-ghost" onClick={props.onCancelClientAppointment}>Cancelar selección</button></div>}
                <details className="studio-mobile-summary"><summary>Resumen de hoy · {todaySummary.length} citas · {approvalSummaryCount + paymentSummaryCount} gestiones pendientes</summary>{renderCompactDaySummary()}</details>
                <div className="lst-agenda-controls lst-agenda-top" ref={agendaControlsRef}>
<div className="studio-agenda-toolbar" role="group" aria-label="Controles de agenda">
                  {agendaMenuFolded && <button className="lst-agenda-menu-toggle" type="button" aria-controls="lst-studio-management-nav" aria-expanded={false} onClick={()=>setAgendaMenuFolded(false)}>Mostrar menú</button>}
                  <button type="button" onClick={() => setFechaSeleccionada(new Date())} style={{ padding: '9px 14px', border: '1px solid #C5A059', borderRadius: 8, cursor: 'pointer' }}>Hoy</button>
                  <div className="studio-agenda-view-switch" role="group" aria-label="Vista de agenda" style={{ display: 'flex', gap: 4 }}>
                    {(['day', 'week'] as const).map(view => <button type="button" key={view} aria-pressed={agendaViewMode === view} onClick={() => setAgendaViewMode(view)} style={{ padding: '9px 14px', border: '1px solid rgba(228,198,135,.35)', borderRadius: 8, cursor: 'pointer' }}>{view === 'day' ? 'Día' : 'Semana'}</button>)}
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#D6CBB8', fontSize: 12 }}>Fecha
                    <input aria-label="Elegir fecha de la agenda" type="date" value={formatDateKey(fechaSeleccionada)} onChange={event => { if (event.target.value) setFechaSeleccionada(new Date(event.target.value + 'T12:00:00')); }} style={{ padding: 8, background: '#221D19', color: '#FFF8EE', border: '1px solid rgba(196,154,88,.4)', borderRadius: 8, minWidth: 140 }} />
                  </label>
                  <nav aria-label="Navegar por fechas de agenda" className="studio-agenda-date-navigation lst-agenda-range-inline">
                    <button type="button" aria-label={agendaViewMode==='week'?'Semana anterior':'Día anterior'} onClick={() => { const d=new Date(fechaSeleccionada);d.setDate(d.getDate()-(agendaViewMode==='week'?7:1));setFechaSeleccionada(d); }}>‹</button>
                    <h3 aria-live="polite">{rangeLabel}</h3>
                    <button type="button" aria-label={agendaViewMode==='week'?'Semana siguiente':'Día siguiente'} onClick={() => { const d=new Date(fechaSeleccionada);d.setDate(d.getDate()+(agendaViewMode==='week'?7:1));setFechaSeleccionada(d); }}>›</button>
                  </nav>
                  <button className="studio-new-appointment" type="button" onClick={openMobileBooking} style={{ padding: '9px 16px', border: '1px solid #C5A059', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Nueva cita</button>
                  <button ref={rightPanelToggle} className="lst-agenda-right-toggle" type="button" aria-expanded={!agendaExpanded} aria-controls="lst-studio-agenda-right" title={agendaExpanded?'Mostrar panel derecho':'Plegar panel derecho y ampliar agenda'} onClick={()=>setAgendaExpanded(previous=>!previous)} style={{display:'inline-flex',alignItems:'center',gap:5,marginInlineStart:'auto',padding:9,minWidth:40,border:'1px solid rgba(196,154,88,.3)',borderRadius:8,cursor:'pointer',whiteSpace:'nowrap'}}>{agendaExpanded?<Minimize2 size={16} aria-hidden="true"/>:<Maximize2 size={16} aria-hidden="true"/>}{agendaExpanded?'Mostrar derecha':'Plegar derecha'}{approvalSummaryCount+paymentSummaryCount>0?' · '+(approvalSummaryCount+paymentSummaryCount)+' pendientes':''}</button>
                </div>
                </div>
                <section className="studio-mobile-daily-agenda" aria-label="Agenda diaria móvil">
                  <div className="studio-mobile-day-navigation">
                    <button type="button" aria-label="Día anterior" onClick={() => { const day = new Date(fechaSeleccionada); day.setDate(day.getDate() - 1); setFechaSeleccionada(day); }}>◀</button>
                    <div style={{ textAlign: 'center', minWidth: 0 }}>
                      <strong style={{ color: '#E4C687', textTransform: 'capitalize' }}>{fechaSeleccionada.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
                      <small style={{ display: 'block', color: '#D6CBB8', marginTop: 4 }}>{mobileDayAppointments.length} citas · Horario completo del día</small>
                    </div>
                    <button type="button" aria-label="Día siguiente" onClick={() => { const day = new Date(fechaSeleccionada); day.setDate(day.getDate() + 1); setFechaSeleccionada(day); }}>▶</button>
                  </div>
                  {isDateBlockedByHoliday(selectedDayKey) && <p style={{ color: '#E4C687', fontSize: 13 }}>Día bloqueado para nuevas citas. Puedes consultar las citas registradas.</p>}
                  {!mobileDayAppointments.length && <p style={{ textAlign: 'center', color: '#D6CBB8', padding: '24px 8px' }}>No hay citas en este día. Usa «Agendar cita» para añadir una.</p>}
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', color: '#D6CBB8', fontSize: 12 }}>
                    <span>□ Hueco libre: toca para agendar</span><span>▣ Cita reservada: toca para abrir</span>
                  </div>
                  <div className="studio-mobile-hours" aria-label="Horas reservadas y disponibles del día">
                    {renderDurationAgenda([diaSeleccionadoObj])}
                  </div>
                  <details><summary style={{ color: '#E4C687', cursor: 'pointer', padding: '12px 0' }}>Ver también el listado de citas ({mobileDayAppointments.length})</summary>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {mobileDayAppointments.map(appointment => <button type="button" key={appointment.id} className={"studio-mobile-appointment"+(props.onlineBookingAlerts.isNew(appointment)?" lst-online-unreviewed":"")} onClick={() => setViewApptModal(appointment)}>
                    <div style={{ flexShrink: 0, color: '#E4C687', fontSize: 18, fontWeight: 700 }}>{appointment.time}
                      {!!appointment.durationMinutes && <small style={{ fontSize: 11, fontWeight: 400 }}>{appointment.durationMinutes} min</small>}
                    </div>
                    <div style={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
                      <strong>{appointment.clientName || 'Sin nombre'}</strong> <OnlineBookingBadge appointment={appointment} alerts={props.onlineBookingAlerts}/>
                      <small>{appointmentServiceNames(appointment) || 'Sin servicio indicado'}</small>{appointment.voucherId&&<small style={{color:'#D8B980'}}>Bono · {appointment.voucher?.title||'Aplicado'}</small>}
                      {appointment.professionalName && <small>{appointment.professionalName}</small>}
                      <small style={{ color: '#E4C687' }}>{mobileAppointmentStatus(appointment)}</small>
                    </div>
                    <span aria-hidden="true" style={{ alignSelf: 'center', color: '#E4C687' }}>›</span>
                  </button>)}
                  </div></details>
                </section>
                <div className="studio-mobile-booking-bar"><button type="button" onClick={openMobileBooking}>+ Agendar cita</button></div>
                {/* VISTA DINÁMICA DE LA TABLA (SEMANAL vs DIARIA) */}
                <div ref={agendaScrollRef} className="studio-agenda-scroll" style={{ overflowX: 'auto', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.2)', borderRadius: '10px', padding: '15px' }}>
                  {renderDurationAgenda(agendaViewMode === 'week' ? semanaActual : [diaSeleccionadoObj])}
                </div>
              </div>
              <div id="lst-studio-agenda-right" className="lst-agenda-right" ref={agendaRightRef}>
              <aside id="studio-agenda-summary" aria-label="Resumen de agenda" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();closeSummary();}}} className="studio-calendar-tools" style={{ width: '280px', backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '12px', padding: '16px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <header className="studio-summary-header"><strong>Resumen</strong><button type="button" aria-label="Plegar panel derecho" onClick={closeSummary}>×</button></header>
                {renderCompactDaySummary()}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <button type="button" aria-label="Mes anterior" onClick={() => cambiarMesMiniCal(-1)} style={{ background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>◀</button>
                    <span style={{ color: '#E4C687', fontSize: '12px', fontWeight: 'bold', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em' }}>{nombresMeses[mesMini]} {anioMini}</span>
                    <button type="button" aria-label="Mes siguiente" onClick={() => cambiarMesMiniCal(1)} style={{ background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>▶</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center', marginBottom: '6px' }}>
                    {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
                      <div key={i} style={{ color: '#D6CBB8', fontSize: '12px', fontWeight: 'bold' }}>{d}</div>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
                    {diasRejillaMini.map((dateObj, i) => {
                      if (!dateObj) return <div key={i} />;
                      const dKey = formatDateKey(dateObj);
                      const isBlocked = isDateBlockedByHoliday(dKey);
                      const isSelected = dKey === formatDateKey(fechaSeleccionada);
                      return (
                        <button type="button" className="studio-mini-day" aria-label={fullDate(dateObj)+(isBlocked?' · Cierre o festivo':'')} aria-pressed={isSelected} key={i} onClick={() => setFechaSeleccionada(dateObj)} style={{ backgroundColor: isBlocked ? '#F2DCD8' : (isSelected ? '#C49A58' : '#3E342C'), color: isBlocked ? '#8A2F23' : (isSelected ? '#29231F' : '#E8D9C4'), border: isBlocked ? '1px solid #C0392B' : '1px solid rgba(255, 248, 238, 0.18)', borderRadius: '4px', padding: '5px 0', fontSize: '13px', cursor: 'pointer', fontWeight: isSelected ? 'bold' : 'normal' }}>
                          {dateObj.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <hr style={{ borderColor: 'rgba(212, 175, 55, 0.2)', margin: 0 }} />
<details className="studio-calendar-settings"><summary>Opciones de reserva</summary>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#D6CBB8' }}>
                    <span>Habilitar reserva fuera de horario</span>
                    <input type="checkbox" checked={enableOutOfHours} onChange={() => setEnableOutOfHours(!enableOutOfHours)} style={{ accentColor: '#8F6D24', width: '16px', height: '16px', cursor: 'pointer' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#D6CBB8' }}>
                    <span>Activar doble reserva (solapes)</span>
                    <input type="checkbox" checked={enableDoubleBooking} onChange={() => setEnableDoubleBooking(!enableDoubleBooking)} style={{ accentColor: '#8F6D24', width: '16px', height: '16px', cursor: 'pointer' }} />
                  </div>

                  {/* BOTÓN REORGANIZADO: CAMBIAR LAS HORAS DE TRABAJO (DIRIGE A CONFIGURACIÓN > HORARIOS) */}
                  <button 
                    onClick={() => {
                      setAdminTab('config');
                      setConfigSubTab('schedule');
                    }} 
                    style={{ background: '#322A25', border: '1px solid #B98A3E', color: '#E4C687', padding: '8px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    🕒 Cambiar las horas de trabajo
                  </button>

                  <button onClick={() => window.print()} style={{ background: '#322A25', border: '1px solid #3A312A', color: '#D6CBB8', padding: '6px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', textAlign: 'left' }}>
                    🖨️ Imprimir calendario (CTRL + P)
                  </button>
                </details>
              </aside>
              <section className="lst-agenda-quick" aria-label="Accesos rápidos de agenda">
                <h3>Accesos rápidos</h3>
                <ParkingPanel inventoryOnly/>
                  <OnlineBookingPanel alerts={props.onlineBookingAlerts} serviceNames={appointmentServiceNames} open={openOnlineBooking}/>

                <AgendaSlotAlerts key={selectedDayKey} day={selectedDayKey} />
                <section className="studio-agenda-search" aria-label="Buscar citas" style={{padding:0}}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label htmlFor="agenda-search" style={{ color: '#E4C687', fontSize: '12px', flexShrink: 0 }}>Buscar cita</label>
                    <input id="agenda-search" type="search" value={appointmentSearch} onChange={event => setAppointmentSearch(event.target.value)}
                      placeholder="Nombre o teléfono de la persona" style={{ flex: 1, minWidth: 0, padding: '9px', border: '1px solid #3A312A',
                        background: '#322A25', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    {!!appointmentSearch && <button type="button" aria-label="Limpiar búsqueda" onClick={() => setAppointmentSearch('')}
                      style={{ padding: '8px', background: 'none', border: 0, color: '#E4C687', cursor: 'pointer' }}>×</button>}
                  </div>
                  {!!appointmentSearchQuery && <div style={{ marginTop: '10px' }}>
                    <p role="status" aria-live="polite" style={{ color: '#D6CBB8', fontSize: '12px', margin: '6px 0' }}>{appointmentSearchResults.length} citas encontradas · Todas las fechas</p>
                    <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {appointmentSearchResults.map(appointment => <article key={appointment.id} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px',
                        padding: '10px', border: '1px solid #3A312A', borderRadius: '6px', background: '#2B241F' }}>
                        <div style={{ flex: '1 1 170px', fontSize: '12px', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                          <strong style={{ color: '#FFF8EE' }}>{appointment.clientName}</strong>
                          {(appointment.lifecycleStatus==='cancelled'||appointment.lifecycleStatus==='no_show') && <span style={{ marginLeft: '8px', color: '#D6CBB8' }}>{appointment.lifecycleStatus === 'cancelled' ? 'Cancelada' : 'No presentada'}</span>}
                          <div style={{ color: '#E4C687' }}>{appointment.dateKey.split('-').reverse().join('/')} · {appointment.time} · {internationalPhone(appointment.phone)}</div>
                          <div style={{ color: '#D6CBB8' }}>{appointmentServiceNames(appointment)}</div>
                        </div>
                        <button type="button" onClick={() => setViewApptModal(appointment)} style={{ padding: '9px', color: '#FFF8EE', background: '#322A25', border: '1px solid #C5A059', borderRadius: '5px', cursor: 'pointer' }}>Ver cita</button>
                        <button type="button" onClick={() => {
                          const date = new Date(appointment.dateKey + 'T12:00:00');
                          setFechaSeleccionada(date); setMesNavegacion(new Date(date.getFullYear(), date.getMonth(), 1));
                          setAppointmentSearch(''); setAgendaViewMode('day');
                        }} style={{ padding: '9px', color: '#FFF8EE', background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', border: 0, borderRadius: '5px', cursor: 'pointer' }}>Ir al día</button>
                      </article>)}
                    </div>
                    {!appointmentSearchResults.length && <p style={{ color: '#D6CBB8', fontSize: '12px' }}>Prueba otro nombre o los últimos dígitos del teléfono.</p>}
                  </div>}
                </section>


                  <label className="lst-agenda-density">Tamaño <select aria-label="Tamaño de agenda" value={props.agendaDensity} onChange={e=>props.setAgendaDensity(e.target.value as 'compact'|'normal'|'large')}>{/* lst-agenda-normal-15-v1: solo tamaños desplazables */}<option value="compact">Compacta</option><option value="normal">Normal</option><option value="large">Ampliada</option></select></label>

                  <details className="studio-agenda-help"><summary>Ayuda</summary><p>Pulsa un hueco disponible para crear una cita o un bloqueo. Pulsa una cita para abrir su detalle. Los cierres y horarios se gestionan en Configuración.</p></details>
              </section>
              </div>
            </div>
          )}

          {/* TAB 2: CONFIGURACIÓN */}
          {adminTab === 'config' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <style>{`
                .studio-settings-layout { display: grid; grid-template-columns: 170px minmax(0,1fr); gap: 20px; align-items: start; }
                .studio-settings-nav { display: flex; flex-direction: column; gap: 5px; position: sticky; top: 16px; }
                .studio-settings-nav button { text-align: left; padding: 12px; min-height: 44px; border: 1px solid transparent; border-radius: 8px; color: #FFF8EE; background: transparent; font-size: 13px; font-weight: 500; cursor: pointer; }
                .studio-settings-nav button[aria-current=page] { background: #322A25; border-color: #E4C687; color: #E4C687; }
                .studio-settings-content { min-width: 0; display: flex; flex-direction: column; gap: 16px; }
                .studio-settings-savebar { position: sticky; top: 0; z-index: 8; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; background: #322A25; border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 9px; font-size: 12px; color: #D6CBB8; }
                .studio-settings-savebar button { padding: 10px 15px; min-height: 40px; border: 0; border-radius: 7px; background: linear-gradient(135deg, #8F6D24 0%, #B3823B 100%); color: #2B2521; cursor: pointer; }
                .studio-settings-savebar button:disabled { background: #3E342C; color: #D6CBB8; border: 1px solid #655039; cursor: default; }
                .studio-settings-group { display: flex; flex-direction: column; gap: 6px; margin: 0 0 10px; }
                .studio-settings-group h3 { color: #D6CBB8; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; margin: 8px 12px 2px; }
                .studio-settings-group > div { display: flex; flex-direction: column; gap: 3px; }
                .studio-settings-group button { width: 100%; }
                .studio-settings-current { margin: 0; color: #FFF8EE; font-size: 21px; font-weight: 500; }
                .studio-settings-content .studio-logo-actions { color: #E4C687; font-size: 14px; }
                .studio-logo-actions > summary { padding: 10px; cursor: pointer; border: 1px solid #655039; border-radius: 7px; }
                .studio-settings-nav button:focus-visible, .studio-logo-actions > summary:focus-visible { outline: 2px solid #E4C687; outline-offset: 3px; }
                @media(max-width: 750px) { .studio-settings-nav { display: grid !important; grid-template-columns: repeat(2,minmax(0,1fr)); overflow: visible !important; } .studio-settings-group { min-width:0; } .studio-settings-nav button { white-space: normal !important; font-size: 13px; padding: 10px; } .studio-settings-group h3 { margin-left: 10px; } }
                .studio-security-pin { background: #322A25; border: 1px solid #C5A059; border-radius: 12px; padding: 20px; color: #2B2521; }
                .studio-security-pin h3 { font-size: 16px; color: #E4C687; margin-top: 0; }
                @media(max-width: 750px) { .studio-settings-layout { grid-template-columns: minmax(0,1fr); gap: 12px; } .studio-settings-nav { position: static; flex-direction: row; overflow-x: auto; } .studio-settings-nav button { flex-shrink: 0; white-space: nowrap; } }
              `}</style>
              <header><p style={{ color: '#E4C687', fontSize: '14px', letterSpacing: '2px', margin: '0 0 8px' }}>360studio · AJUSTES DEL STUDIO</p><h2 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '28px', fontWeight: 'normal', margin: '0 0 10px' }}>Configuración</h2><p style={{ color: '#FFF8EE', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>Elige un apartado, revisa sus opciones y guarda los cambios.</p></header>
              <div className="studio-settings-layout">
              <nav className="studio-settings-nav" aria-label="Apartados de configuración">
<section className="studio-settings-group" aria-label="Studio"><h3>Studio</h3><div>{([["marca","Datos e imagen"],["precios","Precios en el portal"],["empleados","Empleados"]] as const).map(([tab,label]) => <button type="button" key={tab} aria-current={configSubTab === tab ? 'page' : undefined} onClick={() => setConfigSubTab(tab)}>{label}</button>)}</div></section>
<section className="studio-settings-group" aria-label="Agenda y reservas"><h3>Agenda y reservas</h3><div>{([["schedule","Horarios"],["holidays","Vacaciones y festivos"],["reservas","Reservas"],["enlaces","Enlaces de reserva"]] as const).map(([tab,label]) => <button type="button" key={tab} aria-current={configSubTab === tab ? 'page' : undefined} onClick={() => setConfigSubTab(tab)}>{label}</button>)}</div></section>
<section className="studio-settings-group" aria-label="Gestión"><h3>Gestión</h3><div>{([["fichajes","Fichajes"],["maintenance","Mantenimiento"],["control","Centro de control"],["avisos","Avisos"]] as const).map(([tab,label]) => <button type="button" key={tab} aria-current={configSubTab === tab ? 'page' : undefined} onClick={() => setConfigSubTab(tab)}>{label}</button>)}</div></section>
<section className="studio-settings-group" aria-label="Seguridad"><h3>Seguridad</h3><div>{([["backup","Acceso y seguridad"]] as const).map(([tab,label]) => <button type="button" key={tab} aria-current={configSubTab === tab ? 'page' : undefined} onClick={() => setConfigSubTab(tab)}>{label}</button>)}</div></section>
</nav>
              <div className="studio-settings-content"><h3 className="studio-settings-current" tabIndex={-1}>{({marca:'Datos e imagen',precios:'Precios en el portal',empleados:'Empleados',schedule:'Horarios',holidays:'Vacaciones y festivos',reservas:'Reservas',enlaces:'Enlaces de reserva',fichajes:'Fichajes',avisos:'Avisos',backup:'Acceso y seguridad',maintenance:'Mantenimiento',control:'Centro de control',mantenimiento:'Mantenimiento'} as Record<string,string>)[configSubTab] || 'Ajustes del Studio'}</h3><style>{`
.studio-settings-content :is(.studio-security-pin,.studio-security-compact) { padding:14px 16px !important; max-width:860px; box-sizing:border-box; font-size:13px; line-height:1.5; gap:12px !important; }
.studio-settings-content :is(.studio-security-pin,.studio-security-compact) h3 { font-size:16px !important; margin:0 0 10px; }
.studio-settings-content :is(.studio-security-pin,.studio-security-compact) label { font-size:13px !important; }
.studio-settings-content :is(.studio-security-pin,.studio-security-compact) p { font-size:12px !important; line-height:1.5 !important; margin:6px 0; }
.studio-settings-content .studio-security-pin input { width:180px; max-width:100%; height:42px; box-sizing:border-box; padding:8px 10px !important; }
.studio-settings-content .studio-security-compact button { align-self:flex-start; width:auto; max-width:100%; min-height:44px; padding:8px 14px !important; font-size:13px; }
@media(max-width:640px) { .studio-settings-content .studio-security-pin input { font-size:16px !important; min-height:44px; } }

:is(.studio-reservas-compact,.studio-avisos-compact) { display:grid !important; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px 20px !important; max-width:860px; font-size:13px; }
:is(.studio-reservas-compact,.studio-avisos-compact) > h3,:is(.studio-reservas-compact,.studio-avisos-compact) > p { grid-column:1/-1; margin:0; }
:is(.studio-reservas-compact,.studio-avisos-compact) > h3 { font-size:16px; }
:is(.studio-reservas-compact,.studio-avisos-compact) > label { font-size:13px; line-height:1.45; min-width:0; }
:is(.studio-reservas-compact,.studio-avisos-compact) input:not([type="checkbox"]) { height:42px; padding:8px 10px !important; font-size:14px; }
:is(.studio-reservas-compact,.studio-avisos-compact) p { font-size:12px; line-height:1.5; }
@media(max-width:640px) { :is(.studio-reservas-compact,.studio-avisos-compact) { grid-template-columns:minmax(0,1fr); padding:14px !important; } :is(.studio-reservas-compact,.studio-avisos-compact) input:not([type="checkbox"]) { font-size:16px; min-height:44px; } }
`}</style>
                {configSubTab !== 'holidays' && configSubTab !== 'fichajes' && configSubTab !== 'enlaces' && configSubTab !== 'maintenance' && configSubTab !== 'control' && <>
                <div className="studio-settings-savebar">
                  <span role="status" aria-live="polite">{saveState === 'saving' ? 'Guardando…' : saveState === 'saved' && !configHasPendingChanges ? 'Cambios guardados' : saveState === 'error' ? 'No se pudo guardar. Reintenta.' : configHasPendingChanges ? 'Cambios sin guardar' : 'Todo guardado'}</span>
                  <button type="button" disabled={(!configHasPendingChanges && saveState !== 'error') || saveState === 'saving'} onClick={() => handleSaveSection('Ajustes del Studio')}>Guardar cambios</button>
                </div>
                {saveState === 'error' && saveErrorMsg && (
                  <div style={{ padding: '10px', backgroundColor: '#F2DCD8', border: '1px solid #C0392B', color: '#8A2F23', borderRadius: '6px', fontSize: '12px', textAlign: 'center' }}>
                    Error al guardar: {saveErrorMsg}
                  </div>
                )}
              {savedMsg && (
                <div style={{ padding: '10px', backgroundColor: '#8FC98F', border: '1px solid #44bb44', color: '#2E7D32', borderRadius: '6px', fontSize: '12px', textAlign: 'center' }}>
                  {savedMsg}
                </div>
              )}
</>}
{configSubTab === 'maintenance'&&<React.Suspense fallback={<p>Cargando mantenimiento…</p>}><LazyMaintenanceSettings/></React.Suspense>}
{configSubTab === 'control'&&<React.Suspense fallback={<p>Cargando centro de control…</p>}><LazyStudioControlCenter/></React.Suspense>}
{configSubTab === 'precios' && <section aria-label="Visibilidad de precios en el portal" style={{background:'#29231F',border:'1px solid #4B4035',padding:20,borderRadius:12,color:'#FFF8EE',maxWidth:700,boxSizing:'border-box'}}>
  <style>{`.studio-prices-switch:focus-visible,.studio-prices-catalog:focus-visible {outline:2px solid #E4C687;outline-offset:4px;} .studio-prices-switch:hover {filter:brightness(1.08);} @media(prefers-reduced-motion:reduce){.studio-prices-switch span{transition:none !important;}}`}</style>
  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:18}}>
    <div><h4 id="studio-prices-label" style={{margin:'0 0 6px',fontSize:17,fontWeight:600,color:'#FFF8EE'}}>Mostrar precios a las personas</h4><p id="studio-prices-description" style={{margin:0,color:'#D6CBB8',fontSize:14,lineHeight:1.6}}>Las personas podrán ver los precios de los servicios, las opciones, los complementos y el total de su reserva.</p></div>
    <button type="button" role="switch" className="studio-prices-switch" aria-checked={tempConfig.showPrices !== false} aria-labelledby="studio-prices-label" aria-describedby="studio-prices-description" onClick={()=>setTempConfig(previous=>({...previous,showPrices:previous.showPrices === false}))} style={{flexShrink:0,position:'relative',width:60,height:44,padding:5,border:'1px solid #806340',borderRadius:24,background:tempConfig.showPrices !== false?'#C49A58':'#51483F',cursor:'pointer'}}><span aria-hidden="true" style={{display:'block',width:30,height:30,borderRadius:'50%',background:tempConfig.showPrices !== false?'#29231F':'#FFF8EE',transform:tempConfig.showPrices !== false?'translateX(18px)':'translateX(0)',transition:'transform .15s ease'}}/></button>
  </div>
  <p role="status" aria-live="polite" style={{fontSize:15,fontWeight:600,margin:'18px 0 8px',color:tempConfig.showPrices !== false?'#BDE1B8':'#E4C687'}}>{tempConfig.showPrices !== false?'Precios visibles':'Precios ocultos'}</p>
  <p style={{fontSize:13,color:'#D6CBB8',lineHeight:1.6,margin:'0 0 18px'}}>Pulsa «Guardar cambios» para aplicar la selección al portal.</p>
  <p style={{fontSize:14,lineHeight:1.7,color:'#D6CBB8',borderTop:'1px solid #4B4035',paddingTop:16,margin:0}}>Los anticipos necesarios para confirmar la cita se muestran siempre. Tú seguirás viendo todos los precios en la intranet.</p>
  <button type="button" className="studio-prices-catalog" onClick={()=>{setAdminCatalogSearch('');setAdminCatalogStatus('all');setAdminTab('catalog');}} style={{marginTop:18,padding:'10px 14px',minHeight:44,background:'transparent',border:'1px solid #806340',borderRadius:8,color:'#E4C687',fontSize:14,cursor:'pointer'}}>Editar importes en Catálogo →</button>
</section>}
{configSubTab === 'empleados' && <section aria-label="Equipo del Studio" style={{color:'#FFF8EE',maxWidth:860}}>
  <style>{`.studio-employee-actions {display:flex;gap:8px;flex-wrap:wrap;} .studio-employee-actions button,.studio-employee-photo {min-height:44px;padding:10px 14px;border:1px solid #655039;border-radius:8px;background:transparent;color:#E4C687;font-size:14px;cursor:pointer;} .studio-employee-actions button:disabled {opacity:.6;cursor:default;} .studio-employee-actions button:focus-visible,.studio-employee-photo:focus-within {outline:2px solid #E4C687;outline-offset:3px;} .studio-employee-fields {display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr));} .studio-employee-fields label {font-size:14px;color:#D6CBB8;} .studio-employee-fields input,.studio-employee-fields select {display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:6px;background:#29231F;color:#FFF8EE;border:1px solid #655039;border-radius:7px;font-size:14px;min-height:44px;} @media(max-width:600px){.studio-employee-fields{grid-template-columns:minmax(0,1fr);} .studio-employee-fields input,.studio-employee-fields select{font-size:16px;}}`}</style>
  <p style={{margin:'0 0 16px',color:'#D6CBB8',fontSize:14,lineHeight:1.6}}>Gestiona tu equipo y las futuras incorporaciones. Las profesionales activas y con nombre están disponibles para las reservas. Los accesos y registros de jornada se gestionan aparte en Fichajes.</p>
  <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center',flexWrap:'wrap'}}>
    <div className="studio-employee-actions"><button type="button" disabled={!!employeePhotoBusy || saveState === 'saving'} onClick={()=>{const id=crypto.randomUUID();setTempConfig(previous=>({...previous,employees:[...(previous.employees||[]),{id,name:'',role:'',photo:'',status:'future'}]}));setEditingEmployeeId(id);}}>+ Añadir empleado</button><button type="button" onClick={()=>setConfigSubTab('fichajes')}>Ir a Fichajes →</button></div>
    <span style={{color:'#D6CBB8',fontSize:13}}>{(tempConfig.employees||[]).length} {(tempConfig.employees||[]).length===1?'ficha':'fichas'}</span>
  </div>
  <div style={{display:'grid',gap:12,marginTop:16}}>
    {(tempConfig.employees || []).map(employee => {
      const expanded=editingEmployeeId===employee.id;
      const saved=(bizConfig.employees||[]).some(item=>item.id===employee.id);
      const linked=appointments.some(item=>item.professionalId===employee.id);
      const busy=!!employeePhotoBusy || saveState === 'saving';
      return <article key={employee.id} style={{border:'1px solid #4B4035',borderRadius:12,background:'#29231F',overflow:'hidden'}}>
        <div style={{display:'flex',gap:14,padding:16,alignItems:'center',flexWrap:'wrap'}}>
          {employee.photo ? <img src={employee.photo} alt="" style={{width:56,height:56,objectFit:'cover',borderRadius:12}}/> : <div aria-hidden="true" style={{width:56,height:56,borderRadius:12,display:'grid',placeItems:'center',background:'#3E342C',color:'#E4C687',fontSize:20,flexShrink:0}}>{employee.name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join('').toLocaleUpperCase('es')||'LS'}</div>}
          <div style={{flex:'1 1 180px',minWidth:0}}><h4 style={{fontSize:17,margin:'0 0 5px',overflowWrap:'anywhere'}}>{employee.name.trim()||'Nueva incorporación'}</h4><p style={{margin:0,fontSize:14,color:'#D6CBB8',overflowWrap:'anywhere'}}>{employee.role.trim()||'Sin especialidad indicada'}</p></div>
          <span style={{fontSize:13,color:employee.status==='active'?'#BDE1B8':employee.status==='future'?'#E4C687':'#F5C7B8'}}>{employee.status==='active'?'En activo':employee.status==='future'?'Futura incorporación':'De baja'}</span>
          <div className="studio-employee-actions"><button type="button" aria-expanded={expanded} aria-controls={`studio-employee-${employee.id}`} onClick={()=>setEditingEmployeeId(expanded?null:employee.id)}>{expanded?'Cerrar edición':'Editar ficha'}</button></div>
        </div>
        {expanded && <div id={`studio-employee-${employee.id}`} style={{borderTop:'1px solid #4B4035',padding:16,display:'grid',gap:16}}>
          <div className="studio-employee-fields">
            <label>Nombre<input maxLength={100} value={employee.name} onChange={e=>updateEmployee(employee.id,{name:e.target.value})}/></label>
            <label>Puesto o especialidad<input maxLength={160} value={employee.role} onChange={e=>updateEmployee(employee.id,{role:e.target.value})} placeholder="Estilista · Colorista…"/></label>
            <label>Estado<select value={employee.status} onChange={e=>{const status=e.target.value as StudioEmployee['status'];if(status==='inactive' && employee.status!=='inactive' && !window.confirm('¿Dar de baja a esta persona? Dejará de estar disponible para nuevas reservas al guardar. Las citas existentes se conservan y no se cancelan. Los accesos de Fichajes se gestionan aparte.'))return;updateEmployee(employee.id,{status});}}><option value="active">En activo</option><option value="future">Futura incorporación</option><option value="inactive">De baja</option></select></label>
          </div>
          <div className="studio-employee-actions"><label className="studio-employee-photo" style={{position:'relative',display:'inline-flex',alignItems:'center',boxSizing:'border-box'}}>{employeePhotoBusy===employee.id?'Subiendo…':employee.photo?'Cambiar foto':'Subir foto'}<input aria-label={`Foto de ${employee.name||'la nueva incorporación'}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{void uploadEmployeePhoto(employee.id,e.target.files?.[0]);e.target.value='';}} style={{position:'absolute',inset:0,width:'100%',opacity:0,cursor:busy?'default':'pointer'}}/></label>{employee.photo && <button type="button" disabled={busy} onClick={()=>updateEmployee(employee.id,{photo:''})}>Quitar foto</button>}</div>
          <div className="studio-employee-actions">
            {employee.status!=='inactive' && <button type="button" disabled={busy} onClick={()=>{if(window.confirm('¿Dar de baja a esta persona? Dejará de estar disponible para nuevas reservas al guardar. Las citas existentes se conservan y no se cancelan. Los accesos de Fichajes se gestionan aparte.'))updateEmployee(employee.id,{status:'inactive'});}}>Dar de baja</button>}
            {!saved && !linked && <button type="button" disabled={busy} onClick={()=>{if(!window.confirm('¿Descartar esta ficha que aún no has guardado?'))return;setTempConfig(previous=>({...previous,employees:(previous.employees||[]).filter(item=>item.id!==employee.id)}));setEditingEmployeeId(null);}}>Descartar alta sin guardar</button>}
          </div>
          {saved && <p style={{margin:0,fontSize:13,color:'#D6CBB8',lineHeight:1.6}}>Las fichas guardadas se dan de baja para conservar sus referencias. Revisa las citas futuras y, si procede, el acceso de Fichajes por separado.</p>}
        </div>}
      </article>;
    })}
  </div>
  {!tempConfig.employees?.length && <p style={{color:'#D6CBB8',fontSize:14,padding:'20px 0'}}>Añade tu primera ficha para empezar a organizar el equipo.</p>}
  <p style={{color:'#D6CBB8',fontSize:13,lineHeight:1.6}}>Pulsa «Guardar cambios» para aplicar las fichas, los estados y las fotos. Cerrar la edición conserva los cambios pendientes.</p>
</section>}
{configSubTab === 'reservas' && <div className="studio-reservas-compact" style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '12px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '16px', color: '#FFF8EE' }}><h3 style={{ color: '#E4C687', margin: 0 }}>Reservas y cancelaciones</h3><label>Antelación mínima (días)<input type="number" min="0" value={tempConfig.minAdvanceDays} onChange={(e) => setTempConfig(previous => ({ ...previous, minAdvanceDays: Number(e.target.value) }))} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', marginTop: '6px' }} /></label><label>Hasta cuántos meses se puede reservar<input type="number" min="0" value={tempConfig.maxBookingMonths} onChange={(e) => setTempConfig(previous => ({ ...previous, maxBookingMonths: Number(e.target.value) }))} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', marginTop: '6px' }} /></label><label>Intervalo entre horas disponibles (minutos)<input type="number" min="0" value={tempConfig.slotIntervalMinutes} onChange={(e) => setTempConfig(previous => ({ ...previous, slotIntervalMinutes: Number(e.target.value) }))} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', marginTop: '6px' }} /></label><label>Antelación para solicitar cambios o cancelaciones (horas)<input type="number" readOnly value={24} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '10px', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '6px', marginTop: '6px' }} /></label><p>El portal aplica un mínimo de 24 horas para cambiar o cancelar. Con menos antelación, la persona debe contactar con el Studio. Ana puede gestionar la cita desde la intranet. El intervalo organiza las horas disponibles; no añade tiempo de preparación entre citas.</p></div>}{configSubTab === 'reservas' && <section style={{background:'#29231F',border:'1px solid #4B4035',borderRadius:12,padding:18,maxWidth:860,boxSizing:'border-box',color:'#FFF8EE'}}>
  <h3 style={{color:'#E4C687',fontSize:17,margin:'0 0 14px'}}>Bizum del Studio</h3>
  <label style={{display:'grid',gap:6,fontSize:14,color:'#D6CBB8'}}>Número de Bizum<input type="tel" value={tempConfig.bizumNumber} onChange={e=>setTempConfig(previous=>({...previous,bizumNumber:e.target.value}))} style={{padding:12,minHeight:44,boxSizing:'border-box',background:'#322A25',color:'#FFF8EE',border:'1px solid #655039',borderRadius:7,fontSize:14,maxWidth:320,width:'100%'}}/></label>
  <p style={{color:'#D6CBB8',fontSize:14,lineHeight:1.6,margin:'14px 0 0'}}>Los sábados requieren tu aprobación antes de solicitar el anticipo.</p>
  <button type="button" onClick={()=>{setAdminCatalogSearch('');setAdminCatalogStatus('all');setAdminTab('catalog');}} style={{marginTop:14,minHeight:44,padding:'10px 14px',color:'#E4C687',background:'transparent',border:'1px solid #655039',borderRadius:7,cursor:'pointer'}}>Gestionar anticipos en Catálogo →</button>
</section>}{configSubTab === 'avisos' && <>
  <section style={{background:'#29231F',border:'1px solid #4B4035',borderRadius:12,padding:18,display:'grid',gap:14,color:'#FFF8EE'}} aria-label="Recordatorios de citas">
    <h3 style={{margin:0,color:'#E4C687',fontSize:17}}>Recordatorios de citas</h3>
    <div style={{display:'flex',gap:16,flexWrap:'wrap',fontSize:13,color:'#D6CBB8'}}>
      <span>Email: <strong>{emailConfigStatus===null?'Sin comprobar':emailConfigStatus.providerConfigured?'Proveedor configurado':'Pendiente de configurar'}</strong></span>
      <span>WhatsApp automático: <strong>{whatsappConfigStatus===null?'Sin comprobar':whatsappConfigStatus.providerConfigured?'Proveedor configurado':'Pendiente de configurar'}</strong></span>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:14}}>
      <label style={{fontSize:14,color:'#D6CBB8'}}>WhatsApp del Studio<input type="tel" value={tempConfig.studioWhatsapp} onChange={e=>setTempConfig(previous=>({...previous,studioWhatsapp:e.target.value}))} style={{display:'block',boxSizing:'border-box',width:'100%',padding:12,minHeight:44,marginTop:6,background:'#322A25',color:'#FFF8EE',border:'1px solid #655039',borderRadius:7,fontSize:14}}/></label>
      <label style={{fontSize:14,color:'#D6CBB8'}}>Preferencia de recordatorio (horas)<input type="number" min={0} value={tempConfig.reminderHours} onChange={e=>setTempConfig(previous=>({...previous,reminderHours:Number(e.target.value)}))} style={{display:'block',boxSizing:'border-box',width:'100%',padding:12,minHeight:44,marginTop:6,background:'#322A25',color:'#FFF8EE',border:'1px solid #655039',borderRadius:7,fontSize:14}}/></label>
    </div>
    <details><summary style={{cursor:'pointer',color:'#D6CBB8',fontSize:14}}>Ayuda y conexión</summary><div style={{fontSize:13,lineHeight:1.6,color:'#D6CBB8'}}><p>Proveedor configurado indica que el servicio tiene configuración; no confirma el envío de un mensaje. Consulta los envíos y errores en cada cita.</p><p>La preferencia de horas no programa envíos por sí sola. Los horarios efectivos dependen del servicio de envío conectado.</p><button type="button" onClick={()=>setConfigSubTab('backup')} style={{minHeight:44,padding:'10px 14px',color:'#E4C687',background:'transparent',border:'1px solid #655039',borderRadius:7,cursor:'pointer'}}>Revisar conexión de envíos →</button></div></details>
  </section>
  <details style={{background:'#29231F',border:'1px solid #4B4035',borderRadius:12,padding:18,color:'#FFF8EE'}}>
    <summary style={{cursor:'pointer',color:'#E4C687',fontSize:17}}>WhatsApp manual · Plantilla</summary>
    <div style={{display:'grid',gap:12,marginTop:14}}>
      <textarea aria-label="Plantilla de WhatsApp para mensajes manuales" value={tempConfig.whatsappTemplate} onChange={e=>setTempConfig(previous=>({...previous,whatsappTemplate:e.target.value}))} rows={3} style={{width:'100%',boxSizing:'border-box',padding:12,background:'#322A25',border:'1px solid #655039',color:'#FFF8EE',borderRadius:7,fontSize:14,resize:'vertical'}}/>
      <details><summary style={{cursor:'pointer',color:'#D6CBB8',fontSize:14}}>Ayuda</summary><p style={{fontSize:13,color:'#D6CBB8',lineHeight:1.6}}>Usa {'{nombre}'}, {'{fecha}'} y {'{hora}'} para insertar los datos de la cita. Esta plantilla prepara los mensajes manuales; los automáticos se configuran en Acceso y seguridad.</p></details>
    </div>
  </details>
  <p style={{fontSize:12,color:'#D6CBB8',margin:0}}>Recordatorios y plantilla: pulsa «Guardar cambios» arriba.</p>
  <BirthdayPanel clients={listaClientes}/>
  <details style={{border:'1px solid #4B4035',borderRadius:12,padding:18,color:'#FFF8EE'}}><summary style={{cursor:'pointer',color:'#E4C687',fontSize:17}}>Privacidad y permisos</summary><div style={{marginTop:14}}><p style={{fontSize:12,color:'#D6CBB8',margin:'0 0 12px'}}>Los textos se aplican con «Publicar nueva versión».</p><PrivacyDocumentsPanel/></div></details>
</>}{configSubTab === 'enlaces' && <BookingLinksPanel />}{configSubTab === 'fichajes' && <React.Suspense fallback={<p>Preparando fichajes…</p>}><LazyTimeClockAdmin/></React.Suspense>}{configSubTab === 'backup' && <details className="studio-security-pin"><summary style={{cursor:'pointer',fontSize:16,color:'#E4C687'}}>Cambiar PIN</summary>                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: 14 }}>
                    <label style={{ color: '#E4C687', fontSize: '14px', fontWeight: 'bold' }}>PIN de administración · 4 dígitos</label>
                    <input type="password" autoComplete="new-password" aria-label="PIN de administración de cuatro dígitos" maxLength={4} value={tempConfig.masterPin} onChange={(e) => setTempConfig(previous => ({ ...previous, masterPin: e.target.value }))} onFocus={(e) => e.target.select()} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px', textAlign: 'center', letterSpacing: '4px' }} />
                  </div><p style={{fontSize:12,color:'#D6CBB8',margin:'12px 0 0'}}>Pulsa «Guardar cambios» arriba.</p></details>}{configSubTab === 'backup' && <div className="studio-security-compact" style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '12px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '16px', color: '#FFF8EE' }}><h3 style={{ color: '#E4C687', margin: 0 }}>Copia de seguridad</h3><StudioBackupPanel hasUnsavedChanges={catalogHasChanges||configHasPendingChanges}/></div>}{configSubTab === 'backup' && <section aria-label="Conexiones de envío" style={{display:'grid',gap:12,padding:18,border:'1px solid #4B4035',borderRadius:12,color:'#FFF8EE'}}><h3 style={{margin:0,color:'#E4C687',fontSize:17}}>Conexiones de envío</h3>

<div style={{ padding: '14px', background: '#29231F', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '8px' }}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><strong style={{color:'#FFF8EE',fontSize:15}}>Email de citas</strong><span style={{fontSize:13,color:emailConfigStatus?.providerConfigured?'#BDE1B8':'#E4C687'}}>{emailConfigStatus===null?'Sin comprobar':emailConfigStatus.providerConfigured?'Configurado':'Pendiente de configurar'}</span></div>
  <details style={{marginTop:10}}><summary style={{cursor:'pointer',color:'#E4C687',fontSize:14}}>Ver conexión</summary>

  {emailConfigStatus === null && <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '8px 0 0' }}>No se pudo consultar el estado de la configuración de email en este momento.</p>}
  {emailConfigStatus && !emailConfigStatus.providerConfigured && <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.7, margin: '8px 0 0' }}>Estado: pendiente de configurar. Los emails se programan y quedan registrados, pero no se envían hasta completar: una cuenta en Resend (proveedor de email), su API key guardada como secreto del proyecto y un remitente verificado en Resend (dominio propio o dirección verificada). No se muestra ningún envío como realizado sin confirmación del proveedor.</p>}
  {emailConfigStatus && emailConfigStatus.providerConfigured && <p style={{ color: '#8FC98F', fontSize: '12px', lineHeight: 1.7, margin: '8px 0 0' }}>Estado: configurado. Remitente: {emailConfigStatus.fromEmail} · Proveedor: {emailConfigStatus.provider || 'resend'}.</p>}
  {emailConfigStatus && <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '8px 0 0' }}>El estado de los emails de cada cita se consulta en el detalle de la cita, en «Emails automáticos de la cita».</p>}
</details>
</div>
<div style={{ padding: '14px', background: '#29231F', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '8px' }}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><strong style={{color:'#FFF8EE',fontSize:15}}>WhatsApp de citas</strong><span style={{fontSize:13,color:whatsappConfigStatus?.providerConfigured?'#BDE1B8':'#E4C687'}}>{whatsappConfigStatus===null?'Sin comprobar':whatsappConfigStatus.providerConfigured?'Configurado':'Pendiente de configurar'}</span></div>
  <details style={{marginTop:10}}><summary style={{cursor:'pointer',color:'#E4C687',fontSize:14}}>Ver conexión</summary>

  {whatsappConfigStatus === null && <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '8px 0 0' }}>No se pudo consultar el estado de la configuración de WhatsApp en este momento.</p>}
  {whatsappConfigStatus && !whatsappConfigStatus.providerConfigured && (
    <div style={{ margin: '8px 0 0' }}>
      <p style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.7, margin: 0 }}>Estado: pendiente de configurar. Los mensajes se programan y quedan registrados, pero no se envían hasta completar:</p>
      <ul style={{ color: '#E4C687', fontSize: '12px', lineHeight: 1.7, margin: '6px 0 0', paddingLeft: '18px' }}>
        {whatsappConfigStatus.missing.map(item => <li key={item}>{item}</li>)}
      </ul>
      <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '6px 0 0' }}>Paso a paso: crear una cuenta de WhatsApp Business Platform en Meta Business, verificar el número del Studio, crear y enviar a aprobación la plantilla de confirmación, y guardar el identificador del número, el token permanente y el nombre de la plantilla aprobada como secretos del proyecto. Las reservas no se bloquean mientras falte algo y no se muestra ningún envío como realizado sin confirmación del proveedor.</p>
    </div>
  )}
  {whatsappConfigStatus && whatsappConfigStatus.providerConfigured && <p style={{ color: '#8FC98F', fontSize: '12px', lineHeight: 1.7, margin: '8px 0 0' }}>Estado: configurado. Número del Studio: {whatsappConfigStatus.studioPhone} · Plantilla: {whatsappConfigStatus.templateName}.</p>}
  {whatsappConfigStatus && <p style={{ color: '#D6CBB8', fontSize: '12px', lineHeight: 1.6, margin: '8px 0 0' }}>El estado de los WhatsApp de cada cita se consulta en el detalle de la cita, en «WhatsApp automático de la cita». Los emails siguen funcionando de forma independiente.</p>}
</details>
</div>
</section>}
              {configSubTab === 'marca' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '12px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)' }}>
                    <span style={{ color: '#E4C687', fontSize: '13px', fontWeight: 'bold' }}>Datos y contacto</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Nombre oficial</label>
                        <input type="text" value={tempConfig.name} onChange={(e) => setTempConfig(previous => ({ ...previous, name: e.target.value }))} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Teléfono del Salón</label>
                        <input type="text" value={tempConfig.phone} onChange={(e) => setTempConfig(previous => ({ ...previous, phone: e.target.value }))} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
                      </div>
                    </div>
                    <label style={{display:'flex',flexDirection:'column',gap:6,color:'#D6CBB8',fontSize:14}}>Correo del Studio<input type="email" value={tempConfig.studioEmail} onChange={event=>setTempConfig(previous=>({...previous,studioEmail:event.target.value}))} style={{padding:10,background:'#322A25',border:'1px solid #655039',color:'#FFF8EE',borderRadius:6,fontSize:14}}/></label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Dirección del Studio</label>
                      <input type="text" value={tempConfig.location} onChange={(e) => setTempConfig(previous => ({ ...previous, location: e.target.value }))} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Descripción del Studio</label>
                      <textarea value={tempConfig.description} onChange={(e) => setTempConfig(previous => ({ ...previous, description: e.target.value }))} rows={3} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px', resize: 'vertical' }} />
                    </div>
                  </div>
                  <section style={{background:'#29231F',border:'1px solid #806340',borderRadius:12,padding:18,display:'flex',flexDirection:'column',gap:14}}>
                    <h3 style={{margin:0,color:'#E4C687',fontSize:19}}>Imagen del Studio · Logos</h3>
                    <p style={{margin:0,color:'#D6CBB8',fontSize:13,lineHeight:1.6}}>Revisa los logos del portal y la intranet. Abre «Cambiar logo» para sustituirlos y guarda los cambios para aplicarlos.</p>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14}}>
                      {([{key:'brandLogoUrl',title:'Logo principal',help:'Pantalla de inicio y accesos al portal y la intranet.',fallback:DEFAULT_BRAND_LOGO},{key:'headerLogoUrl',title:'Logo de cabecera',help:'Formato horizontal para la cabecera de la intranet.',fallback:DEFAULT_HEADER_LOGO}] as const).map(item=><article key={item.key} style={{display:'flex',flexDirection:'column',gap:12,border:'1px solid #655039',borderRadius:10,padding:16,background:'#221D19'}}>
                        <strong style={{color:'#FFF8EE',fontSize:14}}>{item.title}</strong><p style={{color:'#D6CBB8',fontSize:12,margin:0}}>{item.help}</p>
                        <div style={{height:85,display:'flex',alignItems:'center',justifyContent:'center',background:'#221D19',borderRadius:8,padding:12}}><img src={tempConfig[item.key] || item.fallback} alt={`Vista previa: ${item.title}`} style={{maxWidth:'100%',maxHeight:'100%',objectFit:'contain',mixBlendMode:'screen'}} onError={e=>{if(!e.currentTarget.src.endsWith(item.fallback))e.currentTarget.src=item.fallback;}} /></div>
                        <details className="studio-logo-actions"><summary>Cambiar logo</summary><div style={{display:'grid',gap:10,marginTop:12}}>
                        <label style={{padding:'11px 14px',border:'1px solid #C5A059',borderRadius:8,color:'#E4C687',textAlign:'center',cursor:logoUploadBusy ? 'wait' : 'pointer',fontSize:13}}>{logoUploadBusy===item.key ? 'Subiendo…' : 'Subir / cambiar logo'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={logoUploadBusy !== null || saveState === 'saving'} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void uploadStudioLogo(item.key,file);}} style={{display:'block',width:'100%',marginTop:9,fontSize:12}} /></label>
                        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" disabled={logoUploadBusy !== null || !tempConfig[item.key]} onClick={()=>{setTempConfig(previous=>({...previous,[item.key]:undefined}));setLogoUploadMessage('Logo original seleccionado. Pulsa Guardar cambios para aplicarlo.');}} style={{background:'transparent',border:'1px solid #655039',color:'#D6CBB8',borderRadius:7,padding:'8px 10px',cursor:'pointer',fontSize:12}}>Restaurar original</button><button type="button" disabled={logoUploadBusy !== null || !tempConfig[item.key]} onClick={()=>{const url=tempConfig[item.key];setTempConfig(previous=>({...previous,brandLogoUrl:url,headerLogoUrl:url}));setLogoUploadMessage('El mismo logo se usará en ambos sitios. Pulsa Guardar cambios.');}} style={{background:'transparent',border:'1px solid #655039',color:'#D6CBB8',borderRadius:7,padding:'8px 10px',cursor:'pointer',fontSize:12}}>Usar en ambos</button></div>
                        </div></details>
                      </article>)}
                    </div>
                    {logoUploadMessage && <p role="status" style={{margin:0,color:'#E4C687',fontSize:13,lineHeight:1.6}}>{logoUploadMessage}</p>}
                    <p style={{margin:0,color:'#D6CBB8',fontSize:12}}>PNG, JPG o WebP. Recomendado: fondo transparente o negro y letras doradas. El icono instalado en el móvil se configura aparte.</p>
                  </section>


                  <div style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '12px', padding: '20px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <span style={{ color: '#E4C687', fontSize: '13px', fontWeight: 'bold' }}>Fotos del inicio</span>
                    <p style={{ color: '#D6CBB8', fontSize: '12px', margin: 0, lineHeight: 1.6 }}>Imagen protagonista del portal de clientes, bajo el logotipo. Sube una foto vertical u horizontal del salón; ajusta el encuadre con los deslizadores (el valor Y bajo centra la vista en las butacas recortando techo y suelo).</p>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <div style={{ width: '150px', height: '200px', borderRadius: '10px', overflow: 'hidden', background: '#3E342C', flexShrink: 0, border: '1px solid #3A312A' }}>
                        {tempConfig.homeHeroImage
                          ? <img src={tempConfig.homeHeroImage} alt="Vista previa del inicio" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${tempConfig.homeHeroImagePosition?.x ?? 50}% ${tempConfig.homeHeroImagePosition?.y ?? 62}%` }} />
                          : <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#E4C687', fontSize: '12px' }}>Sin foto</span>}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minWidth: '200px' }}>
                        <label style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '44px', padding: '10px 14px', background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
                          {tempConfig.homeHeroImage ? 'Sustituir fotografía' : 'Subir fotografía'}
                          <input type="file" accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file || !file.type.startsWith('image/')) { if (file) alert('Elige un archivo de imagen.'); return; }
                            if (file.size > 8 * 1024 * 1024) { alert('La imagen supera 8 MB. Elige una más ligera.'); return; }
                            const reader = new FileReader();
                            reader.onload = async () => {
                              const dataUrl = String(reader.result);
                              try {
                                if (!studioApi.serverConfigured || studioApi.storedRole() !== 'admin' || !studioApi.currentToken()) {
                                  alert('Entra en 360studio con el PIN maestro para subir la fotografía.'); return;
                                }
                                const uploaded = await studioApi.uploadServiceImage(studioApi.currentToken()!, dataUrl);
                                setTempConfig(previous => ({ ...previous, homeHeroImage: uploaded.url }));
                                alert('Foto subida. Pulsa «Guardar cambios» para publicarla en el portal.');
                              } catch { alert('No se pudo subir la foto. Inténtalo de nuevo.'); }
                            };
                            reader.readAsDataURL(file);
                          }} style={{ display: 'none' }} />
                        </label>
                        <label style={{ color: '#D6CBB8', fontSize: '12px' }}>Encuadre horizontal
                          <input type="range" min={0} max={100} value={tempConfig.homeHeroImagePosition?.x ?? 50} onChange={(e) => setTempConfig(previous => ({ ...previous, homeHeroImagePosition: { x: Number(e.target.value), y: tempConfig.homeHeroImagePosition?.y ?? 62 } }))} style={{ width: '100%', accentColor: '#C49A58' }} />
                        </label>
                        <label style={{ color: '#D6CBB8', fontSize: '12px' }}>Encuadre vertical (menos = más butacas, recorta techo)
                          <input type="range" min={0} max={100} value={tempConfig.homeHeroImagePosition?.y ?? 62} onChange={(e) => setTempConfig(previous => ({ ...previous, homeHeroImagePosition: { x: tempConfig.homeHeroImagePosition?.x ?? 50, y: Number(e.target.value) } }))} style={{ width: '100%', accentColor: '#C49A58' }} />
                        </label>
                        {tempConfig.homeHeroImage && tempConfig.homeHeroImage !== `/Salon_elegante_con_luz_calida.png` && !tempConfig.homeHeroImage.startsWith('/') && (
                          <button type="button" onClick={async () => {
                            if (!window.confirm('¿Restablecer la fotografía original del salón?')) return;
                            const match = /^https:\/\/.+\/storage\/v1\/object\/public\/service-images\/(.+)$/.exec(tempConfig.homeHeroImage || '');
                            try {
                              if (match && studioApi.serverConfigured && studioApi.currentToken()) await studioApi.deleteServiceImage(studioApi.currentToken()!, match[1]);
                            } catch { /* si falla el borrado, se restablece igualmente la vista previa */ }
                            setTempConfig(previous => ({ ...previous, homeHeroImage: '/Salon_elegante_con_luz_calida.png', homeHeroImagePosition: { x: 50, y: 62 } }));
                          }} style={{ background: '#322A25', color: '#C0392B', border: '1px solid #dfaaa3', borderRadius: '6px', padding: '10px 14px', minHeight: '44px', fontSize: '12px', cursor: 'pointer' }}>Restablecer foto original</button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              )}
              {configSubTab === 'marca' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '10px', padding: '15px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <h4 style={{ color: '#E4C687', fontSize: '13px', margin: 0, fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em' }}>Redes Sociales del Salón</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Instagram URL:</label>
                      <input type="text" value={tempConfig.instagramUrl} onChange={(e) => setTempConfig(previous => ({ ...previous, instagramUrl: e.target.value }))} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Facebook URL:</label>
                      <input type="text" value={tempConfig.facebookUrl} onChange={(e) => setTempConfig(previous => ({ ...previous, facebookUrl: e.target.value }))} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Tik Tok URL:</label>
                      <input type="text" value={tempConfig.tiktokUrl} onChange={(e) => setTempConfig(previous => ({ ...previous, tiktokUrl: e.target.value }))} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Enlace Google Maps:</label>
                    <input type="text" value={tempConfig.googleMapsUrl} onChange={(e) => setTempConfig(previous => ({ ...previous, googleMapsUrl: e.target.value }))} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label style={{ color: '#D6CBB8', fontSize: '14px' }}>Enlace Reseñas Google My Business:</label>
                    <input type="text" value={tempConfig.googleReviewUrl} onChange={(e) => setTempConfig(previous => ({ ...previous, googleReviewUrl: e.target.value }))} style={{ padding: '10px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '12px' }} />
                  </div>
                  
                </div>
              )}
              {configSubTab === 'schedule' && (
                <div style={{display:'grid',gap:18}}>
                  <WeeklyHoursEditor config={tempConfig} setConfig={setTempConfig}/>
                  <details style={{ border: '1px solid #C5A059', borderRadius: 10, padding: 16 }}>
                    <summary style={{color:'#E4C687',cursor:'pointer',fontSize:16,padding:'6px 0 14px'}}>Política de reservas de los sábados</summary>
                    <label style={{ display: 'block', color: '#FFF8EE', fontSize: 13 }}><input type="checkbox" checked={tempConfig.saturdayPolicyEnabled !== false} onChange={e => setTempConfig(previous => ({ ...previous, saturdayPolicyEnabled: e.target.checked }))} /> Mostrar aviso y solicitar aceptación al reservar un sábado</label>
                    <label style={{ display: 'block', fontSize: 13, color: '#D6CBB8', marginTop: 12 }}>Texto para la persona
                      <textarea rows={6} value={tempConfig.saturdayNoticeMessage} onChange={e => setTempConfig(previous => ({ ...previous, saturdayNoticeMessage: e.target.value }))} style={{ display: 'block', boxSizing: 'border-box', width: '100%', padding: 12, marginTop: 6, background: '#29231F', color: '#FFF8EE', border: '1px solid #C5A059', borderRadius: 8 }} />
                    </label>
                    <p style={{ fontSize: 12, color: '#D6CBB8' }}>Guarda los cambios de Configuración para publicar el texto. Desactivar el aviso no elimina la aprobación previa de las solicitudes del sábado.</p>
                  </details>
                </div>
              )}
          {/* TAB 7: VACACIONES Y FESTIVOS */}

          {configSubTab === 'holidays' && (
            <div className="studio-holidays-premium" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <style>{`
                .studio-holidays-premium form { background: #322A25 !important; border-color: #3A312A !important; border-radius: 14px !important; padding: 16px !important; gap: 12px !important; }
                .studio-holidays-premium input, .studio-holidays-premium select { min-height: 44px; box-sizing: border-box; font-size: 13px !important; padding: 11px !important; color-scheme: dark; border-radius: 8px !important; background: #322A25 !important; border-color: #3A312A !important; }
                .studio-holidays-premium label { font-size: 12px !important; color: #D6CBB8 !important; margin-bottom: 5px; }
                .studio-holidays-premium button { font-size: 14px !important; min-height: 44px; font-weight: normal !important; border-radius: 8px !important; }
                .studio-holidays-premium form button[type=submit] { padding: 12px 20px !important; }
              `}</style>
              <p style={{color:'#D6CBB8',fontSize:14,margin:0}}>Las citas existentes no se cancelan.</p>
              {newHolidayStart && newHolidayEnd && newHolidayEnd >= newHolidayStart && appointments.some(item => isActiveAppointment(item) && item.dateKey >= newHolidayStart && item.dateKey <= newHolidayEnd) && <div style={{ color: '#E4C687', fontSize: '13px', padding: '14px', borderLeft: '2px solid #b69b60' }}>Hay {appointments.filter(item => isActiveAppointment(item) && item.dateKey >= newHolidayStart && item.dateKey <= newHolidayEnd).length} citas en estas fechas. Guardar el cierre no las cancela.</div>}
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (holidayWriteRef.current) return;
                if (!newHolidayStart || !newHolidayEnd) {
                  alert('Por favor, indica fecha de inicio y fin.');
                  return;
                }
                if (newHolidayEnd < newHolidayStart) { alert('La fecha final debe ser igual o posterior a la inicial.'); return; }
                if (holidaysList.some(block => !block.id.startsWith('auto-') && newHolidayStart <= block.endDate && newHolidayEnd >= block.startDate)) { alert('Ya existe un cierre en estas fechas. Revisa los periodos guardados.'); return; }
                const affected = appointments.filter(item => isActiveAppointment(item) && item.dateKey >= newHolidayStart && item.dateKey <= newHolidayEnd);
                if (affected.length && !window.confirm(`Hay ${affected.length} citas en este periodo. Se conservarán y tendrás que revisarlas. ¿Guardar el cierre?`)) return;
                const newBlock: HolidayBlock = {
                  id: Date.now().toString(),
                  startDate: newHolidayStart,
                  endDate: newHolidayEnd,
                  reason: newHolidayReason.trim() || (newHolidayType === 'vacaciones' ? 'Vacaciones' : 'Festivo'),
                  type: newHolidayType
                };
                holidayWriteRef.current = true; setHolidayWriteBusy(true);
                try {
                  const token = studioApi.currentToken();
                  if (!token || studioApi.storedRole() !== 'admin') throw new Error('Vuelve a iniciar sesión en la intranet.');
                  const result = await studioApi.createClosure(token, { ...newBlock });
                  if (!result.ok || !result.id) throw new Error('No se ha confirmado el guardado del cierre.');
                  setHolidaysList(previous => [...previous, { ...newBlock, id: result.id }]);
                setNewHolidayStart("");
                setNewHolidayEnd("");
                setNewHolidayReason("");
                alert('¡Periodo bloqueado correctamente y sincronizado con la agenda!');
                } catch (error) { alert(error instanceof Error ? error.message : 'No se pudo guardar el cierre.'); }
                finally { holidayWriteRef.current = false; setHolidayWriteBusy(false); }
              }} style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', borderRadius: '10px', padding: '16px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h4 style={{ color: '#E4C687', fontSize: '13px', margin: 0 }}>Nuevo cierre</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ color: '#FFF8EE', fontSize: '11px' }}>Tipo</label>
                    <select value={newHolidayType} onChange={(e) => setNewHolidayType(e.target.value as any)} style={{ padding: '8px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '11px' }}>
                      <option value="vacaciones">Vacaciones</option>
                      <option value="festivo">Festivo</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ color: '#FFF8EE', fontSize: '11px' }}>Desde</label>
                    <input type="date" value={newHolidayStart} onChange={(e) => setNewHolidayStart(e.target.value)} required style={{ padding: '8px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '11px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ color: '#FFF8EE', fontSize: '11px' }}>Hasta</label>
                    <input type="date" min={newHolidayStart || undefined} value={newHolidayEnd} onChange={(e) => setNewHolidayEnd(e.target.value)} required style={{ padding: '8px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '11px' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ color: '#FFF8EE', fontSize: '11px' }}>Motivo (opcional)</label>
                  <input type="text" placeholder="Ej. Vacaciones de verano o Festivo local de Elche" value={newHolidayReason} onChange={(e) => setNewHolidayReason(e.target.value)} style={{ padding: '8px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '11px' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" disabled={holidayWriteBusy} style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '10px 18px', borderRadius: '6px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>
                    Guardar cierre
                  </button>
                </div>
              </form>
              {(() => {
                const manual=holidaysList.filter(item=>!item.id.startsWith('auto-')).sort((a,b)=>a.startDate.localeCompare(b.startDate));
                const upcoming=manual.filter(item=>item.endDate>=todaySummaryKey);
                const past=manual.filter(item=>item.endDate<todaySummaryKey).reverse();
                const renderClosure=(h:HolidayBlock)=>(
<div key={h.id} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', padding: '12px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ backgroundColor: h.type === 'vacaciones' ? '#3E342C' : '#F2DCD8', color: h.type === 'vacaciones' ? '#E4C687' : '#8A2F23', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                            {h.type === 'vacaciones' ? 'VACACIONES' : 'FESTIVO'}
                          </span>
                          <span style={{ color: '#FFF8EE', fontSize: '12px', fontWeight: 'bold' }}>{h.reason}</span>
                        </div>
                        <span style={{ color: '#D6CBB8', fontSize: '11px' }}>Desde el <strong>{h.startDate.split('-').reverse().join('/')}</strong> hasta el <strong>{h.endDate.split('-').reverse().join('/')}</strong></span>
                      </div>
                      <button disabled={holidayWriteBusy} onClick={async () => {
                        if (holidayWriteRef.current || !window.confirm('¿Eliminar este cierre manual? Otros festivos o cierres seguirán aplicándose.')) return;
                        holidayWriteRef.current = true; setHolidayWriteBusy(true);
                        try {
                          const token = studioApi.currentToken();
                          if (!token || studioApi.storedRole() !== 'admin') throw new Error('Vuelve a iniciar sesión.');
                          await studioApi.deleteClosure(token, h.id);
                          setHolidaysList(previous => previous.filter(item => item.id !== h.id));
                        } catch (error) { alert(error instanceof Error ? error.message : 'No se pudo eliminar.'); }
                        finally { holidayWriteRef.current = false; setHolidayWriteBusy(false); }
                      }} style={{ backgroundColor: '#F2DCD8', border: '1px solid #8A2F23', color: '#C0392B', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Quitar cierre
                      </button>
                    </div>
                );
                return <section aria-label="Cierres guardados" style={{display:'grid',gap:12}}>
                  <h4 style={{color:'#E4C687',fontSize:16,margin:0}}>Próximos cierres · {upcoming.length}</h4>
                  {upcoming.length?upcoming.map(renderClosure):<p style={{margin:0,color:'#D6CBB8',fontSize:14}}>No hay cierres programados.</p>}
                  {past.length>0&&<details><summary style={{color:'#D6CBB8',cursor:'pointer',padding:'10px 0',fontSize:14}}>Anteriores · {past.length}</summary><div style={{display:'grid',gap:10,marginTop:8}}>{past.map(renderClosure)}</div></details>}
                </section>;
              })()}
              <OfficialHolidaysView onChanged={onPromotionsSaved} appointments={appointments}/>
              <details style={{borderTop:'1px solid #4B4035',paddingTop:12,color:'#D6CBB8',fontSize:13,lineHeight:1.6}}><summary style={{cursor:'pointer'}}>Ayuda</summary><p>«Guardar cierre» bloquea nuevas reservas en la agenda y el portal. Los cierres de este apartado se guardan por separado de los ajustes generales. Revisa las citas que coincidan con el periodo.</p><button type="button" onClick={()=>setAdminTab('agenda')} style={{color:'#E4C687',background:'transparent',border:'1px solid #655039',borderRadius:7,padding:'10px 14px',cursor:'pointer'}}>Ver agenda →</button></details>
            </div>
          )}
              </div>
              </div>
            </div>
          )}

          {/* TAB 3: CATÁLOGO UNIFICADO INTRANET / PORTAL */}
          {adminTab === 'catalog' && (
            <div className="studio-catalog-compact" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <style>{`
                
                
                .studio-service-editor[open] { position: fixed !important; inset: 0 0 0 auto; width: min(920px, 98vw); max-height: 100vh; overflow-y: auto; z-index: 1800; box-sizing: border-box; border: 1px solid #B98A3E !important; border-radius: 0 !important; box-shadow: -20px 0 60px rgba(60, 50, 40, 0.12); padding: 20px !important; background: #322A25 !important; }
                .studio-service-editor[open] > summary { display: none; }
                .studio-editor-toolbar { position: sticky; top: -20px; z-index: 4; background: #322A25; border-bottom: 1px solid rgba(212, 175, 55, 0.35); padding: 15px 0; }
                /* Contraste reforzado en el editor: sin modificar la lógica de botones */
                .studio-service-editor .studio-editor-toolbar nav[aria-label="Apartados del servicio"] button {
                  color: #FFE7B6 !important;
                  background: #211B17 !important;
                  border: 2px solid #DBB873 !important;
                  font-size: 16px !important;
                  font-weight: 700 !important;
                  min-height: 48px !important;
                  padding: 11px 19px !important;
                  opacity: 1 !important;
                }
                .studio-service-editor .studio-editor-toolbar nav[aria-label="Apartados del servicio"] button[aria-pressed="true"] {
                  color: #211A15 !important;
                  background: #E6BE79 !important;
                  border-color: #FFE2AA !important;
                  box-shadow: 0 0 0 1px rgba(255,226,170,.32) !important;
                }
                .studio-service-editor .studio-editor-toolbar > div:first-child > button {
                  color: #FFE7B6 !important;
                  background: #29231F !important;
                  border: 2px solid #DBB873 !important;
                  border-radius: 8px !important;
                  font-weight: 700 !important;
                  min-height: 44px !important;
                  padding: 9px 15px !important;
                  cursor: pointer;
                }
                .studio-service-editor .studio-editor-toolbar .studio-catalog-save:disabled {
                  color: #F2DDAD !important;
                  background: #42372D !important;
                  border: 2px solid #BDA076 !important;
                  opacity: 1 !important;
                  cursor: not-allowed !important;
                }
                .studio-service-editor .studio-editor-toolbar .studio-catalog-save:not(:disabled) {
                  color: #211A15 !important;
                  background: #E6BE79 !important;
                  border: 2px solid #FFE2AA !important;
                }
                /* Visibilidad de controles del editor de servicios */
                .studio-service-editor .studio-editor-toolbar nav[aria-label="Apartados del servicio"] button:hover { background: #55402A !important; color: #FFF4DD !important; border-color: #FFE0A0 !important; }
                .studio-service-editor .studio-editor-toolbar nav[aria-label="Apartados del servicio"] button[aria-pressed="true"]:hover { background: #E5BD79 !important; color: #211A15 !important; }
                .studio-service-editor .studio-editor-toolbar button:focus-visible { outline: 3px solid #FFE0A0; outline-offset: 3px; }
                .studio-service-editor .studio-editor-toolbar > div:nth-of-type(2) > button:not(.studio-catalog-save) { background: #29231F; color: #F2D8A7; border: 2px solid #CAA25E; padding: 10px 16px; min-height: 44px; border-radius: 8px; font-weight: 650; cursor: pointer; }
                .studio-service-editor .studio-editor-toolbar > div:nth-of-type(2) > button:not(.studio-catalog-save):hover { background: #4A3829; color: #FFF1D0; }
                .studio-service-editor .studio-editor-toolbar .studio-catalog-save { min-height: 44px; border-radius: 8px; padding: 10px 16px !important; font-size: 14px; font-weight: 700; }
                .studio-service-editor .studio-editor-toolbar .studio-catalog-save:disabled { background: #42372D !important; color: #F2DDAD !important; border: 2px solid #BDA076 !important; opacity: 1 !important; cursor: not-allowed; }

                .studio-service-editor[data-editor-tab=data] .studio-editor-options,
                .studio-service-editor[data-editor-tab=data] .studio-editor-booking,
                .studio-service-editor[data-editor-tab=options] .studio-editor-data,
                .studio-service-editor[data-editor-tab=options] .studio-editor-booking,
                .studio-service-editor[data-editor-tab=booking] .studio-editor-data,
                .studio-service-editor[data-editor-tab=booking] .studio-editor-options { display: none !important; }
.studio-catalog-savebar { position: sticky; top: 0; z-index: 20; background: #322A25; border-bottom: 1px solid rgba(212, 175, 55, 0.35); padding: 12px 0; }
                .studio-catalog-savebar h3 { font-size: 24px !important; }
                .studio-catalog-compact button:focus-visible, .studio-catalog-compact summary:focus-visible { outline: 2px solid #E4C687; outline-offset: 3px; }
                .studio-catalog-save:disabled { background: #3E342C !important; color: #D6CBB8 !important; border: 1px solid #655039 !important; cursor: default !important; }
                .studio-catalog-creative-title { color: #D6CBB8; font-size: 13px; line-height: 1.5; margin: 0 0 8px; overflow-wrap: anywhere; }
                .studio-catalog-category { padding: 12px 14px !important; gap: 4px !important; background: #322A25 !important; border-color: #5A5248 !important; }
                .studio-catalog-category > div:first-child { padding: 4px !important; gap: 10px !important; }
                .studio-catalog-category h3 { font-size: 20px !important; margin: 4px 0 !important; }
                .studio-catalog-category > details:not([open]) { padding: 8px 10px !important; background: transparent !important; border: none !important; }
                .studio-catalog-category > details > summary { font-size: 13px !important; }
                .studio-catalog-service-row { display: grid !important; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 7px !important; padding: 14px !important; background: #29231F !important; border: 1px solid #4B4035 !important; border-radius: 8px !important; }
                .studio-catalog-service-heading { padding: 0 !important; gap: 10px !important; }
                .studio-catalog-service-heading > div:first-child { flex: 1 1 180px !important; }
                .studio-catalog-service-heading h4 { font-family: 'Garet', 'Poppins', sans-serif !important; font-size: 16px !important; margin: 0 0 6px !important; letter-spacing: normal !important; font-weight: 600 !important; }
                .studio-catalog-service-heading span { font-size: 14px !important; }
                .studio-catalog-service-heading button { min-height: 38px !important; padding: 8px 10px !important; font-size: 12px !important; }
                .studio-catalog-service-row > .studio-service-editor:not([open]) { padding: 0 !important; border: none !important; background: transparent !important; }
                .studio-catalog-service-row > .studio-service-editor > summary { list-style: none; padding: 10px 12px !important; background: #C49A58; border: 1px solid #C49A58; border-radius: 7px; font-size: 14px !important; color: #29231F !important; font-weight: 700; cursor: pointer; }
                .studio-catalog-service-row > .studio-service-editor[open] { grid-column: 1 / -1; }
                @media (max-width: 700px) {
                  .studio-catalog-service-row { grid-template-columns: 1fr !important; }
                  .studio-catalog-service-heading { flex-wrap: wrap !important; }
                  .studio-catalog-service-row button, .studio-catalog-service-row summary { min-height: 44px !important; box-sizing: border-box; }
                  .studio-catalog-savebar h3 { font-size: 21px !important; }
                }

                
                .studio-editor-booking > label { display: block; margin: 0 0 14px; font-size: 13px !important; }
                .studio-editor-booking select { margin-top: 6px; min-height: 42px !important; padding: 10px !important; font-size: 13px !important; }
                .studio-editor-booking > label:has(input[type=checkbox]) { display: flex; align-items: center; gap: 9px; padding: 9px 0; color: #D6CBB8; }
                .studio-editor-booking input[type=checkbox] { width: 16px; height: 16px; margin: 0; accent-color: #E4C687; flex-shrink: 0; }
                .studio-booking-help { border-top: 1px solid #5A5248; padding-top: 12px; margin-top: 6px; color: #D6CBB8; font-size: 12px; line-height: 1.6; }
                .studio-booking-help summary { cursor: pointer; color: #E4C687; }
                .studio-booking-help p { margin: 10px 0; }
                
                .studio-booking-buttons fieldset { border: 0; padding: 0; margin: 0 0 20px; min-width: 0; }
                .studio-booking-buttons legend { color: #D6CBB8; font-size: 12px; padding: 0; margin-bottom: 9px; }
                .studio-condition-choices { display: flex; gap: 7px; flex-wrap: wrap; }
                .studio-condition-choices button { flex: 1 1 110px; padding: 10px 12px; min-height: 42px; border: 1px solid #5A5248; border-radius: 8px; background: #322A25; color: #D6CBB8; font-size: 12px; cursor: pointer; }
                .studio-condition-choices button[aria-pressed=true] { border-color: #B8972E; background: rgba(212, 175, 55, 0.12); color: #B8972E; }
                .studio-condition-choices button:focus-visible { outline: 2px solid #B98A3E; outline-offset: 3px; }
                .studio-condition-finishes { border-top: 1px solid #5A5248; padding-top: 16px; }
                .studio-condition-unset { display: block; font-size: 11px; color: #D6CBB8; margin-top: 8px; }
                .studio-condition-reset { margin-top: 7px; background: none; border: 0; color: #D6CBB8; font-size: 11px; cursor: pointer; text-decoration: underline; padding: 4px 0; }
                .studio-new-form { padding: 18px !important; border: 1px solid #C5A059 !important; border-radius: 10px !important; gap: 14px !important; }
                .studio-new-field { display: flex; flex-direction: column; gap: 7px; flex: 1 1 160px; min-width: 0; color: #D6CBB8; font-size: 12px; }
                .studio-new-field input { width: 100% !important; box-sizing: border-box; padding: 11px !important; min-height: 42px; border-radius: 7px !important; }
                .studio-new-form button { min-height: 42px; padding: 10px 14px !important; }
                .studio-service-editor { background: #322A25; border: 1px solid #C5A059; color: #2B2521; border-radius: 12px; padding: 18px !important; }
                .studio-service-editor input:not([type=checkbox]), .studio-service-editor select, .studio-service-editor textarea { box-sizing: border-box; min-height: 44px; font-size: 14px !important; padding: 12px !important; border: 1px solid rgba(212, 175, 55, 0.22) !important; border-radius: 8px !important; background: #322A25 !important; color: #FFF8EE !important; max-width: 100%; }
                .studio-service-editor textarea { min-height: 90px; resize: vertical !important; }
                .studio-service-editor label { color: #D6CBB8 !important; font-size: 13px !important; line-height: 1.6; }
                .studio-base-field { display: flex; flex-direction: column; gap: 6px; flex: 1 1 150px; min-width: 0; }
                .studio-base-field input { width: 100% !important; }
                .studio-service-names-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 18px; align-items: start; }
                .studio-service-names-grid .studio-base-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; flex: none; margin: 0; }
                .studio-service-names-grid input { min-width: 0 !important; width: 100% !important; flex: none !important; font-weight: 400 !important; }
                .studio-service-basics > div + div { margin-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; }
                @media (max-width: 600px) { .studio-service-names-grid { grid-template-columns: 1fr; gap: 16px; } .studio-service-editor[open] { width: 100vw; padding: 16px !important; } }

                .studio-variant-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; flex: 1 1 350px; min-width: 0; }
                .studio-variant-fields label { display: flex; flex-direction: column; gap: 6px; }
                .studio-variant-fields input { width: 100%; }
                @media (max-width: 650px) { .studio-variant-fields { grid-template-columns: 1fr; } }
              `}</style>

              <div className="studio-catalog-savebar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ color: '#E4C687', fontSize: '28px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: '0 0 4px 0' }}>Catálogo</h3>
                  <p style={{ color: '#D6CBB8', fontSize: '14px', margin: 0 }}>Gestiona servicios, precios y duración. Guarda los cambios para actualizarlos en el servidor y en el portal.</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <button onClick={() => setIsAddingCategory(true)} style={{ backgroundColor: 'transparent', border: '1px solid #B98A3E', color: '#E4C687', padding: '8px 14px', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>+ Nueva Categoría</button>
                  <span role="status" aria-live="polite" style={{ fontSize: '12px', color: catalogHasChanges ? '#F2D18A' : '#BDE1B8' }}>{catalogHasChanges ? 'Cambios sin guardar' : 'Catálogo guardado'}</span>
                  <button type="button" className="studio-catalog-save" disabled={!catalogHasChanges || photoUploadBusy} onClick={handleSaveCatalogMaster} style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '10px 18px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', boxShadow: 'none' }}>Guardar catálogo</button>
                </div>
              </div>
              {studioApi.storedRole() === 'admin' && <section style={{border:'1px solid #69503b',borderRadius:10,padding:12,background:'#302721',color:'#FFF8EE'}}>
                <button type="button" aria-expanded={cashPricesOpen} onClick={()=>setCashPricesOpen(value=>!value)} style={{minHeight:42,padding:'8px 14px',background:'#3E342C',color:'#E4C687',border:'1px solid #947749',borderRadius:8,cursor:'pointer'}}>{cashPricesOpen?'Cerrar editor de tarifas':'Editar tarifas de servicios y variantes'}</button>
                {cashPricesOpen && <CashPriceEditor catalog={catalog} bookingName={bookingName} update={updateSubserviceField} dirty={catalogHasChanges} disabled={photoUploadBusy} save={handleSaveCatalogMaster} message={catalogSavedMsg} onReturn={()=>{setCashPricesOpen(false);setAdminTab('cash');}} />}
              </section>}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '10px', padding: '16px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)' }}>
                <input type="search" aria-label="Buscar categoría o servicio" placeholder="Buscar categoría o servicio…" value={adminCatalogSearch} onChange={e => setAdminCatalogSearch(e.target.value)} style={{ flex: '1 1 200px', minWidth: 0, padding: '12px', backgroundColor: '#322A25', color: '#FFF8EE', border: '1px solid #3A312A', borderRadius: '7px', fontSize: '14px' }} />
              </div>
              {adminCatalogSearch.trim() && !catalog.some(cat => normalizeCatalogSearch(cat.title + ' ' + (cat.portalTitle || '')).includes(normalizeCatalogSearch(adminCatalogSearch)) || cat.subservices.some(sub => normalizeCatalogSearch(sub.name + ' ' + bookingName(sub)).includes(normalizeCatalogSearch(adminCatalogSearch)))) && <p style={{ color: '#D6CBB8', fontSize: '14px' }}>No hay servicios que coincidan con esta búsqueda.</p>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {([['all', 'Todos'], ['active', 'Activos'], ['inactive', 'Desactivados']] as const).map(([status, label]) => <button type="button" key={status} aria-pressed={adminCatalogStatus === status} onClick={() => setAdminCatalogStatus(status)} style={{ padding: '10px 16px', minHeight: '44px', backgroundColor: adminCatalogStatus === status ? '#C49A58' : '#29231F', color: adminCatalogStatus === status ? '#29231F' : '#FFF8EE', border: '1px solid #3A312A', borderRadius: '8px', cursor: 'pointer' }}>{label} · {catalog.flatMap(category => category.subservices).filter(service => status === 'all' || (status === 'active' ? service.active !== false : service.active === false)).length}</button>)}
              </div>
              <details style={{border:'1px solid #4B4035',borderRadius:10,padding:'12px 16px',color:'#D6CBB8',fontSize:14}}>
                <summary style={{cursor:'pointer',color:'#E4C687',minHeight:24}}>Configuración de anticipos{configHasPendingChanges?' · Ajustes sin guardar':''}</summary>
                <div style={{display:'grid',gap:14,marginTop:16,maxWidth:700}}>
                  <label style={{display:'flex',gap:10,alignItems:'center'}}><input type="checkbox" checked={tempConfig.advancePaymentEnabled} onChange={event=>setTempConfig(previous=>({...previous,advancePaymentEnabled:event.target.checked}))} style={{accentColor:'#C49A58',width:20,height:20}}/>Activar anticipos en el portal</label>
                  {catalog.some(category=>category.subservices.some(service=>!service.bizumPolicy||service.bizumPolicy==='general')) && <details style={{borderTop:'1px solid #4B4035',paddingTop:12}}>
                    <summary style={{cursor:'pointer'}}>Regla anterior · compatibilidad</summary>
                    <p style={{fontSize:13,lineHeight:1.6}}>Se conserva para los servicios que tienen seleccionada la regla anterior. Puede sumar la duración de varios servicios. Los importes propios y los servicios sin anticipo se editan en cada ficha.</p>
                    <div style={{display:'flex',gap:14,flexWrap:'wrap'}}>
                      <label style={{display:'grid',gap:6,flex:'1 1 180px'}}>Importe anterior (€)<input type="text" value={tempConfig.depositAmount} onChange={event=>setTempConfig(previous=>({...previous,depositAmount:event.target.value}))} style={{padding:12,minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #655039',borderRadius:7,fontSize:14}}/></label>
                      <label style={{display:'grid',gap:6,flex:'1 1 180px'}}>Solicitar al superar (minutos)<input type="number" min={0} value={tempConfig.advancePaymentThresholdMinutes} onChange={event=>setTempConfig(previous=>({...previous,advancePaymentThresholdMinutes:Number(event.target.value)}))} style={{padding:12,minHeight:44,background:'#29231F',color:'#FFF8EE',border:'1px solid #655039',borderRadius:7,fontSize:14}}/></label>
                    </div>
                  </details>}
                  <button type="button" disabled={(!configHasPendingChanges&&saveState!=='error')||saveState==='saving'} onClick={()=>handleSaveSection('Anticipos')} style={{justifySelf:'start',minHeight:44,padding:'10px 14px',background:'#C49A58',color:'#29231F',border:'1px solid #806340',borderRadius:7,cursor:'pointer'}}>Guardar ajustes de anticipos</button>
                  <span role="status" style={{fontSize:13}}>{saveState==='saving'?'Guardando…':saveState==='error'?saveErrorMsg||'No se pudo guardar. Reintenta.':configHasPendingChanges?'Hay ajustes sin guardar.':'Ajustes guardados.'}</span>
                </div>
              </details>
              {catalogSavedMsg && (
                <div role="status" aria-live="polite" style={{ padding: '12px', backgroundColor: '#29231F', border: '1px solid #655039', color: '#FFF8EE', borderRadius: '8px', fontSize: '12px', textAlign: 'center', fontWeight: 'bold' }}>
                  {catalogSavedMsg}
                </div>
              )}
              {isAddingCategory && (
                <form onSubmit={handleAddCategorySubmit} style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h4 style={{ color: '#E4C687', fontSize: '13px', margin: 0 }}>Añadir Categoría Principal</h4>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input type="text" placeholder="Código (ej. 0.10)" value={newCatCode} onChange={(e) => setNewCatCode(e.target.value)} onFocus={(e) => e.target.select()} style={{ width: '120px', padding: '8px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    <input type="text" placeholder="Título de la Categoría" value={newCatTitle} onChange={(e) => setNewCatTitle(e.target.value)} onFocus={(e) => e.target.select()} style={{ flex: 1, padding: '8px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setIsAddingCategory(false)} style={{ background: 'none', border: '1px solid #3A312A', color: '#D6CBB8', padding: '6px 12px', borderRadius: '6px', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                    <button type="submit" style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Guardar Categoría</button>
                  </div>
                </form>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {catalog.map((cat, catIdx) => {
                  const query = normalizeCatalogSearch(adminCatalogSearch);
                  const categoryMatches = normalizeCatalogSearch(cat.title + ' ' + (cat.portalTitle || '')).includes(query);
                  const matchesStatus = (sub: SubService) => !isStraighteningSupplement(sub)&&(adminCatalogStatus === 'all' || (adminCatalogStatus === 'active' ? sub.active !== false : sub.active === false));
                  if (cat.subservices.length > 0 && !cat.subservices.some(sub => matchesStatus(sub) && (!query || categoryMatches || normalizeCatalogSearch(sub.name + ' ' + bookingName(sub)).includes(query)))) return null;
                  if (query && !categoryMatches && !cat.subservices.some(sub => normalizeCatalogSearch(sub.name + ' ' + bookingName(sub)).includes(query))) return null;
                  const isCategoryExpandedAdmin = !!query || (expandedCategories[`admin_cat_${cat.id}`] ?? false);
                  return (
                    <div className="studio-catalog-category" key={cat.id} style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', borderRadius: '10px', padding: '15px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', padding: '8px' }}>
                        <div style={{ flex: '1 1 240px' }}>
                          <h3 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontSize: '24px', fontWeight: 'normal', lineHeight: 1.4, margin: '8px 0' }}>{cat.title}</h3>
                          <span style={{ color: '#D6CBB8', fontSize: '13px' }}>{cat.subservices.length} servicios · {cat.subservices.filter(sub => sub.active !== false).length} activos</span>
                        </div>
                        <button type="button" aria-expanded={isCategoryExpandedAdmin} onClick={() => setExpandedCategories({ ...expandedCategories, [`admin_cat_${cat.id}`]: !isCategoryExpandedAdmin })} style={{ background: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '12px 16px', minHeight: '44px', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}>{isCategoryExpandedAdmin ? 'Ocultar servicios ▴' : 'Ver servicios ▾'}</button>
                      </div>
                      <details style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '9px', padding: '14px' }}>
                        <summary style={{ color: '#E4C687', cursor: 'pointer', fontSize: '13px' }}>Opciones de categoría</summary>
                        

                        <p style={{color:'#D6CBB8',fontSize:13}}>Edita el nombre, la fotografía y el orden de esta categoría.</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '12px', marginTop: '16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', padding: '12px' }}>
                            <label style={{ color: '#E4C687', fontSize: '12px', fontWeight: 'bold' }}>Fotografía de la categoría</label>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                              <div style={{ width: '140px', height: '105px', borderRadius: '8px', overflow: 'hidden', background: '#3E342C', flexShrink: 0, border: '1px solid #3A312A' }}>
                                {(() => { const first = cat.subservices.find(s => s.active !== false); const shown = cat.imageUrl || first?.imageUrl; return shown
                                  ? <img src={shown} alt={'Foto de ' + cat.title} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(cat.imageUrl ? cat.imagePosition?.x : first?.imagePosition?.x) ?? 50}% ${(cat.imageUrl ? cat.imagePosition?.y : first?.imagePosition?.y) ?? 50}%` }} />
                                  : <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#E4C687', fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '26px', letterSpacing: '3px' }}>LS</span>; })()}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '180px' }}>
                                <label style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '44px', padding: '10px 14px', background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: photoUploadBusy ? 'wait' : 'pointer' }}>
                                  <ImagePlus size={16} strokeWidth={1.8} aria-hidden="true" />
                                  {photoUploadBusy ? 'Preparando y subiendo…' : (cat.imageUrl ? 'Sustituir foto de la categoría' : 'Subir foto de la categoría')}
                                  <input type="file" accept="image/png,image/jpeg,image/webp" disabled={photoUploadBusy} onChange={(e) => { handleCategoryPhotoSelect(cat.id, e.target.files?.[0]); e.target.value = ''; }} style={{ display: 'none' }} />
                                </label>
                                {cat.imageUrl && <button type="button" disabled={photoUploadBusy} onClick={() => handleCategoryPhotoDelete(cat.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', padding: '10px 14px', background: '#322A25', color: '#C0392B', border: '1px solid #dfaaa3', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                  <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" /> Eliminar foto
                                </button>}
                                {cat.imageUrl && <p style={{ color: '#D6CBB8', fontSize: '11px', margin: 0 }}>La miniatura del listado de categorías del portal usa esta foto.</p>}
                                {!cat.imageUrl && <p style={{ color: '#D6CBB8', fontSize: '11px', margin: 0 }}>Si no subes una foto propia, la categoría muestra la foto de su primer servicio.</p>}
                              </div>
                            </div>
                          </div>
                          <label style={{ color: '#D6CBB8', fontSize: '13px' }}>Código<input type="text" value={cat.code} onChange={e => handleUpdateCategoryCode(cat.id, e.target.value)} style={{ display: 'block', width: '90px', padding: '12px', boxSizing: 'border-box', marginTop: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '7px' }} /></label>
                          <label style={{ flex: '1 1 220px', color: '#D6CBB8', fontSize: '13px' }}>Nombre corto de categoría · gestión y citas<input type="text" value={cat.title} onChange={e => handleUpdateCategoryTitle(cat.id, e.target.value)} style={{ display: 'block', width: '100%', padding: '12px', boxSizing: 'border-box', marginTop: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '7px', fontSize: '14px' }} /></label>
                          <label style={{ flex: '1 1 100%', color: '#E5D7BF', fontSize: 13 }}>Nombre de categoría para el portal
                            <input type="text" maxLength={160} value={cat.portalTitle ?? ''} placeholder={cat.title}
                              onChange={e => { const value = e.target.value; setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, portalTitle: value } : category)); }}
                              style={{ display: 'block', width: '100%', padding: 12, boxSizing: 'border-box', marginTop: 6, backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: 7 }} />
                            <small>Texto que ven las personas. Si lo dejas vacío se usa el nombre corto. Las traducciones configuradas tienen prioridad.</small>
                          </label>
                          <label style={{ flex: '1 1 100%', color: '#E5D7BF', fontSize: 13 }}>Eslogan de la categoría · texto corto<input type="text" maxLength={140} value={cat.slogan || ''} placeholder="Conocemos tu cabello. Diseñamos tu camino." onChange={e => { const value = e.target.value; setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, slogan: value } : category)); }} style={{ display: 'block', width: '100%', padding: 12, boxSizing: 'border-box', marginTop: 6, backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: 7 }} /><small>Se muestra debajo del título. Máximo 140 caracteres.</small></label>
                          <button type="button" disabled={catIdx === 0} onClick={() => handleMoveCategory(catIdx, -1)} style={{ background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', padding: '12px', borderRadius: '7px', cursor: 'pointer' }}>Subir ↑</button>
                          <button type="button" disabled={catIdx === catalog.length - 1} onClick={() => handleMoveCategory(catIdx, 1)} style={{ background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', padding: '12px', borderRadius: '7px', cursor: 'pointer' }}>Bajar ↓</button>
                          <button type="button" onClick={() => handleDeleteCategory(cat.id)} style={{ background: '#322A25', border: '1px solid #74433e', color: '#C0392B', padding: '12px', borderRadius: '7px', cursor: 'pointer' }}>Eliminar categoría</button>
                        </div>
                        <p style={{ color: '#D6CBB8', fontSize: '12px', marginBottom: 0 }}>Después de modificar el nombre, código u orden, pulsa «Guardar catálogo».</p>
                      </details>
                      {isCategoryExpandedAdmin && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '15px', borderLeft: '2px solid rgba(212, 175, 55, 0.2)', marginTop: '8px' }}>
                          {cat.subservices.filter(sub => matchesStatus(sub) && (!query || categoryMatches || normalizeCatalogSearch(sub.name + ' ' + bookingName(sub)).includes(query))).map((sub) => {
                            const isExpandedAdmin = true;
                            return (
                              <div className="studio-catalog-service-row" key={sub.id} style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div className="studio-catalog-service-heading" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '14px', padding: '8px' }}>
                                  <div style={{ flex: '1 1 220px' }}><h4 style={{ color: '#FFF8EE', fontSize: '18px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', lineHeight: 1.4, margin: '0 0 8px' }}>{bookingName(sub)}</h4>{sub.name.trim() !== bookingName(sub).trim() && <p className="studio-catalog-creative-title">{sub.name}</p>}<span style={{ color: '#E4C687', fontSize: '14px' }}>{sub.price}</span><span style={{ color: '#D6CBB8', fontSize: '13px', marginLeft: '8px' }}>· {sub.duration}</span></div>
                                  <span style={{ color: sub.active === false ? '#F5C7B8' : '#BDE1B8', border: '1px solid #3A312A', borderRadius: '20px', padding: '6px 12px', fontSize: '12px' }}>{sub.active === false ? 'Desactivado' : 'Activo'}</span>
                                  <button type="button" onClick={() => { setPreviewServiceId(sub.id); setPreviewVariantId(sub.hasVariants ? sub.variants?.[0]?.id || '' : ''); }} style={{ background: 'none', color: '#E4C687', border: '1px solid #C5A059', borderRadius: '7px', padding: '10px 14px', minHeight: '44px', cursor: 'pointer' }}>Vista previa</button>
                                <CatalogServiceOrder serviceId={sub.id} name={bookingName(sub)} visibleIds={cat.subservices.filter(sub => matchesStatus(sub) && (!query || categoryMatches || normalizeCatalogSearch(sub.name + ' ' + bookingName(sub)).includes(query))).map(service=>service.id)} disabled={photoUploadBusy} onMove={(targetId,placement)=>setCatalog(previous=>moveCatalogService(previous,cat.id,sub.id,targetId,placement))}/>
</div>
                                <details open={catalogEditorId === sub.id} onToggle={event => {
                                  if (event.currentTarget.open) { if (catalogEditorId !== sub.id) { setCatalogEditorId(sub.id); setCatalogEditorTab('data'); } }
                                  else if (catalogEditorId === sub.id) setCatalogEditorId(null);
                                }} data-editor-tab={catalogEditorTab === 'languages' ? 'data' : catalogEditorTab} className="studio-service-editor"  style={{ borderTop: '1px solid #3A312A', padding: '12px 8px 4px' }}>
                                  <summary style={{ color: '#E4C687', fontSize: '14px', cursor: 'pointer', padding: '8px 0' }}>Editar</summary>
                                  <div className="studio-editor-toolbar">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                                      <h3 style={{ color: '#FFF8EE', fontSize: '22px', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: 0 }}>{bookingName(sub)}</h3>
                                      <button type="button" onClick={() => setCatalogEditorId(null)}>Cerrar</button>
                                    </div>
                                    <nav aria-label="Apartados del servicio" style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', margin: '15px 0' }}>
                                      {([['data', 'Datos'], ['options', 'Opciones'], ['booking', 'Reserva']] as const).map(([tab, label]) =>
                                        <button type="button" key={tab} aria-pressed={catalogEditorTab === tab} onClick={() => setCatalogEditorTab(tab)}
                                          style={{ background: catalogEditorTab === tab ? '#D7AE69' : '#29231F', color: catalogEditorTab === tab ? '#211A15' : '#F1D7A5', padding: '11px 18px', minHeight: '46px', fontSize: '15px', fontWeight: 700, border: catalogEditorTab === tab ? '2px solid #F4D79A' : '2px solid #CBA765', borderRadius: '8px', boxShadow: catalogEditorTab === tab ? '0 2px 9px rgba(0,0,0,0.28)' : 'none', cursor: 'pointer', transition: 'background 160ms ease, color 160ms ease, border-color 160ms ease' }}>{label}</button>)}
                                    </nav>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                                      <button type="button" className="studio-catalog-save" disabled={!catalogHasChanges || photoUploadBusy} onClick={handleSaveCatalogMaster} style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', padding: '10px', border: 0, cursor: 'pointer' }}>Guardar cambios</button>
                                      <button type="button" onClick={() => { setPreviewServiceId(sub.id); setPreviewVariantId(sub.hasVariants ? sub.variants?.[0]?.id || '' : ''); }}>Vista previa</button>
                                      <span style={{ color: '#D6CBB8', fontSize: '12px' }}>{catalogHasChanges ? 'Cambios sin guardar' : 'Catálogo guardado'}</span>
                                    </div>
                                    <p style={{ color: '#D6CBB8', fontSize: '11px', marginBottom: 0 }}>Guardar conserva todos los cambios pendientes del catálogo.</p>
                                    {catalogSavedMsg && <p role="status" style={{ color: '#2E7D32', fontSize: '12px' }}>{catalogSavedMsg}</p>}
                                  </div>
<StraighteningProductConfig catalog={catalog} service={sub} onChange={setCatalog} disabled={photoUploadBusy}/>


                                  

                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '16px' }}>

                                <button type="button" onClick={() => { setPreviewServiceId(sub.id); setPreviewVariantId(sub.hasVariants ? sub.variants?.[0]?.id || '' : ''); }} style={{ alignSelf: 'flex-start', background: 'none', color: '#E4C687', border: '1px solid #B98A3E', borderRadius: '5px', padding: '7px 12px', cursor: 'pointer' }}>Vista previa · Cliente</button>
                                <label style={{ color: sub.active === false ? '#5C5248' : '#8F6D24', fontSize: '12px' }}>
                                  <input type="checkbox" checked={sub.active !== false} onChange={e => {
                                    const active = e.target.checked;
                                    setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(item => item.id === sub.id ? { ...item, active } : item) } : c));
                                    if (!active) {
                                      setSelectedServicesToBook(previous => previous.filter(item => item.sub.id !== sub.id));
                                      setModalServices(previous => previous.filter(item => item.sub.id !== sub.id));
                                    }
                                  }} /> {sub.active === false ? 'Desactivado · Oculto para nuevas reservas' : 'Activo · Disponible para reservar'}
                                </label>

                                <div className="studio-editor-data studio-service-basics" style={{ display: 'block' }}>
                                  <div className="studio-service-names-grid">
                                    <label className="studio-base-field">Título creativo del portal<input type="text" value={sub.name} onChange={(e) => {
                                      const updatedName = e.target.value;
                                      setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, name: updatedName } : s) } : c));
                                    }} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', flex: 1 }} /></label>
                                    <label className="studio-base-field">Nombre corto · intranet y citas<input type="text" maxLength={100} value={sub.bookingName ?? bookingName(sub)} placeholder="Styling & Peinados" onChange={event => updateSubserviceField(cat.id, sub.id, { bookingName: event.target.value })} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '4px 8px', borderRadius: 4, fontSize: 12, minWidth: 160 }} /><small style={{display:'block',color:'#D6CBB8',fontSize:11,marginTop:5}}>Se usa en el listado de servicios de la intranet, las citas, agenda, resumen de reserva y cita rápida. El título creativo se conserva en el catálogo del portal.</small></label>
                                    <label className="studio-base-field">Tipo de precio<select aria-label={'Tipo de precio de '+bookingName(sub)} value={sub.priceType||'fijo'} onChange={event=>updateSubserviceField(cat.id,sub.id,{priceType:event.target.value as SubService['priceType']})} style={{backgroundColor:'#322A25',border:'1px solid #B98A3E',color:'#FFF8EE',padding:'8px',borderRadius:4,fontSize:13,minHeight:42,minWidth:130}}>
                                      <option value="fijo">Fijo</option>
                                      <option value="desde">Desde</option>
                                      <option value="aprox">Aproximado</option>
                                      <option value="consultar">Consultar</option>
                                    </select><small style={{display:'block',color:'#D6CBB8',fontSize:11,marginTop:5}}>Para un importe cerrado, elige Fijo y guarda el catálogo.</small></label>
                                    <label className="studio-base-field">Precio base<input type="text" value={sub.price} onChange={(e) => {
                                      const updatedPrice = e.target.value;
                                      setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, price: updatedPrice } : s) } : c));
                                    }} style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', color: '#FFF8EE', padding: '4px 8px', borderRadius: '4px', fontSize: '14px', width: '100px' }} /></label>
                                    <label className="studio-base-field">Duración base<input type="text" value={sub.duration} onChange={(e) => {
                                      const updatedDur = e.target.value;
                                      setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, duration: updatedDur } : s) } : c));
                                    }} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#D6CBB8', padding: '4px 8px', borderRadius: '4px', fontSize: '14px', width: '80px' }} /></label>
                                  </div>
                                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <label style={{ color: '#E4C687', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                      <input type="checkbox" checked={!!sub.hasVariants} onChange={() => handleToggleVariants(cat.id, sub.id)} style={{ accentColor: '#8F6D24' }} />
                                      Opciones de largo o pack
                                    </label>
                                    <button onClick={() => handleDeleteSubservice(cat.id, sub.id)} style={{ background: 'none', border: 'none', color: '#C0392B', cursor: 'pointer', fontSize: '14px' }}>X</button>
                                  </div>
                                </div>
                                <div className="studio-editor-booking" style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input type="checkbox" checked={!!sub.showAlertBadge} onChange={(e) => {
                                      const val = e.target.checked;
                                      setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, showAlertBadge: val } : s) } : c));
                                    }} style={{ accentColor: '#8F6D24', width: '16px', height: '16px', cursor: 'pointer' }} />
                                    <span style={{ color: '#E4C687', fontSize: '14px', fontWeight: 'bold' }}>💡 Activar aviso/advertencia en este servicio</span>
                                  </div>
                                  {sub.showAlertBadge && (
                                    <input type="text" value={sub.alertText || ''} onChange={(e) => {
                                      const val = e.target.value;
                                      setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, alertText: val } : s) } : c));
                                    }} placeholder="Texto del aviso (ej. ⚠️ Recuerda añadir tu peinado)" style={{ width: '100%', padding: '6px', backgroundColor: '#322A25', border: '1px solid #B98A3E', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' }} />
                                  )}
                                </div>
                                {catalogEditorId === sub.id && (!sub.hasVariants || !sub.variants?.length) &&
                                  <PackBreakdownCard key={sub.id} title={bookingName(sub)} breakdowns={packBreakdowns} />}
                                {(sub.hasVariants || hasAdditionalHighlightModes(sub)) && (
                                  <div className="studio-editor-options" style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                                    <span style={{ color: '#E4C687', fontSize: '14px', fontWeight: 'bold' }}>Opciones del servicio</span>
                                    <HighlightsVariantEditor key={sub.id} service={sub}
                                      onApply={next=>setCatalog(previous=>previous.map(category=>category.id!==cat.id?category:{...category,subservices:category.subservices.map(service=>service.id===sub.id?next:service)}))}
                                      renderBreakdown={catalogEditorId === sub.id ? variant =>
                                        <PackBreakdownCard key={variant.id} variantId={variant.id} title={variant.name} breakdowns={packBreakdowns} /> : undefined} />
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                                      {sub.variants?.map((v) => (
                                        <div key={v.id} style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', borderRadius: '4px', padding: '6px 10px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', fontSize: '14px', color: '#FFF8EE', width: '100%', boxSizing: 'border-box' }}>
                                          <div className="studio-variant-fields">
                                            {(['name', 'description', 'price', 'duration'] as const).map(field => <label key={field}>{({ name: 'Nombre de la opción', description: 'Descripción · Largo o qué incluye', price: 'Precio', duration: 'Duración' })[field]}<input aria-label={`${field} de ${v.name}`} type="text" value={v[field] || ''} onChange={e => {
                                              const value = e.target.value;
                                              setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, subservices: category.subservices.map(service => service.id === sub.id ? { ...service, variants: service.variants?.map(variant => variant.id === v.id ? { ...variant, [field]: value } : variant) } : service) } : category));
                                            }} /></label>)}
                                          </div>
                                          {[-1, 1].map(direction => <button type="button" key={direction} aria-label={direction < 0 ? 'Subir opción' : 'Bajar opción'}
                                            disabled={direction < 0 ? sub.variants?.[0]?.id === v.id : sub.variants?.[sub.variants.length - 1]?.id === v.id}
                                            onClick={() => setCatalog(previous => previous.map(category => category.id !== cat.id ? category : {
                                              ...category, subservices: category.subservices.map(service => {
                                                if (service.id !== sub.id) return service;
                                                const variants = [...(service.variants || [])], index = variants.findIndex(item => item.id === v.id), target = index + direction;
                                                if (target < 0 || target >= variants.length) return service;
                                                [variants[index], variants[target]] = [variants[target], variants[index]];
                                                return { ...service, variants };
                                              })
                                            }))} style={{ padding: '8px', background: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', cursor: 'pointer' }}>{direction < 0 ? '↑' : '↓'}</button>)}
                                          <button onClick={() => handleDeleteVariant(cat.id, sub.id, v.id)} style={{ background: 'none', border: 'none', color: '#C0392B', cursor: 'pointer', fontSize: '14px' }}>x</button>
                                          {catalogEditorId === sub.id && <PackBreakdownCard variantId={v.id} title={v.name} breakdowns={packBreakdowns} />}
                                        </div>
                                      ))}
                                    </div>
                                    <form className="studio-new-form" onSubmit={(e) => handleAddVariant(cat.id, sub.id, e)} style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                      <label className="studio-new-field">Nombre de la opción *<input required type="text" placeholder="Nombre (ej. M)" value={newVariantName} onChange={(e) => setNewVariantName(e.target.value)} style={{ width: '80px', padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                                      <label className="studio-new-field">Precio *<input required type="text" placeholder="Precio (ej. 320,00 €)" value={newVariantPrice} onChange={(e) => setNewVariantPrice(e.target.value)} style={{ width: '120px', padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                                      <label className="studio-new-field">Duración *<input required type="text" placeholder="Duración (ej. 240 min)" value={newVariantDuration} onChange={(e) => setNewVariantDuration(e.target.value)} style={{ width: '110px', padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                                      <p style={{ width: '100%', fontSize: '12px', color: '#D6CBB8', margin: 0 }}>Se añadirá a la lista. Pulsa Guardar catálogo para conservarla.</p>
                                      <button type="button" onClick={() => { setNewVariantName(''); setNewVariantPrice(''); setNewVariantDuration(''); }} style={{ padding: '10px 14px', background: 'transparent', border: '1px solid #3A312A', color: '#D6CBB8', borderRadius: '7px', cursor: 'pointer' }}>Cancelar</button>
                                      <button type="submit" style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>+ Añadir opción</button>
                                    </form>
                                  </div>
                                )}
                                {isExpandedAdmin && (
                                  <div style={{ backgroundColor: '#322A25', padding: '10px', borderRadius: '6px', fontSize: '14px', color: '#D6CBB8', display: 'flex', flexDirection: 'column', gap: '6px', borderLeft: '2px solid #B98A3E', marginTop: '4px' }}>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                      <h4 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', fontSize: '20px', margin: '8px 0 12px' }}>Contenido para la persona</h4>
                                      <label style={{ color: '#E4C687', fontSize: 12 }}>Eslogan del servicio · texto corto<input type="text" maxLength={140} value={sub.slogan || ''} placeholder="Deja de adivinar qué necesita tu pelo." onChange={e => { const value = e.target.value; setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, subservices: category.subservices.map(service => service.id === sub.id ? { ...service, slogan: value } : service) } : category)); }} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 6, marginBottom: 8, padding: 10, backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: 5 }} /><span>Visible en la tarjeta. La descripción completa aparece al pulsar «Ver servicio».</span></label>
                                      <label style={{ color: '#E4C687', fontSize: '12px' }}>Descripción:</label>
                                      <textarea value={sub.description} onChange={(e) => {
                                        const val = e.target.value;
                                        setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, description: val } : s) } : c));
                                      }} rows={2} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '6px', borderRadius: '4px', fontSize: '14px' }} />
                                    </div>

<section className="studio-editor-booking studio-booking-buttons" style={{ padding: '16px', border: '1px solid #3A312A', borderRadius: '10px', background: '#322A25' }}>
                                      <h4 style={{ color: '#FFF8EE', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', fontWeight: 'normal', fontSize: '17px', margin: '0 0 18px' }}>Condiciones de reserva</h4>
                                      <label style={{display:'block',fontSize:13,color:'#E4C687',marginBottom:14}}>Tiempo extra al finalizar · Limpieza, preparación y recogida
                                        <input type="number" min={0} max={120} step={1} value={sub.bufferMinutes??0} onChange={event=>{const value=Number(event.target.value);updateSubserviceField(cat.id,sub.id,{bufferMinutes:Math.max(0,Math.min(120,Number.isFinite(value)?Math.round(value):0))});}} style={{display:'block',width:100,padding:10,marginTop:8,background:'#29231F',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6}}/> minutos
                                        <small style={{display:'block',fontSize:12,marginTop:6}}>Se bloquea al final de la cita. Si hay varios servicios se utiliza solo el mayor, no se suman. No modifica el precio ni las citas ya guardadas.</small>
                                      </label>

                                      <fieldset style={{border:'1px solid #655039',borderRadius:8,padding:12,marginBottom:16}}>
                                        <legend>Anticipo por Bizum</legend>
                                        <label style={{display:'block',fontSize:13}}>Anticipo de este servicio
                                          <select value={sub.bizumPolicy||'general'} onChange={event=>updateSubserviceField(cat.id,sub.id,{bizumPolicy:event.target.value as 'general'|'none'|'fixed'})} style={{display:'block',width:'100%',padding:10,marginTop:6,background:'#29231F',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6}}>
                                            <option value="general">Conservar regla anterior</option>
                                            <option value="none">No solicitar anticipo</option>
                                            <option value="fixed">Solicitar un importe propio</option>
                                          </select>
                                        </label>
                                        {sub.bizumPolicy==='fixed' && <label style={{display:'block',marginTop:12,fontSize:13}}>Importe del anticipo (€)
                                          <input type="number" min="0.01" max="9999.99" step="0.01" value={sub.bizumAmount??''} onChange={event=>updateSubserviceField(cat.id,sub.id,{bizumAmount:event.target.value===''?undefined:Number(event.target.value)})} style={{display:'block',width:130,padding:10,marginTop:6,background:'#29231F',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6}}/>
                                        </label>}
                                        <p style={{fontSize:12,lineHeight:1.5,color:'#D6CBB8'}}>El importe propio se pide al reservar este servicio. Si se eligen varios servicios con anticipo, se solicita una sola cantidad: la mayor. El tiempo de limpieza no aumenta el anticipo. Los pagos ya guardados se conservan.</p>
                                        {!tempConfig.advancePaymentEnabled && <p style={{fontSize:12,color:'#E4C687'}}>Los anticipos están desactivados. Puedes activarlos en «Configuración de anticipos», al comienzo del Catálogo.</p>}
                                      </fieldset>
                                      <fieldset>
                                        <legend>Reserva</legend>
                                        <div className="studio-condition-choices">
                                          {([{ value: false, label: 'Directa' }, { value: true, label: 'Aprobación de Ana' }]).map(option => <button type="button" key={option.label} aria-pressed={!!sub.requiresAssessment === option.value} onClick={() => setCatalog(previous => previous.map(category => category.id !== cat.id ? category : { ...category, subservices: category.subservices.map(service => service.id !== sub.id ? service : { ...service, requiresAssessment: option.value }) }))}>{option.label}</button>)}
                                        </div>
                                      </fieldset>
                                      <fieldset>
                                        <legend>¿Cómo se puede reservar este servicio?</legend>
                                        <div className="studio-condition-choices">
                                          {([{ value: 'main', label: 'Principal' }, { value: 'toner', label: 'Complemento de matiz' }, { value: 'styling', label: 'Complemento de peinado' }] as const).map(option => <button type="button" key={option.value} aria-pressed={option.value === 'main' ? !sub.isTonerService && !sub.isStylingService : option.value === 'toner' ? !!sub.isTonerService : !!sub.isStylingService} onClick={() => setCatalog(previous => previous.map(category => category.id !== cat.id ? category : { ...category, subservices: category.subservices.map(service => service.id !== sub.id ? service : { ...service, isTonerService: option.value === 'toner', isStylingService: option.value === 'styling', tonerPolicy: option.value === 'toner' ? undefined : service.tonerPolicy, stylingPolicy: option.value === 'styling' ? undefined : service.stylingPolicy }) }))}>{option.label}</button>)}
                                        </div>
                                      </fieldset>
                                      <AddonEditor sub={sub} catalog={catalog} onChange={groups=>setCatalog(previous=>previous.map(category=>category.id!==cat.id?category:{...category,subservices:category.subservices.map(service=>service.id!==sub.id?service:{...service,addonGroups:groups,stylingPolicy:undefined,tonerPolicy:undefined,cutAllowedIds:undefined})}))}/>
                                      {sub.isStylingService && <div style={{ padding: 12, border: '1px solid #5A5248', borderRadius: 8 }}>
                                        <label style={{ fontSize: 13 }}><input type="checkbox" checked={!!sub.isCutGoService} onChange={e => {
                                          const checked = e.target.checked;
                                          setCatalog(previous => previous.map(c => c.id !== cat.id ? c : { ...c, subservices: c.subservices.map(s => s.id !== sub.id ? s : { ...s, isCutGoService: checked, price: checked ? '3 €' : s.price }) }));
                                        }} /> Este complemento es Cut & Go · Sin secado</label>
                                        <p style={{ fontSize: 12, color: '#E4C687' }}>Al activarlo se propone 3 € de producto. Revisa su nombre, precio, duración y variantes en Datos y Opciones. Se cobra como alternativa al peinado y solo puede acompañar servicios que lo permitan. No incluye secado.</p>
                                      </div>}
                                      <details className="studio-booking-help">
                                        <summary>Ayuda</summary>
                                        <p>Aprobación de Ana deja la solicitud pendiente. El Bizum se pide después de aceptar.</p>
                                        <p>Configura cada servicio según su protocolo real. Incluido no suma cargos ni tiempo extra. Obligatorio impide continuar sin un complemento compatible. Opcional permite omitirlo. No necesario solo afecta a este servicio. Los ajustes anteriores de Añadir se conservan como obligatorios: revísalos antes de publicar.</p>
                                      </details>
                                    </section>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', padding: '12px' }}>
                                      <label style={{ color: '#E4C687', fontSize: '12px', fontWeight: 'bold' }}>Fotografía del servicio</label>
                                      {catalogSavedMsg && <p role="status" aria-live="polite" style={{margin:0,color:'#E4C687',fontSize:12,lineHeight:1.5}}>{catalogSavedMsg}</p>}
                                      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                        <div style={{ width: '140px', height: '105px', borderRadius: '8px', overflow: 'hidden', background: '#3E342C', flexShrink: 0, border: '1px solid #3A312A' }}>
                                          {sub.imageUrl
                                            ? <img src={sub.imageUrl} alt={'Foto actual de ' + sub.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${sub.imagePosition?.x ?? 50}% ${sub.imagePosition?.y ?? 50}%` }} />
                                            : <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#E4C687', fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '26px', letterSpacing: '3px' }}>LS</span>}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '180px' }}>
                                          <label style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '44px', padding: '10px 14px', background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: photoUploadBusy ? 'wait' : 'pointer' }}>
                                            <ImagePlus size={16} strokeWidth={1.8} aria-hidden="true" />
                                            {photoUploadBusy ? 'Preparando y subiendo…' : (sub.imageUrl ? 'Sustituir por otra foto' : 'Subir foto desde el dispositivo')}
                                            <input type="file" accept="image/*" disabled={photoUploadBusy} onChange={(e) => { handleServicePhotoSelect(cat.id, sub.id, e.target.files?.[0]); e.target.value = ''; }} style={{ display: 'none' }} />
                                          </label>
                                          {sub.imageUrl && <button type="button" disabled={photoUploadBusy} onClick={() => handleServicePhotoDelete(cat.id, sub.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', padding: '10px 14px', background: '#322A25', color: '#C0392B', border: '1px solid #dfaaa3', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                            <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" /> Eliminar foto
                                          </button>}
                                          {sub.imageUrl && <>
                                            <label style={{ color: '#D6CBB8', fontSize: '12px' }}>Encuadre horizontal: {sub.imagePosition?.x ?? 50}%</label>
                                            <input type="range" min={0} max={100} value={sub.imagePosition?.x ?? 50} onChange={(e) => updateSubserviceField(cat.id, sub.id, { imagePosition: { x: Number(e.target.value), y: sub.imagePosition?.y ?? 50 } })} style={{ accentColor: '#8F6D24' }} />
                                            <label style={{ color: '#D6CBB8', fontSize: '12px' }}>Encuadre vertical: {sub.imagePosition?.y ?? 50}%</label>
                                            <input type="range" min={0} max={100} value={sub.imagePosition?.y ?? 50} onChange={(e) => updateSubserviceField(cat.id, sub.id, { imagePosition: { x: sub.imagePosition?.x ?? 50, y: Number(e.target.value) } })} style={{ accentColor: '#8F6D24' }} />
                                          </>}
                                          {sub.imageIsAiPlaceholder && <p style={{ color: '#D6CBB8', fontSize: '11px', margin: 0 }}>Esta es una imagen ilustrativa generada. Al subir tu propia foto se retirará la etiqueta del portal.</p>}
                                        </div>
                                      </div>
                                      <input type="url" value={sub.imageUrl || ''} onChange={(e) => updateSubserviceField(cat.id, sub.id, { imageUrl: e.target.value, imageIsAiPlaceholder: e.target.value ? false : sub.imageIsAiPlaceholder })} placeholder="O pega la URL de una foto (https://...)" style={{ backgroundColor: '#322A25', border: '1px solid #3A312A', color: '#FFF8EE', padding: '6px', borderRadius: '4px', fontSize: '13px' }} />
                                    </div>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                      <label style={{ color: '#E4C687', fontSize: '12px' }}>¿Qué incluye?</label>
                                      <input type="text" value={sub.includesText || ''} onChange={(e) => {
                                        const val = e.target.value;
                                        setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, includesText: val } : s) } : c));
                                      }} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '6px', borderRadius: '4px', fontSize: '14px' }} />
                                    </div>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                      <label style={{ color: '#E4C687', fontSize: '12px' }}>¿Qué te llevas?:</label>
                                      <input type="text" value={sub.achievedText || ''} onChange={(e) => {
                                        const val = e.target.value;
                                        setCatalog(catalog.map(c => c.id === cat.id ? { ...c, subservices: c.subservices.map(s => s.id === sub.id ? { ...s, achievedText: val } : s) } : c));
                                      }} style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: '6px', borderRadius: '4px', fontSize: '14px' }} />
                                    </div>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                      <label style={{ color: '#E4C687', fontSize: 12 }}>¿Es para ti?
                                        <textarea value={sub.forWhomText || ''} onChange={e => { const value = e.target.value; setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, subservices: category.subservices.map(service => service.id === sub.id ? { ...service, forWhomText: value } : service) } : category)); }} rows={3} placeholder="Si notas cambios en tu cabello o quieres saber cómo cuidarlo…" style={{ display: 'block', width: '100%', boxSizing: 'border-box', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: 10, borderRadius: 5, marginTop: 6 }} />
                                      </label>
                                    </div>
                                    <div className="studio-editor-data" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                      <label style={{ color: '#E4C687', fontSize: 12 }}>Condiciones del servicio
                                        <textarea value={sub.conditionsText || ''} onChange={e => { const value = e.target.value; setCatalog(previous => previous.map(category => category.id === cat.id ? { ...category, subservices: category.subservices.map(service => service.id === sub.id ? { ...service, conditionsText: value } : service) } : category)); }} rows={3} placeholder="Ej. Incluye lavado profesional. El peinado se reserva aparte." style={{ display: 'block', width: '100%', boxSizing: 'border-box', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', padding: 10, borderRadius: 5, marginTop: 6 }} />
                                      </label>
                                    </div>
                                  </div>
                                )}
                                  </div>
                                </details>
                              </div>
                            );
                          })}
                          {isAddingSub === cat.id ? (
                            <form className="studio-new-form" onSubmit={(e) => handleAddSubserviceSubmit(cat.id, e)} style={{ display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#322A25', padding: '12px', borderRadius: '6px', border: '1px solid #3A312A', marginTop: '5px' }}>
                              <h5 style={{ color: '#E4C687', fontSize: '12px', margin: 0 }}>Nuevo servicio</h5>
                              <label className="studio-new-field">Nombre del servicio *<input type="text" placeholder="Nombre del servicio" value={newSubName} onChange={(e) => setNewSubName(e.target.value)} onFocus={(e) => e.target.select()} required style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                              <label className="studio-new-field">Descripción para la persona<input type="text" placeholder="Descripción breve" value={newSubDesc} onChange={(e) => setNewSubDesc(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <label className="studio-new-field">Duración *<input required type="text" placeholder="Duración (ej. 45 min)" value={newSubDur} onChange={(e) => setNewSubDur(e.target.value)} onFocus={(e) => e.target.select()} style={{ flex: 1, padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <select aria-label="Tipo de precio" value={newSubPriceType} onChange={(e) => setNewSubPriceType(e.target.value as any)} style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }}>
                                  <option value="desde">Desde</option>
                                  <option value="aprox">Aprox.</option>
                                  <option value="fijo">Fijo</option>
                                  <option value="consultar">Consultar</option>
                                </select>
                                <label className="studio-new-field">Precio<input type="text" placeholder="Precio (ej. 45 €)" value={newSubPrice} onChange={(e) => setNewSubPrice(e.target.value)} onFocus={(e) => e.target.select()} style={{ flex: 1, padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} /></label>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ color: '#E4C687', fontSize: '12px' }}>¿Qué incluye?</label>
                                <input type="text" placeholder="Ej. Lavado sensorial y protector térmico" value={newSubIncludes} onChange={(e) => setNewSubIncludes(e.target.value)} style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} />
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ color: '#E4C687', fontSize: '12px' }}>¿Qué te llevas?:</label>
                                <input type="text" placeholder="Ej. Brillo extremo y duración prolongada" value={newSubAchieved} onChange={(e) => setNewSubAchieved(e.target.value)} style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} />
                              </div>
                              <div style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', padding: '8px', borderRadius: '4px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <input type="checkbox" checked={newSubAlertBadge} onChange={(e) => setNewSubAlertBadge(e.target.checked)} style={{ accentColor: '#8F6D24' }} />
                                  <span style={{ color: '#E4C687', fontSize: '14px', fontWeight: 'bold' }}>Activar aviso en este servicio</span>
                                </div>
                                {newSubAlertBadge && (
                                  <input type="text" placeholder="Texto del aviso..." value={newSubAlertText} onChange={(e) => setNewSubAlertText(e.target.value)} style={{ padding: '6px', backgroundColor: '#322A25', border: '1px solid #B98A3E', color: '#FFF8EE', borderRadius: '4px', fontSize: '14px' }} />
                                )}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                                <button type="button" onClick={() => setIsAddingSub(null)} style={{ background: 'none', border: 'none', color: '#D6CBB8', fontSize: '14px', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Añadir Subservicio</button>
                              </div>
                            </form>
                          ) : (
                            <button onClick={() => setIsAddingSub(cat.id)} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: '#E4C687', fontSize: '14px', cursor: 'pointer', padding: '2px 0' }}>+ Añadir servicio a esta categoría</button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="studio-catalog-save" disabled={!catalogHasChanges || photoUploadBusy} onClick={handleSaveCatalogMaster} style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '12px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', boxShadow: 'none' }}>Guardar catálogo</button>
              </div>
            </div>
          )}

          {/* TAB 4: CLIENTES & ADN CAPILAR */}
          {adminTab === 'clients' && (
            <div className="lst-client-directory" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <style>{`
                .lst-client-directory .lst-directory-head,
                .lst-client-directory .lst-directory-row {
                  display:grid;grid-template-columns:100px minmax(0,1fr) 110px 190px;
                  align-items:center;gap:12px;
                }
                .lst-client-directory .lst-directory-head {
                  padding:8px 14px;font-size:11px;color:#D6CBB8;
                  letter-spacing:.06em;text-transform:uppercase;
                  background:#27211D;border-bottom:1px solid #655039;
                }
                .lst-client-directory .lst-directory-row {
                  min-height:43px;padding:3px 14px;background:#322A25;
                }
                .lst-client-directory .lst-directory-row:hover {background:#3B3128}
                .lst-client-directory .lst-directory-row button {min-height:36px}
                .lst-client-directory .lst-client-drawer {
                  position:fixed;right:0;top:0;bottom:0;z-index:151;
                  width:min(510px,100vw);overflow-y:auto;box-sizing:border-box;
                  background:#29231F;border-left:1px solid #C49A58;
                  box-shadow:-12px 0 45px #0008;padding:20px;
                }
                .lst-client-directory .lst-client-backdrop {
                  position:fixed;inset:0;z-index:150;background:rgba(0,0,0,.65);
                  border:0;cursor:pointer;
                }
                @media(max-width:700px) {
                  .lst-client-directory .lst-directory-head,
                  .lst-client-directory .lst-directory-row {
                    grid-template-columns:55px minmax(0,1fr) 75px 106px;gap:6px;
                  }
                  .lst-client-directory .lst-directory-head {padding:8px;font-size:10px}
                  .lst-client-directory .lst-directory-row {padding:3px 8px}
                  .lst-client-directory .lst-directory-row .lst-client-status {font-size:10px}
                  .lst-client-directory .lst-directory-row .lst-client-action {
                    min-width:40px;padding:4px 2px;font-size:0 !important;
                  }
                  .lst-client-directory .lst-directory-row .lst-client-action::after {
                    content:'›';font-size:23px;line-height:1;
                  }
                  .lst-client-directory .lst-portal-block-button { font-size:10px !important; padding:4px !important; }
                  .lst-client-directory .lst-client-drawer {padding:16px}
                }
              `}</style>
              {returnToAppointmentId && <button type="button" onClick={() => {
                const appointment = appointments.find(item => item.id === returnToAppointmentId);
                setAdminTab('agenda'); setReturnToAppointmentId(null);
                if (appointment) {
                  const date = new Date(appointment.dateKey + 'T12:00:00');
                  setFechaSeleccionada(date); setMesNavegacion(new Date(date.getFullYear(), date.getMonth(), 1));
                  setViewApptModal(appointment);
                } else alert('Esta cita ya no existe. Puedes buscar otra en la agenda.');
              }} style={{ alignSelf: 'flex-start', padding: '10px 14px', background: '#322A25', color: '#FFF8EE',
                border: '1px solid #C5A059', borderRadius: '7px', cursor: 'pointer' }}>← Volver a la cita</button>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ color: '#E4C687', fontSize: '28px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: '0 0 4px 0' }}>Clientes</h3>
                  <p style={{ color: '#D6CBB8', fontSize: '12px', margin: 0 }}>Directorio, citas y seguimiento en un solo lugar.</p>
                </div>
                <div style={{display:'flex',alignItems:'flex-start',gap:10,flexWrap:'wrap'}}>
                <button type="button" onClick={() => setIsAddingClient(!isAddingClient)} style={{background:'#C49A58',color:'#29231F',border:0,padding:'11px 16px',borderRadius:8,fontSize:14,fontWeight:700,cursor:'pointer'}}>
                  {isAddingClient ? 'Cancelar' : '+ Nueva cliente'}
                </button>
                <ClientExcelExport />
                </div>
              </div>
              {studioApi.storedRole()==='admin'&&<ReservationPolicyDirectory clients={listaClientes} state={reservationPolicyState}/>}
              {isAddingClient && <>
                <button type="button" className="lst-client-backdrop" aria-label="Cerrar alta de cliente" onClick={()=>setIsAddingClient(false)}/>
                <div className="lst-client-drawer" role="dialog" aria-modal="true" aria-label="Nueva ficha de cliente" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setIsAddingClient(false);}}}>
                <form onSubmit={handleGuardarNuevoCliente} style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', borderRadius: '8px', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10}}>
                    <h4 style={{color:'#E4C687',fontSize:18,margin:0}}>Nueva ficha de cliente</h4>
                    <button type="button" aria-label="Cerrar formulario" onClick={()=>setIsAddingClient(false)} style={{minWidth:36,minHeight:36,border:'1px solid #655039',background:'transparent',color:'#E4C687',borderRadius:7,cursor:'pointer'}}>✕</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                    <input type="text" placeholder="Nombre *" value={novoNombre} onChange={(e) => setNovoNombre(e.target.value)} onFocus={(e) => e.target.select()} required style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    <input type="text" placeholder="Apellidos" value={novoApellidos} onChange={(e) => setNovoApellidos(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    <input type="text" placeholder="Fecha Nacimiento" value={novoNacimiento} onChange={(e) => setNovoNacimiento(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                    <PhoneField value={novoTelefono} onChange={setNovoTelefono} />
                    {novoEmailMode !== 'none' && <input type="email" aria-label="Correo electrónico" placeholder={novoEmailMode==='family'?'Email familiar':'Email propio'} value={novoEmail} onChange={(e) => {setNovoEmail(e.target.value);setNovoTitularId('');}} onFocus={(e) => e.target.select()} required style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />}
                    <input type="text" placeholder="PIN acceso (4 digs)" maxLength={4} value={novoPin} onChange={(e) => setNovoPin(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                  </div>
                  <fieldset style={{border:'1px solid #655039',borderRadius:8,padding:12,margin:0}}>
                    <legend style={{color:'#E4C687',fontSize:13}}>Tipo de contacto</legend>
                    <div style={{display:'grid',gap:8,fontSize:13}}>
                      {([['own','Tiene email propio'],['family','Utiliza el email de un familiar'],['none','No tiene email · ficha interna']] as const).map(([mode,label])=><label key={mode} style={{display:'flex',gap:8,alignItems:'center',cursor:'pointer'}}><input type="radio" name="client-email-mode" checked={novoEmailMode===mode} onChange={()=>{setNovoEmailMode(mode);setNovoEmail('');setNovoTitularId('');setNovoParentesco('');}}/>{label}</label>)}
                    </div>
                    {novoEmailMode==='none' && <p style={{fontSize:12,lineHeight:1.5,color:'#D6CBB8',margin:'10px 0 0'}}>Ficha de uso interno: citas, historial y pasaporte. Sin emails automáticos ni acceso al portal. El correo podrá añadirse posteriormente.</p>}
                  </fieldset>
                  {novoEmailMode==='family' && (
                    <div style={{padding:12,border:'1px solid #C5A059',borderRadius:8,display:'grid',gap:9}}>
                      <strong style={{color:'#E4C687'}}>Correo compartido · vínculo familiar</strong>
                      <span style={{fontSize:12,color:'#E9DCCC'}}>Selecciona la ficha titular y el parentesco. El email del familiar se completará automáticamente.</span>
                      <select aria-label="Titular del correo" value={novoTitularId} onChange={e => {setNovoTitularId(e.target.value);const holder=listaClientes.find(c=>c.serverId===e.target.value);setNovoEmail(holder?.email||'');}}
                        style={{padding:11,background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6}}>
                        <option value="">Selecciona la ficha titular</option>
                        {listaClientes.filter(c => !!c.email && !!c.serverId && !c.emailHolderId && !c.archivedAt).map(c =>
                          <option key={c.serverId} value={c.serverId}>{c.nombre} {c.apellidos} · {c.registroId}</option>)}
                      </select>
                      <select aria-label="Parentesco" value={novoParentesco} onChange={e => setNovoParentesco(e.target.value)}
                        style={{padding:11,background:'#322A25',color:'#FFF8EE',border:'1px solid #C5A059',borderRadius:6}}>
                        <option value="">Selecciona el parentesco</option>
                        {['hijo/a','pareja','padre/madre','abuelo/a','hermano/a','nieto/a','otro familiar'].map(v=><option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  )}
                  <input type="text" placeholder="Diagnóstico capilar o notas" value={novoDiagnostico} onChange={(e) => setNovoDiagnostico(e.target.value)} onFocus={(e) => e.target.select()} style={{ padding: '12px', backgroundColor: '#322A25', border: '1px solid #C5A059', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px' }} />
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>Guardar Cliente</button>
                  </div>
                </form></div>
              </>}
              <div>
                <input type="text" aria-label="Buscar clientes" placeholder="Buscar nombre, teléfono, email o nº de ficha" value={busquedaCliente} onChange={(e) => setBusquedaCliente(e.target.value)} onFocus={(e) => e.target.select()} style={{ width: '100%', maxWidth: 'none', boxSizing: 'border-box', padding: '12px', backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', fontSize: '14px', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {([{ value: 'active', label: 'Activas' }, { value: 'archived', label: 'De baja' }, { value: 'all', label: 'Todas' }] as const).map(option => <button key={option.value} type="button" aria-pressed={clientStatusFilter === option.value} onClick={() => setClientStatusFilter(option.value)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #655039', background: clientStatusFilter === option.value ? '#C49A58' : '#322A25', color: clientStatusFilter === option.value ? '#29231F' : '#FFF8EE', cursor: 'pointer', fontSize: 13 }}>{option.label} · {listaClientes.filter(client => option.value === 'all' || (option.value === 'archived' ? !!client.archivedAt : !client.archivedAt)).length}</button>)}
                <span style={{ color: '#D6CBB8', fontSize: 12, marginLeft: 'auto' }}>{filteredClientRows.length} {filteredClientRows.length === 1 ? 'clienta' : 'clientas'}{busquedaCliente.trim() ? ' encontradas' : ''}</span>
              </div>
              {clientStatusError && <p role="alert" style={{ color: '#F5C7B8', margin: 0 }}>{clientStatusError}</p>}
              {portalBlockError && <p role="alert" style={{color:'#F5C7B8',fontSize:13,margin:0}}>{portalBlockError}</p>}
              <div style={{border:'1px solid #4B4035',borderRadius:10,overflow:'hidden',background:'#322A25'}}>
                <div className="lst-directory-head" aria-hidden="true"><span>Nº ficha</span><span>Cliente</span><span>Estado</span><span>Acceso</span></div>
                {visibleClientRows.map(client => {
                  const expanded = expandedClientId === client.idNum;
                  const fichaNumber = clientDisplayNumber(client);
                  const fullName = [client.nombre,client.apellidos].join(' ');
                  const openButtonId = `client-open-${client.idNum}`;

                  return <article key={client.serverId || client.idNum}
                    style={{background:'#322A25',borderTop:'1px solid #4B4035',overflow:'hidden'}}>
                    {expanded ? <>
                    <div style={{padding:'10px 14px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap',borderBottom:'1px solid #655039'}}>
                      <span style={{fontSize:12,color:client.serverId&&portalBlockedIds.includes(client.serverId)?'#F5C7B8':'#D6CBB8'}}>
                        {portalBlockLoading?'Comprobando acceso…':portalBlockError?'Estado pendiente de verificar':client.serverId&&portalBlockedIds.includes(client.serverId)?'Acceso al portal bloqueado':'Acceso al portal permitido'}
                      </span>
                      <button type="button" disabled={!client.serverId||portalBlockLoading||!!portalBlockError||portalBlockBusy!==null} onClick={()=>void togglePortalBlock(client)}
                        style={{minHeight:40,padding:'8px 12px',borderRadius:8,border:'1px solid #C49A58',color:'#FFF8EE',background:'#3E342C',fontSize:12,cursor:'pointer'}}>
                        {client.serverId&&portalBlockedIds.includes(client.serverId)?'Desbloquear acceso':'Bloquear acceso'}
                      </button>
                    </div>
                    {studioApi.storedRole()==='admin'&&<ReservationPolicyCard client={client} state={reservationPolicyState}/>}
                    <ClientRecordDetail client={client} fichaNumber={fichaNumber}
                      visits={clientVisitSummary(client,appointments,summaryNow)} statusBusy={clientStatusBusy}
                      onClose={() => {
                        setExpandedClientId(null);
                        requestAnimationFrame(() => document.getElementById(openButtonId)?.focus({ preventScroll: true }));
                      }}
                      onBook={() => props.onStartClientAppointment(client)}
                      onEditContact={() => setClientDetailsDraft({ ...client })}
                      onOpenPassport={() => openPassportEditor(client)}
                      onSaveNotes={notes => onSaveClientNotes(client.idNum,notes)}
                      onChangeStatus={() => { void handleClientStatus(client); }}
                      onDelete={() => { void handleDeleteClient(client); }}
                    />
                    </> : <div className="lst-directory-row">
                      <span style={{fontSize:12,color:'#C9A96F',fontVariantNumeric:'tabular-nums'}}>#{fichaNumber}</span>
                      <strong title={fullName} style={{fontSize:13,minWidth:0,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',color:'#FFF8EE'}}>
                        {fullName}{client.emailHolderId && <span title="Email familiar vinculado" style={{color:'#C9A96F',marginLeft:7}}>♧</span>}
                      </strong>
                      <span className="lst-client-status" style={{fontSize:12,whiteSpace:'nowrap',color:client.archivedAt?'#F5C7B8':'#BDE1B8'}}>
                        {client.archivedAt ? 'De baja' : client.serverId&&portalBlockedIds.includes(client.serverId) ? '🔒 Portal' : '● Activa'}
                      </span>
                      <div style={{display:'flex',alignItems:'center',gap:5,minWidth:0}}>
                        <button type="button" id={openButtonId} className="studio-btn-ghost lst-client-action"
                          aria-label={`Ver ficha de ${fullName}`} aria-expanded={false} aria-controls={`client-details-${client.idNum}`}
                          onClick={() => setExpandedClientId(client.idNum)}
                          style={{minHeight:36,padding:'6px 8px',fontSize:12,color:'#E4C687',whiteSpace:'nowrap',flex:'0 0 auto'}}>Ver ficha</button>
                        <button type="button" className="lst-portal-block-button" disabled={!client.serverId||portalBlockLoading||!!portalBlockError||portalBlockBusy!==null}
                          aria-label={`${client.serverId&&portalBlockedIds.includes(client.serverId)?'Desbloquear':'Bloquear'} acceso al portal de ${fullName}`}
                          onClick={()=>void togglePortalBlock(client)}
                          style={{minHeight:36,padding:'6px 7px',borderRadius:7,fontSize:11,whiteSpace:'nowrap',border:'1px solid #B99159',background:'#322A25',color:client.serverId&&portalBlockedIds.includes(client.serverId)?'#BDE1B8':'#F5C7B8',cursor:'pointer',flex:'1 1 auto'}}>
                          {portalBlockBusy===client.serverId?'Guardando…':client.serverId&&portalBlockedIds.includes(client.serverId)?'Permitir':'Bloquear'}
                        </button>
                      </div>
                    </div>}
                  </article>;
                })}
                {!visibleClientRows.length && <p style={{ color: '#D6CBB8', padding: 16 }}>No hay clientes con estos filtros.</p>}
              </div>
              {clientsPageCount > 1 && <nav aria-label="Páginas de clientes" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" className="studio-btn-ghost" disabled={effectiveClientsPage <= 1} onClick={() => { setClientsPage(effectiveClientsPage - 1); setExpandedClientId(null); }}>Anterior</button>
                <span style={{ color: '#D6CBB8', fontSize: 12 }}>Página {effectiveClientsPage} de {clientsPageCount} · 15 por página</span>
                <button type="button" className="studio-btn-ghost" disabled={effectiveClientsPage >= clientsPageCount} onClick={() => { setClientsPage(effectiveClientsPage + 1); setExpandedClientId(null); }}>Siguiente</button>
              </nav>}
            </div>
          )}

          {/* TAB 5: BUZÓN DE DETRACTORES & RESPUESTAS CON IA */}
          {adminTab === 'detractors' && (
            <div className="studio-mailbox-premium" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

              <style>{`

                .studio-review-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,330px),1fr)); gap: 16px; align-items: start; }
                .studio-review-card { padding: 22px !important; border: 1px solid rgba(212, 175, 55, 0.22) !important; border-radius: 14px !important; background: linear-gradient(145deg,#24251f,#181914) !important; box-shadow: 0 8px 24px #0002; gap: 17px !important; }
                .studio-review-card > div:first-child { align-items: baseline !important; flex-wrap: wrap; gap: 8px; }
                .studio-review-card > div:first-child > span:first-child { font-size: 14px !important; font-weight: normal !important; color: #B8972E !important; }
                .studio-review-card > p { background: transparent !important; border: 0 !important; padding: 0 !important; color: #FFF8EE !important; font-style: normal !important; font-size: 13px !important; line-height: 1.8 !important; }
                .studio-mailbox-premium .studio-review-response { border: 0 !important; border-top: 1px solid rgba(212, 175, 55, 0.22) !important; border-radius: 0 !important; background: transparent !important; padding: 12px 0 0 !important; }
                .studio-review-response summary { display: flex; justify-content: space-between; color: #E4C687; list-style: none; font-size: 12px; }
                .studio-review-response summary::-webkit-details-marker { display: none; }
                .studio-review-response[open] summary { margin-bottom: 18px; }
                .studio-review-response textarea { margin: 12px 0; }
                .studio-review-response a { background: #DFE9DF !important; color: #2E7D32 !important; padding: 10px 12px !important; }
                .studio-review-card > div:last-child { justify-content: flex-start !important; margin: 0 !important; }
                .studio-review-card > div:last-child button { border: 0 !important; background: transparent !important; padding: 4px 0 !important; min-height: 32px; color: #D6CBB8 !important; }
                .studio-mailbox-premium { color: #2B2521; }
                .studio-mailbox-premium > div { border-color: #3A312A !important; }
                .studio-mailbox-premium button, .studio-mailbox-premium a { font-size: 12px !important; font-weight: normal !important; letter-spacing: .2px; }
                .studio-mailbox-premium button { min-height: 38px; border-radius: 7px !important; }
                .studio-mailbox-premium button[aria-pressed] { padding: 10px 16px !important; border-color: #3A312A !important; background: #322A25 !important; color: #D6CBB8 !important; }
                .studio-mailbox-premium button[aria-pressed=true] { background: #322A25 !important; border-color: #B8972E !important; color: #B8972E !important; }
                .studio-mailbox-premium details { background: #322A25; border-color: #3A312A !important; }
                .studio-mailbox-premium summary { font-size: 13px; padding: 2px; }
                .studio-mailbox-premium textarea { box-sizing: border-box; width: 100%; min-height: 88px; padding: 13px !important; font-size: 13px !important; line-height: 1.6; background: #322A25 !important; border-color: #3A312A !important; border-radius: 8px !important; }
                .studio-mailbox-premium textarea:focus { outline: 1px solid #a68f59; }
                .studio-mailbox-premium p { line-height: 1.7; }
              `}</style>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ color: '#E4C687', fontSize: '23px', fontWeight: 'normal', fontFamily: "'Royal Hefana', 'Cormorant Garamond', 'Playfair Display', Georgia, serif", letterSpacing: '0.05em', margin: '0 0 4px 0' }}>Opiniones de clientes</h3>
                  <p style={{ color: '#D6CBB8', fontSize: '11px', margin: 0 }}>Lee las opiniones y atiende las pendientes.</p>
                </div>
                <a href={bizConfig.googleReviewUrl} target="_blank" rel="noreferrer" style={{ backgroundColor: '#322A25', border: '1px solid #B98A3E', color: '#FFF8EE', padding: '8px 14px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Abrir reseñas de Google ↗
                </a>
              </div>
              <NpsSummary period={npsPeriod} onPeriodChange={setNpsPeriod}/>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {([['pending', 'Pendientes'], ['all', 'Todas'], ['resolved', 'Resueltas']] as const).map(([filter, label]) => <button type="button" key={filter} aria-pressed={mailboxFilter === filter} onClick={() => setMailboxFilter(filter)} style={{ background: mailboxFilter === filter ? '#C49A58' : '#322A25', color: mailboxFilter === filter ? '#29231F' : '#E4C687', border: '1px solid #3A312A', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer' }}>{label} · {feedbackList.filter(item => feedbackInPeriod(item,npsPeriod)&&(filter === 'all' || (filter === 'resolved' ? !!item.resolvedAt : !item.resolvedAt))).length}</button>)}
              </div>
              <details style={{ border: '1px solid #3A312A', padding: '16px', borderRadius: '10px', color: '#D6CBB8' }}>
                <summary style={{ cursor: 'pointer', color: '#E4C687' }}>Solicitar opinión · Visitas realizadas</summary>
                <p style={{ fontSize: '12px' }}>Abre el mensaje y envíalo desde WhatsApp. Abrirlo no confirma que se haya enviado.</p>
                {appointments.filter(item => !!item.completedAt && item.lifecycleStatus !== 'cancelled' && item.lifecycleStatus !== 'no_show').map(item => <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '12px 0', borderTop: '1px solid #3A312A', fontSize: '13px' }}><span>{item.clientName} · {item.dateKey}</span>{phoneDigits(item.phone) ? <a target="_blank" rel="noreferrer" href={`https://wa.me/${phoneDigits(item.phone)}?text=${encodeURIComponent(`Hola ${item.clientName.split(' ')[0]}, gracias por tu visita a ${bizConfig.name}. Nos gustaría saber cómo ha sido tu experiencia. Puedes valorarla del 0 al 10 en tu portal: https://lstudioana.es/?opinion=1. Gracias por ayudarnos a cuidar cada detalle. Ana.`)}`} style={{ color: '#E4C687' }}>Preparar invitación NPS por WhatsApp ↗</a> : <span>Sin teléfono registrado</span>}</div>)}
                {!appointments.some(item => !!item.completedAt) && <p style={{ fontSize: '13px' }}>Marca una cita como realizada para verla aquí.</p>}
              </details>
              {mailboxError && <p role="alert" style={{ color: '#F5C7B8', fontSize: 13 }}>{mailboxError}</p>}
              <details style={{padding:'10px 0'}}><summary style={{cursor:'pointer',color:'#E4C687',fontSize:14}}>Filtrar por puntuación{feedbackRatingFilter!=='all'?' · Filtro activo':''}</summary><div style={{marginTop:12}}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{([{ id: 'all', label: 'Todas' }, { id: 'detractor', label: 'Detractores · 0–6' }, { id: 'passive', label: 'Pasivos · 7–8' }, { id: 'promoter', label: 'Promotores · 9–10' }, { id: 'legacy', label: 'Histórico sin NPS' }] as const).map(tab => <button type="button" key={tab.id} aria-pressed={feedbackRatingFilter === tab.id} onClick={() => setFeedbackRatingFilter(tab.id)} style={{ padding: '10px 14px', border: '1px solid #C5A059', borderRadius: 8, background: feedbackRatingFilter === tab.id ? '#C49A58' : '#322A25', color: feedbackRatingFilter === tab.id ? '#221D19' : '#FFF8EE', cursor: 'pointer', fontSize: 12 }}>{tab.label}</button>)}</div>
              </div></details>
              <div className="studio-review-grid">
                {feedbackList.filter(f => feedbackInPeriod(f,npsPeriod) && (feedbackRatingFilter === 'all' || feedbackGroup(f)===feedbackRatingFilter) && (mailboxFilter === 'all' || (mailboxFilter === 'resolved' ? !!f.resolvedAt : !f.resolvedAt))).length === 0 ? (
                  <div style={{ backgroundColor: '#322A25', padding: '20px', borderRadius: '8px', textAlign: 'center', color: '#D6CBB8', fontSize: '12px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
                    No hay opiniones en esta vista.
                  </div>
                ) : (
                  feedbackList.filter(f => feedbackInPeriod(f,npsPeriod) && (feedbackRatingFilter === 'all' || feedbackGroup(f)===feedbackRatingFilter) && (mailboxFilter === 'all' || (mailboxFilter === 'resolved' ? !!f.resolvedAt : !f.resolvedAt))).map((fb) => {
                    const currentReply = detractorReplies[fb.id] || "";
                    return (
                      <div className="studio-review-card" key={fb.id} style={{ backgroundColor: '#322A25', border: '1px solid #463B32', borderRadius: '10px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#E4C687', fontWeight: 'bold', fontSize: '12px' }}>{fb.rating}{fb.ratingScale===10?'/10':fb.ratingScale===5?'/5':''} · {feedbackGroupLabel(fb)} · {fb.clientName.replace(/\s*\(PIN\s+[^)]*\)/gi, '')}</span>
                          <span style={{ color: '#D6CBB8', fontSize: '10px' }}>{fb.date}</span>
                        </div>
                        <small style={{ color: '#D6CBB8', fontSize: 11 }}>{fb.serverStored ? 'Guardada en el servidor' : 'Histórico local · solo en este navegador'}</small>
                        <p style={{ color: '#FFF8EE', fontSize: '12px', margin: 0, fontStyle: 'italic', backgroundColor: '#322A25', padding: '10px', borderRadius: '6px', borderLeft: '2px solid #a68f59' }}>
                          "{fb.comment}"
                        </p>
                        <details className="studio-review-response" style={{ backgroundColor: '#322A25', border: '1px solid #C5A059', borderRadius: '8px', padding: '12px', display: 'block' }}>
                          <summary>Responder a la persona <span>＋</span></summary><p style={{ color: '#D6CBB8', fontSize: 11 }}>Plantilla editable. No hay IA conectada. Revisa la respuesta antes de enviarla.</p>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#FFF8EE', fontSize: '11px', fontWeight: 'bold' }}>Respuesta para la persona</span>
                            <button type="button" onClick={() => {
                              const generated = `Hola ${fb.clientName.split(" ")[0]}, gracias por compartir tu experiencia en ${bizConfig.name}. Hemos leído tu comentario y nos gustaría hablar contigo para dar seguimiento a tu visita. Ana.`;
                              setDetractorReplies(prev => ({ ...prev, [fb.id]: generated }));
                            }} style={{ backgroundColor: 'transparent', border: '1px solid #B98A3E', color: '#E4C687', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
                              Preparar plantilla
                            </button>
                          </div>
                          <textarea value={currentReply} onChange={(e) => setDetractorReplies(prev => ({ ...prev, [fb.id]: e.target.value }))} rows={3} placeholder="Escribe tu respuesta personalizada..." style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#FFF8EE', borderRadius: '6px', padding: '8px', fontSize: '11px', resize: 'vertical' }} />
                          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <a href={`https://wa.me/?text=${encodeURIComponent(currentReply)}`} target="_blank" rel="noreferrer" style={{ backgroundColor: '#25D366', color: '#FFF8EE', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              Abrir WhatsApp
                            </a>
                            <button type="button" onClick={() => {
                              navigator.clipboard.writeText(currentReply);
                              alert('¡Respuesta copiada al portapapeles!');
                            }} style={{ background: 'linear-gradient(135deg, #8F6D24 0%, #B3823B 100%)', color: '#29231F', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>
                              Copiar Respuesta
                            </button>
                          </div>
                        </details>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }}>
                          <button type="button" disabled={feedbackStatusBusy !== null} onClick={() => void handleFeedbackResolution(fb)} style={{ backgroundColor: '#322A25', border: '1px solid rgba(212, 175, 55, 0.25)', color: '#D6CBB8', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer' }}>
                            {feedbackStatusBusy === fb.id ? 'Guardando…' : fb.resolvedAt ? 'Reabrir opinión' : 'Marcar como resuelta'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {adminTab === 'crm' && <React.Suspense fallback={<p role="status" style={{padding:24,color:'#E4C687'}}>Cargando el CRM…</p>}><LazyCrmView onOpportunityClient={client=>{setClientStatusFilter('active');setBusquedaCliente(client.registroId || `${client.nombre} ${client.apellidos}`.trim());setClientsPage(1);setExpandedClientId(client.idNum);setAdminTab('clients');}} onOpportunityDay={day=>{const d=new Date(day+'T12:00:00');setFechaSeleccionada(d);setMesNavegacion(new Date(d.getFullYear(),d.getMonth(),1));setAgendaViewMode('day');setAdminTab('agenda');}} appointments={appointments} bookingName={bookingName} bizConfig={bizConfig} crmView={crmView} dashboardEnd={dashboardEnd} dashboardStart={dashboardStart} formatDateKey={formatDateKey} isActiveAppointment={isActiveAppointment} isDateBlockedByHoliday={isDateBlockedByHoliday} listaClientes={listaClientes} lostDemandsList={lostDemandsList} setAdminTab={setAdminTab} setAgendaSidePanel={setAgendaSidePanel} setClientStatusFilter={setClientStatusFilter} setCrmView={setCrmView} setDashboardEnd={setDashboardEnd} setDashboardStart={setDashboardStart} setPendingPanelFilter={setPendingPanelFilter} timeBlocks={timeBlocks} trafficEvents={trafficEvents} workingRanges={workingRanges} /></React.Suspense>}
          {adminTab === 'crm' && OptionalAppUsageStats && <OptionalAppUsageStats />}

          {adminTab === 'demands' && <React.Suspense fallback={<p role="status" style={{padding:24,color:'#E4C687'}}>Cargando la demanda…</p>}><LazyLostDemandBoard /></React.Suspense>}

          </>}
          </main>
        </div>);
}

// lst-client-list-v1

// lst-catalog-layout-v1

// lst-settings-layout-v1

// lst-prices-portal-v1

// lst-employees-cards-v1

// lst-weekly-hours-installed-v1

// lst-compact-closures-v1

// lst-bizum-catalog-only-v1

// lst-booking-links-compact-v1

// lst-timeclock-compact-v1

// lst-notices-compact-v1

// lst-security-compact-v1

// lst-opinions-installed-v1

// lst-crm-client-access-v1

// lst-lost-demand-v1

// lst-shop-separate-tab-v1
