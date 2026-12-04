// 360studio: indicadores de caja, no margen de beneficio.
export type CashPeriodTotals = {clientCount:number; salesCount:number; salesCents:number; refundCount:number; refundCents:number};
type Visit = {dateKey:string;time:string;durationMinutes?:number;completedAt?:string};
export function calculateCashIndicators(current:CashPeriodTotals, visits:Visit[]) {
 const values=[current.salesCount,current.salesCents,current.refundCount,current.refundCents];
 if(!values.every(v=>Number.isSafeInteger(v)&&v>=0))return null;
 const days=new Map<string,Set<number>>();
 let unknown=0;
 for(const a of visits){
  if(!a.completedAt)continue;
  const match=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(a.time);
  const duration=a.durationMinutes;
  if(!match||typeof duration!=='number'||!Number.isInteger(duration)||duration<=0||duration>1440){unknown++;continue;}
  const start=Number(match[1])*60+Number(match[2]);
  if(start+duration>1440){unknown++;continue;}
  const used=days.get(a.dateKey)||new Set<number>();
  for(let m=start;m<start+duration;m++)used.add(m);
  days.set(a.dateKey,used);
 }
 const minutes=[...days.values()].reduce((sum,d)=>sum+d.size,0);
 const netCents=current.salesCents-current.refundCents;
 return {netCents,minutes,unknown,ticketCents:current.salesCount?current.salesCents/current.salesCount:null,
  perHourCents:minutes>0&&unknown===0?netCents*60/minutes:null};
}
