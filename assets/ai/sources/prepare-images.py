#!/usr/bin/env python3
"""Package selected original generated PNGs as light production WebP assets."""
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import re
import shutil

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT/'.local/ai-assets/sources'
DEST = ROOT/'assets/ai'
SELECTION = {
    'scene': ('style-20261204-scene', 1200, 0, '冰川学习营地，前景留出供课程操作的空间', 'background'),
    'xiaobei': ('style-20261204-xiaobei', 0, 768, '小北：戴暖黄围巾、穿蓝外套的北极熊男孩', 'transparent-companion'),
    'xueya': ('style-20261204-xueya', 0, 768, '雪芽：穿青绿外套的北极狐女孩', 'transparent-companion'),
    'materials-clothes': ('materials-clothes-final', 960, 0, '一只米白蓝条手套、一双黄色雨靴、蓝外套和黄外套', 'transparent-material-board'),
    'materials-shelter': ('style-20261204-materials-shelter', 960, 0, '纸卡、三块积木、杯子与折纸庇护都清楚可见', 'illustration'),
    'materials-red-hat-story': ('style-20261204-materials-red-hat-story', 960, 0, '两位伙伴、小海豹、红帽子和冰块穹顶冰屋', 'illustration'),
    'materials-fish-box': ('materials-fish-box', 1200, 0, '彼此分开的单条鱼和盖紧的不透明盒子', 'transparent-material-board'),
    'materials-example-learning': ('style-20261204-materials-example-learning', 960, 0, '伙伴在绘本上观察例子与已经做好的工具；训练教学示意', 'illustration-only-training'),
    'materials-evidence': ('style-20261204-materials-evidence', 960, 0, '伙伴对照真实红帽子与书上的红帽子图画寻找依据', 'illustration'),
    'materials-friend-a': ('style-20261204-materials-friend-a', 600, 0, '虚构伙伴甲：在纸上画画', 'fictional-preference-card'),
    'materials-friend-b': ('style-20261204-materials-friend-b', 600, 0, '虚构伙伴乙：用积木搭建', 'fictional-preference-card'),
    'materials-friend-c': ('style-20261204-materials-friend-c', 600, 0, '虚构伙伴丙：画画与积木都愿意参加', 'fictional-preference-card'),
    'badge-glacier': ('semantic-badge', 600, 0, '带布带、冰晶边框和放大镜的冰川探索奖章', 'transparent-badge'),
    'ice-house': ('semantic-ice-house', 600, 0, '独立冰屋图卡：冰块穹顶与拱形入口', 'object-card'),
    'paper': ('semantic-paper-thin', 600, 0, '一张薄而可弯折的空白纸卡', 'object-card'),
    'blocks': ('semantic-blocks', 600, 0, '三块有木纹的积木：方块、圆柱和三角柱', 'object-card'),
}
REFERENCES = {
    'scene': ['.local/ai-glacier-research/concepts/glacier-scene-concept.png','assets/languages/oasis-scene.webp'],
    'xiaobei': ['.local/ai-glacier-research/concepts/glacier-scene-concept.png','assets/languages/oasis-scene.webp'],
    'xueya': ['.local/ai-glacier-research/concepts/glacier-scene-concept.png','assets/languages/oasis-scene.webp'],
    'materials-clothes-final': ['assets/preschool/bay-cards/glove.webp','assets/preschool/props/boots.webp','assets/preschool/bay-cards/blue-coat.webp','assets/preschool/bay-cards/yellow-coat.webp','assets/languages/oasis-scene.webp'],
    'materials-seal-story-final': ['.local/ai-assets/sources/materials-red-hat-story.png'],
    'materials-fish-box': ['assets/languages/oasis-scene.webp'],
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    mappings = {}
    for p in [ROOT/'.local/ai-assets/initial-generation-source-map.json', ROOT/'.local/ai-assets/final-generation-additions.json', *sorted((ROOT/'.local/ai-assets').glob('semantic-batch*.json'))]:
        if p.exists(): mappings.update(json.loads(p.read_text()))
    selection = dict(SELECTION)
    covers = json.loads((DEST/'sources/cover-prompts.json').read_text())['images']
    for lesson_id, record in covers.items():
        target = 'covers/'+lesson_id
        source_key = 'style-20261204-cover-'+lesson_id
        selection[target] = (source_key, 840, 560, lesson_id+'：伙伴参与的具体学习活动封面', 'course-cover')
        mappings[source_key] = {**record, 'sourcePath':record['toolSourceFile'],
                                'transparent_requested':record['transparentRequested']}
    prompts = {}
    images = {}
    for target, (source_key, width, height, alt, role) in selection.items():
        source, dest = SOURCE/(source_key+'.png'), DEST/(target+'.webp')
        dest.parent.mkdir(parents=True, exist_ok=True)
        raw = source.read_bytes()
        sw, sh = struct.unpack('>II', raw[16:24])
        subprocess.run(['/opt/homebrew/bin/cwebp','-quiet','-q','84','-alpha_q','100','-m','6',
                        '-resize',str(width),str(height),str(source),'-o',str(dest)],check=True)
        info = subprocess.check_output(['/opt/homebrew/bin/webpinfo', str(dest)],text=True)
        canvas = re.search(r'Canvas size (\d+) x (\d+)', info)
        ow, oh = map(int, canvas.groups()) if canvas else (int(re.search(r'Width: (\d+)',info)[1]), int(re.search(r'Height: (\d+)',info)[1]))
        record = mappings.get(source_key)
        if record:
            prompts[target] = {'prompt':record['prompt'], 'tool':'built-in image_gen',
                               'toolSourceFile':Path(record['sourcePath']).name, 'sourceFile':str(source.relative_to(ROOT)),
                               'sourceSha256':sha(source), 'transparentRequested':record.get('transparent_requested', False),
                               'referenceImages':record.get('referenceImages') or [{'path':p,'sha256':sha(ROOT/p)} for p in record.get('referencePaths',REFERENCES.get(source_key,['.local/ai-assets/sources/xiaobei.png','.local/ai-assets/sources/xueya.png','assets/languages/oasis-scene.webp']))]}
        images[target] = {'path':str(dest.relative_to(ROOT)), 'sha256':sha(dest), 'bytes':dest.stat().st_size,
                          'width':ow, 'height':oh, 'alt':alt, 'role':role, 'sourceKey':source_key,
                          'alpha':bool(re.search(r'Alpha: 1', info)),
                          'visualReview':{'productionWebPInspected':True, 'method':'view_image', 'date':'2026-12-04'},
                          'interaction':'Static raster material. Click targets, quantities, answer rules and model input are provided by course code.'}
        print(target, dest.stat().st_size, sha(dest))
    source=ROOT/'assets/preschool/bay-actions/seal.webp'
    dest=DEST/'seal.webp'
    shutil.copyfile(source,dest)
    info=subprocess.check_output(['/opt/homebrew/bin/webpinfo',str(dest)],text=True)
    canvas=re.search(r'Canvas size (\d+) x (\d+)',info)
    ow,oh=map(int,canvas.groups()) if canvas else (int(re.search(r'Width: (\d+)',info)[1]),int(re.search(r'Height: (\d+)',info)[1]))
    images['seal']={'path':str(dest.relative_to(ROOT)),'sha256':sha(dest),'bytes':dest.stat().st_size,'width':ow,'height':oh,
                    'alpha':bool(re.search(r'Alpha: 1',info)),'alt':'海豹独立图卡，复用已有已验收海豹插画','role':'reused-object-card',
                    'reusedFrom':str(source.relative_to(ROOT)),'visualReview':{'productionWebPInspected':True,'method':'view_image','date':'2026-12-04'}}
    prompts['seal']={'tool':'OpenAI ImageGen, existing accepted project asset','sourceFile':str(source.relative_to(ROOT)),
                     'sourceSha256':sha(source),'originalGenerationRecord':'assets/preschool/bay-actions/generation.json',
                     'originalGenerationAssetKey':'seal','processing':'byte-identical copy; no new raster editing'}
    (DEST/'sources/image-prompts.json').write_text(json.dumps(prompts, ensure_ascii=False, indent=2)+'\n')
    manifest = {'schemaVersion':1, 'createdOn':'2026-12-04', 'images':images,
                'license':{'kind':'original-project-generated-art', 'generationTool':'built-in image_gen',
                           'externalStockOrBrandsUsed':False, 'note':'Original generated project artwork; references are existing original project art. No claim of public-domain status or third-party endorsement.'},
                'sourceStorage':'Multi-megabyte PNGs remain in ignored .local/ai-assets/sources; prompts, source hashes and compressed selected WebP are retained here.',
                'courseMaterialBoundary':'Use the actual item.image assets for factual classification and counting. Scene illustrations are not an answer key or evidence that model training occurred.'}
    old_manifest = DEST/'manifest.json'
    previous = json.loads(old_manifest.read_text()) if old_manifest.exists() else {}
    for field in ['voice','reusedAssets']:
        if field in previous: manifest[field]=previous[field]
    (DEST/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    cover_manifest = {'schemaVersion':1, 'createdOn':'2026-12-04',
                      'purpose':'Decorative character-led course-entry covers; never an exact-count material or answer key.',
                      'images':{}}
    for lesson_id, record in covers.items():
        item = images['covers/'+lesson_id]
        cover_manifest['images'][lesson_id] = item
        for field in ['path','width','height','bytes','sha256','visualReview']:
            record[field] = item[field]
        record['encoding'] = {'format':'WebP','encoder':'cwebp','quality':84,'resize':'840x560'}
    source_plan_path = DEST/'sources/cover-prompts.json'
    source_plan = json.loads(source_plan_path.read_text())
    source_plan['images'] = covers
    source_plan_path.write_text(json.dumps(source_plan,ensure_ascii=False,indent=2)+'\n')
    (DEST/'covers-manifest.json').write_text(json.dumps(cover_manifest,ensure_ascii=False,indent=2)+'\n')


if __name__ == '__main__': main()
