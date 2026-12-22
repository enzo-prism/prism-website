"""Regenerate after a Geist update. Run from repo root with fonttools[woff]."""
from pathlib import Path
from shutil import copyfile
from fontTools import subset

root = Path('node_modules/geist')
out = Path('app/fonts')
out.mkdir(exist_ok=True)
# Geist Mono sets code samples only. Site type is Mona Sans (app/fonts.ts).
for family, name in [('geist-mono', 'GeistMono')]:
    subset.main([
        str(root / f'dist/fonts/{family}/{name}-Variable.woff2'),
        '--unicodes=U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+FEFF',
        '--layout-features=*', '--flavor=woff2', '--no-recalc-timestamp',
        f'--output-file={out}/{name}-latin.woff2',
    ])
copyfile(root / 'LICENSE.txt', out / 'OFL.txt')
