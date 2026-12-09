#!/bin/sh
# Builds the game from src/ into:
#   index.html, manifest.webmanifest, sw.js   the installable web app served by GitHub Pages (repo root)
#   artifact/index.html                       single-file copy for the Claude artifact (no manifest, no service worker; not committed)
cd "$(dirname "$0")"
python3 - <<'PY'
import base64, hashlib, os, urllib.parse, json
URL='https://pujaputralksna.github.io/puncak-nusantara/'
font=base64.b64encode(open('src/fonts/jakarta.woff2','rb').read()).decode()
t=open('src/page.html').read()
nusa=urllib.parse.quote(' '.join(open('src/nusa.svg').read().split()),safe=' =:/').replace(' ','%20')
js=open('src/app.js').read().replace('/*EXTRA*/',open('src/extra.js').read()+open('src/more.js').read())
t=t.replace('/*STYLE*/',open('src/style.css').read().replace('/*FONT*/',font).replace('/*NUSA*/',nusa))
for k,f in (('BANK','bank'),('FFBANK','ffbank'),('SIKAP','sikap')):
    t=t.replace('/*'+k+'*/',open('src/'+f+'.json').read())
t=t.replace('/*SCRIPT*/',js)
os.makedirs('artifact',exist_ok=True)
open('artifact/index.html','w').write(t.replace('<!--PWA-->',''))
head=f'''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#D5E7EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0A1C27" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Puncak">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<meta property="og:title" content="Puncak Nusantara">
<meta property="og:description" content="Kuis 15 persinggahan dari Titik Nol Sabang sampai Puncak Jaya. Sejarah, budaya, nalar, dan latihan ujian.">
<meta property="og:image" content="{URL}icons/og.png">
<meta property="og:url" content="{URL}">
<meta property="og:type" content="website">'''
page=t.replace('<!--PWA-->',head)
open('index.html','w').write(page)
json.dump({"name":"Puncak Nusantara","short_name":"Puncak","description":"Kuis Indonesia dari Sabang sampai Puncak Jaya.","lang":"id","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#D5E7EC","theme_color":"#D5E7EC",
  "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},
  open('manifest.webmanifest','w'),ensure_ascii=False,indent=1)
open('sw.js','w').write(open('src/sw.js').read().replace('__VER__',hashlib.sha1(page.encode()).hexdigest()[:10]))
print('built',len(page)//1024,'KB')
PY
