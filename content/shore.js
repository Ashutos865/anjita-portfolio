/* The shore: a paper theatre, used twice: under the hero (#shore) and, at dusk, at the end of the page (#endsea).
   Sky, sun, clouds, gulls, waves, boat, beam and beach are drawn on one canvas.
   The lighthouse and the rope wound around it are one SVG fixed to the beach, in front of the page's scrolling yarn. */
(function(){
function scene(host,o){
if(!host)return;
const cv=document.createElement('canvas'),c=cv.getContext('2d');host.appendChild(cv);
const tower=document.createElementNS('http://www.w3.org/2000/svg','svg');tower.setAttribute('class','tower');host.appendChild(tower);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
let G,S={},t=0,last=0,raf=0,seen=false;
const boat={x:0,y:0,a:0,vy:0,va:0,up:0,roll:0},rings=[],swells=[];
let wound=o.wind&&!calm.matches?0:1,lit=wound,turnsF=[],uid=o.dusk?'e':'s';

/* ---------- geometry ---------- */
function geo(){
 const W=document.documentElement.clientWidth,mob=W<700,H=mob?340:450,k=mob?.76:1;
 const yb=document.getElementById('yb').getBoundingClientRect(),LX=mob?W-82:yb.left+yb.width/2+55;
 const hy=Math.round(H*.45),shoreY=H-(mob?46:48),span=shoreY-hy;
 /* back to front: position, height, wavelength, speed, colour */
 const L=[[0,1.3,58,9,'#d5e8dd'],[.1,2.4,88,14,'#bcdcd0'],[.24,3.8,128,21,'#9ccabd'],[.45,6,196,32,'#74b2a4'],[.7,7.6,264,45,'#549b8e']]
  .map((l,i)=>({y:hy+span*l[0],a:l[1]*(mob?.78:1),k:TAU/(l[2]*(mob?.74:1)),v:l[3]*(mob?.8:1),col:l[4],ph:i*2.3,i}));
 return{W,H,mob,k,LX,hy,shoreY,L,lampY:H-70-250*k-24*k,sunX:W*(mob?.5:.6),sunR:mob?40:70,boatX:W*(mob?.25:.31),boatS:mob?.68:1.12,moundW:mob?125:190};
}

/* ---------- things drawn once ---------- */
function sprite(w,h,draw){const d=Math.min(2,devicePixelRatio||1),s=document.createElement('canvas');s.width=Math.ceil(w*d);s.height=Math.ceil(h*d);const x=s.getContext('2d');x.scale(d,d);draw(x);s.w=w;s.h=h;return s}
function rnd(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function columns(x,X,Y,w,h,gap=3.1,ink='#4b463e'){x.fillStyle=ink;for(let y=0,i=0;y<h;y+=gap,i++)x.fillRect(X,Y+y,w*(i%6===5?.35+rnd(i+X)*.4:.93+rnd(i*3+X)*.07),.95)}
function newsprint(w,h){return sprite(w,h,x=>{
 x.fillStyle='#f5f0e3';x.fillRect(0,0,w,h);x.fillStyle='#26231f';x.textAlign='center';
 x.font='700 30px "Cormorant Garamond",Georgia,serif';x.fillText('The Daily Yarn',w/2,30);
 x.fillRect(8,37,w-16,1.6);x.fillRect(8,40,w-16,.6);
 x.font='700 17px "Cormorant Garamond",Georgia,serif';x.fillText('Stories people remember',w/2,57);
 const cw=(w-16)/4-5;for(let i=0;i<4;i++){const X=8+i*(cw+6.6);if(i===1){x.fillStyle='#b9b2a0';x.fillRect(X,66,cw*2+6,40);x.fillStyle='#6d665a';x.beginPath();x.moveTo(X,106);x.lineTo(X+cw*.6,82);x.lineTo(X+cw,95);x.lineTo(X+cw*1.5,76);x.lineTo(X+cw*2+6,106);x.fill();columns(x,X,111,cw,h-116)}else columns(x,X,i===2?111:66,cw,h-(i===2?116:70))}
})}
function poly(x,p){x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath()}
function face(x,p,tex,tx,ty,rot,sc,shade,light){x.save();poly(x,p);x.clip();x.save();x.translate(tx,ty);x.rotate(rot);x.scale(sc,sc);x.drawImage(tex,0,0,tex.w,tex.h);x.restore();if(shade){x.fillStyle=shade;x.fillRect(-200,-200,400,400)}if(light){const g=x.createLinearGradient(...light[0]);g.addColorStop(0,light[1]);g.addColorStop(1,light[2]);x.fillStyle=g;x.fillRect(-200,-200,400,400)}x.restore()}
function drawBoat(tex){const plain=sprite(240,90,x=>{x.fillStyle='#f7f2e6';x.fillRect(0,0,240,90);for(let i=0;i<5;i++)columns(x,6+i*47,2,42,86,3.4,'#8a8374')});return sprite(230,200,x=>{x.translate(115,150);x.lineJoin='round';
 const tl=[-102,-42],tr=[102,-42];
 poly(x,[tl,[0,-27],tr,[0,-6]]);x.fillStyle='#8d836e';x.fill();
 face(x,[[0,-134],[-50,-22],[0,-8]],tex,-84,-178,0,.67,'rgba(255,253,244,.12)');
 face(x,[[0,-134],[50,-22],[0,-8]],tex,-26,-178,0,.67,'rgba(92,76,52,.2)');
 const hull=[tl,[0,-13],tr,[58,40],[-58,40]];
 face(x,hull,plain,-118,-46,0,1,null,[[0,-40,0,40],'rgba(255,252,240,.18)','rgba(92,76,52,.26)']);
 poly(x,[tl,[-58,40],[-34,-23]]);x.fillStyle='rgba(255,253,245,.34)';x.fill();
 poly(x,[tr,[58,40],[34,-23]]);x.fillStyle='rgba(70,56,36,.24)';x.fill();
 poly(x,[[0,-13],[58,40],[-58,40]]);x.fillStyle='rgba(70,56,36,.07)';x.fill();
 poly(x,[[-44,-6],[44,-6],[50,13],[-50,13]]);x.fillStyle='#fbf7ec';x.fill();x.fillStyle='#26231f';x.textAlign='center';x.font='700 15.5px "Cormorant Garamond",Georgia,serif';x.fillText('The Daily Yarn',0,6.4);x.fillRect(-44,10,88,1);
 x.strokeStyle='rgba(52,44,32,.5)';x.lineWidth=.9;poly(x,hull);x.stroke();poly(x,[[0,-134],[-50,-22],[0,-8],[50,-22]]);x.stroke();
 x.strokeStyle='rgba(255,253,245,.75)';x.lineWidth=1.3;x.beginPath();x.moveTo(-101,-41);x.lineTo(0,-12);x.lineTo(101,-41);x.stroke();
 x.strokeStyle='rgba(52,44,32,.3)';x.lineWidth=.8;x.beginPath();x.moveTo(0,-133);x.lineTo(0,-9);x.moveTo(-34,-23);x.lineTo(-58,40);x.moveTo(34,-23);x.lineTo(58,40);x.stroke();
})}
function drawSun(r){const m=16;return sprite(r*2+m*2,r*2+m*2,x=>{x.translate(r+m,r+m);
 /* one soft ball of light: pale at the heart, deeper orange towards the edge and the horizon */
 const g=x.createRadialGradient(0,-r*.12,r*.05,0,0,r);g.addColorStop(0,'#fff0c2');g.addColorStop(.3,'#ffd98a');g.addColorStop(.62,'#ffb850');g.addColorStop(.88,'#fb9a30');g.addColorStop(1,'#f58a22');
 x.shadowColor='rgba(255,160,54,.85)';x.shadowBlur=r*.3;x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.shadowColor='transparent';
 const v=x.createLinearGradient(0,-r*.2,0,r*.5);v.addColorStop(0,'rgba(240,104,24,0)');v.addColorStop(1,'rgba(240,104,24,.34)');x.fillStyle=v;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
})}
function drawCloud(w,tex,seed){const h=w*.42;return sprite(w+12,h+12,x=>{
 const p=new Path2D(),b=h*.92;p.arc(w*.17,b-h*.2,h*.2,Math.PI*.5,Math.PI*1.5);p.arc(w*.36,b-h*.42,h*.31,Math.PI*1.05,Math.PI*1.75);p.arc(w*.6,b-h*.46,h*.38,Math.PI*1.2,Math.PI*1.9);p.arc(w*.83,b-h*.22,h*.22,Math.PI*1.4,Math.PI*.5);p.closePath();
 x.save();x.translate(4,5);x.fillStyle='rgba(60,84,62,.13)';x.fill(p);x.restore();
 x.save();x.clip(p);x.fillStyle='#fbf9f1';x.fillRect(0,0,w,h);x.globalAlpha=.3;x.translate(w*.1,-20-seed*14);x.rotate(-.06+seed*.05);x.drawImage(tex,0,0,w*1.1,w*1.2);x.restore();
 x.strokeStyle='rgba(92,104,82,.38)';x.lineWidth=1;x.stroke(p);
})}
function drawBeach(g,part){const{W,H,shoreY,LX,moundW:m,k}=g,top=H-73;return sprite(W,H,x=>{
 const mound=(dy,w)=>{x.beginPath();x.moveTo(-5,H);x.lineTo(-5,shoreY+dy);for(let X=0;X<=W+8;X+=8){const q=part?clamp((1-Math.abs(X-LX)/w)*1.7):0,e=q*q*(3-2*q);x.lineTo(X,mix(shoreY+(part?34:0)+dy+Math.sin(X*.011)*2.4+Math.sin(X*.031)*1.2,top+dy*.5,e))}x.lineTo(W+8,H);x.closePath()};
 if(part){mound(-3,m*1.12);x.fillStyle='rgba(150,110,60,.13)';x.fill();mound(0,m*1.05);x.fillStyle='#dcc59d';x.fill()}mound(part?3:0,m);x.fillStyle='#f3e5cb';x.fill();x.save();x.clip();
 for(let i=0;i<W/7;i++){const X=rnd(i)*W,Y=mix(top,H,rnd(i+900));x.fillStyle=i%5?'rgba(190,156,104,.42)':'rgba(255,252,240,.9)';x.beginPath();x.arc(X,Y,.7+rnd(i+40)*.8,0,TAU);x.fill()}
 x.strokeStyle='rgba(196,164,112,.35)';x.lineWidth=1.2;for(let r=0;r<(part?0:2);r++){x.beginPath();for(let X=0;X<=W;X+=10)x[X?'lineTo':'moveTo'](X,shoreY+22+r*9+Math.sin(X*.02+r*2)*2.6);x.stroke()}
 x.restore();
 if(part){
 const stone=(X,Y,w,h,a,b)=>{poly(x,[[X-w,Y],[X-w*.72,Y-h*.72],[X-w*.08,Y-h],[X+w*.66,Y-h*.66],[X+w,Y]]);x.fillStyle=a;x.fill();poly(x,[[X-w*.08,Y-h],[X+w*.66,Y-h*.66],[X+w,Y],[X+w*.1,Y]]);x.fillStyle=b;x.fill()};
 stone(LX-m*.52,H-41,19*k,15*k,'#cdbb98','#b39f7a');stone(LX-m*.38,H-37,10*k,8*k,'#dccdae','#bfab86');if(!g.mob){stone(LX+m*.5,H-39,23,17,'#c6b491','#a8946f');stone(LX+m*.68,H-36,11,8,'#dccdae','#bfab86')}
 }else{/* a small starfish */
 const sx=g.mob?W*.2:W*.2,sy=H-29;x.save();x.translate(sx,sy);x.rotate(.3);x.scale(1,.72);x.beginPath();for(let i=0;i<10;i++){const r=i%2?4:11*Math.max(.85,k),a=i*Math.PI/5;x.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}x.closePath();x.lineJoin='round';x.lineWidth=3;x.strokeStyle=x.fillStyle='#ee9a6b';x.stroke();x.fill();x.restore();}
 /* torn paper edge into the white page */
 x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(-5,H+5);for(let X=0;X<=W+6;X+=6)x.lineTo(X,H-7+Math.sin(X*.017)*2.6+rnd(X)*3.4);x.lineTo(W+6,H+5);x.fill();x.globalCompositeOperation='source-over';
 x.beginPath();for(let X=0;X<=W+6;X+=6)x[X?'lineTo':'moveTo'](X,H-8.4+Math.sin(X*.017)*2.6+rnd(X)*3.4);if(!part){x.strokeStyle='#fffaf0';x.lineWidth=2.6;x.stroke()}
})}
function drawGrain(){const s=document.createElement('canvas');s.width=s.height=180;const x=s.getContext('2d');for(let i=0;i<5200;i++){x.fillStyle=rnd(i+7)>.5?'rgba(255,255,255,.10)':'rgba(24,52,40,.055)';x.fillRect(rnd(i)*180,rnd(i+9999)*180,1+rnd(i+5)*1.6,1)}return s}
function build(){
 G=geo();const d=Math.min(2,devicePixelRatio||1);host.style.height=G.H+'px';
 cv.style.left=-host.getBoundingClientRect().left+'px';cv.width=Math.round(G.W*d);cv.height=Math.round(G.H*d);cv.style.width=G.W+'px';cv.style.height=G.H+'px';cv.d=d;
 const tex=newsprint(240,262);S={boat:drawBoat(tex),sun:drawSun(G.sunR),beach:drawBeach(G,0),head:drawBeach(G,1),clouds:[drawCloud(G.mob?96:168,tex,0),drawCloud(G.mob?70:118,tex,1),drawCloud(G.mob?56:92,tex,2)]};
 S.grain=c.createPattern(drawGrain(),'repeat');
 drawTower();settle();frame(0);
}

/* ---------- moving parts ---------- */
/* Each sheet of water is one rigid shape sliding with the wind, plus a slow rise and fall, so it never wobbles or morphs. */
function surf(l,x){
 const u=x-l.v*t,p=l.k*u+l.ph;
 let y=l.y-l.a*(Math.cos(p)+.16*Math.cos(2*p)+.42*Math.cos(p*.381+l.ph*1.7))+l.a*.22*Math.sin(t*.55+l.ph);
 for(const r of rings){const e=t-r.t,q=(Math.abs(x-r.x)-e*120)/64;y-=9*((l.i+1)/5)*Math.exp(-q*q)*Math.exp(-e*.7)*clamp(e*3)}
 return y;
}
/* A tapped wave: a swell that comes in from the horizon. Each sheet of paper heaves up in turn as it passes, then it runs up the sand. */
const SW=5.4;
function heave(l){let v=0;for(const s of swells){const e=t-s.t,q=clamp(e/SW),Y=mix(s.y,G.shoreY+42,q*.6+q*q*(3-2*q)*.4),d=(l.y-Y)/(G.mob?25:34);v+=Math.exp(-d*d)*(.3+.7*l.i/4)*clamp(e*1.4)}return Math.min(1.1,v)}
const rise=()=>G.mob?30:42;
function lifted(l,x){return surf(l,x)-(l.h?l.h*rise()*(.86+.14*Math.sin(x*.0062+l.i*1.7+t*.3)):0)}
function sheet(l){l.h=swells.length?heave(l):0;const st=G.mob?6:8;l.pts=[];for(let x=-st*2;x<=G.W+st*2;x+=st)l.pts.push(x,lifted(l,x))}
function edge(l,dy){c.beginPath();const p=l.pts;c.moveTo(p[0],p[1]+dy);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]+dy)}
function layer(l){
 const{W,shoreY}=G,B=shoreY-20,fill=(dy,s)=>{edge(l,dy);c.lineTo(W+20,B);c.lineTo(-20,B);c.closePath();c.fillStyle=s;c.fill()};
 if(l.i){fill(-5,'rgba(16,74,58,.045)');fill(-2.8,'rgba(16,74,58,.07)')}
 fill(0,l.col);c.save();c.clip();c.translate((l.v*t)%180,0);c.fillStyle=S.grain;c.fillRect(-200,l.y-20,W+400,B-l.y+24);c.restore();
 if(l.h>.06)crest(l,B);
 edge(l,.6);c.strokeStyle='#fdfbf2';c.lineWidth=[1,1.4,2,2.6,3][l.i];c.lineJoin='round';c.stroke();
 if(l.i>1){edge(l,5+l.i*1.7);c.setLineDash([7,6]);c.lineDashOffset=-l.v*t;c.lineWidth=1.2;c.strokeStyle='rgba(255,253,242,.5)';c.stroke();c.setLineDash([])}
}
/* the face of the wave catches light; its lip is a scalloped strip of foam with a little spray */
function crest(l,B){const h=l.h,p=l.pts,m=G.mob?.75:1;
 c.save();edge(l,0);c.lineTo(G.W+20,B);c.lineTo(-20,B);c.closePath();c.clip();const y0=l.y-h*rise()-8,g=c.createLinearGradient(0,y0,0,y0+64*m);g.addColorStop(0,'rgba(226,246,232,'+(.62*Math.min(1,h))+')');g.addColorStop(1,'rgba(226,246,232,0)');c.fillStyle=g;c.fillRect(-20,y0-20,G.W+40,90*m);c.restore();
 const lip=(1.5+h*10)*(.4+.15*l.i)*m;c.beginPath();c.moveTo(p[0],p[1]-1);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]-1);
 for(let i=p.length-2;i>=0;i-=2){const u=p[i]-l.v*t;c.lineTo(p[i],p[i+1]+lip*(.35+.65*Math.abs(Math.sin(u*.055+Math.sin(u*.013)*1.4))))}c.closePath();c.fillStyle='#fffdf4';c.fill();
 if(h>.45&&l.i>1){const n=Math.round(G.W/34);c.fillStyle='rgba(255,253,244,'+clamp((h-.45)*2.2)*.9+')';for(let i=0;i<n;i++){const q=(rnd(i+l.i*50)+t*(.35+rnd(i)*.3))%1,x=(i+rnd(i+9))*34,hop=Math.sin(q*Math.PI);c.beginPath();c.arc(x+q*10,lifted(l,x)-hop*(8+rnd(i+3)*16)*m,(.9+rnd(i+77)*1.7)*m,0,TAU);c.fill()}}
}
function sun(){
 const{sunX:x,sunR:r,hy,W}=G,y=hy-r*.42,b=1+.035*Math.sin(t*.55)+.015*Math.sin(t*1.27);
 c.save();c.beginPath();c.rect(0,0,W,hy+4);c.clip();
 /* warm haze spreading along the horizon */
 c.save();c.translate(x,hy);c.scale(1,.3);const hr=r*6.2,z=c.createRadialGradient(0,0,0,0,0,hr);z.addColorStop(0,'rgba(255,170,78,.50)');z.addColorStop(.45,'rgba(255,190,110,.20)');z.addColorStop(1,'rgba(255,214,150,0)');c.fillStyle=z;c.fillRect(-hr,-hr,hr*2,hr);c.restore();
 /* glow around the sun, slowly breathing; it always fades out before the top of the scene */
 const R=Math.min(r*2.9*b,y-4),g=c.createRadialGradient(x,y,r*.6,x,y,R);g.addColorStop(0,'rgba(255,176,72,.62)');g.addColorStop(.28,'rgba(255,192,100,.34)');g.addColorStop(.6,'rgba(255,212,142,.12)');g.addColorStop(1,'rgba(255,222,168,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
 c.restore();c.drawImage(S.sun,x-S.sun.w/2,y-S.sun.h/2,S.sun.w,S.sun.h);
}
/* sunlight on the water: tapered glints that drift and twinkle, riding the waves and fading towards us */
function sunPath(l,n0,n){const{sunX:x,sunR:r,mob}=G;c.save();c.beginPath();c.rect(0,l.y,G.W,G.shoreY-l.y);c.clip();
 for(let i=0;i<n;i++){const j=n0+i,o=lifted(l,x)-l.y,y=l.y+(mob?6:8)+i*(mob?6:7.5)+o,w=r*(.94-j*.085),h=(mob?1.5:2.1)-j*.1;
  for(let s=0;s<3;s++){const q=Math.sin(j*12.9+s*78.2)*.5+.5,tw=.55+.45*Math.sin(t*(.8+q*.7)+j*2.1+s*2.6),cx=x+(s-1)*w*.62+Math.sin(t*.4+j*1.7+s)*r*.07,hw=w*(s===1?.62:.34)*(.8+.3*q);
   c.fillStyle=(s===1?'rgba(255,196,104,':'rgba(255,176,82,')+((.95-j*.095)*(.45+.55*tw)).toFixed(3)+')';c.beginPath();c.moveTo(cx-hw,y);c.quadraticCurveTo(cx,y-h*2,cx+hw,y);c.quadraticCurveTo(cx,y+h*2,cx-hw,y);c.fill()}}
 c.restore()}
function clouds(){const{W,H,mob}=G;[[.06,.1,5.2],[.4,.03,3.4],[.86,.16,4.3]].forEach((q,i)=>{const s=S.clouds[i],span=W+s.w*2;const x=((q[0]*span+t*q[2])%span)-s.w,y=H*q[1]+Math.sin(t*.4+i*2)*3;c.drawImage(s,x,y,s.w,s.h)})}
function gull(x,y,s,f,lean){c.save();c.translate(x,y);c.rotate(lean);c.scale(s,s);
 const u=-34*f;
 poly(c,[[-6,0],[7,0],[19,u*.86-2]]);c.fillStyle='#b9b4a2';c.fill();
 poly(c,[[-20,-1.5],[-7,-4],[20,2],[9,5],[-6,4.5]]);c.fillStyle='#f4f0e4';c.fill();c.strokeStyle='rgba(60,54,42,.5)';c.lineWidth=.8/s;c.stroke();
 poly(c,[[-7,0],[7,1.5],[0,u]]);c.fillStyle='#fbf8ee';c.fill();c.stroke();poly(c,[[0,u],[7,1.5],[2,1]]);c.fillStyle='#d5cfbd';c.fill();
 c.strokeStyle='rgba(60,54,42,.38)';c.lineWidth=.9/s;for(let i=1;i<4;i++){const k=i/4;c.beginPath();c.moveTo(mix(-7,0,k)+1.4,mix(0,u,k));c.lineTo(mix(3,0,k),mix(1,u,k));c.stroke()}
 poly(c,[[-20,-1.5],[-27,.8],[-18,1.4]]);c.fillStyle='#a3e635';c.fill();c.restore()}
function gulls(){const{W,H,mob}=G,n=mob?2:3;for(let i=0;i<n;i++){const span=W+240,x=W+120-((t*(17+i*3)+i*span*.27+W*.42)%span),y=H*(.17+.075*i)+Math.sin(t*.6+i*2.2)*11,ph=t*(4.6+i*.5)+i*2,gl=clamp(Math.sin(t*.37+i*1.9)*2.2+.6);gull(x,y,(mob?.82:1.3)-i*.16,mix(.6,.36+Math.sin(ph)*.6,gl),Math.cos(t*.6+i*2.2)*.1)}}
/* The boat floats: it rides the average height and slope of the water under its hull, through a damped spring, so it has weight. */
function float(){const l=G.L[3],w=52*G.boatS;let y=0,sl=0;for(let i=-2;i<=2;i++){const v=surf(l,boat.x+i*w/2);y+=v/5;sl+=v*i/(10*w/2)}return{y,a:clamp(Math.atan(sl)*.85,-.13,.13)}}
function ride(){const l=G.L[3],h=l.h||0;boat.up=h*rise()*.94;boat.roll=swells.length?Math.sin(t*1.5)*.05*Math.min(1,h*1.6):0}
function settle(){boat.x=G.boatX;const f=float();boat.y=f.y;boat.a=f.a;boat.vy=boat.va=0}
function moveBoat(dt){if(!dt)return;boat.x=G.boatX+Math.sin(t*.085)*(G.mob?10:46);const f=float();for(let i=0;i<2;i++){const h=dt/2;boat.vy+=((f.y-boat.y)*16-boat.vy*6.6)*h;boat.y+=boat.vy*h;boat.va+=((f.a-boat.a)*9-boat.va*4.6)*h;boat.a+=boat.va*h}}
function drawBoatNow(){const b=S.boat,s=G.boatS;c.save();c.translate(boat.x,boat.y-boat.up-19*s);c.rotate(boat.a+boat.roll);c.scale(s,s);
 c.drawImage(b,-115,-150,b.w,b.h);c.restore()}
/* where hull meets water: soft reflection, a line of foam, and a short wake behind */
function waterline(){const l=G.L[3],s=G.boatS,b=S.boat,x=boat.x;
 c.save();edge(l,2);c.lineTo(G.W+20,G.shoreY);c.lineTo(-20,G.shoreY);c.closePath();c.clip();c.globalAlpha=.13;c.translate(x,boat.y-boat.up+16*s);c.rotate(-boat.a-boat.roll);c.scale(s,-s*.5);c.drawImage(b,-115,-150,b.w,b.h);c.restore();
 const foam=(x0,x1,dy,w,al)=>{c.beginPath();for(let i=0;i<=12;i++){const X=mix(x0,x1,i/12),Y=lifted(l,X)+dy;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.lineCap='round';c.lineWidth=w;c.strokeStyle='rgba(255,254,246,'+al+')';c.stroke()};
 foam(x-80*s,x+84*s,.6,4.6*Math.max(.8,s),1);foam(x-58*s,x+64*s,6.5*s,1.8,.6);
 for(let i=0;i<3;i++){const p=(t*.22+i/3)%1,len=(26-p*10)*s,X=x-(88+p*74)*s;foam(X-len,X,(5+i%2*4)*s,2.2,(1-p)*.75*clamp(p*6))}
}
function beam(){
 if(lit<.01)return;const{LX:x,lampY:y,k,mob}=G,a=t*.42+.5,co=Math.cos(a),si=Math.sin(a);
 for(const d of[1,-1]){const h=co*d,front=si*d,len=(mob?300:820)*Math.abs(h),dir=h>0?-1:1;if(len<30)continue;
  const sp=(mob?26:58)*(.6+.4*Math.abs(h)),drop=len*.09,al=lit*(front>0?.62:.4)*clamp(Math.abs(h)*1.6)*(o.dusk?.42:1);
  const g=c.createLinearGradient(x,y,x+dir*len,y+drop);g.addColorStop(0,`rgba(252,222,112,${al})`);g.addColorStop(.45,`rgba(250,230,150,${al*.5})`);g.addColorStop(1,'rgba(250,236,170,0)');c.fillStyle=g;
  for(const w of o.dusk?[1,.84,.68,.52,.36,.2]:[1,.55]){c.beginPath();c.moveTo(x,y-5*k*w);c.lineTo(x+dir*len,y+drop-sp*w);c.lineTo(x+dir*len,y+drop+sp*w);c.lineTo(x,y+5*k*w);c.closePath();c.fill()}
 }
 const fl=lit*(.45+.55*Math.pow(Math.abs(si),6)),R=(mob?40:64)*(.7+.5*fl),g=c.createRadialGradient(x,y,1,x,y,R);g.addColorStop(0,`rgba(255,240,170,${.95*fl})`);g.addColorStop(.35,`rgba(253,222,120,${.5*fl})`);g.addColorStop(1,'rgba(253,222,120,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
}
function wash(){
 const{W,H,shoreY,mob}=G,surge=swells.reduce((a,s)=>a+Math.sin(Math.PI*clamp((t-s.t-SW*.5)/3.6)),0),run=Math.sin(t*.42)*(1-.5*clamp(surge))+clamp(surge)*1.7,st=8,edge=x=>shoreY+(mob?5:7)+run*(mob?6:8)+Math.sin(x*.012-t*.3)*4+Math.sin(x*.029-t*.42)*2.2;
 
 const line=o=>{c.beginPath();for(let x=-st;x<=W+st;x+=st){const Y=edge(x)+o;x<0?c.moveTo(x,Y):c.lineTo(x,Y)}};
 c.save();
 line(6-run*3);c.lineTo(W+st,shoreY+1);c.lineTo(-st,shoreY+1);c.fillStyle='rgba(190,150,96,.24)';c.fill();
 const wg=c.createLinearGradient(0,shoreY-26,0,shoreY+12);wg.addColorStop(0,'#549b8e');wg.addColorStop(1,'#a9d3c6');line(0);c.lineTo(W+st,shoreY-26);c.lineTo(-st,shoreY-26);c.fillStyle=wg;c.fill();
 line(0);c.strokeStyle='#fffdf5';c.lineWidth=(mob?3:4)+clamp(surge)*4;c.lineJoin='round';c.stroke();line(-7);c.strokeStyle='rgba(255,253,245,.6)';c.lineWidth=1.3;c.setLineDash([10,7,3,7]);c.stroke();c.setLineDash([]);c.restore();
}
function grass(){const{LX,H,moundW:m,k,mob}=G;const tuft=(X,Y,n,h)=>{for(let i=0;i<n;i++){const o=(i-(n-1)/2),hh=h*(1-.09*Math.abs(o))*(.86+rnd(i+X)*.28),b=o*5+Math.sin(t*1.25+X*.02+i*.35)*4.5+2;c.beginPath();c.moveTo(X+o*2.6-1.6,Y);c.quadraticCurveTo(X+o*2.7+b*.25,Y-hh*.6,X+o*3+b*1.3,Y-hh);c.quadraticCurveTo(X+o*2.7+b*.25+2.6,Y-hh*.5,X+o*2.6+1.8,Y);c.closePath();c.fillStyle=['#176740','#7aab35','#a3cf4e'][i%3];c.fill()}};
 tuft(LX-m*.4,H-52*k-(mob?12:0),7,34*k);tuft(LX+(mob?34:m*.38),H-(mob?50:52),mob?5:8,38*k);if(!mob)tuft(LX-m*.68,H-36,5,20)}

/* ---------- lighthouse ---------- */
/* Origin: top centre of the tower. 250 tall, 52 wide at the top, 92 at the foot. */
function drawTower(){
 const{LX,H,k}=G,hw=y=>26+20*y/250,n=v=>v.toFixed(1),sag=y=>hw(y)*.17;
 tower.setAttribute('width',180);tower.setAttribute('height',400);tower.setAttribute('viewBox','-90 -110 180 400');
 tower.style.width=180*k+'px';tower.style.height=400*k+'px';tower.style.left=(LX-host.getBoundingClientRect().left-90*k)+'px';tower.style.top=(H-70-250*k-110*k)+'px';
 const band=(a,b,f)=>'<path fill="url(#'+uid+f+')" d="M'+n(-hw(a))+' '+a+'Q0 '+n(a+sag(a)*2)+' '+n(hw(a))+' '+a+'L'+n(hw(b))+' '+b+'Q0 '+n(b+sag(b)*2)+' '+n(-hw(b))+' '+b+'Z"/>';
 /* rope: three snug turns, one sweep across, three snug turns */
 const turns=[[30,39],[39,48],[48,57],[57,120],[120,129],[129,138],[138,147]],seg=(a,b,front)=>{const p=[],N=36;for(let i=0;i<=N;i++){const q=front?i/N/2:.5+i/N/2,th=q*TAU,e=b-a>20?q*q*(3-2*q):q,yc=a+(b-a)*e,R=hw(yc)+2.4;p.push([-Math.cos(th)*R,yc+Math.sin(th)*hw(yc)*.3])}return p};
 const line=p=>'M'+p.map(q=>n(q[0])+' '+n(q[1])).join('L');
 const rope=p=>{const d=line(p);let m='',acc=0;for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],L=Math.hypot(x1-x0,y1-y0),tx=(x1-x0)/L,ty=(y1-y0)/L;let q=4.4-acc;while(q<=L){const X=x0+tx*q,Y=y0+ty*q;m+='M'+n(X-tx*2-ty*-3)+' '+n(Y-ty*2-tx*3)+'L'+n(X+tx*2+ty*-3)+' '+n(Y+ty*2+tx*3);q+=4.4}acc=(acc+L)%4.4}
  return '<path d="'+d+'" stroke="#0b2e1c" stroke-opacity=".20" stroke-width="9" transform="translate(.6 3)"/><path d="'+d+'" stroke="#4c6f31" stroke-width="8.6"/><path d="'+d+'" stroke="#86ad54" stroke-width="6.8"/><path d="'+d+'" stroke="#a9cb78" stroke-width="3.4" transform="translate(-.3 -1.1)"/><path d="'+m+'" stroke="#5b8038" stroke-width="1.1" stroke-opacity=".85"/><path d="'+d+'" stroke="#e2f0c0" stroke-width="1.1" stroke-opacity=".7" transform="translate(-.4 -2.1)"/>'};
 const g=(id,s)=>'<linearGradient id="'+uid+id+'" x1="0" x2="1">'+s.map(q=>'<stop offset="'+q[0]+'" stop-color="'+q[1]+'"/>').join('')+'</linearGradient>';
 const win=(y,s)=>'<g transform="translate(-2 '+y+') scale('+s+')"><path d="M-7 11V-3a7 7 0 0 1 14 0V11Z" fill="#ffe08a" stroke="#0c3f28" stroke-width="2"/><path d="M0-10V11M-7 1H7" stroke="#0c3f28" stroke-width="1.2"/><path d="M-9.5 12.5H9.5" stroke="#f7f3e4" stroke-width="3" stroke-linecap="round"/></g>';
 let s='<defs>'+g('lhC',[[0,'#e2dec9'],[.22,'#fffef8'],[.55,'#f7f4e7'],[1,'#c6c2aa']])+g('lhG',[[0,'#1c6641'],[.24,'#43986a'],[.55,'#2b7c51'],[1,'#0f4229']])+g('lhR',[[0,'#2b7c51'],[.28,'#6fb53f'],[.6,'#2f8350'],[1,'#0d3f27']])+g('lhS',[[0,'#d8cfb6'],[.3,'#f3ecd8'],[1,'#ab9f80']])+'</defs>';
 s+='<ellipse cx="6" cy="263" rx="78" ry="12" fill="#8a6d3c" opacity=".20"/>';
 s+='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+turns.slice(0,-1).map(()=>'<g class="rb"></g>').join('')+'</g>';
 /* foundation */
 s+='<path d="M-64 254V262Q0 282 64 262V254Z" fill="url(#'+uid+'lhS)"/><ellipse cx="0" cy="254" rx="64" ry="10" fill="#f6efdc"/><path d="M-54 245V252Q0 269 54 252V245Z" fill="url(#'+uid+'lhS)"/><ellipse cx="0" cy="245" rx="54" ry="8.4" fill="#f8f2e1"/>';
 /* body */
 s+=band(-2,62,'lhC')+band(62,110,'lhG')+band(110,158,'lhC')+band(158,204,'lhG')+band(204,244,'lhC');
 s+=win(181,.92)+'<path d="M-13 251.500V228a12 12 0 0 1 24 0V251.500Q0 253 -13 251.500Z" fill="#0b4f31" stroke="#fbf7ea" stroke-width="2.4"/><path d="M-1 217V252" stroke="#07331f" stroke-width="1.1"/><circle cx="6.500" cy="236" r="1.700" fill="#a3e635"/>';
 s+='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+turns.map(()=>'<g class="rf"></g>').join('')+'</g>';
 /* gallery and lantern */
 s+='<path d="M-25 8L-36 -6H36L25 8Q0 15 -25 8Z" fill="url(#'+uid+'lhG)"/><path d="M-40 -11H40V-6Q0 1 -40 -6Z" fill="#0b4f31"/>';
 s+='<path d="M-18 -11V-43H18V-11Z" fill="#fff6cf" fill-opacity=".42"/><path d="M-18 -43H-8V-11H-18Z" fill="#fff" fill-opacity=".45"/><path d="M-18 -11V-43M-6.500 -11V-43M6.500 -11V-43M18 -11V-43" stroke="#0c4a2d" stroke-width="1.800"/>';
 s+='<path d="M-39 -23H39M-39 -17H39M-39 -11V-24M-28 -11V-23M28 -11V-23M39 -11V-24" stroke="#0b4f31" stroke-width="1.500" stroke-linecap="round" fill="none"/>';
 s+='<path d="M-27 -44Q-20 -66 0 -75Q20 -66 27 -44Q0 -38 -27 -44Z" fill="url(#'+uid+'lhR)"/><path d="M-30 -46Q0 -39 30 -46V-41.500Q0 -35 -30 -41.500Z" fill="#0b4f31"/>';
 s+='<path d="M0 -74V-81" stroke="#0b3f27" stroke-width="2.200"/><path d="M0 -103C5 -96 7 -91 5 -85L3 -80H-3L-5 -85C-7 -91 -5 -96 0 -103Z" fill="#a3e635" stroke="#173d28" stroke-width="1.400" stroke-linejoin="round"/><path d="M0 -101V-90" stroke="#173d28" stroke-width="1"/><circle cx="0" cy="-89" r="1.400" fill="#173d28"/>';
 tower.innerHTML=s;
 const F=tower.querySelectorAll('.rf'),B=tower.querySelectorAll('.rb');turnsF=[];turns.forEach((q,i)=>{turnsF.push({el:F[i],p:seg(q[0],q[1],true),n:q[1]-q[0]>20?2:1});if(B[i])turnsF.push({el:B[i],p:seg(q[0],q[1],false),n:q[1]-q[0]>20?2:1})});
 turnsF.rope=rope;wind();
}

/* wind the rope on, half a turn at a time: across the front, round the back, and again */
function wind(){const all=turnsF.reduce((a,q)=>a+q.n,0);let at=wound*all;for(const q of turnsF){const k=clamp(at/q.n),m=k<=0?0:Math.max(2,Math.ceil(k*q.p.length));at-=q.n;if(q.m===m)continue;q.m=m;q.el.innerHTML=m?turnsF.rope(q.p.slice(0,m)):''}}
function story(dt){if(!o.wind)return;if(wound<1){if(host.getBoundingClientRect().top+G.H-70-204*G.k<innerHeight-30){wound=Math.min(1,wound+dt/4.4);wind()}}else if(lit<1)lit=Math.min(1,lit+dt/1.3)}

/* ---------- loop ---------- */
function frame(dt){
 const{W,H,hy,L}=G;c.setTransform(cv.d,0,0,cv.d,0,0);c.clearRect(0,0,W,H);
 let g=c.createLinearGradient(0,0,0,hy);if(o.dusk)[[0,'rgba(0,74,43,0)'],[.35,'rgba(38,98,58,.55)'],[.68,'rgba(138,146,84,.72)'],[.88,'rgba(236,184,104,.92)'],[1,'#ffcf8c']].forEach(q=>g.addColorStop(q[0],q[1]));else{g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.45,'rgba(255,249,234,.65)');g.addColorStop(1,'#ffeccd')}c.fillStyle=g;c.fillRect(0,0,W,hy+3);
 beam();sun();clouds();gulls();
 moveBoat(dt);L.forEach(sheet);ride();
 layer(L[0]);sunPath(L[0],0,2);layer(L[1]);sunPath(L[1],2,3);layer(L[2]);sunPath(L[2],5,2);drawBoatNow();layer(L[3]);waterline();layer(L[4]);
 c.fillStyle='#e8d6b3';c.fillRect(0,G.shoreY-21,W,28); /* wet sand, so nothing shows through when the water draws back */
 c.drawImage(S.beach,0,0,W,H);wash();c.drawImage(S.head,0,0,W,H);grass();
 for(let i=swells.length-1;i>=0;i--)if(t-swells[i].t>SW+3)swells.splice(i,1);
 for(let i=rings.length-1;i>=0;i--)if(t-rings[i].t>7)rings.splice(i,1);
}
function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;story(dt);frame(dt);if(seen&&!document.hidden&&!calm.matches)raf=requestAnimationFrame(tick)}
function wake(){if(G&&!raf&&seen&&!document.hidden&&!calm.matches){last=performance.now();raf=requestAnimationFrame(tick)}}
new IntersectionObserver(e=>{const q=e[e.length-1];seen=q.isIntersecting;if(G&&seen&&Math.abs(parseFloat(cv.style.left)+q.boundingClientRect.left)>1)build();if(G&&!seen&&o.wind&&!calm.matches&&q.boundingClientRect.top>0){wound=lit=0;wind()}if(seen)wake()},{rootMargin:'80px'}).observe(host);
document.addEventListener('visibilitychange',wake);calm.addEventListener("change",()=>{if(calm.matches)wound=lit=1;if(G){wind();frame(0)}wake()});
host.addEventListener('click',e=>{if(!G||calm.matches)return;const r=cv.getBoundingClientRect(),y=e.clientY-r.top;if(o.wave){swells.push({t,y:clamp(y,G.hy+6,G.shoreY-90)});if(swells.length>2)swells.shift();return}if(y<G.hy)return;rings.push({x:e.clientX-r.left,t});if(rings.length>3)rings.shift()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{build();window.dispatchEvent(new Event('scroll'))},120)});
document.fonts.load('700 30px "Cormorant Garamond"').catch(()=>{}).then(()=>{t=6;build();window.dispatchEvent(new Event('scroll'));wake()});
addEventListener('load',()=>{const n=geo();if(Math.abs(n.LX-(G?G.LX:0))>1||(G&&n.W!==G.W))build()});
return{swells,get wound(){return wound},get lit(){return lit},story,lifted,get boat(){return boat},get geo(){return G},surf,get t(){return t},set t(v){t=v},frame,rebuild:build};
}
window.__shore=scene(document.getElementById('shore'),{});
window.__endsea=scene(document.getElementById('endsea'),{dusk:true,wave:true,wind:true});
})();
