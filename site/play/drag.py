"""Drive the same handles via mouse, keyboard, and Chromium touch events."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    for width in (1360, 390):
        mobile = width == 390
        page = browser.new_page(viewport={"width":width,"height":900},has_touch=mobile)
        errors = []
        page.on("pageerror",lambda e:errors.append(str(e)))
        cdp = page.context.new_cdp_session(page)
        for slug, file in [("ai","reflection"),("lesson-2","fig2"),("lesson-4","fig4_ninepoint")]:
            original = Path("book/examples/figures/"+file+".tsqx").read_text()
            page.goto(sys.argv[1]+slug+".html")
            example = page.locator(".tsqx-example").first
            button = lambda name: example.get_by_role("button",name=name,exact=True)
            static = example.locator('img[src$=".svg"]')
            expect(static).to_be_visible()
            button("运行示例").click()
            src = example.locator("textarea")
            expect(src).to_have_value(original)
            handle = button("自由点 A")
            expect(handle).to_be_visible()
            handle.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            box = handle.bounding_box()
            x,y = box["x"]+16,box["y"]+16
            if mobile:
                for event,points in [("touchStart",[dict(x=x,y=y)]),("touchMove",[dict(x=x+26,y=y+14)]),("touchEnd",[])]:
                    cdp.send("Input.dispatchTouchEvent",dict(type=event,touchPoints=points))
            else:
                page.mouse.move(x,y)
                page.mouse.down()
                page.mouse.move(x+26,y+14)
                page.mouse.up()
            expect(src).not_to_have_value(original)
            moved = src.input_value()
            expect(example.locator(".feedback")).to_contain_text("4 项" if slug=="ai" else "SVG 快速预览")
            button("改拖标签").click()
            button("标签 A").press("ArrowRight")
            expect(src).not_to_have_value(moved)
            button("重置").click()
            expect(src).to_have_value(original)
            expect(handle).to_be_visible()
            if slug=="lesson-2":
                # Dispatch both before the first Worker can return to the event loop.
                example.evaluate("""el=>{
                  for (const name of ['A','B'])
                    el.querySelector('[aria-label="自由点 '+name+'"]').dispatchEvent(
                      new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
                }""")
                page.wait_for_function("""old=>[1,2].every(i=>
                  document.querySelector('.play textarea').value.split('\\n')[i]!==old[i])""",
                  arg=original.splitlines(),timeout=5000)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            button("返回原图").click()
            expect(static).to_be_visible()
            print(width,slug,"passed",flush=True)
        assert not errors,errors
        page.close()
