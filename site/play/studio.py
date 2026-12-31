"""Check locale navigation, real palettes and downloadable renderings."""
import struct
import sys
from shutil import which
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=which("chromium"))
    page = b.new_page(viewport={"width": 1400, "height": 900})
    page.goto(base+"playground.html")
    expect(page.locator('.VPNavBar a[href="https://github.com/YZDame/tsqx-guide"]').first).to_be_visible()
    page.locator('.VPNavBarTranslations').first.hover()
    page.get_by_text('English', exact=True).first.click()
    page.wait_for_url(base+'en/playground.html')
    for width in [1400,390]:
        page.set_viewport_size({"width":width,"height":900})
        page.reload()
        expect(page.locator(".feedback")).to_contain_text("3 checks")
        before = page.locator(".canvas img").get_attribute("src")
        page.get_by_label("Palette").select_option("latte")
        expect(page.locator(".canvas img")).not_to_have_attribute("src",before)
        page.get_by_label("Dark canvas").click()
        for name in ["↓ SVG","↓ PNG","Download .asy"]:
            with page.expect_download() as dl:
                page.get_by_role("button",name=name).click()
            data = dl.value.path().read_bytes()
            if "PNG" in name:
                assert data[:4]==b"\x89PNG" and max(struct.unpack(">II",data[16:24]))==2400
            elif "SVG" in name:
                assert b'#141e30' in data and b'<svg' in data and b'<button' not in data
            else:
                assert b'applytheme("latte")' in data
        page.get_by_label("Dark canvas").click()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(width,"locale, palette, SVG, PNG, Asymptote passed")
