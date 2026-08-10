const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const id=new URLSearchParams(location.search).get("id");
fetch("products.json").then(r=>r.json()).then(ps=>{
 const p=ps.find(x=>x.id===id)||ps[0];
 document.title=`${p.name} — OfertaMax`;
 document.getElementById("product").innerHTML=`
 <div class="product">
   <div class="bigpic">${p.image ? `<img src="${p.image}" alt="${p.name}">` : p.icon}</div>
   <div>
    <div class="brand">${p.brand} • ${p.category}</div>
    <h1>${p.name}</h1>
    <p>${p.description}</p>
    <div class="old">${money(p.old)}</div>
    <div class="price-big">${money(p.price)}</div>
    <p><b style="color:var(--green)">🔥 ${p.discount}% de desconto</b></p>
    <ul class="features">${p.features.map(f=>`<li>✓ ${f}</li>`).join("")}</ul>
    <a class="buy" href="${p.link}" target="_blank" rel="nofollow sponsored noopener">🛒 Ver oferta</a>
   </div>
 </div>
 <div class="related"><h2>Como usar este modelo</h2><p>Substitua os dados de demonstração no arquivo <b>products.json</b> e coloque seu link de afiliado no campo <b>link</b>.</p></div>`;
});