'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {parse}=require('./public/parser.js');
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/parser.js':'parser.js','/app.js':'app.js','/setup.html':'setup.html','/manifest.webmanifest':'manifest.webmanifest','/sw.js':'sw.js','/icon.svg':'icon.svg'};
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body))}
const server=http.createServer((req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");res.setHeader('Permissions-Policy','microphone=(self)');
 let pathname;try{pathname=new URL(req.url,'http://localhost').pathname}catch{return json(res,400,{error:'bad request'})}
 if(pathname==='/health'||pathname==='/healthz')return json(res,200,{ok:true,service:'NEVARR',version:'0.2.0'});
 if(pathname==='/api/plan'&&req.method==='POST'){
  if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return json(res,415,{error:'JSON required'});
  let chunks=[],size=0,large=false;req.on('data',c=>{size+=c.length;if(size>8192){large=true;chunks=[]}else if(!large)chunks.push(c)});req.on('end',()=>{if(large)return json(res,413,{error:'request too large'});try{const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));return json(res,200,parse(data&&data.text))}catch{return json(res,400,{error:'invalid JSON'})}});req.on('error',()=>{if(!res.headersSent)json(res,400,{error:'request failed'})});return;
 }
 if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'method not allowed'});
 if(!Object.prototype.hasOwnProperty.call(files,pathname))return json(res,404,{error:'not found'});
 const file=path.join(__dirname,'public',files[pathname]);fs.readFile(file,(err,bytes)=>{if(err)return json(res,404,{error:'not found'});res.writeHead(200,{'Content-Type':types[path.extname(file)],'Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes)})
});
if(require.main===module)server.listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('NEVARR listening'));
module.exports=server;
