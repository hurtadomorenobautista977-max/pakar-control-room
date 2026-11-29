import definitions from './okr-definitions.json';
type Row = (string | number | null)[];
import {formatNumber as format} from './number';
const colors = ['#008f87','#40565e','#e4a12d','#c65d60'];

export function ReportPanels({source,rows,table=false}:{source:string;rows:Row[];table?:boolean}) {
  if(!rows.length) return null;
  if(source==='cpl-q3') {
    const groups = new Map<string, Row[]>();
    const metadata: Record<string,{objective:string;formula:string}> = definitions;
    for (const row of rows) {
      const title = metadata[String(row[0])]?.objective ?? 'سایر اهداف';
      if (!groups.has(title)) groups.set(title, []);
      groups.get(title)!.push(row);
    }
    function value(cell: Row[number]) {
      if (cell == null || cell === '') return '—';
      const raw = String(cell);
      const n = Number(raw.replace(/%$/, ''));
      return Number.isFinite(n) ? format(n) + (raw.endsWith('%') ? '٪' : '') : raw;
    }
    if (table) return <div className="q3-scroll" tabIndex={0} role="region" aria-label="جدول نتایج کلیدی فصل سوم">
      <table className="q3-table">
        <thead><tr>{['کد','نتیجه کلیدی و روش محاسبه','خط پایه','مقدار فعلی','هدف فصل','پیشرفت'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        {Array.from(groups, ([objective, items]) => <tbody key={objective}>
          <tr><th className="q3-objective" scope="rowgroup" colSpan={6}>{objective}</th></tr>
          {items.map(row => <tr key={String(row[0])+row[1]}>
            <td><bdi dir="ltr">{row[0]}</bdi></td>
            <th scope="row">{row[1]}<small>روش محاسبه · {metadata[String(row[0])]?.formula ?? 'در منبع ثبت نشده است'}</small></th>
            {[2,4,3,5].map(index => <td key={index}><bdi>{value(row[index])}</bdi></td>)}
          </tr>)}
        </tbody>)}
      </table>
    </div>;
    return <>{Array.from(groups, ([objective, items]) => <section key={objective} className="objective">
      <h3>{objective}</h3><div className="okr-tiles">{items.map(row => {
        const progress = parseFloat(String(row[5]));
        return <article key={String(row[0])+row[1]}>
          <small dir="ltr">{row[0]}</small><h3>{row[1]}</h3>
          <strong>{value(row[4])}</strong><span>خط پایه {value(row[2])} · هدف فصل {value(row[3])}</span>
          {Number.isFinite(progress) && <><div className="okr-track"><i style={{width:Math.min(100,Math.max(0,progress))+'%'}}/></div><small>پیشرفت · {value(row[5])}</small></>}
          <small className="kr-formula">روش محاسبه · {metadata[String(row[0])]?.formula ?? 'در منبع ثبت نشده است'}</small>
        </article>
      })}</div></section>)}</>;

  }
  if(source!=='cpl-visits') return null;
  const labels=['موفق','ناموفق','اشغال','شماره اشتباه'];
  const counts=labels.map((_,i)=>rows.reduce((n,r)=>n+Number(r[i+3]||0),0));
  const total=counts.reduce((a,b)=>a+b,0);
  if(!total) return null;
  let end=0;
  const stops=counts.map((v,i)=>{const start=end;end+=v/total*100;return colors[i]+' '+start+'% '+end+'%'}).join(',');
  const days=new Map<string,number>();
  rows.forEach(r=>{const date=String(r[0]||'');if(date)days.set(date,(days.get(date)||0)+Number(r[2]||0))});
  const recent=[...days].sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
  const peak=Math.max(1,...recent.map(([,n])=>n));
  return <div className="visit-visuals"><article><h3>نتیجه تماس‌های ویزیت</h3><div className="visit-mix">
    <div className="visit-ring" style={{background:'conic-gradient('+stops+')'}}><b>{format(total)}<small>تماس</small></b></div>
    <ul>{labels.map((label,i)=><li key={label}><i style={{background:colors[i]}}/>{label}<b>{format(counts[i])}</b></li>)}</ul></div></article>
    <article><h3>حجم تماس در ۷ روز اخیر دارای ثبت</h3>{recent.map(([d,n])=><div className="day-bar" key={d}><time dir="ltr">{d}</time><div><i style={{width:n/peak*100+'%'}}/></div><b>{format(n)}</b></div>)}</article></div>
}
