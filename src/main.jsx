import React, {useEffect, useMemo, useRef, useState} from 'react';
import { createRoot } from 'react-dom/client';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import './style.css';

const A='/assets/';
const trCarriers = {
  trendyol:{name:'TRENDYOL', logo:'trendyol logo.jpg', prefix:'73300321', len:17, tpl:6, defaultSender:'TRENDYOL'},
  hepsijet:{name:'HEPSİJET', logo:'Hepsijet(3).png', prefix:'6270', len:15, tpl:4, hideLabelTitle:true, defaultSender:'Hepsiburada'},
  aras:{name:'ARAS KARGO', logo:'Aras-Kargo(3).jpg', prefix:'72600321', len:17, tpl:1, defaultSender:'Trendyol'},
  yurtici:{name:'YURTİÇİ KARGO', logo:'Yurtici Kargo(3).webp', prefix:'72500321', len:17, tpl:7, defaultSender:'Trendyol'},
  dhltr:{name:'DHL eCommerce', logo:'DHL(3).png', prefix:'72800321', len:17, tpl:2, defaultSender:'Trendyol'},
  mng:{name:'MNG KARGO', logo:'MNG Kargo logo.png', prefix:'72900321', len:17, tpl:2, defaultSender:'Trendyol'},
  surat:{name:'SÜRAT KARGO', logo:'Sürat Kargo(3).jpg', prefix:'72700321', len:17, tpl:5, defaultSender:'Trendyol'},
  kolay:{name:'KOLAY GELSİN', logo:'Kolay gelsin(3).png', prefix:'88800', len:17, tpl:3, defaultSender:'Trendyol'},
  bovo:{name:'BOVO KARGO', logo:'bovo(3).jfif', prefix:'BV009', len:15, tpl:3, defaultSender:'Trendyol'},
  birgunde:{name:'BİRGÜNDE KARGO', logo:'Birgundekargo(3).jpeg', prefix:'BK00', len:15, tpl:2, defaultSender:'Trendyol'},
  ups:{name:'UPS', logo:'UPS(3).png', prefix:'UP00120', len:15, tpl:3, defaultSender:'Trendyol'},
  sendeo:{name:'SENDEO KARGO', logo:'Sendeo(3).png', prefix:'SN00', len:15, tpl:1, defaultSender:'Trendyol'},
  ptt:{name:'PTT', logo:'PTT(3).jpg', prefix:'73400321', len:17, tpl:4, hideLabelTitle:true, defaultSender:'PTT AVM'},
  geliver:{name:'GELİVER KARGO', logo:'Geliver(3).png', prefix:'GV00', len:15, tpl:4, defaultSender:'Trendyol'},
  cargox:{name:'CARGO X', logo:'cargo-x.png', prefix:'CX', len:15, tpl:8, defaultSender:'Trendyol'},
  flyex:{name:'FLYEX', logo:'flyex.png', prefix:'FLX', len:15, tpl:9, defaultSender:'Trendyol'}
};
const usCarriers = {
  dhl:{name:'DHL', logo:'DHL(3).png', prefix:'JD', len:18, tpl:'us1', defaultSender:'Amazon'},
  ups:{name:'UPS', logo:'UPS(3).png', prefix:'1Z', len:18, tpl:'us2', defaultSender:'Amazon'},
  fedex:{name:'FEDEX', logo:null, prefix:'96', len:15, tpl:'us3', defaultSender:'Amazon'},
  usps:{name:'USPS', logo:null, prefix:'94', len:22, tpl:'us4', defaultSender:'Amazon'}
};
const trAddresses=[
 'Beşyol mh. Eski Londra Asfaltı blv. 16/1, Küçükçekmece, İstanbul.',
 'Hadımköy Yassıören Mah., PTTAVM Binası, Dolunay Sok., No: 28/2, Arnavutköy, İstanbul.',
 'Redakte et'
];
const usAddresses=[
 'Hadımköy Yassıören Mah., PTTAVM Binası, Dolunay Sok., No: 28/2',
 'Edit manually'
];
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.toISOString().slice(0,10)};
function rnd(n){let s=''; for(let i=0;i<n;i++) s+=Math.floor(Math.random()*10); return s}
function nextTrack(c){const key='usedTracks_v3'; const used=JSON.parse(localStorage.getItem(key)||'[]'); let t=''; let tries=0; do{ const rest=c.len-c.prefix.length; t=c.prefix + rnd(Math.max(0,rest)); tries++; }while(used.includes(t)&&tries<1000); used.push(t); localStorage.setItem(key, JSON.stringify(used.slice(-5000))); return t;}
function niceDate(v, locale='tr-TR'){const d=new Date((v||yesterday())+'T12:00:00'); return d.toLocaleDateString(locale);}
function Barcode({value, className='', height=48, width=1.85, fit=false, fontSize=13}){ const ref=useRef(null); useEffect(()=>{const svg=ref.current; if(!svg) return; JsBarcode(svg, value, {format:'CODE128', displayValue:true, fontSize, height, width, margin:0, marginLeft:10*width, marginRight:10*width, background:'#fff',lineColor:'#000',textMargin:3}); const w=parseFloat(svg.getAttribute('width')),h=parseFloat(svg.getAttribute('height')); svg.setAttribute('viewBox',`0 0 ${w} ${h}`); svg.setAttribute('preserveAspectRatio',fit?'xMidYMid meet':'none'); svg.setAttribute('shape-rendering','crispEdges');},[value,height,width,fit,fontSize]); return <svg className={'barcode '+className} ref={ref}/> }
function QR({value,quiet=false}){ const [src,setSrc]=useState(''); useEffect(()=>{QRCode.toDataURL(value,{margin:quiet?4:0,width:quiet?240:112,errorCorrectionLevel:'M'}).then(setSrc)},[value,quiet]); return <img className="qr" src={src}/> }
function Logo({c, big=false}){return c.logo?<img className={big?'logo big':'logo'} src={A+c.logo}/>:<div className="noLogo"/>}
function App(){
 const [region,setRegion]=useState('TR');
 const carriers=region==='TR'?trCarriers:usCarriers;
 const [carrier,setCarrier]=useState('trendyol');
 const activeCarrierKey=carriers[carrier]?carrier:Object.keys(carriers)[0];
 const c=carriers[activeCarrierKey];
 useEffect(()=>{
  const first=Object.keys(region==='TR'?trCarriers:usCarriers)[0];
  setCarrier(first);
  setForm(f=>({...f,addressChoice:'0',manualAddress:'',district:region==='TR'?f.district:''}));
 },[region]);
 const [form,setForm]=useState({sender:'', pttSender:'PTT AVM', recipient:'', customer:'', addressChoice:'0', manualAddress:'', date:'', kg:'', district:'', products:'', cargoTrack:'', flyexTrack:''});
 const [track,setTrack]=useState(()=>nextTrack(trCarriers.trendyol));
 useEffect(()=>{if(c) setTrack(nextTrack(c))},[activeCarrierKey,region]);
 const data=useMemo(()=>{
  const isPtt=region==='TR'&&activeCarrierKey==='ptt'; const sender=(isPtt?form.pttSender:form.sender).trim()||c.defaultSender; const recipient=form.recipient.trim();
  const addrs=region==='TR'?trAddresses:usAddresses; let addr=form.addressChoice==='2'||(region==='US'&&form.addressChoice==='1')?form.manualAddress:addrs[Number(form.addressChoice)];
  const address=((form.customer.trim()?form.customer.trim()+' ':'')+(addr||'')).trim();
  return {sender, recipient, address, date:form.date||yesterday(), kg:form.kg||'1', district:(form.district||'KÜÇÜKÇEKMECE').toUpperCase(), products:form.products, cargoXIssued:c.tpl===8&&Boolean(form.cargoTrack), flyexIssued:c.tpl===9&&Boolean(form.flyexTrack), track:c.tpl===8&&form.cargoTrack?form.cargoTrack:c.tpl===9&&form.flyexTrack?form.flyexTrack:track};
 },[form,c,region,track,activeCarrierKey]);
 const update=(k,v)=>setForm({...form,[k]:v});
 const labelRef=useRef(null);
 async function exportPdf(){const node=labelRef.current; const label=node.querySelector('.label').getBoundingClientRect(); const sx=100/label.width,sy=100/label.height; const barcodes=[...node.querySelectorAll('svg.barcode')].map(svg=>{const bars=[...svg.querySelectorAll('g rect')].map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0); const text=svg.querySelector('text'); let caption=null;if(text){const matrix=text.getScreenCTM();const point=new DOMPoint(parseFloat(text.getAttribute('x')||0),parseFloat(text.getAttribute('y')||0)).matrixTransform(matrix);caption={value:text.textContent,x:(point.x-label.left)*sx,y:(point.y-label.top)*sy,size:parseFloat(getComputedStyle(text).fontSize)*Math.hypot(matrix.c,matrix.d)*sy*72/25.4};} return {bars,caption};}); const canvas=await html2canvas(node,{scale:3,backgroundColor:'#fff',onclone:doc=>{doc.querySelectorAll('svg.barcode').forEach(svg=>{svg.style.visibility='hidden'});}}); const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:[100,100]}); pdf.addImage(canvas.toDataURL('image/png'),'PNG',0,0,100,100); pdf.setFillColor(0,0,0);pdf.setTextColor(0,0,0);pdf.setFont('courier','normal');for(const {bars,caption} of barcodes){for(const bar of bars)pdf.rect((bar.left-label.left)*sx,(bar.top-label.top)*sy,bar.width*sx,bar.height*sy,'F');if(caption){pdf.setFontSize(caption.size);pdf.text(caption.value,caption.x,caption.y,{align:'center'});}}pdf.save(`${c.name}-${data.track}.pdf`)}
 return <>
  <div className="app"><aside className="panel">
   <h1>Kargo Etiketi Pro</h1><p className="muted">10×10 termal etiket, oxunaqlı barkod və QR generatoru.</p>
   <div className="seg"><button className={region==='TR'?'on':''} onClick={()=>setRegion('TR')}>Türkiye</button><button className={region==='US'?'on':''} onClick={()=>setRegion('US')}>America</button></div>
   <label>{region==='TR'?'Kargo şirketi':'Carrier'}<select value={activeCarrierKey} onChange={e=>{const key=e.target.value;if(region==='TR'&&key==='ptt')setForm(f=>({...f,pttSender:'PTT AVM'}));setCarrier(key)}}>{Object.entries(carriers).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></label>
   {(c.tpl===8||c.tpl===9)&&<label>Takip numarası <small>(isteğe bağlı, boşsa dahili referans)</small><input value={c.tpl===9?form.flyexTrack:form.cargoTrack} onChange={e=>update(c.tpl===9?'flyexTrack':'cargoTrack',e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,20))} placeholder="Kargo firmasının takip numarası" maxLength={20}/></label>}
   <label>{region==='TR'?'Gönderici':'Sender'}<input value={region==='TR'&&activeCarrierKey==='ptt'?form.pttSender:form.sender} onChange={e=>update(region==='TR'&&activeCarrierKey==='ptt'?'pttSender':'sender',e.target.value)} placeholder={c.defaultSender}/></label>
   <label>{region==='TR'?'Alıcı adı *':'Recipient *'}<input required value={form.recipient} onChange={e=>update('recipient',e.target.value)} placeholder={region==='TR'?'Alıcı adı soyadı':'Recipient name'}/></label>
   <label>{region==='TR'?'Müşteri kodu':'Customer code'}<input value={form.customer} onChange={e=>update('customer',e.target.value)} placeholder="FLX123456"/></label>
   <label>{region==='TR'?'Alıcı adresi':'Address'}<select value={form.addressChoice} onChange={e=>update('addressChoice',e.target.value)}>{(region==='TR'?trAddresses:usAddresses).map((a,i)=><option value={i} key={a}>{a}</option>)}</select></label>
   {((region==='TR'&&form.addressChoice==='2')||(region==='US'&&form.addressChoice==='1'))&&<label>{region==='TR'?'Manuel adres':'Manual address'}<textarea value={form.manualAddress} onChange={e=>update('manualAddress',e.target.value)}/></label>}
   <div className="grid2"><label>{region==='TR'?'Tarih':'Date'}<input type="date" value={form.date} onChange={e=>update('date',e.target.value)}/></label><label>{region==='TR'?'Kg/Desi':'Weight (lb)'}<input value={form.kg} onChange={e=>update('kg',e.target.value)} placeholder="1"/></label></div>
   <label>{region==='TR'?'Mahalle':'Area'}<input value={form.district} onChange={e=>update('district',e.target.value)} placeholder="KÜÇÜKÇEKMECE"/></label>
   {region==='TR'&&<label>Ürünler <small>(kısa ürün notu aynı etiketin altında görünür)</small><textarea rows="4" value={form.products} onChange={e=>update('products',e.target.value)} placeholder="1. Ürün adı / adet / renk..."/></label>}
   <div className="actions"><button onClick={()=>{if(c.tpl===8||c.tpl===9)setForm(f=>({...f,[c.tpl===9?'flyexTrack':'cargoTrack']:''}));setTrack(nextTrack(c))}}>{region==='TR'?'Yeni takip kodu':'New tracking'}</button><button onClick={()=>window.print()}>{region==='TR'?'Print et':'Print'}</button><button onClick={exportPdf}>PDF</button></div>
  </aside><main className="preview"><div ref={labelRef}><Label region={region} c={c} d={data}/></div></main></div>
 </>
}
function Row({title,children}){return <div className="row"><b>{title}</b><span>{children}</span></div>}
function Label({region,c,d}){ if(region==='US') return <USLabel c={c} d={d}/>; const props={c,d}; return <div className={`label t${c.tpl}`}>{c.tpl===1&&<T1 {...props}/>} {c.tpl===2&&<T2 {...props}/>} {c.tpl===3&&<T3 {...props}/>} {c.tpl===4&&<T4 {...props}/>} {c.tpl===5&&<T5 {...props}/>} {c.tpl===6&&<T6 {...props}/>} {c.tpl===7&&<T7 {...props}/>} {c.tpl===8&&<T8 {...props}/>} {c.tpl===9&&<T9 {...props}/>}</div>}
function T1({c,d}){return <><header><Logo c={c}/><div><h2>{c.name}</h2><p>{niceDate(d.date)} / PAKET / Kg: {d.kg}</p></div></header><div className="box slim"><Row title="GÖND.">{d.sender}</Row><Row title="ALICI">{d.recipient}<br/>{d.address}</Row></div><Barcode value={d.track} className="wideBar megaBar" height={76} width={1.45}/><div className="codeLine">{d.track}</div><div className="district">{d.district}</div></>}
function T2({c,d}){return <><header><Logo c={c}/><div><h2>{c.name}</h2><p>{niceDate(d.date)} / Kg: {d.kg}</p></div></header><div className="box"><Row title="GÖNDEREN">{d.sender}</Row><Row title="ALICI">{d.recipient}<br/>{d.address}</Row></div><Barcode value={d.track} className="wideBar megaBar" height={76} width={1.45}/><div className="district small">{d.district}</div><QR value={d.track}/></>}
function T3({c,d}){return <><Barcode value={d.track} className="topBar" height={34}/><header><Logo c={c}/><h2>{c.name}</h2></header><div className="box tall"><Row title="GÖNDEREN">{d.sender}</Row><Row title="ALICI">{d.recipient}<br/>{d.address}</Row></div><div className="info"><QR value={d.track}/><div><b>TAKİP NO:</b> {d.track}<br/><b>TARİH:</b> {niceDate(d.date)}<br/><b>KG/DS:</b> {d.kg}</div></div><div className="district">{d.district}</div></>}
function T4({c,d}){return <><header><Logo c={c}/><div><h2>{c.name}</h2>{!c.hideLabelTitle&&<p>KARGO ETİKETİ</p>}</div></header><div className="box"><Row title="GÖNDERİCİ">{d.sender}</Row><Row title="ALICI">{d.recipient}<br/>{d.address}</Row></div><Barcode value={d.track} className="wideBar megaBar" height={78} width={1.45}/><div className="district">{d.district}</div><div className="foot">{niceDate(d.date)} • Kg/Desi: {d.kg}</div></>}
function T5({c,d}){return <><header className="center"><Logo c={c} big/><h2>{c.name}</h2></header><div className="twobox"><div><b>Gönderici</b><p>{d.sender}</p></div><div><b>Alıcı</b><p>{d.recipient}<br/>{d.address}</p></div></div><Barcode value={d.track} height={68}/><div className="codeLine spaced">{d.track}</div><div className="district small">{d.district}</div></>}
function T6({c,d}){return <><div className="marketHead">Kargo şirketinin dikkatine, bu bir trendyol.com gönderisidir.</div><Logo c={c} big/><div className="trendyGrid"><div className="card"><h3>Alıcı Bilgileri</h3><p><b>Ad Soyad</b>: {d.recipient}</p><p><b>Adres</b>: {d.address}</p></div><div className="card barkodCard"><h3>Kargo Barkodu</h3><Barcode value={d.track} height={100} width={2} fontSize={20} fit/></div></div>{d.products.trim()&&<div className="inlineProducts"><b>Ürün Bilgileri</b>{d.products.split('\n').filter(Boolean).slice(0,3).map((p,i)=><p key={i}>{i+1}. {p}</p>)}</div>}<div className="district trendyDistrict">{d.district}</div><div className="foot">Sipariş No: {rnd(10)} • Kg/Desi: {d.kg} • {niceDate(d.date)}</div></>}
function T7({c,d}){return <><header><Logo c={c}/><div><h2>{c.name}</h2><p>{niceDate(d.date)} / STANDART</p></div></header><div className="box"><Row title="GÖN.">{d.sender}</Row><Row title="ALICI">{d.recipient}<br/>{d.address}</Row></div><Barcode value={d.track} className="wideBar megaBar" height={78} width={1.45}/><div className="district">{d.district}</div></>}
function T8({c,d}){return <>
 <div className="cxHeader"><div className="cxLogoWrap"><img src={A+c.logo} alt="CARGO X"/></div><QR value={d.track} quiet/></div>
 <div className="cxPriority">ÖNCELİKLİ GÖNDERİ</div>
 <div className="cxGrid">
  <div className="cxCell cxParty"><b>GÖNDERİCİ:</b><strong>{d.sender}</strong></div>
  <div className="cxCell cxParty"><b>ALICI:</b><strong>{d.recipient||'—'}</strong><span>{d.address}</span></div>
  <div className="cxCell"><strong>Türkiye İçi Gönderim</strong></div>
  <div className="cxCell"><b>MAHALLE:</b><strong>{d.district}</strong></div>
  <div className="cxCell"><b>GÖNDERİM TARİHİ:</b><strong>{niceDate(d.date)}</strong></div>
  <div className="cxCell"><b>KG / DESİ:</b><strong>{d.kg}</strong></div>
 </div>
 <div className="cxBottom">
  <div className="cxMarks" aria-label="Taşıma işaretleri"><span><svg viewBox="0 0 40 40" aria-label="Dik tutun"><path fill="currentColor" d="M5 16L12 6L19 16H15V30H9V16ZM21 16L28 6L35 16H31V30H25V16ZM5 33H35V37H5Z"/></svg></span><span className="cxRecycle"><svg viewBox="0 0 40 40" aria-label="Geri dönüşüm"><g fill="currentColor"><path id="cxRecycleArrow" d="M13 4L23 4L29 15L32 13L31 23L21 19L24 17L19 10L12 10L9 15L5 12Z"/><path d="M13 4L23 4L29 15L32 13L31 23L21 19L24 17L19 10L12 10L9 15L5 12Z" transform="rotate(120 20 20)"/><path d="M13 4L23 4L29 15L32 13L31 23L21 19L24 17L19 10L12 10L9 15L5 12Z" transform="rotate(240 20 20)"/></g></svg></span></div>
  <div className="cxTracking"><b>{d.cargoXIssued?'TAKİP NO':'DAHİLİ REF. NO'}</b><Barcode value={d.track} className="cxBarcode" height={58} width={1.7} fontSize={15}/></div>
 </div>
 <div className="cxFoot"><b>Teslimat notu:</b> <span>{d.products.trim().replace(/\n/g,' · ')||'—'}</span></div>
 </>}
function T9({c,d}){return <>
 <div className="fxHeader"><img className="fxLogo" src={A+c.logo} alt="Flyex"/><QR value={d.track} quiet/></div>
 <div className="fxBody">
  <div className="fxSender"><b>GÖNDERİCİ</b><strong>{d.sender}</strong></div>
  <div className="fxRecipient"><b>ALICI</b><strong>{d.recipient||'—'}</strong><span>{d.address}</span></div>
  <div className="fxMeta"><div><b>MAHALLE</b><strong>{d.district}</strong></div><div><b>TARİH</b><strong>{niceDate(d.date)}</strong></div><div><b>KG / DESİ</b><strong>{d.kg}</strong></div></div>
 </div>
 <div className="fxTracking"><b>{d.flyexIssued?'TAKİP NO':'DAHİLİ REF. NO'}</b><Barcode value={d.track} className="fxBarcode" height={72} width={2} fontSize={17}/></div>
 <div className="fxFoot"><b>Ürün / teslimat notu:</b><span>{d.products.trim().replace(/\n/g,' · ')||'—'}</span></div>
 </>}
function USHeader({c,d,compact=false}){return <header className={compact?'usHead compact':'usHead'}><Logo c={c}/><div><h2>{c.name}</h2><p>SHIPPING LABEL · {niceDate(d.date,'en-US')} · {d.kg} LB</p></div></header>}
function USAddress({d}){return <div className="usAddr"><div className="from"><b>FROM</b><p>{d.sender}</p></div><div className="to"><b>SHIP TO</b><p>{d.recipient}<br/>{d.address}</p></div></div>}
function USDHL({c,d}){return <div className="label us us1"><USHeader c={c} d={d}/><USAddress d={d}/><div className="usServiceRow"><b>EXPRESS / GROUND</b><span>{d.track}</span></div><Barcode value={d.track} className="usMainBar" height={84} width={1.55}/><div className="usFooter"><QR value={d.track}/><div><b>TRACKING NUMBER</b><strong>{d.track}</strong><small>Reference: {d.customer||'AMZ-'+rnd(6)}</small></div></div></div>}
function USUPS({c,d}){return <div className="label us us2"><USHeader c={c} d={d} compact/><div className="upsService">UPS GROUND</div><USAddress d={d}/><Barcode value={d.track} className="usMainBar upsBar" height={92} width={1.5}/><div className="usTrackBig">{d.track}</div><div className="usFooter upsFoot"><div><b>PACKAGE</b><small>1 of 1 · {d.kg} LB</small></div><QR value={d.track}/></div></div>}
function USFedex({c,d}){return <div className="label us us3"><div className="wordmark">FEDEX</div><div className="fedexMeta"><b>GROUND</b><span>{niceDate(d.date,'en-US')}</span><span>{d.kg} LB</span></div><USAddress d={d}/><div className="routeCode">H 771 01</div><Barcode value={d.track} className="usMainBar fedexBar" height={96} width={1.5}/><div className="usTrackBig">{d.track}</div><div className="usFooter"><QR value={d.track}/><small>REF {d.customer||'AMZ-'+rnd(6)}</small></div></div>}
function USPS({c,d}){return <div className="label us us4"><div className="wordmark uspsWord">USPS</div><div className="uspsService">USPS GROUND ADVANTAGE™</div><USAddress d={d}/><div className="uspsTrackTitle">USPS TRACKING #</div><Barcode value={d.track} className="usMainBar uspsBar" height={88} width={1.28}/><div className="usTrackBig smallTrack">{d.track}</div><div className="usFooter"><QR value={d.track}/><div><b>SHIP DATE</b><small>{niceDate(d.date,'en-US')}</small></div><div><b>WEIGHT</b><small>{d.kg} LB</small></div></div></div>}
function USLabel({c,d}){if(c.tpl==='us1')return <USDHL c={c} d={d}/>;if(c.tpl==='us2')return <USUPS c={c} d={d}/>;if(c.tpl==='us3')return <USFedex c={c} d={d}/>;return <USPS c={c} d={d}/>}
function ProductPage({d,c}){return <div className="label productPage"><header><Logo c={c}/><h2>ÜRÜN BİLGİLERİ</h2></header><div className="productBox">{d.products.split('\n').filter(Boolean).map((p,i)=><p key={i}><b>{i+1}.</b> {p}</p>)}</div><Barcode value={d.track} height={42}/></div>}

createRoot(document.getElementById('root')).render(<App/>);

