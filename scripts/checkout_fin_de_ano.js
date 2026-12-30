// Prueba de checkout SIN pedido (solo lectura) para la campaña Fin de Año 31/12 20:00-20:27 Madrid.
// Uso: node scripts/checkout_fin_de_ano.js [salida.png]
// Carrito: 3 x Lattafa Yara (variante 57324313674054). No rellena email ni paga.
const { chromium } = require('playwright');
(async()=>{
 const out=process.argv[2]||'checkout_fin_de_ano.png';
 const b=await chromium.launch(); const ctx=await b.newContext({locale:'es-ES'}); const p=await ctx.newPage();
 await p.route(/shop\.app/, r=>r.abort());
 const r=await ctx.request.get('https://www.orientfragance.com/cart/57324313674054:3',{maxRedirects:0});
 const back=decodeURIComponent(new URL(r.headers()['location']).searchParams.get('ur_back_url'));
 await p.goto(back,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(9000);
 const f=async(sel,v)=>{const l=p.locator(sel).first(); if(await l.count()) await l.fill(v); else console.log('no',sel)};
 const c=p.locator('select[name="countryCode"]'); if(await c.count()) await c.selectOption('ES');
 await p.waitForTimeout(2000);
 await f('input[name="lastName"]','Prueba'); await f('input[name="address1"]','Calle Mayor 1');
 await f('input[name="postalCode"]','08001'); await f('input[name="city"]','Barcelona');
 const pr=p.locator('select[name="zone"]'); if(await pr.count()) await pr.selectOption({label:'Barcelona'}).catch(e=>console.log('zone',e.message));
 await p.waitForTimeout(10000);
 const t=(await p.locator('body').innerText()).replace(/\s+/g,' ');
 console.log('HORA_UTC:', new Date().toISOString());
 console.log('ENVIO:', t.match(/(Método[s]? de envío.{0,400})/i)?.[1]||'-');
 console.log('RESUMEN:', t.match(/(Subtotal.{0,300})/)?.[1]||'-');
 console.log('FIN_DE_ANO_VISIBLE:', /Fin de Año/i.test(t));
 await p.screenshot({path:out,fullPage:true}); await b.close();
})();
