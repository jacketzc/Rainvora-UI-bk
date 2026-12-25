"""Build the offline review copy. Python standard library only."""
from pathlib import Path
from base64 import b64encode
import json
R = Path(__file__).resolve().parent
def read(path):
    return (R / path).read_text(encoding="utf-8")
bundle = R / "assets/Rainvora-Icons"
def svg_uri(path):
    return "data:image/svg+xml;base64," + b64encode((bundle / path).read_bytes()).decode("ascii")

manifest = json.loads((bundle / "tools/manifest.json").read_text(encoding="utf-8"))
app = svg_uri("brand/svg/rainvora-app.svg")
images = {"home": app}
for key in ("ssh", "web", "edit", "db"):
    images[key] = svg_uri("tools/" + manifest["tools"][key]["svg"])
brand_css = [
    f'.rv-icon[data-app="{key}"]{{background-image:url("{uri}")}}'
    for key, uri in images.items()
]
for theme in ("light", "dark"):
    for variant in ("logo", "wordmark"):
        uri = svg_uri(f"brand/svg/rainvora-{variant}-on-{theme}.svg")
        brand_css.append(f':root[data-theme="{theme}"] .rv-{variant}{{background-image:url("{uri}")}}')

icons = json.loads(read("assets/icons.json"))
code = "\n".join(read("src/"+n+".js") for n in ["model","shell","workspace","terminal","browser","editor","database","settings","agent","review","events"])
styles = "\n".join(read("src/"+n+".css") for n in ["base","shell","tools","responsive"])
styles += "\n" + "\n".join(brand_css)
html = read("src/shell.html").replace("/*FAVICON*/",app).replace("/*STYLES*/",styles).replace("/*JS*/",code).replace("/*ICONS*/",json.dumps(icons,ensure_ascii=False)).replace("<!--LIC-->", "<!--\n"+read("assets/LICENSE-lucide.txt").replace("--","—")+"\n-->")
(R/"index.html").write_bytes(html.encode("utf-8"))
print("index.html",len(html.encode()),"bytes")
