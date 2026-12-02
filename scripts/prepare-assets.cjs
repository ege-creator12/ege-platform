'use strict';
// Public-domain photograph is downloaded server-side, never in the child's browser.
// Source: https://commons.wikimedia.org/wiki/File:Spruce_trees_covered_with_snow_winter_time.jpg
const fs=require('node:fs/promises'),path=require('node:path');
const URL='https://upload.wikimedia.org/wikipedia/commons/4/4c/Spruce_trees_covered_with_snow_winter_time.jpg';
async function prepare(){
 const root=path.join(__dirname,'..','public'),a=path.join(root,'winter-photo.jpg'),b=path.join(root,'lumi','winter-photo.jpg');
 try{
  let bytes;try{bytes=await fs.readFile(a)}catch{
   const r=await fetch(URL,{signal:AbortSignal.timeout(10000),headers:{'User-Agent':'LUMI educational website asset preparation (public-domain photo)'}});
   if(!r.ok||!String(r.headers.get('content-type')).includes('image/jpeg'))throw Error('photo unavailable');
   bytes=Buffer.from(await r.arrayBuffer());
  }
  if(bytes.length<10000||bytes.length>3000000||bytes[0]!==255||bytes[1]!==216)throw Error('invalid JPEG');
  await Promise.all([fs.writeFile(a,bytes),fs.writeFile(b,bytes)]);console.log('Winter forest photograph ready');
 }catch(e){console.warn('Winter photo unavailable, using local scenic fallback:',e.message)}
}
module.exports={prepare};
if(require.main===module)prepare();
