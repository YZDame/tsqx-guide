"""Exercise the public editor through the real tutorial link."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

base=sys.argv[1]
original=Path('book/examples/figures/reflection.tsqx').read_text()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'))
    for width in (1360,390):
        page=b.new_page(viewport={'width':width,'height':970}, has_touch=width<500, permissions=['clipboard-write','clipboard-read'])
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(15000)
        page.goto(base+'zh/ai.html')
        page.get_by_text('在线编辑',exact=True).first.click()
        src=page.locator('textarea').first
        expect(src).to_have_value(original)
        status=page.locator('.feedback')
        expect(page.locator('.canvas img')).to_be_visible()
        expect(status).to_have_count(0)
        src.fill(original.replace('(3, 3)','(1, 2)'))
        page.wait_for_function("""()=>{
          const img=document.querySelector('.canvas img')
          if(!img)return false
          const svg=new DOMParser().parseFromString(decodeURIComponent(img.src.split(',')[1]),'image/svg+xml')
          return [['D',1,0],['P',1,-2],['Q',3,-2]].every(([name,x,y])=>{
            const d=svg.querySelector('[data-tsqx-kind="dot"][data-tsqx-point-name="'+name+'"]')?.dataset
            return d && +d.tsqxWorldX===x && +d.tsqxWorldY===y
          })
        }""")
        page.get_by_role('button',name='复制',exact=True).click()
        assert page.evaluate('navigator.clipboard.readText()')==src.input_value()
        for ext in ('tsqx','asy'):
            with page.expect_download() as dl:
                page.get_by_role('button',name='下载 .'+ext,exact=True).click()
            text=dl.value.path().read_text()
            assert text==src.input_value() if ext=='tsqx' else 'pair A = (1, 2);' in text and 'inlined ldgeo' in text
        src.fill(original.replace('(3, 3)','(1, 0)'))
        expect(status).to_contain_text('退化')
        page.get_by_role('button',name='重置').click()
        expect(src).to_have_value(original)
        expect(page.locator('.canvas img')).to_be_visible()
        for i in range(1,9):
            page.locator('.play header .trigger').click()
            page.get_by_role('option').nth(i).click()
            if i==8: expect(status).to_contain_text('请查看原图')
            if i<8:
                page.wait_for_function('document.querySelector(".canvas img")?.naturalWidth > 0')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        page.close()
        print('passed',width)
