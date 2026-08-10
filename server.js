const express=require("express");
const path=require("path");
const fs=require("fs");
const crypto=require("crypto");
const multer=require("multer");
const Database=require("better-sqlite3");
const app=express(),PORT=process.env.PORT||3000;
const db=new Database(path.join(__dirname,"data","ofertamax.db"));
const UPLOADS=path.join(__dirname,"uploads");fs.mkdirSync(UPLOADS,{recursive:true});
db.pragma("journal_mode = WAL");
db.exec(`CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY,name TEXT NOT NULL,brand TEXT NOT NULL,category TEXT NOT NULL,
 icon TEXT,image TEXT,old REAL DEFAULT 0,price REAL NOT NULL,discount REAL DEFAULT 0,
 link TEXT,description TEXT,features TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP
);`);

const sessions=new Map(),TTL=8*60*60*1000;
const storage=multer.diskStorage({destination:UPLOADS,filename:(req,f,cb)=>cb(null,crypto.randomBytes(16).toString("hex")+path.extname(f.originalname).toLowerCase())});
const upload=multer({storage,limits:{fileSize:5*1024*1024},fileFilter:(r,f,cb)=>cb(["image/jpeg","image/png","image/webp","image/gif"].includes(f.mimetype)?null:new Error("Imagem inválida."))});
app.use(express.json({limit:"1mb"}));app.use("/uploads",express.static(UPLOADS));

function okCred(e,p){const h=process.env.ADMIN_PASSWORD_SHA256;if(!process.env.ADMIN_EMAIL||!h)return false;return e===process.env.ADMIN_EMAIL&&crypto.createHash("sha256").update(p).digest("hex")===h}
function auth(req,res,next){const t=req.headers.authorization?.replace(/^Bearer\s+/,""),s=t&&sessions.get(t);if(!s||s.exp<Date.now()){if(t)sessions.delete(t);return res.status(401).json({error:"Não autorizado."})}s.exp=Date.now()+TTL;next()}
function row(r){return {...r,features:r.features?JSON.parse(r.features):[]}}
function all(){return db.prepare("SELECT * FROM products ORDER BY created_at DESC").all().map(row)}

app.post("/api/login",(req,res)=>{const{email,password}=req.body||{};if(!okCred(email,password))return res.status(401).json({error:"E-mail ou senha inválidos."});const t=crypto.randomBytes(32).toString("hex");sessions.set(t,{exp:Date.now()+TTL});res.json({token:t})});
app.post("/api/logout",auth,(req,res)=>{sessions.delete(req.headers.authorization?.replace(/^Bearer\s+/,""));res.json({ok:true})});
app.get("/api/products",(req,res)=>res.json(all()));
app.post("/api/upload",auth,(req,res)=>upload.single("image")(req,res,e=>{if(e)return res.status(400).json({error:e.message});if(!req.file)return res.status(400).json({error:"Nenhuma imagem."});res.json({url:"/uploads/"+req.file.filename})}));

app.post("/api/products",auth,(req,res)=>{
 const p=req.body||{},id=p.id||Date.now()+"-"+Math.random().toString(36).slice(2,8);
 if(!p.name||!p.brand||!p.category||Number.isNaN(Number(p.price)))return res.status(400).json({error:"Nome, marca, categoria e preço são obrigatórios."});
 const item={id,name:p.name.trim(),brand:p.brand.trim(),category:p.category,icon:p.icon||"🛍️",image:p.image||"",old:Number(p.old)||0,price:Number(p.price),discount:Number(p.discount)||0,link:p.link||"#",description:p.description||"",features:JSON.stringify(Array.isArray(p.features)?p.features:[])};
 db.prepare(`INSERT INTO products(id,name,brand,category,icon,image,old,price,discount,link,description,features)
 VALUES(@id,@name,@brand,@category,@icon,@image,@old,@price,@discount,@link,@description,@features)
 ON CONFLICT(id) DO UPDATE SET name=@name,brand=@brand,category=@category,icon=@icon,image=@image,old=@old,price=@price,discount=@discount,link=@link,description=@description,features=@features`).run(item);
 res.json(row(db.prepare("SELECT * FROM products WHERE id=?").get(id)));
});
app.delete("/api/products/:id",auth,(req,res)=>{
 const p=db.prepare("SELECT image FROM products WHERE id=?").get(req.params.id);
 if(p?.image?.startsWith("/uploads/")){const f=path.join(__dirname,p.image.replace(/^\/+/,""));if(fs.existsSync(f))try{fs.unlinkSync(f)}catch{}}
 db.prepare("DELETE FROM products WHERE id=?").run(req.params.id);res.json({ok:true});
});
app.get("/api/stats",(req,res)=>{const total=db.prepare("SELECT COUNT(*) c FROM products").get().c;const brands=db.prepare("SELECT COUNT(DISTINCT brand) c FROM products").get().c;const cats=db.prepare("SELECT COUNT(DISTINCT category) c FROM products").get().c;const offers=db.prepare("SELECT COUNT(*) c FROM products WHERE discount>=30").get().c;res.json({total,brands,categories:cats,offers})});
app.use(express.static(__dirname));
app.listen(PORT,()=>console.log(`OfertaMax V7: http://localhost:${PORT}`));