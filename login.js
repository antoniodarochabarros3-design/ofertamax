const form=document.getElementById("login"),msg=document.getElementById("msg");
form.addEventListener("submit",async e=>{e.preventDefault();msg.textContent="Entrando...";
const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:email.value,password:password.value})});
if(!r.ok){msg.textContent=(await r.json()).error||"Falha no login.";return}
const d=await r.json();sessionStorage.setItem("ofertamax_token",d.token);location.href="admin.html";});