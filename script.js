let products=[],active="Todos";
const grid=document.getElementById("grid"), count=document.getElementById("count");
const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
fetch("products.json").then(r=>r.json()).then(d=>{products=d;setup();render()});
function setup(){
 const cats=["Todos",...new Set(products.map(p=>p.category))];
 document.getElementById("cats").innerHTML=cats.map(c=>`<button class="cat ${c==="Todos"?"active":""}" onclick="setCat('${c}')">${c}</button>`).join("");
 const brands=[...new Set(products.map(p=>p.brand))];
 document.getElementById("brands").innerHTML=brands.map(b=>{let n=products.filter(p=>p.brand===b).length;return `<a class="brand-box" href="brand.html?brand=${encodeURIComponent(b)}"><b>${b}</b><span>${n} produto${n>1?"s":""}</span></a>`}).join("");
 document.getElementById("search").addEventListener("input",render);
}
function setCat(c){active=c;document.querySelectorAll(".cat").forEach(x=>x.classList.toggle("active",x.textContent===c));render()}
function render(){
 const q=(document.getElementById("search").value||"").toLowerCase();
 const list=products.filter(p=>(active==="Todos"||p.category===active)&&(!q||`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)));
 count.textContent=`${list.length} oferta${list.length===1?"":"s"}`;
 grid.innerHTML=list.map(p=>`<article class="card"><div class="pic"><span class="badge">-${p.discount}%</span>${p.image ? `<img src="${p.image}" alt="${p.name}">` : p.icon}</div><div class="body"><div class="brand">${p.brand}</div><h3>${p.name}</h3><div class="old">${money(p.old)}</div><div class="price">${money(p.price)}</div><a class="go" href="produto.html?id=${p.id}">Ver produto →</a></div></article>`).join("")||"<p>Nenhuma oferta encontrada.</p>";
}