"""从原始授权字体提取网页中用到的字形，离线也能看见相同的手写字。"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import sys

PROJECT = Path(__file__).resolve().parent.parent
def subset_font(file, name, text):
    font = TTFont(file)
    config = subset.Options()
    config.layout_features=['*']
    config.name_IDs=['*']
    ss = subset.Subsetter(options=config)
    ss.populate(text=text)
    ss.subset(font)
    font.flavor='woff2'
    font.save(PROJECT/'assets'/name)

if __name__=='__main__':
    sample = ''.join(path.read_text(encoding='utf-8') for pattern in ('*.html','*.js','art/film.cjs') for path in PROJECT.glob(pattern))
    subset_font(sys.argv[1],'script.woff2','ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz18 ')
    subset_font(sys.argv[2],'letter.woff2',sample+'，。！？「」“”……、：亲爱的生日快乐十八岁的女孩抱抱你我的宝贝许愿爱心形星空妈妈喜欢姐姐小可爱老婆')
