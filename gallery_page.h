// Upload page served by the SmallTV at /gallery. The browser decodes GIF/PNG/JPEG, crops and resizes it,
// converts it to big-endian RGB565 frames and uploads the raw bytes (see gallery.h for storage).
#pragma once
namespace gallery {
static const char PAGE[] = R"HTML(<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width">
<title>rippedtv - GIFs & photos</title>
<style>
body{background:#0f0d09;color:#fff3dc;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:1000px;margin:0 auto;padding:26px 18px 60px;color-scheme:dark}
h1{font-size:30px;font-weight:800;margin:14px 0 6px}a{color:#fec11a;font-weight:700;text-decoration:none}small{color:#b3a78f;font-size:14px}
.card{background:#1d1912;border-radius:22px 16px 24px 18px/18px 24px 16px 22px;padding:20px;margin-top:14px}
button,select{background:#fec11a;color:#0b0a08;border:0;border-radius:15px 12px 16px 13px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;max-width:100%}
select{background:#0f0d09;color:#fff3dc;border:2px solid #3b3327;font-weight:400}button.x{background:#3b3327;color:#fff3dc;padding:6px 11px;font-size:14px}button:disabled{opacity:.4}
:focus-visible{outline:3px solid #fff3dc;outline-offset:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:20px 16px;margin-top:16px}
.grid div{text-align:center;font-size:14px;color:#b3a78f;overflow-wrap:anywhere}.grid button{margin-top:5px}
.grid canvas{width:100%;aspect-ratio:1;background:#000;border:4px solid #3b3327;border-radius:20px 16px 22px 17px;display:block;margin-bottom:6px;image-rendering:pixelated;box-sizing:border-box}
.bar{height:14px;background:#3b3327;border-radius:7px;margin:6px 0;overflow:hidden}.bar i{display:block;height:100%;background:#fec11a;border-radius:7px}
#msg{color:#6fcb75;min-height:1.5em}
</style>
<a href="/">&larr; Settings</a><h1>Gallery</h1>
<div class=card>
<div class=bar><i id=used></i></div><small id=usedt>loading...</small>
<p><select id=size><option value=auto>Size: auto (GIF small, photo full)</option><option value=120>Small 120x120 (more frames)</option><option value=240>Full screen 240x240</option></select></p>
<p><input type=file id=file accept="image/gif,image/png,image/jpeg,image/webp" hidden>
<button id=add onclick="file.click()">Add GIF / photo</button></p>
<p><small>Clock picture: <span id=clk>none</span></small> <button class=x id=astro onclick="useClock(-1)">remove from clock</button></p>
<div id=msg></div>
<div class=grid id=grid></div></div>
<script>
const $=id=>document.getElementById(id);let state={free:0,items:[]};

// ---- GIF decoder (composited frames as ImageData) ----
function lzw(d,min,n){const out=new Uint8Array(n),pre=new Int16Array(4096),suf=new Uint8Array(4096),stk=new Uint8Array(4097);
 const clr=1<<min,eoi=clr+1;let size=min+1,mask=(1<<size)-1,next=eoi+1,old=-1,first=0,op=0,acc=0,bits=0,di=0;
 for(let i=0;i<clr;i++){pre[i]=-1;suf[i]=i}
 while(op<n){while(bits<size){if(di>=d.length)return out;acc|=d[di++]<<bits;bits+=8}
  const code=acc&mask;acc>>>=size;bits-=size;
  if(code===clr){size=min+1;mask=(1<<size)-1;next=eoi+1;old=-1;continue}
  if(code===eoi)break;
  if(old<0){out[op++]=suf[code];old=first=code;continue}
  let sp=0,c=code;if(code>=next){stk[sp++]=first;c=old}
  while(c>=clr){stk[sp++]=suf[c];c=pre[c]}
  first=suf[c];stk[sp++]=first;
  if(next<4096){pre[next]=old;suf[next]=first;next++;if(next>mask&&size<12){size++;mask=(1<<size)-1}}
  while(sp&&op<n)out[op++]=stk[--sp];old=code}
 return out}
function decodeGif(buf){const b=new Uint8Array(buf);let p=6;const u16=()=>b[p++]|b[p++]<<8;
 if(String.fromCharCode(...b.subarray(0,3))!=='GIF')throw Error('not a GIF');
 const W=u16(),H=u16(),f=b[p++];p+=2;let gct=null;
 if(f&128){const n=3<<((f&7)+1);gct=b.subarray(p,p+n);p+=n}
 let cur=new Uint8ClampedArray(W*H*4);const frames=[];let g={disp:0,delay:100,ti:-1};
 while(p<b.length){const t=b[p++];
  if(t===0x21){const l=b[p++];
   if(l===0xF9){p++;const pf=b[p++],dl=u16(),ti=b[p++];p++;g={disp:pf>>2&7,delay:dl*10||100,ti:pf&1?ti:-1}}
   else{let n;while((n=b[p++]))p+=n}}
  else if(t===0x2C){const x=u16(),y=u16(),w=u16(),h=u16(),fl=b[p++];let ct=gct;
   if(fl&128){const n=3<<((fl&7)+1);ct=b.subarray(p,p+n);p+=n}
   const min=b[p++],parts=[];let n,len=0;while((n=b[p++])){parts.push(b.subarray(p,p+n));len+=n;p+=n}
   const data=new Uint8Array(len);let o=0;for(const q of parts){data.set(q,o);o+=q.length}
   const px=lzw(data,min,w*h),rows=[];
   if(fl&64){for(const[s,st]of[[0,8],[4,8],[2,4],[1,2]])for(let r=s;r<h;r+=st)rows.push(r)}else for(let r=0;r<h;r++)rows.push(r);
   const prev=g.disp===3?cur.slice():null;
   for(let i=0;i<w*h;i++){const c=px[i];if(c===g.ti||!ct)continue;
    const X=x+i%w,Y=y+rows[(i/w)|0];if(X>=W||Y>=H)continue;const k=(Y*W+X)*4;
    cur[k]=ct[c*3];cur[k+1]=ct[c*3+1];cur[k+2]=ct[c*3+2];cur[k+3]=255}
   frames.push({img:new ImageData(cur.slice(),W,H),delay:g.delay});
   if(g.disp===2)for(let r=y;r<y+h&&r<H;r++)cur.fill(0,(r*W+x)*4,(r*W+Math.min(x+w,W))*4);
   else if(prev)cur=prev;
   g={disp:0,delay:100,ti:-1}}
  else break}
 if(!frames.length)throw Error('no frames');return frames}

// ---- convert to SmallTV format ----
function toRGB565(src,s){const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,s,s);
 const sw=src.width,sh=src.height,k=Math.max(s/sw,s/sh);x.imageSmoothingQuality='high';
 x.drawImage(src,(s-sw*k)/2,(s-sh*k)/2,sw*k,sh*k);   // crop to fill the square
 const d=x.getImageData(0,0,s,s).data,o=new Uint8Array(s*s*2);
 for(let i=0,j=0;i<d.length;i+=4,j+=2){const v=(d[i]&248)<<8|(d[i+1]&252)<<3|d[i+2]>>3;o[j]=v>>8;o[j+1]=v&255}
 return o}
// Pack rows (see row_px in gallery.h): uint32 LE offset per row, then per row
// 0..127 = n+1 literal pixels, 128..255 = run of n-127 copies. null if it would not be smaller.
function pack(raw,w,rows){const out=[],tab=new DataView(new ArrayBuffer(rows*4));let pos=rows*4;
 for(let r=0;r<rows;r++){tab.setUint32(r*4,pos,true);const b=r*w*2,px=i=>raw[b+i*2]<<8|raw[b+i*2+1];let x=0;
  while(x<w){let k=1;while(x+k<w&&k<128&&px(x+k)===px(x))k++;
   if(k>=2){out.push(127+k,raw[b+x*2],raw[b+x*2+1]);x+=k;pos+=3;continue}
   const s=x;while(x<w&&x-s<128&&!(x+1<w&&px(x+1)===px(x)))x++;
   out.push(x-s-1);for(let i=s;i<x;i++)out.push(raw[b+i*2],raw[b+i*2+1]);pos+=1+(x-s)*2}}
 if(pos>=raw.length)return null;
 const o=new Uint8Array(pos);o.set(new Uint8Array(tab.buffer));o.set(out,rows*4);return o}
function unpackRow(b,w,r,dst){let p=b[r*4]|b[r*4+1]<<8|b[r*4+2]<<16|b[r*4+3]<<24,x=0;
 while(x<w&&p<b.length){let n=(b[p]&127)+1;const run=b[p++]&128;
  for(let k=0;k<n&&x<w;k++,x++){const q=run?p:p+k*2;dst[x*2]=b[q];dst[x*2+1]=b[q+1]}p+=run?2:n*2}}
async function add(file){
 $('msg').textContent='Converting '+file.name+'...';
 let frames;
 if(/gif$/i.test(file.type)){frames=decodeGif(await file.arrayBuffer());
  frames=await Promise.all(frames.map(async f=>({src:await createImageBitmap(f.img),delay:f.delay})))}
 else frames=[{src:await createImageBitmap(file),delay:0}];
 const s=$('size').value==='auto'?(frames.length>1?120:240):+$('size').value;
 const per=s*s*2,fit=Math.max(1,Math.floor((state.free-4096)/per));  // packing usually frees more
 if(fit<1)throw Error('No space left. Delete something first.');
 const step=Math.ceil(frames.length/fit),keep=frames.filter((_,i)=>i%step===0).slice(0,fit);
 const delay=Math.round(keep.reduce((a,f)=>a+f.delay,0)/keep.length*step)||100;
 const body=new Uint8Array(per*keep.length);keep.forEach((f,i)=>body.set(toRGB565(f.src,s),i*per));
 const packed=pack(body,s,s*keep.length);
 const name=file.name.replace(/\.[^.]*$/,'').replace(/[^A-Za-z0-9 _.-]/g,'_').slice(0,19)||'image';
 $('msg').textContent=`Uploading ${keep.length} frame(s)`+(step>1?` (kept every ${step}${step==2?'nd':step==3?'rd':'th'} frame to fit)`:'')+'...';
 const r=await fetch(`/gallery/upload?w=${s}&h=${s}&frames=${keep.length}&delay=${delay}&name=${encodeURIComponent(name)}&rle=${packed?1:0}`,
  {method:'POST',headers:{'Content-Type':'application/octet-stream'},body:packed||body});
 if(!r.ok)throw Error(await r.text());$('msg').textContent='Added '+name+'.'}
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;$('add').disabled=true;
 try{await add(f)}catch(e){$('msg').textContent='Error: '+e.message}$('add').disabled=false;load()};

// ---- list ----
async function thumb(i,c,w,h,rle){let b=new Uint8Array(await (await fetch('/gallery/frame?i='+i)).arrayBuffer());
 if(rle){const raw=new Uint8Array(w*h*2);for(let r=0;r<h;r++)unpackRow(b,w,r,raw.subarray(r*w*2));b=raw}
 c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);
 for(let p=0,q=0;p<b.length;p+=2,q+=4){const v=b[p]<<8|b[p+1];im.data[q]=v>>8&248;im.data[q+1]=v>>3&252;im.data[q+2]=v<<3&248;im.data[q+3]=255}
 x.putImageData(im,0,0)}
async function del(i,name){if(!confirm('Delete '+name+'?'))return;$('msg').textContent='Deleting...';
 const r=await fetch('/gallery/delete?i='+i,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:new Uint8Array(0)});
 $('msg').textContent=r.ok?'Deleted.':'Delete failed.';load()}
async function useClock(i){await fetch('/gallery/clock?i='+i,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:new Uint8Array(0)});load()}
async function load(){state=await (await fetch('/gallery/list')).json();
 const used=state.items.reduce((a,e)=>a+e.size,0),total=used+state.free;
 $('used').style.width=(100*used/total)+'%';$('usedt').textContent=`${(used/1e6).toFixed(2)} / ${(total/1e6).toFixed(2)} MB used`;
 $('grid').innerHTML=state.items.map((e,i)=>`<div><canvas id=t${i}></canvas>${e.name}<br>${e.frames>1?e.frames+' frames':'photo'} &middot; ${e.w}px<br>${state.clock===i?'<b style=color:#fec11a>on clock</b>':`<button class=x onclick="useClock(${i})">use on clock</button>`} <button class=x onclick="del(${i},'${e.name}')">delete</button></div>`).join('')||'<small>Nothing yet. Add a GIF or photo.</small>';
 $('clk').textContent=state.clock>=0?state.items[state.clock].name:'none';$('astro').hidden=state.clock<0;
 for(const[i,e]of state.items.entries())await thumb(i,$('t'+i),e.w,e.h,e.rle)}
load();
</script>)HTML";
}  // namespace gallery
