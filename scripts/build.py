"""Build only public, referenced content. No server or runtime dependencies."""
from pathlib import Path
from datetime import date, time
import json, shutil, hashlib, argparse, re
from richtext import render_news
ROOT=Path(__file__).resolve().parents[1]

TEXT_KEYS={'title','title_en','body','body_en','place','place_en','alt','alt_en','responsible'}
def community_name(text):
 # Keep existing URLs and addresses intact while correcting the displayed name.
 return re.sub(r'https?://[^\s<>()]+|mailto:[^\s<>()]+|[\w.+-]+@[\w.-]+\.\w+|\btryssen\b',
               lambda match:'Trissen' if match[0].lower()=='tryssen' else match[0],text,flags=re.I)

def display_names(value):
 if isinstance(value,dict):
  return {key:(community_name(item) if key in TEXT_KEYS and isinstance(item,str) else display_names(item)) for key,item in value.items()}
 if isinstance(value,list):return [display_names(item) for item in value]
 return value
def build(root=ROOT, optimize=False, strict=False):
 root=Path(root); out=root/'dist'; shutil.rmtree(out,ignore_errors=True);out.mkdir()
 shutil.copy(root/'index.html',out/'index.html');shutil.copytree(root/'assets',out/'assets',ignore=shutil.ignore_patterns('content.js'))
 payload={'site':display_names(json.loads((root/'content/site.json').read_text())),'thumbnails':{}}
 payload['about']=json.loads((root/'content/about.json').read_text())
 descriptions_path=root/'scripts/image-descriptions.json'
 image_descriptions=json.loads(descriptions_path.read_text()) if descriptions_path.is_file() else {}
 if strict:
  assert payload['site'].get('hero'),'Falta la fotografía panorámica original en Inställningar.'
  assert payload['site'].get('responsible'),'Falta la persona responsable en Inställningar.'
  assert payload['site'].get('contact'),'Falta el correo para solicitar la retirada de fotografías.'
 email=payload['site'].get('contact','')
 if email: assert '@' in email and not any(c in email for c in '\r\n?&#'),'Correo no válido'
 cache={}
 def photo(path):
  if not path:return ''
  if path in cache:return cache[path]
  # CMS uses /media paths; resolve against source rather than domain root.
  relative=path.lstrip('/')
  assert relative.startswith('media/') and '..' not in Path(relative).parts,'La imagen debe estar en media/'
  source=(root/relative).resolve();assert source.is_relative_to((root/'media').resolve()) and source.is_file(),f'No existe {relative}'
  assert source.suffix.lower() in ('.jpg','.jpeg','.png','.webp'),f'Formato no permitido: {source}'
  destination=out/relative;destination.parent.mkdir(parents=True,exist_ok=True)
  url=relative
  if optimize:
   from PIL import Image, ImageOps
   digest=hashlib.sha256(source.read_bytes()).hexdigest()[:20]
   url=f'media/optimized/{digest}.webp';target=out/url;target.parent.mkdir(parents=True,exist_ok=True)
   with Image.open(source) as original:
    im=ImageOps.exif_transpose(original);im.thumbnail((2400,1600));im=im.convert('RGB');im.save(target,'WEBP',quality=85)
    im.thumbnail((640,480));thumb=f'media/optimized/{digest}-thumb.webp';im.save(out/thumb,'WEBP',quality=80);payload['thumbnails'][url]=thumb
  else:shutil.copy(source,destination)
  cache[path]=url
  return url
 payload['site']['hero']=photo(payload['site'].get('hero',''))
 for collection in ['news','events','albums']:
  items=json.loads((root/f'content/{collection}.json').read_text())['items'];payload[collection]=[]
  for item in items:
   if not item.get('published',False):continue
   item=display_names(item)
   for key in ['title','date']:
    assert isinstance(item.get(key),str) and item[key].strip(),f'{collection}: falta {key}'
   date.fromisoformat(item['date'])
   if item.get('time'):time.fromisoformat(item['time'])
   if item.get('image'):
    if collection=='news':
     if item.get('image_decorative') is True:
      item['alt']='';item['alt_en']=''
     else:
      known=image_descriptions.get(item['image'],{})
      item['alt']=item.get('alt') or known.get('sv','')
      if not item.get('alt_en') and known.get('en'):item['alt_en']=known['en']
      assert isinstance(item['alt'],str) and item['alt'].strip(),'news: falta texto alternativo para una imagen informativa'
    else:assert item.get('alt'),f'{collection}: falta texto alternativo'
    item['image']=photo(item['image'])
   if collection=='albums':
    # Accept the existing single-image groups and the CMS multiple-image picker.
    # Normalize only deployment data: never rewrite or delete original files.
    from PIL import Image, ImageOps
    unique=[]; seen={}
    def identity(path):
     relative=path.lstrip('/')
     source=(root/relative).resolve()
     assert relative.startswith('media/') and source.is_relative_to((root/'media').resolve()) and source.is_file(),'La imagen debe existir en media/'
     with Image.open(source) as original:
      im=ImageOps.exif_transpose(original).convert('RGB')
      return (im.size,hashlib.sha256(im.tobytes()).hexdigest())
    for group in item.get('photos') or []:
     paths=group.get('image') or []
     if isinstance(paths,str):paths=[paths]
     assert isinstance(paths,list),'La selección de fotografías no es válida'
     for path in paths:
      key=identity(path)
      if key in seen:continue
      seen[key]=path
      entry=dict(group,image=path)
      if not entry.get('alt'):
       entry['alt']=f"{item['title']} – foto {len(unique)+1}"
       entry['alt_en']=entry.get('alt_en') or f"{item.get('title_en') or item['title']} – photo {len(unique)+1}"
      unique.append(entry)
    assert unique, 'El álbum publicado necesita fotografías'
    cover=item.get('cover') or unique[0]['image']
    cover=seen.get(identity(cover),cover)
    for entry in unique:entry['image']=photo(entry['image'])
    item['photos']=unique
    item['cover']=photo(cover)
    assert not item['cover'] or item['cover'] in [p['image'] for p in item['photos']],'La portada debe pertenecer al álbum'
   if collection=='news':
    item['body_html']=render_news(item.get('body',''))
    if item.get('body_en'):item['body_html_en']=render_news(item['body_en'])
   payload[collection].append(item)
 (out/'assets/content.js').write_text('window.TRYSSEN='+json.dumps(payload,ensure_ascii=True)+';\n')
 # Fingerprint generated references so CMS updates are not hidden by browser caches.
 html=(out/'index.html').read_text()
 for asset in ['style.css','app.js','content.js']:
  version=hashlib.sha256((out/'assets'/asset).read_bytes()).hexdigest()[:12]
  html=re.sub(r'assets/'+re.escape(asset)+r'(?:\?v=[^"\s]+)?','assets/'+asset+'?v='+version,html)
 (out/'index.html').write_text(html)
 (out/'.nojekyll').touch()
 return payload
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--optimize',action='store_true');parser.add_argument('--strict',action='store_true');a=parser.parse_args();build(optimize=a.optimize,strict=a.strict);print('Build correcto: dist/')
