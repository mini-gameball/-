/* ไอคอนวาดเองทั้งชุด (เส้นเดียว หัวมน) + ชิ้นส่วนปุ่ม */
(function(){
const I={
 bell:'<path d="M8 5h8l3 12H5z"/><path d="M10 5V3h4v2"/><circle cx="12" cy="19.5" r="1.6"/><path d="M8.5 9h7"/>',/* ตั้งค่า = กระดิ่งวัว */
 stall:'<path d="M3 9l2-5h14l2 5"/><path d="M3 9c0 2 3 2 3 0c0 2 3 2 3 0c0 2 3 2 3 0c0 2 3 2 3 0c0 2 3 2 3 0"/><path d="M5 11v9h14v-9M5 15h14"/>',/* ร้าน = แผงตลาด */
 shirt:'<path d="M12 4a1.6 1.6 0 1 1 1.6 1.6L12 7"/><path d="M12 7l-8 4 2 3 2-1v7h8v-7l2 1 2-3z"/>',/* แต่งตัว = เสื้อบนไม้แขวน */
 walk:'<circle cx="12.6" cy="4.6" r="2.4"/><path d="M12 8.2l-1.4 5.6 3 2.6 1.2 4.6"/><path d="M10.9 13.4l-1.3 3.8-3 3.4"/><path d="M11.8 9.2l-3.6 1.5-1.2 3.1M12.4 9.6l2.6 2.7 3 .7"/>',/* v8d: เด็กเดิน */
 kids:'<circle cx="8" cy="7" r="2.6"/><circle cx="16.5" cy="8" r="2.2"/><path d="M3.5 20c0-5 2-7 4.5-7s4.5 2 4.5 7"/><path d="M13.5 14c.8-.7 1.8-1 3-1 2.3 0 4 2 4 7"/>',/* เพื่อน = เด็กสองคน */
 ticket:'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M9 7v10" stroke-dasharray="1.5 2.5"/><path d="M13 11h5M13 14h3"/>',/* แผนที่/เดินทาง = ตั๋วรถไฟ */
 basket:'<path d="M6 10h12l-1.2 9H7.2z"/><path d="M5 10c0-3 14-3 14 0"/><path d="M9 7c0-4 6-4 6 0"/><path d="M7 13.5h10M7.5 16.5h9"/>',/* กระเป๋า = กระติบข้าว */
 slate:'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M8 9l1.5 1.5L12 8M8 14l1.5 1.5L12 13M14 10h3M14 15h3"/>',/* ภารกิจ = กระดานชนวน */
 stamp:'<path d="M9 4h6v5l2 3v3H7v-3l2-3z"/><path d="M5 19h14"/><path d="M7 15v1.5h10V15"/>',/* เช็คอิน = ตรายาง */
 marble:'<circle cx="12" cy="12" r="8"/><path d="M8 13c2-4 6-4 8 0-2 3-6 3-8 0z"/><path d="M8.5 7.5c.8-.8 1.8-1.2 2.8-1.3"/>',
 coin:'<circle cx="12" cy="12" r="8"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx=".6"/>',
 back:'<path d="M14 5l-7 7 7 7"/><path d="M7 12h11"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 skip:'<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',
 horn:'<path d="M4 10v4h3l6 4V6l-6 4z"/><path d="M16.5 9.5c1 1.4 1 3.6 0 5M19 7.5c2 2.6 2 6.4 0 9"/>',
 lock:'<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/><path d="M12 14.5v2.5"/>',
 rice:'<path d="M12 21V8"/><path d="M12 8c-3-1-4-3-4-5 2 0 4 2 4 5zM12 8c3-1 4-3 4-5-2 0-4 2-4 5zM12 13c-3-1-4.5-2.5-5-4.5 2.4 0 4.4 1.6 5 4.5zM12 13c3-1 4.5-2.5 5-4.5-2.4 0-4.4 1.6-5 4.5zM12 18c-3-.6-4.6-2-5.2-4 2.4 0 4.6 1.4 5.2 4zM12 18c3-.6 4.6-2 5.2-4-2.4 0-4.6 1.4-5.2 4z"/>',/* ทำนา = รวงข้าว */
 fish:'<path d="M3 12c3-5 10-5 14 0-4 5-11 5-14 0z"/><path d="M17 12l4-3.5v7z"/><circle cx="7.5" cy="11" r=".8"/><path d="M11 9.5c1 1.6 1 3.4 0 5"/>',/* หาปลา */
 shuttle:'<path d="M2.5 12c4-4.5 15-4.5 19 0-4 4.5-15 4.5-19 0z"/><rect x="8.5" y="10.4" width="7" height="3.2" rx="1.2"/><path d="M15.5 12c2 0 3 2 5.5 4"/>',/* ทอผ้า = กระสวย */
 dice:'<path d="M12 3l3 6h-6z"/><path d="M9 9h6l2 4-5 8-5-8z"/><path d="M7 13h10"/>',/* สุ่ม = ลูกข่าง */
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 sand:'<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 16M16 4c0 5-8 5-8 16"/>',
 rain:'<path d="M7 14a4 4 0 0 1 .6-8 5 5 0 0 1 9.6 1.2A3.4 3.4 0 0 1 17 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/>',
 home:'<path d="M3 11l9-6 9 6"/><path d="M5.5 10v5h13v-5"/><path d="M7 15v5M17 15v5M10 20v-3h4v3"/>',/* บ้านยาย = เรือนใต้ถุน */
 hand:'<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11.5V7a1.5 1.5 0 0 1 3 0v8c0 4-2.5 6-6 6-3 0-4.5-1.5-6.5-5.5-.8-1.7 1.4-2.8 2.5-1.2L8 16"/>',
 /* ---- เพิ่มจากรายการของ C วาดใหม่ในเส้นเดียวกับชุด A ---- */
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',/* กลางวัน */
 moon:'<path d="M15.5 3.5a8.5 8.5 0 1 0 5 12.5A7 7 0 0 1 15.5 3.5z"/><path d="M8 7.5h.01M6.5 12h.01"/>',/* กลางคืน */
 fog:'<path d="M4 9h11M7 12.5h13M3 16h12M9 19.5h9"/><path d="M17 9h3"/>',/* หมอก (เหนือ) */
 wind:'<path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 17h6"/>',/* ลม (กลาง) */
 dust:'<circle cx="12" cy="12" r="3.2"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/><path d="M4 20h4M15 21h5M3 17h3"/>',/* แดดแรงฝุ่นแดง (อีสาน) */
 sprout:'<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/><path d="M6 21h12"/>',/* สวนผัก */
 eye:'<path d="M2.5 12c3-5 16-5 19 0-3 5-16 5-19 0z"/><circle cx="12" cy="12" r="2.8"/>',/* ดูตัวอย่าง */
 map:'<path d="M3 6.5l5.5-2 7 2.5 5.5-2v13l-5.5 2-7-2.5-5.5 2z"/><path d="M8.5 4.5v13M15.5 7v13"/>',/* แผนที่ (ผ้า) */
 book:'<path d="M3.5 5.5c3-1.3 5.8-1.3 8.5.5v14c-2.7-1.8-5.5-1.8-8.5-.5z"/><path d="M20.5 5.5c-3-1.3-5.8-1.3-8.5.5v14c2.7-1.8 5.5-1.8 8.5-.5z"/><circle cx="16.2" cy="11" r="1.8"/>',/* สมุดสะสม/แสตมป์ */
 mail:'<rect x="3" y="6" width="18" height="12.5" rx="1.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/><path d="M12 13.5v5"/>',/* จดหมาย */
 bag:'<path d="M8.5 9.5C8 4 16 4 15.5 9.5"/><path d="M5 9.5h14l-1 9.5H6z"/><path d="M5.6 13h12.8"/><path d="M8 19v2.3M11 19v2.3M14 19v2.3M17 19v1.5"/>',/* ย่าม */
 wave:'<path d="M7.5 12.5V7a1.4 1.4 0 0 1 2.8 0v4.5M10.3 11V5.4a1.4 1.4 0 0 1 2.8 0V11M13.1 11V6.6a1.4 1.4 0 0 1 2.8 0v6.2"/><path d="M15.9 12.8l1.3-2a1.4 1.4 0 0 1 2.3 1.6l-3 5c-1.4 2.4-3.4 3.6-6 3.6-3 0-5.3-2.3-5.3-5.3v-3.2a1.3 1.3 0 0 1 2.6 0"/><path d="M3.5 6.5c.4-1.2 1.1-2.1 2.1-2.8M2 9.5c.1-.5.2-1 .4-1.5"/>',/* ทักทาย (โบกมือ) */
 sparkle:'<circle cx="11" cy="13" r="6.2"/><path d="M8 14.5c1.4-2.6 4.3-2.6 6 0"/><path d="M19 2.5v4M17 4.5h4"/>',/* ลูกแก้วลับ */
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 16.5h2"/>',/* ตั๋วรายวัน */
 flag:'<path d="M5 21V3.5"/><path d="M5 4.5h12.5l-2.5 4 2.5 4H5"/><path d="M8 6.5v4M11 6.5v4M14 6.5v4"/>',/* ธงย่าน */
 crane:'<path d="M12 3v11"/><path d="M8 10.5l4 4 4-4"/><circle cx="12" cy="18.5" r="2.5"/><path d="M5 21h14"/>',/* กล้องเครนลง */
 train:'<rect x="5" y="4" width="14" height="12" rx="3"/><path d="M5 10h14M9 7h6"/><circle cx="8.5" cy="13" r=".9"/><circle cx="15.5" cy="13" r=".9"/><path d="M8 16l-2.5 4M16 16l2.5 4M7 19h10"/>'};
/* H2-U: ไอคอนอาชีพชาวนา/แลกเหรียญ (เส้นเดียว หัวมน) */
Object.assign(I,{
 bird:'<path d="M3 13c3-1 5-4 9-4 3 0 5 2 6 4l3 1-3 1c-1 3-4 5-8 5-3 0-5-1-7-3"/><path d="M9 9c0-3 2-5 4-6-1 2 0 4 1 6"/><circle cx="16" cy="11.5" r=".8"/>',
 can:'<path d="M5 10h10v9H5z"/><path d="M15 12l5-4"/><path d="M20 8l1.5-1M19.5 6.5l1-1.5M21.5 9.5l1.5-.5"/><path d="M7 10V8a3 3 0 0 1 6 0v2"/>',
 weed:'<path d="M12 21V10"/><path d="M12 14c-3 0-5-2-6-5 3 0 5 2 6 5zM12 12c3 0 5-2 6-5-3 0-5 2-6 5z"/><path d="M8 21c0-2 1-3 2-4M16 21c0-2-1-3-2-4"/><path d="M4 21h16"/>',
 sickle:'<path d="M14 4c4 0 7 3 7 7-2-3-5-4-8-3"/><path d="M13 8l-8 8"/><path d="M5 16l-1.5 1.5a1.5 1.5 0 0 0 2 2L7 18"/>',
 scare:'<circle cx="12" cy="5" r="2.2"/><path d="M8.5 4.5h7"/><path d="M12 7.5V21"/><path d="M4 10h16"/><path d="M8 10l-1 6h10l-1-6"/>',
 barn:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/><path d="M9 14l6 6M15 14l-6 6"/>',
 tractor:'<circle cx="7" cy="16" r="4"/><circle cx="18" cy="17.5" r="2.5"/><path d="M11 16h4.5M7 12V7h5l2 5"/><path d="M14 12h4l1 3"/><path d="M4 7h3"/>',
 chili:'<path d="M6 18c6 1 12-3 13-10"/><path d="M6 18c-2 0-2-2 0-2 5 0 9-3 11-8"/><path d="M19 8c0-2-1-3-2-4"/>',
 tomato:'<circle cx="12" cy="13" r="7"/><path d="M9 6.5l3 2 3-2M12 8.5V5"/>',
 onion:'<path d="M9 21c-1-5-1-10 0-17M12 21c0-6 0-11 1-17M15 21c1-5 1-9 2-14"/><path d="M8 18h8"/>',
 leafy:'<path d="M12 21V11"/><path d="M12 11c-4 0-7-3-7-7 4 0 7 3 7 7zM12 13c4 0 7-3 7-7-4 0-7 3-7 7z"/><path d="M12 17c-2.5 0-4.5-1.5-5-3.5M12 17c2.5 0 4.5-1.5 5-3.5"/>',
 bean:'<path d="M5 4c2 6 6 12 14 16"/><path d="M8 4c2 5 5 10 11 13"/><circle cx="10" cy="9" r=".7"/><circle cx="13" cy="13" r=".7"/>',
 grass:'<path d="M12 21C12 13 10 7 7 3M12 21c0-7 2-12 5-16M12 21c-1-4-4-7-7-8M12 21c1-4 4-6 7-7"/>',
 papaya:'<path d="M12 4c4 0 6 5 6 10s-3 7-6 7-6-2-6-7 2-10 6-10z"/><path d="M12 4V2"/><path d="M10 12c1 1 3 1 4 0"/>',
 gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-2-4-6-3-5-1 0 1 2 1 5 1zM12 9c2-4 6-3 5-1 0 1-2 1-5 1z"/>',
 chest:'<path d="M4 11a8 6 0 0 1 16 0z"/><rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M4 15h16"/><rect x="10.5" y="13.5" width="3" height="3.4" rx=".6"/>',
 swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 cam:'<path d="M3.5 8h10.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H3.5z"/><path d="M15.5 11l5-2.5v8l-5-2.5"/><circle cx="8" cy="12.5" r="2"/>',/* สลับมุมกล้อง (CAM3) */
 more:'<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>'});
/* C3: ไอคอนสินค้า/เครื่องมืออาชีพอีสาน (เส้นเดียวหัวมนแบบเดียวกัน · ไม่มีอีโมจิ/ตรา) + JOBIC = รหัสสินค้า → ชื่อไอคอน */
Object.assign(I,{
 kung:'<path d="M6 16c0-5 4-8 9-7 3 .6 4 3 3 5"/><path d="M18 14c-2 2-4 1-5 3-1.5 2.5-4 3-6 2"/><circle cx="16" cy="10" r=".7"/><path d="M15 6.5c1-2 3-3 5-3M17 7.5c2-1 3-1 4 0"/>',
 snail:'<circle cx="10" cy="10" r="5"/><path d="M10 10m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0"/><path d="M3 19h13c3 0 4-2 4-4v-3"/><path d="M20 12l-1-3M20 12l2-2"/>',
 bait:'<path d="M3 16c3-6 5 2 8-3s5 2 9-4"/><circle cx="20.5" cy="9" r=".8"/><path d="M4 20h16"/>',
 dish:'<path d="M3 11h18c0 5-4 8-9 8s-9-3-9-8z"/><path d="M9 7.5c0-1.5 1-1.5 1-3M14 7.5c0-1.5 1-1.5 1-3"/>',
 leafwrap:'<path d="M3 16c2-7 7-10 17-10-1 8-5 12-12 12-2 0-4-1-5-2z"/><path d="M3 20l9-8"/><path d="M9 9l2 5M13 8l2 5"/>',
 grillfish:'<path d="M3 12c3-4 8-5 12-3l3-2v10l-3-2c-4 2-9 1-12-3z"/><circle cx="7" cy="11" r=".7"/><path d="M1 21L23 3"/>',
 seasoning:'<path d="M8 9h8l1 11H7z"/><path d="M9 9V6h6v3"/><path d="M10 4h4"/><path d="M10 13h4M10 16h4"/>',
 cloth:'<path d="M4 6h16v12H4z"/><path d="M4 10h16M4 14h16M9 6v12M15 6v12"/>',
 cloth2:'<path d="M4 5h16v14H4z"/><path d="M12 5l5 7-5 7-5-7z"/><path d="M4 12h3M17 12h3"/>',
 sin:'<path d="M8 4h8l3 16H5z"/><path d="M7 9h10M6 14h12"/><path d="M12 14l2 3-2 3-2-3z"/>',
 thread:'<path d="M7 4h10M7 20h10"/><path d="M8 4v16M16 4v16"/><path d="M8 8c3 1 5 1 8 0M8 12c3 1 5 1 8 0M8 16c3 1 5 1 8 0"/>',
 dye:'<path d="M5 11h14l-1.5 9h-11z"/><path d="M4 11h16"/><path d="M12 2c-2 2-3 3-3 4.5a3 3 0 0 0 6 0C15 5 14 4 12 2z"/>',
 rodline:'<path d="M3 21L17 4"/><path d="M17 4c3 0 4 2 4 5v6"/><path d="M21 15a2.2 2.2 0 0 1-4.4 0"/>',
 float:'<path d="M12 3v3"/><ellipse cx="12" cy="11" rx="3.2" ry="5"/><path d="M8.8 11h6.4"/><path d="M12 16v5"/>',
 net:'<path d="M3 3l9 9"/><circle cx="16" cy="16" r="5.5"/><path d="M12.5 12.5l7 7M19.5 12.5l-7 7M10.5 16h11M16 10.5v11"/>',
 boat:'<path d="M2 14h20c-1.5 4-5 6-10 6S3.5 18 2 14z"/><path d="M5 4l9 8"/><path d="M3.5 7.5l3-3"/>',
 creel:'<path d="M8 8h8l2 12H6z"/><path d="M9 8c0-3 6-3 6 0"/><path d="M7 12h10M6.5 16h11"/>',
 trap:'<path d="M3 12c0-3 3-4 8-4s10 1 10 4-5 4-10 4-8-1-8-4z"/><path d="M7 8c-1 2-1 6 0 8M11 8c-1 2-1 6 0 8M15 8.5c-1 2-1 5 0 7"/>',
 mortar:'<path d="M5 10h14l-2 8c-.3 1.3-1.5 2-3 2h-4c-1.5 0-2.7-.7-3-2z"/><path d="M4 10h16"/><path d="M15 10l5-7"/>',
 sign:'<rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M8 8h8M8 11h5"/><path d="M8 15v5M16 15v5"/>',
 table:'<path d="M3 10h18"/><path d="M5 10v9M19 10v9M12 10v5"/><path d="M6 10l1-4h10l1 4"/>',
 stove:'<path d="M5 11h14l-2 7H7z"/><path d="M4 11h16"/><path d="M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4"/><path d="M8 18v2M16 18v2"/>',
 badge:'<circle cx="12" cy="10" r="5"/><path d="M9 14l-2 7 5-3 5 3-2-7"/>',
 reed:'<path d="M4 5h16M4 19h16"/><path d="M7 5v14M10 5v14M13 5v14M16 5v14"/>',
 loom:'<path d="M5 4v16M19 4v16M5 6h14M5 18h14"/><path d="M9 6v12M12 6v12M15 6v12"/>',
 frame:'<path d="M5 4v16M19 4v16M5 6h14"/><path d="M8 6c0 4 2 5 2 8M12 6v12M16 6c0 4-2 5-2 8"/>',
 pants:'<path d="M7 3h10l1 18h-4l-2-9-2 9H6z"/><path d="M7 7h10"/>',
 sash:'<path d="M3 9c6 3 12 3 18 0v5c-6 3-12 3-18 0z"/><path d="M8 11v5M12 12v5M16 11v5"/>'});
window.JOBIC={"fsh_kung": "kung", "fsh_siw": "fish", "fsh_hoi": "snail", "fsh_tapian": "fish", "fsh_nil": "fish", "fsh_mo": "fish", "fsh_chon": "fish", "fsh_duk": "fish", "mat_bait": "bait", "dsh_pad": "dish", "dsh_tamtua": "dish", "dsh_khao": "leafwrap", "dsh_somtam": "dish", "dsh_laab": "dish", "dsh_tom": "dish", "dsh_ping": "grillfish", "mat_season": "seasoning", "clo_cotton": "cloth", "clo_khaoma": "cloth", "clo_mudmee": "cloth2", "clo_sin": "sin", "mat_thread": "thread", "mat_dye": "dye", "f_line3": "rodline", "f_line4": "rodline", "f_line5": "rodline", "f_line6": "rodline", "f_float": "float", "f_yo2": "net", "f_boat": "boat", "f_creel": "creel", "f_trap": "trap", "f_badge1": "badge", "f_badge2": "badge", "f_badge3": "badge", "c_mortar": "mortar", "c_menu": "sign", "c_table": "table", "c_kratip": "basket", "c_stove": "stove", "c_badge1": "badge", "c_badge2": "badge", "c_badge3": "badge", "w_reed": "reed", "w_shuttle": "shuttle", "w_hong": "frame", "w_loom2": "loom", "w_bigloom": "loom", "w_badge1": "badge", "w_badge2": "badge", "w_badge3": "badge", "o_acch_craft_khaoma": "sash", "o_shirt_craft_cotton": "shirt", "o_pants_craft_mudmee": "pants", "o_set_craft_mudmee": "shirt", "o_shirt_craft_mudmee": "shirt", "o_pants_craft_sin": "sin"};
window.ic=(n,s)=>'<svg class="ic" viewBox="0 0 24 24" width="'+(s||26)+'" height="'+(s||26)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+I[n]+'</svg>';
window.ICONS=I;
/* ปุ่มกลม "เหรียญไม้ขอบทอง": st = '' | press | sel | lock | wait */
window.rb=(icon,label,st,extra,tagTxt,act)=>'<div class="rbw '+(st||'')+'"'+(act?' data-act="'+act+'"':'')+'><button class="rb" aria-label="'+(label||icon)+'">'+ic(icon)+(st=='sel'?'<i class="gem">'+ic('check',11)+'</i>':'')+(st=='lock'?'<i class="pad">'+ic('lock',13)+'</i>':'')+(st=='wait'?'<i class="sweep"></i>':'')+(extra||'')+'</button>'+(label?'<span class="rl">'+label+'</span>':'')+(st=='lock'?'<span class="tag">'+(tagTxt||'ชั้น 5')+'</span>':'')+(st=='wait'?'<span class="tag w">'+(tagTxt||'รอ 12 วิ')+'</span>':'')+'</div>';
/* ธงย่าน (ผ้าเป็นวัสดุรอง): r = north|isan|central|south */
window.flagb=(r,label,sub,st)=>'<div class="flagb '+(st||'')+' f-'+r+'"><i class="pole"></i><div class="cloth"><b>'+label+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div></div>';
/* ปุ่มหลัก "ตั๋วรถไฟ" */
window.tk=(text,icon,cls,no,act)=>'<div class="tkw '+(cls||'')+'"'+(act?' data-act="'+act+'"':'')+'><button class="tk"><span class="stub">'+ic(icon||'train',24)+'</span><span class="tx">'+text+'</span><span class="no">'+(no||G.T('ticketNo'))+'</span><i class="hole"></i></button></div>';
window.fx=(el)=>{const r=el.getBoundingClientRect(),h=document.createElement('div');h.className='fx';h.style.left=(r.left+r.width/2)+'px';h.style.top=(r.top+r.height/2)+'px';
 h.innerHTML='<i class="ring"></i>'+[0,1,2,3,4,5].map(i=>'<i class="dust" style="--a:'+(i*60+20)+'deg"></i>').join('')+'<i class="glint"></i>';document.body.appendChild(h);setTimeout(()=>h.remove(),520);};
/* กดปุ่ม: ยุบทันที + วงตอกตั๋ว/ฝุ่น/ประกาย + เสียงไม้ "ก๊อก" + สั่น 10ms (ปิดได้) รวม ≤150ms · ล็อก/รอ = ส่ายปฏิเสธ 280ms + สั่นสั้น */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.rb,.tk,.chip,.job,.age,.face');if(!b)return;const w=b.closest('.rbw,.tkw')||b;
 if(w.classList.contains('lock')||w.classList.contains('wait')){w.classList.add('deny');setTimeout(()=>w.classList.remove('deny'),300);window.G&&G.A&&(G.A.sfx('sfx_deny'),G.A.buzz(25));return;}
 w.classList.add('press');fx(b);window.G&&G.A&&(G.A.sfx('sfx_tok'),G.A.buzz(10));setTimeout(()=>w.classList.remove('press'),140);});
})();
