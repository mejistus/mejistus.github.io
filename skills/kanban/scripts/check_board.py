#!/usr/bin/env python3
"""Render a board headlessly and exercise it: check_board.py OUT.html [SHOT_PREFIX]

Needs `pip install playwright && playwright install chromium`. Screenshots light + dark, opens the
first node's detail panel, drags a node, zooms, cycles the theme, and fails on any page error."""
import sys
from playwright.sync_api import sync_playwright

path, prefix = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else '/tmp/kanban')
ok = True
with sync_playwright() as p:
    b = p.chromium.launch()
    for scheme in ['light', 'dark']:
        pg = b.new_page(viewport={'width': 1500, 'height': 950}, color_scheme=scheme)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('file://' + path); pg.wait_for_timeout(500)
        pg.screenshot(path=f'{prefix}_{scheme}.png')
        node = pg.locator('.node').first
        node.click(); pg.wait_for_timeout(300)
        opened = pg.eval_on_selector('#panel', 'e => e.classList.contains("open")')
        pg.screenshot(path=f'{prefix}_{scheme}_panel.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
        box = node.bounding_box()
        pg.mouse.move(box['x'] + 30, box['y'] + 10); pg.mouse.down(); pg.mouse.move(box['x'] + 130, box['y'] + 60, steps=6); pg.mouse.up()
        nb = node.bounding_box(); moved = (round(nb['x'] - box['x']), round(nb['y'] - box['y']))
        still_closed = not pg.eval_on_selector('#panel', 'e => e.classList.contains("open")')
        t0 = pg.eval_on_selector('#world', 'e => e.style.transform')
        pg.mouse.move(700, 450); pg.keyboard.down('Control'); pg.mouse.wheel(0, -300); pg.keyboard.up('Control'); pg.wait_for_timeout(150)
        zoomed = pg.eval_on_selector('#world', 'e => e.style.transform') != t0
        pg.click('#theme'); theme = pg.evaluate('document.documentElement.dataset.theme || "system"')
        res = dict(panel=opened, drag=moved, drag_no_panel=still_closed, zoom=zoomed, theme_after_click=theme, errors=errs)
        print(scheme, res)
        ok &= opened and moved != (0, 0) and still_closed and zoomed and not errs
    b.close()
sys.exit(0 if ok else 1)
