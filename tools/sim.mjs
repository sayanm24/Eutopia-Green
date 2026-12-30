import R from '@dimforge/rapier3d-compat'; import fs from 'fs';
await R.init(); const H=JSON.parse(fs.readFileSync('build/hulls.json'));
const order='carton bundle tin crt tower bundle carton bucket radio bundle laptopB keyboard books pot bottle bundle crt coil bottle hdd carton keyboard bucket laptopB tin books fphone radio mouse bottle pot sphone bundle bottle coil hdd fphone books mouse sphone bottle fphone sphone laptop atta tea newsH'.split(' ');
const mass={carton:1,bundle:6,tin:1.5,crt:9,tower:8,bucket:1,radio:2,laptopB:3,keyboard:1.4,books:4,pot:1.5,bottle:.3,coil:.5,hdd:.8,fphone:.3,sphone:.4,mouse:.3,laptop:3,atta:9,tea:3,newsH:2};
const seed0=+(process.argv[2]||1); let s=seed0; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const eul=(x,y,z)=>{const c=Math.cos,n=Math.sin,a=x/2,b=y/2,d=z/2;return{x:n(a)*c(b)*c(d)-c(a)*n(b)*n(d),y:c(a)*n(b)*c(d)+n(a)*c(b)*n(d),z:c(a)*c(b)*n(d)-n(a)*n(b)*c(d),w:c(a)*c(b)*c(d)+n(a)*n(b)*n(d)}};
const w=new R.World({x:0,y:0,z:-60}); w.timestep=1/60; w.numSolverIterations=12;
w.createCollider(R.ColliderDesc.cuboid(60,60,1).setTranslation(0,0,-1).setFriction(1));
const wall=[];for(let k=0;k<28;k++){const a=k/28*6.2832;wall.push(w.createCollider(R.ColliderDesc.cuboid(.3,.8,3).setTranslation(6.1*1.12*Math.cos(a),6.1*.9*Math.sin(a),2).setRotation(eul(0,0,a)).setFriction(.2)))}
const GAP=5,NB=44,F=NB*GAP+230,out=[],B=[];
for(let f=0;f<F;f++){
  const late=f>=F-165&&(f-F+165)%8==0?NB+(f-F+165)/8:-1; /* front items land after the walls go */
  if(f%GAP==0&&f/GAP<NB||late>=NB&&late<order.length){const i=late>=NB?late:f/GAP,n=order[i],big=['carton','tin','crt','tower','bundle','bucket'].includes(n);
    const r=(big?2.7:1.9)*Math.sqrt(rnd()),a=i*2.4+seed0; let p=[r*Math.cos(a)*1.15,r*Math.sin(a)*.9,8.5+Math.min(i,20)*.12],q=eul((rnd()-.5)*.8,(rnd()-.5)*.8,(rnd()-.5)*6.2);
    if(n=='tower'){p[0]=2.7;p[1]=.9;q=eul(0,.06,.45)} if(n=='crt'){[p[0],p[1]]=i<8?[-2.5,.1]:[.6,.9];q=eul(.05,.03,i<8?-.4:.45)} if(n=='tin'&&i<5){q=eul(0,0,.3);p[0]=-.2;p[1]=-1.7}
    if(n=='radio'){q=eul(.1,0,i<10?.3:-.5)} const put={atta:[[-4.3,-5.3,6],[0,0,.32]],tea:[[+(process.env.TX||2.3),+(process.env.TY||-6.2),4],[0,0,.18]],newsH:[[-.9,-6.7,5],[0,0,.22]]}[n]; if(put){p=put[0];q=eul(...put[1])} if(n=='laptop'){p=[-.6,-2.5,8.8];q=eul(.3,0,.28)}
    const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...p).setRotation(q).setLinvel(0,0,put?-6:-14).setAngularDamping(1.2).setLinearDamping(.15).setCcdEnabled(true)); if(put)b.setAngularDamping(3);
    w.createCollider(R.ColliderDesc.convexHull(new Float32Array(H[n].v)).setMass(mass[n]).setFriction(1).setRestitution(.06),b); B.push(b)}
  if(f==F-180){wall.forEach(c=>w.removeCollider(c,true));B.forEach(b=>{b.setAngularDamping(9);b.setLinearDamping(3)})}
  w.step(); out.push(order.map((n,i)=>{const b=B[i];if(!b)return null;const t=b.translation(),q=b.rotation();return[t.x,t.y,t.z,q.x,q.y,q.z,q.w].map(v=>+v.toFixed(4))}));
}
const e=out[F-1],pv=out[F-20]; let mv=0,rad=0,top=0; e.forEach((p,i)=>{mv=Math.max(mv,Math.hypot(p[0]-pv[i][0],p[1]-pv[i][1],p[2]-pv[i][2]));rad=Math.max(rad,Math.hypot(p[0],p[1]));top=Math.max(top,p[2])});
const at=(n)=>e[order.indexOf(n)]; console.log(['atta','tea','newsH'].map(n=>n+' '+at(n).map(v=>v.toFixed(2)).join(' ')).join(' | ')); const L=e[43],up=1-2*(L[3]**2+L[4]**2); console.log(seed0,'move',mv.toFixed(3),'rad',rad.toFixed(1),'top',top.toFixed(1),'laptop',L.slice(0,3).join(' '),'up',up.toFixed(2),'far',e.filter(p=>Math.hypot(p[0],p[1])>6).length);
if(process.argv[3]) fs.writeFileSync('build/sim.json',JSON.stringify({order,gap:GAP,frames:out,c:Object.fromEntries(Object.entries(H).map(([k,v])=>[k,v.c]))}));
