"""Offline keyboard replay of the release. Run after npm run build."""
import argparse
from pathlib import Path
import time

from playwright.sync_api import sync_playwright
from keys import controls, together

root = Path(__file__).resolve().parent.parent
game = root / "dist" / "it-takes-24.html"


def run(browser, duo):
    page = browser.new_page(offline=True, viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: errors.append(req.url[:150])
            if req.url.startswith(("http:", "https:")) else None)
    page.goto(game.as_uri(), wait_until="load", timeout=60000)
    page.wait_for_function("!document.querySelector('#load')", timeout=45000)
    assert not page.locator("#error").text_content()
    assert page.evaluate("!navigator.onLine && !window.game")
    if duo:
        page.click("#duo")
    tape = together(controls()) if duo else controls()
    # Only observe the visible scene name and frame clock. The game receives
    # ordinary keydowns and keyups through the browser's keyboard interface.
    page.evaluate("""() => {
      const stage = document.querySelector('#stage');
      let last = 0, elapsed = 0, scene;
      function track(now) {
        if (scene !== stage.dataset.scene) {
          scene = stage.dataset.scene;
          elapsed = 0;
        } else elapsed += Math.min(59, now - last);
        last = now;
        window.replayClock = [scene, elapsed];
        requestAnimationFrame(track);
      }
      requestAnimationFrame(track);
    }""")
    page.wait_for_function("window.replayClock?.[0] === 'menu'")
    page.click("#start")
    prev = "menu"
    index = -1
    down = set()
    deadline = time.monotonic() + 440
    while time.monotonic() < deadline:
        stage, elapsed = page.evaluate("window.replayClock")
        if index < 0 and stage == "menu":
            page.wait_for_timeout(12)
            continue
        if stage != prev:
            for code in down:
                page.keyboard.up(code)
            down.clear()
            index += 1
            expected = tape[index]["stage"]
            print(index + 1, stage, flush=True)
            assert stage == expected, (stage, expected, page.locator("#cause").text_content(), errors)
            if stage == "end":
                page.keyboard.press("Enter")
                page.wait_for_function("window.replayClock[0] === 'menu'", timeout=4000)
                assert not errors, errors
                print("Passed. Returned to title, no page errors or remote requests.")
                return
            prev, j, events = stage, 0, tape[index]["a"]
        if elapsed > (events[-1][0] + 10000 if events else 27000):
            raise RuntimeError(f"Stopped progressing at {stage}")
        while j < len(events) and events[j][0] <= elapsed + 5:
            _, code, press = events[j]
            j += 1
            if press and code not in down:
                page.keyboard.down(code)
                down.add(code)
            elif not press and code in down:
                page.keyboard.up(code)
                down.remove(code)
        wait = events[j][0] - elapsed - 17 if j < len(events) else 31
        page.wait_for_timeout(min(55, max(4, wait)))
    raise TimeoutError("The game did not reach the ending")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--duo", action="store_true")
    parser.add_argument("--webkit", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = (pw.webkit.launch(headless=True) if args.webkit else
                   pw.chromium.launch(headless=True, channel="chromium",
                                      args=["--enable-webgl", "--ignore-gpu-blocklist"]))
        try:
            run(browser, args.duo)
        finally:
            browser.close()
