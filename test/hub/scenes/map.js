/* แผนที่ผ้าปักบนโต๊ะช่องขายตั๋ว (ฉาก A + ผ้า B + เส้นขอบแม่นของ C) — แตะภาคอีสาน/ตั๋ว "ขึ้นรถไฟไปอีสาน" → รถไฟจิ๋ววิ่งตามด้ายแดง → ม่านทอ → หมู่บ้าน
   ภาคที่ยังไม่เปิด: แตะแล้ว "แง้มดู" 3 วิ (ป้ายบอกเร็วๆ นี้) · วาดแผนที่ลง canvas แล้วเป็น texture ระนาบเดียว (1–2 draw call)
   P3 ยกระดับผ้า/ของบนโต๊ะได้ใน SC.build โดยไม่แตะพฤติกรรม */
(function(){
const T=THREE,GG=window.G;const SC=window.MAPB;
const RN={N:['ภาคเหนือ','ดอย หมอก ผ้าตีนจก'],C:['ภาคกลาง','คลอง ตลาดน้ำ ทุ่งข้าว'],S:['ภาคใต้','ทะเล หนังตะลุง'],E:['ตะวันออก','ผลไม้ ริมทะเล']};
const M=GG.SC.map={st:null,
 async enter(){M.st=await SC.build();M.go=null;const W=SC.toW,y=(a,v)=>a.map((q,i)=>i==1?v:q);GG.HUD.questDone('ticket');
  const cr=GG.SC.hub.cityRain&&GG.SC.hub.cityRain(),h=new Date().getHours();
  document.getElementById('screen').innerHTML=GG.SCR.map({stamps:Object.keys(GG.S.hub().stamps||{}).length,wx:h>=18||h<6?'ลมเย็น':'แดดจ้า 33°',wxIcon:h>=18||h<6?'moon':'sun'});
  GG.P.set([{id:'N',xyz:y(W(99.3,18.0),.6),icon:'lock',text:'ภาคเหนือ',cls:'fog',sub:'แตะแง้มดู',act:'peek:N'},{id:'C',xyz:y(W(100.15,15.25),.6),icon:'lock',text:'ภาคกลาง',cls:'fog',sub:'แตะแง้มดู',act:'peek:C'},
   {id:'S',xyz:y(W(99.25,9.2),.6),icon:'lock',text:'ภาคใต้',cls:'fog',sub:'แตะแง้มดู',act:'peek:S'},{id:'E',xyz:y(W(101.95,13.45),.6),icon:'lock',text:'ตะวันออก',cls:'fog',act:'peek:E'},
   {id:'I',xyz:y(W(103.4,17.3),.7),icon:'train',text:'ภาคอีสาน',cls:'sel',sub:'เปิดแล้ว',act:'map-go'},{id:'J',xyz:y(W(100.6,14.9),.3),text:'ชุมทาง',sub:'คุณอยู่ที่นี่'}],{range:[90,200]});
  requestAnimationFrame(()=>GG.P.obstacles());
  GG.A.loop('music','music_hub');},
 exit(){if(M.st){K.dispose(M.st);M.st=null;}},
 frame(d,rd){rd=rd||d;if(M.go){M.go.t+=rd;const f=Math.min(1,M.go.t/1.3),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;const a=M.go.a,b=M.go.b;SC.mini.position.x=a[0]+(b[0]-a[0])*e;SC.mini.position.z=a[2]+(b[2]-a[2])*e;
   const c=M.st.cam;c.position.lerp(new THREE.Vector3(SC.mini.position.x,7,SC.mini.position.z+3.2),Math.min(1,d*2.2));c.lookAt(SC.mini.position.x,0,SC.mini.position.z);
   if(f>=1&&!M.go.fired){M.go.fired=1;GG.go('village',{label:['ไปหมู่บ้านยาย','home','ชุมทาง → บ้านยาย']});}}},
 act(k,arg){if(k=='map-back'){GG.go('hub');return true;}
  if(k=='map-go'){if(M.go)return true;GG.P.clear();document.getElementById('screen').innerHTML='';M.go={t:0,a:[SC.mini.position.x,0,SC.mini.position.z],b:SC.toW(103.0,16.25)};GG.A.sfx('sfx_whistle');return true;}
  if(k=='peek'){const p=GG.P.get(arg);if(p&&!p.peek){p.peek=1;p.e.classList.remove('fog');p.e.classList.add('lock');const t=p.e.innerHTML;p.e.innerHTML=ic('eye',16)+RN[arg][0]+'<span class="sub">'+RN[arg][1]+' · เร็วๆ นี้</span>';
    setTimeout(()=>{if(p.e.isConnected){p.e.innerHTML=t;p.e.classList.add('fog');p.e.classList.remove('lock');}p.peek=0;},3000);}return true;}
  return false;}};
})();
