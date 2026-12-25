/* ค่าตั้งของรุ่น (ไฟล์เดียวที่ต่างกันระหว่าง "ทดสอบในเครื่อง" กับ "ขึ้นเว็บจริง")
   tools/build.py เขียนทับไฟล์นี้ตอน build รุ่นเว็บ (three r187 ในเครื่อง vendor/three-r187/ + SRI เดิม, ตัวละครใน chars/, fb:'live', marbleUrl:'../')
   ห้ามใส่ API key อื่นนอกจาก firebaseConfig สาธารณะเดิมของเกม (อยู่ใน acct/account.js) */
window.H1_CFG=Object.assign({
 ver:'h1.0',
 three:{url:'vendor/three-r187/three.r187.min.js',sri:'sha384-QjoyfLZEbSD7i5/jOu0OaP/ZPzrZVzG1Ih1DWJXarzDuPTTBfIO9I4G9SpHDRmV3'},
 post:{url:'vendor/three-r187/three.r187.post.min.js',sri:'sha384-fPEy0it/L5JW+tEUpMDP7Im4C6HPPSVzuUIQmQA5/60DpVoFlPTwgRFh0HE+PO4t'},
 engine:['engine/world.js','engine/hub_shadow.js','engine/models.js','engine/hub_light.js','engine/gputex.js','engine/env_core.js','engine/hub_env.js','engine/hub_animals.js','engine/hub_gtx.js','engine/hub_people.js','engine/life.js','engine/hub_motion.js','engine/map3.js','engine/quality.js','scenes/hub_build.js','scenes/hub.js','scenes/opening.js','scenes/create.js','scenes/map_build.js','scenes/map.js','scenes/village_build.js','scenes/village.js'],
 chars:'chars/',
 fb:'live',
 mockFb:null,
 marbleUrl:'../',
 noNav:false
},window.H1_CFG_OVERRIDE||{});
/* ทางลัดทดสอบผ่าน URL ใช้ได้เฉพาะรุ่น -dev (รุ่นเว็บปิด) */
(function(){H1_CFG.dev=/-dev$/.test(H1_CFG.ver);if(!H1_CFG.dev)return;var q=new URLSearchParams(location.search);if(q.get('fb'))H1_CFG.fb=q.get('fb');if(q.get('nonav'))H1_CFG.noNav=true;
 /* จูนโทนภาพ (รุ่น -dev เท่านั้น): ?des=0.1 (ลดความสด) &tm=aces|agx|neutral &exp=1.1 (คูณแสงทั้งฉาก) */
 var lk={};if(q.get('des'))lk.des=+q.get('des');if(q.get('tm'))lk.tm=q.get('tm');if(q.get('exp'))lk.exp=+q.get('exp');H1_CFG.look=Object.assign(H1_CFG.look||{},lk);})();
