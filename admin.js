const token=sessionStorage.getItem("ofertamax_token");if(!token)location.href="login.html";
const $=id=>document.getElementById(id);const money=v=>Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});let products=[];
async function api(url,opt={}){opt.headers={...(opt.headers||{}),Authorization:"Bearer "+token};const r=await fetch(url,opt);if(r.status===401){sessionStorage.removeItem("ofertamax_token");location.href="login.html";throw new Error("Sessão expirada")}return r}
async function load(){products=await (await api("/api/products")).json();render()}
function render(){$("count").textContent=`${products.length} produto${products.length===1?"":"s"}`;$("list").innerHTML=products.map(p=>`<div class="item"><div class="item-main"><div class="emoji">${p.image?`<img src="${p.image}" alt="">`:p.icon||"🛍️"}</div><div><h3>${p.name}</h3><small>${p.brand} • ${p.category} • ${money(p.price)} • ${p.discount||0}% OFF</small></div></div><div class="item-actions"><button onclick="edit('${p.id}')">Editar</button><button onclick="removeProduct('${p.id}')">Excluir</button></div></div>`).join("")||"<div class=empty>Nenhum produto.</div>"}
async function uploadImage(file){if(!file)return "";const fd=new FormData();fd.append("image",file);const r=await api("/api/upload",{method:"POST",body:fd});if(!r.ok)throw new Error((await r.json()).error||"Falha no upload");return (await r.json()).url}
$("image").addEventListener("change",()=>{const f=$("image").files[0];$("preview").innerHTML=f?`<img src="${URL.createObjectURL(f)}" alt="Prévia">`:""})
$("form").addEventListener("submit",async e=>{e.preventDefault();try{
 const current=products.find(x=>x.id===$("editId").value);
 const imageFile=$("image").files[0];const image=imageFile?await uploadImage(imageFile):(current?.image||"");
 const p={id:$("editId").value||undefined,name:$("name").value.trim(),brand:$("brand").value.trim(),category:$("category").value,icon:$("icon").value||"🛍️",image,old:Number($("old").value),price:Number($("price").value),discount:Number($("discount").value),link:$("link").value.trim()||"#",description:$("description").value.trim(),features:$("features").value.split(",").map(x=>x.trim()).filter(Boolean)};
 const r=await api("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});if(!r.ok){alert((await r.json()).error);return}clearForm();load();
}catch(err){alert(err.message)}})
function edit(id){const p=products.find(x=>x.id===id);if(!p)return;for(const[k,v]of Object.entries({editId:id,name:p.name,brand:p.brand,category:p.category,icon:p.icon||"🛍️",old:p.old,price:p.price,discount:p.discount,link:p.link||"",description:p.description||"",features:(p.features||[]).join(", ")}))$(k).value=v;$("preview").innerHTML=p.image?`<img src="${p.image}" alt="Imagem atual">`:"";scrollTo({top:0,behavior:"smooth"})}
async function removeProduct(id){if(confirm("Excluir este produto?")){await api("/api/products/"+encodeURIComponent(id),{method:"DELETE"});load()}}
function clearForm(){$("form").reset();$("editId").value="";$("icon").value="🛍️";$("preview").innerHTML=""}
$("cancel").onclick=clearForm;
$("logout").onclick=async()=>{try{await api("/api/logout",{method:"POST"})}finally{sessionStorage.removeItem("ofertamax_token");location.href="login.html"}};load();
async function stats(){const r=await api("/api/stats");const s=await r.json();$("sTotal").textContent=s.total;$("sBrands").textContent=s.brands;$("sCats").textContent=s.categories;$("sOffers").textContent=s.offers}const oldLoad=load;load=async()=>{await oldLoad();await stats()};load();