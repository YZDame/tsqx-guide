"""Check locale navigation, real palettes and downloadable renderings."""
import struct
import sys
from shutil import which
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=which("chromium"))
    page = b.new_page(viewport={"width": 1400, "height": 900})
    page.goto(base+"zh/playground.html")
    expect(page.locator('.VPNavBar a[href="https://github.com/YZDame/tsqx-guide"]').first).to_be_visible()
    page.locator('.VPNavBarTranslations').first.hover()
    page.get_by_text('English', exact=True).first.click()
    page.wait_for_url(base+'playground.html')
    for width in [1400,390]:
        page.set_viewport_size({"width":width,"height":900})
        page.reload()
        expect(page.locator(".canvas img")).to_be_visible()
        expect(page.locator(".feedback, .studio select")).to_have_count(0)
        page.locator("header .trigger").press("ArrowDown")
        expect(page.get_by_role("listbox")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.get_by_role("listbox")).to_have_count(0)
        before = page.locator(".canvas img").get_attribute("src")
        page.locator(".preview .trigger").click()
        page.get_by_role("option",name="Latte").click()
        expect(page.locator(".canvas img")).not_to_have_attribute("src",before)
        page.get_by_label("Dark canvas").click()
        for name in ["SVG","PNG","Download .asy"]:
            with page.expect_download() as dl:
                page.get_by_role("button",name=name,exact=True).click()
            data = dl.value.path().read_bytes()
            if "PNG" in name:
                assert data[:4]==b"\x89PNG" and max(struct.unpack(">II",data[16:24]))==2400
            elif "SVG" in name:
                assert b'#1b1b1f' in data and b'<svg' in data and b'<button' not in data
            else:
                assert b'applytheme("latte")' in data
        page.get_by_label("Dark canvas").click()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(width,"locale, palette, SVG, PNG, Asymptote passed")

    page.set_viewport_size({"width":1400,"height":900})
    menu=page.locator('.VPNavBarMenuGroup').filter(has_text="Chapters").first
    menu.hover()
    menu.get_by_text("Nine-point circle",exact=True).click()
    page.wait_for_url(base+"lesson-4.html")
    page.goto(base+'en/playground.html?example=reflection#demo')
    page.wait_for_url(base+'playground.html?example=reflection#demo')
    expect(page.locator('textarea')).to_have_value(open('book/examples/figures/reflection.tsqx').read())
