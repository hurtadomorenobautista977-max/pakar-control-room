import {useEffect,useState} from 'react';
import {ChevronLeft,PhoneCall} from 'lucide-react';
import {supabase} from './client';
import {ReportPanels} from './report-panels';

type Feed={source:string;successful_at:string;payload:{rows:(string|number|null)[][]}|null};
export function Overview({open}:{open:(source:string)=>void}){
  const [feed,setFeed]=useState<Feed|null>(null);
  const [message,setMessage]=useState('در حال دریافت گزارش‌ها…');
  useEffect(()=>{
    let active=true;
    async function read(){
      const {data,error}=await supabase.from('sheet_monitor_latest')
        .select('source,successful_at,payload').eq('source','cpl-visits').maybeSingle();
      if(!active)return;
      if(error){setMessage('دریافت گزارش‌ها ممکن نشد.');return;}
      setFeed(data);setMessage('');
    }
    void read();
    window.addEventListener('focus',read);
    return ()=>{active=false;window.removeEventListener('focus',read)};
  },[]);
  return <section className="overview-reports" aria-label="عملکرد پاکار">
    {message&&<p role="status">{message}</p>}
    {feed?.payload && <section><header><div><h2><PhoneCall size={19}/> تماس‌های ویزیت</h2>
        <small>آخرین دریافت · {new Date(feed.successful_at).toLocaleDateString('fa-IR',{timeZone:'Asia/Tehran'})}</small></div>
        <button className="text-button" onClick={()=>open('cpl-visits')}>گزارش کامل <ChevronLeft size={15}/></button></header>
        <ReportPanels source="cpl-visits" rows={feed.payload.rows}/></section>}
  </section>
}
