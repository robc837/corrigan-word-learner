# build_app.py <output folder> <public address>: makes the installable app from index.html and app/
import sys,pathlib,shutil,hashlib,json,re
R=pathlib.Path(__file__).parent;A=R/'app';O=pathlib.Path(sys.argv[1]);BASE=sys.argv[2].rstrip('/')+'/'
O.mkdir(parents=True,exist_ok=True)
for d in('fonts','img'):shutil.copytree(A/d,O/d,dirs_exist_ok=True)
s=(R/'index.html').read_text();D='Feed him until he pops, or zap him down to a skeleton. A silly cartoon game with a lot of swearing.'
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search"[^>]*>',f'<meta name="description" content="{D}">',s,count=1)
s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>',f'''<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="img/icon-192.png"><link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:title" content="The Fatmead"><meta property="og:description" content="{D}"><meta property="og:url" content="{BASE}">
<meta property="og:image" content="{BASE}img/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">''',s,count=1)
r('<style>\n','''<style>
@font-face{font-family:Chango;src:url(fonts/chango.woff2) format("woff2");font-display:swap}
@font-face{font-family:Fredoka;src:url(fonts/fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
''')
r('</style>\n</head>','''/* app only */
body{overscroll-behavior:none}
#reset{bottom:72px}
#install{position:absolute;left:8px;bottom:8px;width:56px;height:56px;padding:0;border-radius:50%;background:var(--mustard);font-size:14px}
#newver{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);width:max-content;min-height:48px;padding:0 20px;border-radius:24px;background:var(--mustard)}
dialog{max-width:min(420px,90vw);padding:22px;border:4px solid var(--ink);border-radius:20px;background:var(--cream);color:var(--ink);font-weight:500;line-height:1.45}
dialog::backdrop{background:#000a}dialog h2{margin:0 0 6px;font-size:22px;line-height:1.2}dialog ol{margin:12px 0 18px;padding-left:22px}dialog li{padding:4px 0}
#iclose{min-height:48px;padding:0 24px;border-radius:24px;background:var(--mustard)}
</style>
</head>''')
r('</main>','''<button id="install" hidden>Install</button>
<button id="newver" hidden>New version ready. Tap to update</button>
</main>
<dialog id="idlg" aria-labelledby="ih"><h2 id="ih">Put the Fatmead on your Home Screen</h2>It opens full screen like any other app, and works without a connection.<ol id="isteps"></ol><button id="iclose">Got it</button></dialog>''')
r('</script>\n</body>','</script>\n<script src="install.js"></script>\n</body>')
(O/'index.html').write_text(s);shutil.copy(R/'voice.mp3',O);shutil.copy(A/'install.js',O)
(O/'manifest.webmanifest').write_text(json.dumps({"id":"./","name":"The Fatmead","short_name":"Fatmead","description":D,"lang":"en-GB","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#d92c20","theme_color":"#d92c20","categories":["games","entertainment"],
 "icons":[{"src":f"img/icon-{n}.png","sizes":f"{n}x{n}","type":"image/png","purpose":p} for n,p in((192,"any"),(512,"any"),(512,"maskable"))]},indent=1))
(O/'.nojekyll').write_text('')
(O/'README.md').write_text(f"# The Fatmead\n\n{D}\n\nPlay or install it: {BASE}\n\nVoice made with Kokoro (Apache 2.0). Fonts: Chango and Fredoka (SIL Open Font License).\n")
F=['index.html','voice.mp3','install.js','manifest.webmanifest','fonts/chango.woff2','fonts/fredoka.woff2','img/icon-192.png','img/icon-512.png','img/apple-touch-icon.png']
v=hashlib.sha256(b''.join((O/f).read_bytes() for f in F)).hexdigest()[:10]
(O/'sw.js').write_text((A/'sw.js').read_text().replace('__V__',v).replace('__FILES__',json.dumps(['./']+F[1:])));print('built',v)
