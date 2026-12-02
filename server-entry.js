'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,publicDir=path.join(root,'public');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch(e){res.writeHead(400);return res.end();}
 if(['/health','/healthz','/api/health','/api/healthz','/ready','/readyz'].includes(pathname)){res.writeHead(200,{'Content-Type':'application/json'});return res.end(req.method==='HEAD'?'':JSON.stringify({ok:true,service:'lumi'}));}
 if(pathname==='/lumi'){res.writeHead(308,{'Location':'/lumi/'});return res.end();}
 let target=pathname==='/'||pathname==='/index.html'?path.join(root,'index.html'):path.resolve(publicDir,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
 if(target!==path.join(root,'index.html')&&!target.startsWith(publicDir+path.sep)){res.writeHead(404);return res.end();}
 const mime=types[path.extname(target)];
 if(!mime||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end(req.method==='HEAD'?'':'Страница не найдена');}
 res.writeHead(200,{'Content-Type':mime,'Content-Length':fs.statSync(target).size});if(req.method==='HEAD')return res.end();
 fs.createReadStream(target).pipe(res);
});
require('./scripts/prepare-assets.cjs').prepare().finally(()=>server.listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('LUMI listening')));
