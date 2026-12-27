// LECTOR DEL RITUAL. Lee el PDF que abre cada hermano, en su propio dispositivo.
// El texto del ritual no forma parte de este repositorio ni se envía a ningún sitio.
const VOCES = {'venerable maestro':'VM','primer vigilante':'1V','segundo vigilante':'2V','orador':'OR','secretario':'SE','tesorero':'TE','hospitalario':'HO',
 'maestro de ceremonias':'MC','experto':'EX','guarda templo interno':'GT','guarda templo':'GT','todos':'TODOS','candidato':'CA','recipiendario':'CA','neófito':'CA'};
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const cargaScript = u => new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('red'));document.head.append(s)});

async function leePDF(archivo, avance){
 if(!window.pdfjsLib){await cargaScript(PDFJS+'pdf.min.js');await cargaScript(PDFJS+'pdf.worker.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js'}
 const d=await pdfjsLib.getDocument({data:new Uint8Array(await archivo.arrayBuffer()),isEvalSupported:false}).promise, lineas=[];
 for(let n=1;n<=d.numPages;n++){avance(n,d.numPages);
  const c=await (await d.getPage(n)).getTextContent();let L=null;
  for(const i of c.items){if(!i.str)continue;const y=i.transform[5],x=i.transform[4],tam=Math.abs(i.transform[3]);
   if(!L||Math.abs(L.y-y)>3){L={y,t:'',tam,fin:0};lineas.push(L)}
   L.t+=i.str;if(i.str.trim()){L.tam=Math.max(L.tam,tam);L.fin=x+i.width}}
  if(lineas.some(l=>l.tam>=30&&/^\s*Libro del/i.test(l.t)))break}
 return armaRitual(lineas)}

// Tamaños del libro: 25 capítulo, 16 sección, 12 diálogo, 11 nombre de quien habla, 9 acotación, <9 encabezado y pie
function armaRitual(lineas){
 const caps=[];let cap=null,sec='',voz=null,ult=null,cierra=0;
 const nuevo=o=>{ult=o;cap.items.push(o);cierra=0};
 for(const l of lineas){const t=l.t.replace(/\s+/g,' ').trim();if(!t||l.tam<8.9)continue;
  if(l.tam>=30){cap=null;continue}
  if(l.tam>=22){cap={n:t,items:[]};caps.push(cap);sec='';voz=ult=null;continue}
  if(!cap)continue;
  if(l.tam>=14.5){if(ult&&ult.tit){ult.tit+=' '+t}else ult={tit:t};sec=ult;voz=null;continue}
  const golpes=(t.match(/Ò/g)||[]).length, limpio=t.replace(/Ò/g,'').trim(), v=VOCES[limpio.toLowerCase()];
  if(v&&(l.tam<11.6||golpes)){voz=v;ult=null;if(golpes)nuevo({sec,v,t:'',g:golpes});continue}
  const acot=l.tam<10||/^\(.*\)$/.test(limpio);
  const sep=x=>/-$/.test(x)&&/^[a-záéíóúñ]/.test(limpio);
  const une=x=>sep(x)?x.replace(/\s*-$/,'')+limpio:x+(cierra?'\n':' ')+limpio;
  if(acot){if(ult&&ult.a)ult.a=une(ult.a);else nuevo({sec,a:limpio})}
  else{
   if(ult&&ult.a&&/\bdice:$/.test(ult.a)){const q=nombrados(ult.a).pop();if(q)voz=q}
   if(ult&&ult.v&&(ult.t||golpes)){if(limpio)ult.t=ult.t?une(ult.t):limpio;if(golpes)ult.g=(ult.g||0)+golpes}
   else if(voz)nuevo({sec,v:voz,t:limpio,...(golpes?{g:golpes}:{})});
   else if(ult&&ult.a)ult.a=une(ult.a);else nuevo({sec,a:limpio})}
  cierra=!acot&&l.fin<415&&!/-$/.test(limpio)?1:0}
 for(const c of caps)for(const i of c.items)i.sec=i.sec?.tit||c.n;
 return caps.filter(c=>c.items.filter(i=>i.v).length>5)}

// ---------- quién es nombrado y a quién se habla ----------
const NOMBRES=[['MC',/M(aestro|\W+) ?(de )?Cer(emonias)?/],['VM',/Venerables? Maestro|V\W{1,3}\s?M\W/],['1V',/Primer(o)? (y Segundo )?Vig/],['2V',/Segundo Vig|Seg\W+ ?Vig/],['EX',/Experto/],['HO',/Hospitalario/],
 ['GT',/Guarda ?[Tt]emplo|G\W{1,3}\s?T\W/],['OR',/Orador/],['SE',/Secretario|Sec\W/],['TE',/Tesorero/],['CA',/[Cc]andidato|recipiendario|[Nn][eé][oó]fito|nuevo hermano/]];
const donde=t=>NOMBRES.map(([id,r])=>[id,t.search(r)]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]);
const nombrados=t=>donde(t).map(x=>x[0]);
function destinatario(i){const t=i.t.split('\n')[0];
 if(/Primero y Segundo Vigilantes|Hermanos Vigilantes/.test(t.slice(0,90)))return['1V','2V'];
 const libre=([id,p])=>id!=i.v&&id!='CA'&&!/(\bal|\bel|\bdel|\blos|\bla|\bun|(el|al|del|nuestro) (Querido )?Hermano) $/i.test(t.slice(Math.max(0,p-22),p));
 const d=donde(t).filter(libre),a=d.find(x=>x[1]<45);if(a)return[a[0]];
 const f=t.slice(-42),b=donde(f).map(([id,p])=>[id,p+t.length-f.length]).filter(libre).pop();return b?[b[0]]:[]}

// ---------- acotaciones convertidas en movimientos ----------
const W=[-9,0], VUELTA_SACO=['VM','1V','2V','OR','SE',[3.1,4.4],[1.7,4.4],[-2.8,4.4],[-4.4,4.4],[-4.7,-4.4],[-3.6,-4.4],[-2.5,-4.4],[-1.4,-4.4],[1.6,-4.4],[3,-4.4],W];
function movimientos(items){
 let espera=null,suj=null,seccion=null;const out=items.map(()=>[]);
 items.forEach((it,n)=>{const m=out[n];const mv=(who,to,o)=>m.push({who,to,...o});
  if(it.sec!=seccion){seccion=it.sec;espera=null;m.casa=1}
  if(it.v){if(espera&&/[Qq]ue pase a la mesa del Orador/.test(it.t)){mv(espera,['OR','home']);espera=null}return}
  const txt=it.a.replace(/M\W+ ?de Cer\W+/g,'Maestro de Ceremonias ').replace(/V\W{1,3}\s?M\W{1,2}/g,'Venerable Maestro ').replace(/G\W+T\W+I\W{1,2}/g,'Guarda Templo ').replace(/\n/g,' ');
  for(const s of txt.split(/(?<=[.;])\s+(?=[A-ZÁÉÍÓÚa-z])/)){
   const q=nombrados(s),act=q.filter(x=>['EX','MC','HO'].includes(x)),ca=q.includes('CA');if(act.length)suj=act[0];
   const con=(a,b,c,o)=>{if(ca)mv('CA',a,{...o,wait:.7});act.forEach(w=>mv(w,w=='MC'?c:b,o))};
   if(/quita rápidamente la venda/.test(s))m.venda=0;
   if(/[Mm]andil de manos/.test(s))m.mandil=1;
   if(/baja de su sitial/.test(s))mv('VM',[[7.75,0]],{face:[-1,0]});
   else if(/Venerable Maestro vuelve a Oriente/.test(s))mv('VM',['home']);
   else if(/alrededor de la Logia|vuelta a la logia/i.test(s)){
    if(/ante el Primer/.test(s))con([[5,-3],[5,3],[-5,3],'1V'],[[5,-3],[5,3],[-5,3],[-6.4,-1.9]],[],{flow:1,face:[-1,0]});else con(['2V'],[[-1.2,3.8]],[],{flow:1,face:[0,1]})}
   else if(/balaustrada/.test(s))con([[5.4,0]],[[5.4,-1.1]],[[5.4,1.1]],{face:[1,0]});
   else if(/Columna de las Promesas/.test(s)){mv('CA',[[5.7,0]],{face:[1,0],wait:.7});mv('EX',[[5.5,-1]],{face:[1,0]});mv('MC',[[5.5,1]],{face:[1,0]})}
   else if(/cabecera de la columna/i.test(s)){mv('CA',['home'],{wait:.7});act.forEach(w=>mv(w,['home']))}
   else if(/\bcircula\b.*(Saco|lo hace)/.test(s)&&suj){mv(suj,VUELTA_SACO,{saco:1});espera=suj}
   else if(/bolilla/.test(s)){mv('EX',VUELTA_SACO,{saco:1});espera=suj='EX'}
   else if(/^\W*Sale\b|\bsalen? (del|directamente|el)\b|\bsaca al\b|se dirige a la Cámara|a las puertas del Templo, a las/.test(s)){
    if(ca)mv('CA',['out']);act.forEach(w=>mv(w,/comunica/.test(txt)?['out','home']:['out']))}
   else if(/Libro de Asistencia/.test(s)&&act.length)mv(act[0],['out','VM']);
   else if(/ocupan sus puestos/.test(s))act.forEach(w=>mv(w,['home']));
   else if(/(dirige|acerca) a Oriente|Accede por el norte/.test(s)&&(act.length||suj)){mv(act[0]||suj,['VM'])}
   else if(/^Desciende de Oriente/.test(s)&&suj)mv(suj,['M1','home']);
   else if(/al Oeste/.test(s)){mv('CA',[[-8.6,0]],{wait:.7});mv('MC',[[-9,1.2]]);mv('EX',['home'])}
   else if(/entre columnas|banquito|banquillo|a su asiento|al Oeste|lo deja ingresar|entra el (Candidato|recip)/i.test(s)&&!/^Si /.test(s.replace(/^Si es el/,''))&&(act.length||ca)&&/coloca|ubica|regresa|vuelve|aguarda|condu[cz]|gu[ií]a|llevan|entra|ingres/.test(s)){
    if(ca)con([[-8.6,0]],[[-9,-1.2]],[[-9,1.2]]);else{mv(act[0],[W]);espera=act[0]}}
   else if(/Grandes Luces/.test(s)&&/disponer|desarma/.test(s))mv('MC',[[5.6,0],'home']);
   else if(/Bandera Nacional se coloca/.test(s))mv('MC',[[9.3,-2.5]],{face:[1,0]})}
  });
 return out}
