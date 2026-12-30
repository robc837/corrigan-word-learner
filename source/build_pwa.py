# build_pwa.py [public address]: makes the installable app in the top folder from the web version in site/
import sys,pathlib,shutil,hashlib,json,re
R=pathlib.Path(__file__).parent;S=R/'site';A=R/'art';O=R.parent;BASE=(sys.argv[1].rstrip('/')+'/') if len(sys.argv)>1 else ''
for d in ('clips','fonts','img'): shutil.rmtree(O/d,ignore_errors=True)  # only the folders this script makes
shutil.copytree(S,O,dirs_exist_ok=True);shutil.copytree(A/'fonts',O/'fonts');shutil.copytree(A/'img',O/'img')
s=(S/'index.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
D='1,000 words worth knowing, each with a spoken pronunciation, a definition and an example.'
splash=''.join(f'<link rel="apple-touch-startup-image" media="(device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:{d}) and (orientation:portrait)" href="img/splash-{w}x{h}@{d}.png">\n' for w,h,d in json.loads((A/'splash.json').read_text()))
s=re.sub(r'<meta name="claude:search"[^>]*>',f'<meta name="description" content="{D}">',s,count=1)
r('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"')
s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>',f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="img/icon-192.png"><link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website"><meta property="og:title" content="Corrigan Word Learner"><meta property="og:description" content="{D}">
<meta property="og:image" content="{BASE}img/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
'''+(f'<meta property="og:url" content="{BASE}">\n' if BASE else '')+splash.rstrip(),s,count=1)
r('<style>\n','''<style>
@font-face{font-family:"Libre Caslon Condensed";src:url(fonts/caslon-700.woff2) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:Figtree;src:url(fonts/figtree.woff2) format("woff2");font-weight:300 900;font-display:swap}
''')
r('</style></head>','''/* installed app: keep clear of the notch and feel native */
body{-webkit-tap-highlight-color:transparent;overscroll-behavior-y:none}
button,nav,h1{-webkit-user-select:none;user-select:none}
header{padding-top:max(14px,calc(env(safe-area-inset-top) + 4px))}
.snug header{padding-top:max(8px,calc(env(safe-area-inset-top) + 2px))}
header .btn{padding-inline:13px}header h1{flex:1}
@media(max-width:400px){header{gap:8px}header h1{font-size:21px}#shareapp{font-size:0;gap:0;width:44px;padding:0}}
#isteps{margin:12px 0 4px;padding-left:22px;background:none;list-style:decimal;border-radius:0;overflow:visible}
#newver{position:fixed;left:16px;right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));max-width:440px;margin:auto;background:var(--hi);color:#231417;box-shadow:0 4px 14px #0005;z-index:6}
#isteps li{display:list-item;border:0;padding:5px 0}
</style></head>''')
r('<button class="white btn" id="shareapp">','<button class="dark btn" id="install" hidden>Install</button><button class="white btn" id="shareapp" aria-label="Share the app">')
r('<script>\n{\nconst APP_URL=','''<button class="btn" id="newver" hidden>New version ready. Tap to update</button>
<dialog id="idlg"><h3>Put it on your Home Screen</h3>It opens full screen like any other app, and works without a connection.<ol id="isteps"></ol><button class="solid btn" id="iclose">Got it</button></dialog>
<script>
{
const APP_URL=''')
s=re.sub(r"const APP_URL='[^']*';","const APP_URL=location.origin+location.pathname.replace(/index\\\\.html$/,'');".replace('\\\\\\\\','\\\\'),s,count=1)
r('</script></body>','</script><script src="install.js"></script></body>')
(O/'index.html').write_text(s);shutil.copy(A/'install.js',O)
(O/'manifest.webmanifest').write_text(json.dumps({"id":"./","name":"Corrigan Word Learner","short_name":"Word Learner","description":D,"lang":"en-GB","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#b80f2e","theme_color":"#b80f2e","categories":["education","books"],
 "icons":[{"src":f"img/icon-{n}.png","sizes":f"{n}x{n}","type":"image/png","purpose":p} for n,p in ((192,"any"),(512,"any"),(512,"maskable"))],
 "screenshots":[{"src":f"img/screen-{n}.png","sizes":"1170x2532","type":"image/png","form_factor":"narrow","label":l} for n,l in (("learn","Learn a word"),("words","Browse all 1,000 words"),("quiz","Test yourself"))],
 "shortcuts":[{"name":"Quiz","url":"./#quiz"},{"name":"All words","url":"./#words"}]},indent=1))
(O/'.nojekyll').write_text('')
F=['index.html','install.js','manifest.webmanifest','words.json','clips.json','fonts/caslon-700.woff2','fonts/figtree.woff2','img/icon-192.png','img/icon-512.png']
h=lambda fs:hashlib.sha256(b''.join((O/f).read_bytes() for f in fs)).hexdigest()[:10]
clips=sorted(str(p.relative_to(O)) for p in (O/'clips').glob('*.mp3'))
sw=(A/'sw.js').read_text().replace('__V__',h(F)).replace('__C__',h(clips)).replace('__FILES__',json.dumps(['./']+F[1:]))
(O/'sw.js').write_text(sw);print('app built',BASE or '(no address yet)')
