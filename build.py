"""Build the offline review copy. Python standard library only."""
from pathlib import Path
import json
R = Path(__file__).resolve().parent
def read(path):
    return (R / path).read_text(encoding="utf-8")
icons = json.loads(read("assets/icons.json"))
code = "\n".join(read("src/"+n+".js") for n in ["model","shell","workspace","terminal","browser","editor","database","settings","agent","review","events"])
styles = "\n".join(read("src/"+n+".css") for n in ["base","shell","tools","responsive"])
html = read("src/shell.html").replace("/*STYLES*/",styles).replace("/*JS*/",code).replace("/*ICONS*/",json.dumps(icons,ensure_ascii=False)).replace("<!--LIC-->", "<!--\n"+read("assets/LICENSE-lucide.txt").replace("--","—")+"\n-->")
(R/"index.html").write_bytes(html.encode("utf-8"))
print("index.html",len(html.encode()),"bytes")
