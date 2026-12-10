#!/usr/bin/env python3
"""Monta v2/index.html a partir do index.html da versão 1.
Assim, toda melhoria nas telas da versão 1 entra também na versão 2.
Uso: python3 tools/montar_v2.py"""
import pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
h = (raiz / "index.html").read_text()
for a, b in [('href="manifest.webmanifest"', 'href="manifest.webmanifest"'),
             ('href="icon-180.png"', 'href="../icon-180.png"'), ('href="icon-192.png"', 'href="../icon-192.png"'),
             ('href="style.css"', 'href="../style.css"'), ('src="qrcode.js"', 'src="../qrcode.js"'),
             ('src="jsQR.js"', 'src="../jsQR.js"'), ('<script src="app.js"></script>', '')]:
    assert a in h, a
    h = h.replace(a, b)
h = h.replace("<title>", "<title>[v2] ", 1)
h = h.replace("<body>", '<body class="noauth">', 1)
login = (raiz / "v2" / "login.html").read_text()
h = h.replace("</body>", login + '\n<script type="module" src="nuvem.js"></script>\n</body>', 1)
(raiz / "v2" / "index.html").write_text(h)
print("v2/index.html montado")
