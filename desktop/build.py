"""Build a clean Windows x64 folder from an official Electron zip archive."""
import hashlib, subprocess, sys, zipfile, shutil, tempfile
from pathlib import Path
root=Path(__file__).resolve().parent.parent
source=Path(sys.argv[1])
if hashlib.sha256(source.read_bytes()).hexdigest()!='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3':
    raise ValueError('Expected electron-v45.8.2-win32-x64.zip')
name='MRC-2.0-Win64'
out=root/'PC'
out.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=out) as tmp:
    stage=Path(tmp)/name
    with zipfile.ZipFile(source) as binary:
        binary.extractall(stage)
    subprocess.run(['node',root/'desktop/package.mjs',stage],check=True)
    zip_path=Path(shutil.make_archive(str(stage),'zip',stage))
    with zipfile.ZipFile(zip_path) as archive:
        assert archive.testzip() is None
        assert archive.read('resources/app/game.html')==(root/'怪物回收公司.html').read_bytes()
        assert archive.read('MonsterRecyclingCompany.exe')[:2]==b'MZ'
    zip_path.replace(out/zip_path.name)
    print(zip_path.name,hashlib.sha256((out/zip_path.name).read_bytes()).hexdigest())
