# คัดไฟล์เว็บเกม (จาก branch main ที่ checkout ไว้ใน site/) → www/ แล้วใส่ app-shell.js ไว้ต้น <head>
import io, os, shutil, sys
site, www = sys.argv[1], sys.argv[2]
page = sys.argv[3] if len(sys.argv) > 3 else 'index.html'   # 'test/index.html' = ใช้เว็บหน้าทดสอบ (/-/test/) สร้าง APK ทดสอบก่อนขึ้นเว็บจริง
shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
shutil.copy(os.path.join(site, page), os.path.join(www, 'index.html'))
for f in ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'LICENSE', 'LICENSE-hand-model.txt']:
    if os.path.exists(os.path.join(site, f)): shutil.copy(os.path.join(site, f), www)
shutil.copytree(os.path.join(site, 'flags'), os.path.join(www, 'flags'))
if os.path.isdir(os.path.join(site, 'chars')): shutil.copytree(os.path.join(site, 'chars'), os.path.join(www, 'chars'))   # v5.26: หน้าตัวละครโหลด chars/ (ต้องฝังในแอป ไม่งั้นขึ้น 'โหลดไม่สำเร็จ')
hub_src = os.path.join(site, os.path.dirname(page), 'hub')   # v5.28.5: ฝังฮับ "ปิดเทอมที่บ้านยาย" ทั้งโฟลเดอร์ (เจ้าของสั่ง 9 ธ.ค.) — ปุ่ม/การ์ด "ไปหมู่บ้าน" (hub/) และหน้าต่างแลกเหรียญ (hub/ui/*) ใช้ได้ในแอป
shutil.copytree(hub_src, os.path.join(www, 'hub'))
toss_src = os.path.join(site, os.path.dirname(page), 'toss')   # 5.29.4: ฝังทอยเส้น (หมุดลานทอยในฮับเปิด ../toss/)
if os.path.isdir(toss_src): shutil.copytree(toss_src, os.path.join(www, 'toss'))
hp = os.path.join(www, 'hub', 'index.html'); hs = io.open(hp, encoding='utf-8').read()
hi = hs.find('<head>'); assert hi >= 0, 'hub: no <head>'
hs = hs[:hi + 6] + '\n<script src="../app-shell.js"></script>' + hs[hi + 6:]   # ล็อกอิน Google แบบ native + UA ไม่มี wv เหมือนหน้าเกม
io.open(hp, 'w', encoding='utf-8').write(hs)
shutil.copy('app-web/app-shell.js', www)
p = os.path.join(www, 'index.html'); s = io.open(p, encoding='utf-8').read()
i = s.find('<head>'); assert i >= 0, 'no <head>'
s = s[:i + 6] + '\n<script src="app-shell.js"></script>' + s[i + 6:]
io.open(p, 'w', encoding='utf-8').write(s)
import re
sw = io.open(os.path.join(site, os.path.dirname(page), 'sw.js'), encoding='utf-8').read()   # เลขรุ่นจาก sw.js ข้างหน้าที่ใช้ (test/sw.js สำหรับ [web-test])
m = re.search(r"VERSION\s*=\s*'([0-9.]+)'", sw)
print((m.group(1) if m else 'unknown') + ('-webtest' if page != 'index.html' else ''))
