// CONTENIDO EDITABLE. Eje x: Occidente (-) a Oriente (+). Eje z: Norte (-) a Sur (+).
const ESTANDARTE = ['Lautaro','N.º 167'];
const OFICIOS = [
 {id:'VM',n:'Venerable Maestro',p:[11.3,0],desk:1,big:1,lugar:'Oriente, al centro',
  f:['Preside y dirige los trabajos.','Abre y cierra la tenida.','Concede la palabra y somete los asuntos a votación.']},
 {id:'1V',n:'Primer Vigilante',p:[-8.7,-3.4],desk:1,lugar:'Occidente',
  f:['Asiste al Venerable Maestro en la dirección de la logia.','Transmite sus anuncios a la columna a su cargo.','Cuida el orden y pide la palabra para los miembros de su columna.']},
 {id:'2V',n:'Segundo Vigilante',p:[0,5.7],desk:1,lugar:'Mediodía, columna del Sur',
  f:['Transmite los anuncios a la columna a su cargo.','Pide la palabra para los miembros de su columna.','Colabora en la instrucción de los hermanos.']},
 {id:'OR',n:'Orador',p:[10.9,4.7],desk:1,lugar:'Oriente, lado Sur, bajo el Sol',
  f:['Vela por el cumplimiento de la constitución y los reglamentos.','Da sus conclusiones antes de cada votación.','Resume los trabajos al final.']},
 {id:'SE',n:'Secretario',p:[10.9,-4.7],desk:1,lugar:'Oriente, lado Norte, bajo la Luna',
  f:['Redacta y lee el acta, llamada trazado o plancha.','Lleva la correspondencia y los registros.','Prepara las convocatorias.']},
 {id:'TE',n:'Tesorero',p:[4.7,5.3],desk:1,lugar:'Columna del Sur, a continuación del Experto',
  f:['Cobra las cuotas y paga los gastos autorizados.','Lleva la contabilidad y rinde cuentas.']},
 {id:'HO',n:'Hospitalario',p:[4.7,-5.3],desk:1,lugar:'Columna del Norte, a continuación del Maestro de Ceremonias',
  f:['Hace circular el saco de la Viuda.','Visita y atiende a los hermanos enfermos o en dificultad.']},
 {id:'MC',n:'Maestro de Ceremonias',p:[6.45,-5.5],staff:1,lugar:'Lado Norte, entre Oriente y el Hospitalario',
  f:['Ordena las entradas y salidas.','Acompaña a quien se desplaza por el templo.','Hace circular el saco de proposiciones.']},
 {id:'EX',n:'Experto',p:[6.45,5.5],lugar:'Lado Sur, entre Oriente y el Tesorero',
  f:['Verifica la calidad de los asistentes y visitantes.','Acompaña y guía a los candidatos en las ceremonias.']},
 {id:'GT',n:'Guarda Templo',p:[-11.7,1.7],sword:1,lugar:'Junto a la puerta, en Occidente',
  f:['Custodia la puerta y comprueba que esté a cubierto.','Anuncia a quien llama.','Permite entrar o salir solo con autorización.']}
];
const COLUMNAS = [
 ...[-4.7,-3.6,-2.5,-1.4].map((x,i)=>({id:'A'+(i+1),n:'Aprendiz',g:1,p:[x,-5.7]})),
 ...[1.6,3].map((x,i)=>({id:'M'+(i+1),n:'Maestro',g:3,p:[x,-5.7]})),
 ...[-4.4,-2.8].map((x,i)=>({id:'C'+(i+1),n:'Compañero',g:2,p:[x,5.7]})),
 ...[1.7,3.1].map((x,i)=>({id:'M'+(i+3),n:'Maestro',g:3,p:[x,5.7]}))
];
const GRADO = {
 1:['Escucha y observa: en muchos talleres el Aprendiz guarda silencio en logia.','Lleva el mandil blanco con la baveta levantada.','Circula acompañado por el Maestro de Ceremonias.'],
 2:['Lleva el mandil blanco con la baveta bajada.','Pide la palabra por medio del Vigilante de su columna.'],
 3:['Tiene voz y voto en la cámara de Maestros y puede ocupar oficios.','Pide la palabra por medio del Vigilante de su columna.']
};
const APR=['A1','A2','A3','A4'], COM=['C1','C2'], MAE=['M1','M2','M3','M4'];
const OFI=['EX','HO','TE','SE','OR','2V','1V'];
// Quien se detiene entre columnas mira siempre a Oriente (lo aplica app.js).
// flow: camina en fila, sin pausas. grupos: rótulos según quién cruza la puerta.
// m: movimientos [quién, destinos...]. Destino: [x,z], 'home' (su lugar) o el id de un oficial.
const fila=(ids,to)=>ids.map((id,i)=>({who:id,to:[to],wait:i*.75}));
// dice: [quién, texto de esta página, parte del ritual, patrón]. Si el hermano abrió su PDF, se muestra en su lugar
// la frase de esa parte que dice esa persona y cumple el patrón. tras: habla al terminar el movimiento.
// Con ceremonia, según el Ritual del Aprendiz: Venerable Maestro, Primer Vigilante, Segundo Vigilante, Orador, Secretario,
// hermanos que están en Oriente, columna del Sur y columna del Norte.
// Sin ceremonia, según el uso del taller: del Primer Vigilante, a todos en el sentido de la marcha, y termina en el Primer Vigilante.
const PUERTA=[-10.55,1];
const vueltas=(who,cer)=>(cer?[['VM'],['1V','2V'],['OR','SE'],['EX','TE','M4','M3','C2','C1',PUERTA],['A1','A2','A3','A4','M1','M2','HO','MC']]
 :[['1V'],['A1','A2','A3','A4','M1','M2','HO','MC'],['SE','VM','OR'],['EX','TE','M4','M3','2V','C2','C1',PUERTA],['1V']]).map(g=>g.filter(x=>x!=who));
const vueltaSaco=(who,cer)=>vueltas(who,cer).flat(1);
const colecta=(who,obj,fin,cierre,parte,resultado)=>cer=>{const n=who=='MC'?'Maestro de Ceremonias':'Hospitalario';return[
 {t:'Se anuncia',d:`El Venerable Maestro anuncia que va a circular el ${obj}. El ${n} se coloca entre columnas.`,m:[{who,to:[[-9,0]]}],bag:who,hl:['VM'],dice:[['VM',`Hermanos, vamos a hacer circular el ${obj}.`,parte,/va a circular/]]},
 {t:'Pide permiso',d:`El Primer Vigilante avisa que el ${n} está listo, y el Venerable Maestro autoriza.`,m:[],bag:who,hl:['1V','VM'],dice:[['1V',`Venerable Maestro, el ${n} está entre columnas, listo para comenzar.`,parte,/dispuesto/],['VM','Que comience (con o sin ceremonia).',parte,/^Que (pase a circ|lo cumpla)/]]},
 ...(cer?[['Venerable Maestro','Empieza por Oriente. Sube por el lado Norte y presenta primero al Venerable Maestro.',['VM']],
  ['Los dos Vigilantes','Sigue por el Sur hasta el Primer Vigilante, en Occidente. Después da la vuelta por Norte y Oriente hasta el Segundo Vigilante.',['1V','2V']],
  ['Orador y Secretario','Para volver a Oriente no retrocede: pasa otra vez por Occidente y Norte. Presenta al Orador, al Secretario y a los demás hermanos que estén en Oriente.',['OR','SE']],
  ['Columna del Sur','Baja de Oriente y recorre la columna del Sur, de Oriente a Occidente, hasta la puerta.',['EX','TE',...COM,'M3','M4','GT'].filter(x=>x!=who)],
  ['Columna del Norte','Pasa por Occidente y recorre la columna del Norte.',[...APR,'M1','M2','HO','MC'].filter(x=>x!=who)]]
 :[['Primer Vigilante','Sin ceremonia, empieza por el Primer Vigilante.',['1V']],
  ['Columna del Norte','Sigue el sentido de la marcha y presenta a todos los de la columna del Norte.',[...APR,'M1','M2','HO','MC'].filter(x=>x!=who)],
  ['Oriente','Sube a Oriente y presenta al Secretario, al Venerable Maestro y al Orador.',['SE','VM','OR']],
  ['Columna del Sur','Baja por el Sur y presenta a todos, incluido el Segundo Vigilante, hasta la puerta.',['EX','TE','M4','M3','2V','C2','C1','GT'].filter(x=>x!=who)],
  ['Termina en el Primer Vigilante','Completada la vuelta, termina donde empezó: en el Primer Vigilante.',['1V']]]
 ).map(([t,d,hl],i)=>({t,d,hl,m:[{who,to:vueltas(who,cer)[i]}],bag:who})),
 {t:'Entre columnas',d:'Terminado el recorrido, vuelve entre columnas. El Primer Vigilante lo comunica y el Venerable Maestro da la orden.',m:[{who,to:[[-9,0]]}],bag:who,tras:1,dice:[['1V',`Venerable Maestro, el ${n} terminó el recorrido y espera entre columnas.`,parte,/(luego|después) de haber/],['VM',fin=='VM'?'Que lo traiga a Oriente.':'Que lo lleve a la mesa del Orador.',parte,/^Que pase a (Oriente|la mesa)/]]},
 {t:'Entrega',d:cierre,m:[{who,to:[fin]}],bag:who,hl:[fin],tras:1,dice:resultado.map(([v,t])=>[v,t,parte,/ha producido/])},
 {t:'Vuelve a su lugar',d:`El ${n} regresa a su puesto.`,m:[{who,to:['home']}]}]};
const RECORRIDOS = [
 {id:'cir',n:'Circular por el templo',s:'El sentido de la marcha y el pavimento',ring:1,ini:{MC:[[-9,0],[1,0]]},steps:[
  {t:'Entre columnas',d:'El recorrido empieza en Occidente, entre las dos columnas y mirando a Oriente.',m:[],hl:['MC']},
  {t:'De Occidente a Norte',d:'Se avanza y se gira hacia el Norte. El centro del templo queda siempre a la derecha.',m:[{who:'MC',to:[[-3,-3]]}]},
  {t:'De Norte a Oriente',d:'Se bordea el pavimento mosaico sin pisarlo. En las esquinas se gira en escuadra.',m:[{who:'MC',to:[[5,-3],[5,0]]}],hl:['VM']},
  {t:'De Oriente a Sur',d:'Se cruza delante de Oriente. Muchos talleres hacen aquí un saludo al pasar.',m:[{who:'MC',to:[[5,3],[0,3]]}],hl:['2V']},
  {t:'Regreso a Occidente',d:'Se completa la vuelta: Occidente, Norte, Oriente, Sur y Occidente.',m:[{who:'MC',to:[[-5,3],[-9,0]],face:[1,0]}]}]},
 {id:'ent',n:'Entrada en procesión',s:'Todos en una sola fila, cuadrando el templo',fila:1,out:['MC',...APR,...COM,...MAE,...OFI,'VM'],steps:[
  {t:'Todos en pasos perdidos',d:'El Maestro de Ceremonias encabeza una sola fila: Aprendices, Compañeros, Maestros, oficiales y, al final, el Venerable Maestro.',m:[],hl:['MC','GT']},
  {t:'Entra la procesión',d:'Entran todos seguidos y avanzan cuadrando el templo: Occidente, Norte, Oriente y Sur. Cada uno deja la fila al llegar a su lugar.',
   m:[{who:'MC',to:[[5,-3],[5,3],[-5,3],'home'],flow:1},...[...APR,...COM,...MAE,...OFI,'VM'].map(who=>({who,to:['home'],flow:1}))],
   grupos:[['Maestro de Ceremonias',['MC']],['Aprendices',APR],['Compañeros',COM],['Maestros',MAE],['Oficiales',OFI],['Venerable Maestro',['VM']]]},
  {t:'Puerta cerrada',d:'Con el Venerable Maestro en Oriente y todos en su lugar, el Guarda Templo cierra la puerta.',m:[],hl:['GT']}]},
 {id:'tar',n:'Un hermano llega tarde',s:'Llamada, permiso y entrada',out:['M3'],steps:[
  {t:'Llama a la puerta',d:'El hermano llama y espera fuera. No entra por su cuenta.',m:[{who:'M3',to:[[-14.2,0]]}],hl:['M3'],tras:1,dice:[['M3','¡Toc, toc, toc!']]},
  {t:'El Guarda Templo anuncia',d:'El aviso pasa del Guarda Templo al Segundo Vigilante, de este al Primero y de este al Venerable Maestro.',m:[],hl:['GT','2V','1V','VM'],dice:[['GT','Hermano Segundo Vigilante, llaman a la puerta del Templo.','Recepción de Visitantes',/llaman/],['2V','Hermano Primer Vigilante, llaman a la puerta del Templo.','Recepción de Visitantes',/llaman/],['1V','Venerable Maestro, llaman a la puerta del Templo.','Recepción de Visitantes',/llaman/],['VM','Hermano Guarda Templo, fijate quién es.','Recepción de Visitantes',/quién es/]]},
  {t:'El Venerable Maestro autoriza',d:'Comprobada la identidad, da permiso. El Maestro de Ceremonias va a recibirlo y espera entre columnas, mirando a Oriente.',dice:[['GT','Venerable Maestro, es un hermano del taller que llega tarde.'],['VM','Hermano Guarda Templo, que entre.']],m:[{who:'MC',to:[[-9.4,-1.2]]}],hl:['VM','MC']},
  {t:'Entre columnas',d:'El hermano entra y se detiene entre columnas. Aquí hace la marcha y los saludos de su grado, según el ritual del taller.',m:[{who:'M3',to:[[-9,0]],face:[1,0]}],hl:['M3']},
  {t:'Va a su lugar',d:'Con permiso para sentarse, el Maestro de Ceremonias lo conduce por Norte y Oriente hasta la columna del Sur.',m:[{who:'MC',to:[[.6,3]]},{who:'M3',to:['home'],wait:.9}],hl:['M3']},
  {t:'Continúan los trabajos',d:'El Maestro de Ceremonias vuelve a su puesto.',m:[{who:'MC',to:['home']}]}]},
 {id:'pal',n:'Pedir la palabra',s:'De la columna a Oriente y de vuelta',steps:[
  {t:'El hermano la solicita',d:'Un Compañero de la columna del Sur pide la palabra a su Vigilante. No habla todavía.',m:[],link:['C2','2V'],dice:[['C2','Hermano Segundo Vigilante, pido la palabra.']],hl:['C2','2V']},
  {t:'El Vigilante la transmite',d:'El Segundo Vigilante informa al Venerable Maestro de que un hermano pide la palabra.',m:[],link:['2V','VM'],dice:[['2V','Venerable Maestro, un hermano de mi columna pide la palabra.']],hl:['2V','VM']},
  {t:'Se concede',d:'La autorización vuelve por el mismo camino: Venerable Maestro, Vigilante y hermano.',m:[],link:['VM','2V','C2'],dice:[['VM','Hermano Segundo Vigilante, que hable.'],['2V','Hermano, tenés la palabra.']],hl:['VM','2V','C2']},
  {t:'El hermano habla',d:'De pie, se dirige al Venerable Maestro y no a otro hermano. Nadie lo interrumpe.',m:[],link:['C2','VM'],dice:[['C2','Venerable Maestro, queridos hermanos…']],hl:['C2']},
  {t:'Desde Oriente',d:'Quienes se sientan en Oriente piden la palabra directamente al Venerable Maestro.',m:[],link:['OR','VM'],dice:[['OR','Venerable Maestro, pido la palabra.'],['VM','Tenés la palabra, hermano Orador.']],hl:['OR','VM']}]},
 {id:'sac',n:'Saco de proposiciones',s:'Lo circula el Maestro de Ceremonias',pasos:colecta('MC','saco de proposiciones','VM','Entrega el saco al Venerable Maestro para que dé a conocer su contenido.','Orden del día',[['VM','Hermanos, este es el contenido del saco de proposiciones.']])},
 {id:'tro',n:'Saco de la Viuda',s:'Lo circula el Hospitalario',pasos:colecta('HO','saco de la Viuda','OR','Lo lleva a la mesa del Orador, donde se conoce el resultado.','Saco de la Viuda',[['OR','Venerable Maestro, este es el resultado del saco de la Viuda.'],['VM','Hermanos, lo reunido queda a cargo del Hospitalario.']])},
 {id:'sal',n:'Salida del templo',s:'El orden inverso a la entrada',steps:[
  {t:'Se abre la puerta',d:'Cerrados los trabajos, el Maestro de Ceremonias se sitúa entre columnas.',m:[{who:'MC',to:[[-9.4,-1.4]]}],hl:['MC','GT']},
  {t:'Sale el Venerable Maestro',d:'Baja de Oriente por el Sur y sale primero.',m:[{who:'VM',to:['out']}],hl:['VM']},
  {t:'Salen los oficiales',d:'Los Vigilantes van delante de los demás oficiales.',m:fila([...OFI].reverse(),'out'),hl:OFI},
  {t:'Salen los Maestros',d:'Dejan las columnas siguiendo el sentido de la marcha.',m:fila([...MAE].reverse(),'out'),hl:MAE},
  {t:'Salen Compañeros y Aprendices',d:'Los Aprendices salen los últimos. La columna del Norte da la vuelta por Oriente.',m:fila([...COM,...APR],'out'),hl:[...COM,...APR]}]}
];
const MISIONES = [
 {n:'Una nota para el Secretario',d:'Sal de entre columnas, llega al Secretario y regresa.',c:['SE','W']},
 {n:'Recado a los Vigilantes',d:'Pasa por el Primer Vigilante, luego por el Segundo, y regresa.',c:['1V','2V','W']},
 {n:'Del Sur a Oriente',d:'Ve al Tesorero y luego al Venerable Maestro. Piensa por dónde se vuelve a Oriente.',c:['TE','VM','W']}
];
