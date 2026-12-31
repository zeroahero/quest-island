#!/usr/bin/env python3
"""Play and picture the game in a real browser, from its own files, with no way out to the internet.

A session, played step by step as a player would (look at the picture, do one thing, look again):
  look.py GAME --session NAME --start [--phone | --laptop] [--webkit] [--reduced] [--newcomer] [--do STEP ...]
  look.py --session NAME --do STEP ...
  look.py --session NAME --stop
One look, then the browser closes:
  look.py GAME [--phone | --laptop] [the same options] [--do STEP ...]
A picture of every stop of the game, on a phone and a laptop:
  look.py GAME --pictures DIR [--visits 1,2] [--phone | --laptop] [--webkit]
      Stops by itself after --max seconds (420) with PICTURES: MORE: run it again, it carries on where it was.

GAME is the folder with index.html. Pictures go in --out DIR (default: a folder « look-NAME » beside GAME), one after
each call, and one more for each shot step. The last line says how it ended: LOOK: DONE / FAILED, PICTURES: DONE /
MORE / SOME FAILED.

  --phone     390 x 844, upright, with touch (the default)      --laptop   1280 x 800, with a mouse
  --webkit    the engine of an iPhone's browser                 --reduced  the player asked for less movement
  --newcomer  for someone who must find out by playing: the steps that would give the game away are refused

STEP, in the order given:
  controls            what can be pressed or typed in now, each with a handle @N, and the words on screen
  tap:WHERE           WHERE is @N, X,Y in screen pixels, or a CSS selector; also doubletap:WHERE
  swipe:X1,Y1,X2,Y2   a finger (or the mouse) drawn from one point to the other
  type:TEXT           one key at a time, into whatever has the focus        key:NAME   Enter, Backspace, Tab, ...
  wait:MS             let the game run                                     shot[:NAME]  a picture now
  film:N,MS           N pictures, MS apart, of something that moves
  keyboard:PX         a stand-in for a phone's keyboard, PX high (a grey block, and the page is told); keyboard:0 down
  leave / return      the player goes to another app, and comes back        reload     the page again, saves kept
  phone / laptop      change the size of the window
  stops               the list of stops: visit, id, second                  go:VISIT[,ID or SECOND]  jump there
  answer              do what the game is asking for, correctly             state      where the game is, as data
  js:EXPRESSION       run it in the page and print what it gives

The machine draws 3D without a graphics card, so the game is slow and jerky here: that is not a fault of the game.
Needs Python Playwright with Chromium (and WebKit for --webkit).
"""
import argparse, functools, http.server, json, os, re, secrets, socket, subprocess, sys, tempfile, threading, time
from pathlib import Path

SIZES = {'phone': (390, 844), 'laptop': (1280, 800)}
WEBGL = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
SHUT = ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']  # no name and no address but ours
BROWSERS = ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
TELLS = ('stops', 'state', 'js')  # steps that a newcomer is refused
STEP_S, IDLE_S, CALL_S = 120, 1800, 540
NAME = re.compile(r'[A-Za-z0-9_-]{1,40}')

CONTROLS = """() => { const seen = [], out = []; let n = 0;
  for (const e of document.querySelectorAll('button,a[href],input,textarea,select,[role=button],[tabindex]:not([tabindex="-1"])')) {
    const b = e.getBoundingClientRect(), s = getComputedStyle(e), x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (!b.width || !b.height || s.visibility === 'hidden' || +s.opacity === 0 || e.disabled || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    e.dataset.look = ++n; const top = document.elementFromPoint(x, y), hit = top && (e === top || e.contains(top) || top.contains(e));
    out.push(`@${n} ${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.innerText || e.placeholder || '').trim().slice(0, 60)}" at ${Math.round(x)},${Math.round(y)} size ${Math.round(b.width)}x${Math.round(b.height)}${hit ? '' : ' (covered)'}${e === document.activeElement ? ' (focused)' : ''}`); }
  return out.join('\\n') + '\\nwords on screen: ' + document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 600); }"""
KEYBOARD = """px => { const v = visualViewport, p = 'look-keyboard'; let k = document.getElementById(p);
  if (!window.__lookKeyboard) { window.__lookKeyboard = { px: 0 };
    const own = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height').get;
    Object.defineProperty(v, 'height', { configurable: true, get() { return own.call(v) - window.__lookKeyboard.px; } }); }
  window.__lookKeyboard.px = px;
  if (!k) { k = document.createElement('div'); k.id = p; k.setAttribute('aria-hidden', 'true'); document.documentElement.append(k); }
  k.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${px}px;background:#9a9ea6;z-index:2147483647;display:${px ? 'block' : 'none'}`;
  v.dispatchEvent(new Event('resize')); }"""
AWAY = """away => { for (const [k, x] of [['visibilityState', away ? 'hidden' : 'visible'], ['hidden', away]])
    Object.defineProperty(document, k, { configurable: true, get: () => x });
  if (away) dispatchEvent(new Event('blur')); document.dispatchEvent(new Event('visibilitychange'));
  dispatchEvent(new PageTransitionEvent(away ? 'pagehide' : 'pageshow', { persisted: true })); if (!away) dispatchEvent(new Event('focus')); }"""


class Bad(Exception):
    pass


class Files(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript',
                      '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.webp': 'image/webp', '.glb': 'model/gltf-binary'}

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Look:
    def __init__(self, p, a, say=print):
        self.a, self.say, self.n, self.size = a, say, 0, 'laptop' if a.laptop else 'phone'
        self.out = Path(a.out).resolve()
        self.out.mkdir(parents=True, exist_ok=True)
        self.web = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Files, directory=a.game))
        self.web.daemon_threads = True
        threading.Thread(target=self.web.serve_forever, daemon=True).start()
        self.home = f'http://127.0.0.1:{self.web.server_port}/'
        self.browser = self.launch(p)
        w, hh = SIZES[self.size]
        phone = {} if self.size == 'laptop' else {'has_touch': True, 'is_mobile': True, 'device_scale_factor': 2 if a.pictures else 1}
        self.ctx = self.browser.new_context(viewport={'width': w, 'height': hh}, locale='en-GB', service_workers='block',
                                            reduced_motion='reduce' if a.reduced else 'no-preference', **phone)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(60000)
        self.page.on('pageerror', lambda e: self.say(f'PAGE ERROR: {e}'))
        self.page.on('console', lambda m: self.say(f'page says: {m.text[:300]}') if m.type == 'error' and 'favicon' not in m.location.get('url', '') else None)
        self.page.on('request', lambda q: self.say(f'ASKED FOR ANOTHER WEBSITE (refused): {q.url[:200]}') if not q.url.startswith((self.home, 'data:', 'blob:')) else None)
        self.page.goto(self.home + '?test', wait_until='load')
        try:
            self.page.wait_for_function('window.__game && window.__game.stops', timeout=30000)
        except Exception:
            self.say('this game has no window.__game: stops, go, answer and state cannot be used')

    def launch(self, p):
        if self.a.webkit:
            try:  # shut in by a proxy that is not there
                return p.webkit.launch(proxy={'server': 'http://127.0.0.1:9', 'bypass': '127.0.0.1'})
            except Exception as e:
                raise Bad(f'WebKit cannot start (python3 -m playwright install webkit): {str(e).splitlines()[0]}')
        for path in (None, *BROWSERS):
            if path and not Path(path).exists():
                continue
            try:
                return p.chromium.launch(args=WEBGL + SHUT, executable_path=path)
            except Exception as e:
                why = e
        raise Bad(f'no browser can start: {str(why).splitlines()[0]}')

    def run(self, js, arg=None):
        """Run a function in the page, and give up on it after STEP_S seconds."""
        return self.page.evaluate(f"""a => Promise.race([(async () => ({js})(a))(), new Promise((_, no) =>
            setTimeout(() => no(new Error('nothing came back in {STEP_S} s')), {STEP_S * 1000}))])""", arg)

    def shoot(self, name='', path=None):
        self.n += 1
        path = path or self.out / f'{self.n:03d}{"-" + re.sub(r"[^A-Za-z0-9_-]+", "-", name)[:40] if name else ""}.png'
        self.page.screenshot(path=str(path), **({'type': 'jpeg', 'quality': 85} if str(path).endswith('.jpg') else {}))
        self.say(f'picture: {path}')

    def tap(self, where, twice=False):
        if m := re.fullmatch(r'(\d+),(\d+)', where):
            x, y = int(m[1]), int(m[2])
        else:
            box = self.page.locator(f'[data-look="{int(where[1:])}"]' if re.fullmatch(r'@\d+', where) else where).first.bounding_box(timeout=5000)
            if not box:
                raise Bad(f'{where} is not on screen')
            x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        hit = self.page.evaluate("([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') : 'nothing'; }", [x, y])
        for again in range(2 if twice else 1):
            if again:
                time.sleep(0.08)
            (self.page.touchscreen.tap if self.size == 'phone' and not self.a.laptop else self.page.mouse.click)(x, y)
        self.say(f'touched {hit} at {round(x)},{round(y)}')

    def step(self, text):
        kind, _, arg = text.partition(':')
        page = self.page
        if self.a.newcomer and kind in TELLS:
            raise Bad(f'{kind} would give the game away to a newcomer')
        if kind == 'controls':
            self.say(page.evaluate(CONTROLS))
        elif kind in ('tap', 'doubletap') and arg:
            self.tap(arg, kind == 'doubletap')
        elif kind == 'swipe':
            x1, y1, x2, y2 = map(int, arg.split(','))
            if self.a.webkit or self.a.laptop:
                page.mouse.move(x1, y1); page.mouse.down(); page.mouse.move(x2, y2, steps=12); page.mouse.up()
            else:
                cdp = self.ctx.new_cdp_session(page)
                for i in range(14):
                    k = min(i, 12) / 12
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart' if not i else 'touchEnd' if i == 13 else 'touchMove', 'touchPoints':
                             [] if i == 13 else [{'x': x1 + (x2 - x1) * k, 'y': y1 + (y2 - y1) * k}]})
                cdp.detach()
        elif kind == 'type':
            page.keyboard.type(arg, delay=40)
        elif kind == 'key':
            page.keyboard.press(arg)
        elif kind == 'wait':
            page.wait_for_timeout(min(int(arg), STEP_S * 1000))
        elif kind == 'shot':
            self.shoot(arg)
        elif kind == 'film':
            n, ms = map(int, arg.split(','))
            for i in range(min(n, 40)):
                self.shoot(f'film-{i + 1}')
                page.wait_for_timeout(min(ms, 5000))
        elif kind == 'keyboard':
            page.evaluate(KEYBOARD, int(arg))
        elif kind in ('leave', 'return'):
            page.evaluate(AWAY, kind == 'leave')
        elif kind == 'reload':
            page.reload(wait_until='load')
        elif kind in SIZES:
            page.set_viewport_size(dict(zip(('width', 'height'), SIZES[kind])))
        elif kind == 'stops':
            self.say('\n'.join(f'{s["visit"]},{s["id"]}  at {s.get("t")} s' for s in self.run('() => window.__game.stops')))
        elif kind == 'go':
            visit, _, stop = arg.partition(',')
            if self.a.newcomer and stop:
                raise Bad('a newcomer can only go to the start of a visit: go:VISIT')
            self.go(visit, stop or 0)
        elif kind == 'answer':
            self.run('() => window.__game.answer()')
        elif kind == 'state':
            self.say(json.dumps(self.run('() => window.__game.state()'), ensure_ascii=False)[:4000])
        elif kind == 'js' and arg:
            self.say(json.dumps(self.run(f'async () => ({arg})'), ensure_ascii=False)[:4000])
        else:
            raise Bad(f'no step « {text} »: see --help')

    def go(self, visit, stop):
        def number(v):
            return float(v) if re.fullmatch(r'\d+(?:\.\d+)?', str(v)) else v
        # What looks like a number may be the name of a stop: the game's own list says which.
        self.run("""([v, s, sn]) => { const g = window.__game, l = g.stops.filter(x => String(x.visit) === String(v)), hit = l.find(x => String(x.id) === String(s));
            return g.go(l.length ? l[0].visit : v, hit ? hit.id : sn).then(() => null); }""", [number(visit), stop, number(stop)])

    def play(self, steps):
        """Play the steps, then take a picture. Returns whether all of them worked."""
        ok = True
        for text in steps:
            self.say(f'> {text}')
            try:
                self.step(text)
            except Exception as e:
                self.say(f'FAILED: {text}: {str(e).splitlines()[0][:300]}')
                ok = False
                break
        try:
            if not steps or not steps[-1].startswith(('shot', 'film')) or not ok:
                self.shoot()
        except Exception as e:
            self.say(f'FAILED: the picture: {str(e).splitlines()[0][:300]}')
            ok = False
        return ok

    def close(self):
        self.browser.close()
        self.web.shutdown()


def pictures(p, a):
    """Every stop, each size, as DIR/vVISIT-NN-ID-SIZE.jpg; those already there are left."""
    end, bad, more, out = time.time() + a.max, [], False, Path(a.pictures).resolve()
    a.out = str(out)
    for size in SIZES:
        if a.phone and size != 'phone' or a.laptop_only and size != 'laptop':
            continue
        a.laptop = size == 'laptop'
        look = Look(p, a)
        try:
            count, wanted = {}, a.visits.split(',') if a.visits else None
            for s in look.run('() => window.__game.stops.map(s => ({ visit: String(s.visit), id: String(s.id) }))'):
                n = count[s['visit']] = count.get(s['visit'], 0) + 1
                name = re.sub(r'[^A-Za-z0-9_-]+', '-', f'v{s["visit"]}-{n:02d}-{s["id"]}-{size}')
                if wanted and s['visit'] not in wanted or (out / f'{name}.jpg').exists():
                    continue
                if time.time() > end:
                    more = True
                    break
                try:
                    look.go(s['visit'], s['id'])
                    look.page.wait_for_timeout(400)
                    look.shoot(path=out / f'{name}.jpg')
                except Exception as e:
                    print(f'FAILED: {name}: {str(e).splitlines()[0][:300]}')
                    bad.append(name)
        finally:
            look.close()
    print('PICTURES: MORE (run the same command again)' if more else f'PICTURES: SOME FAILED ({", ".join(bad)})' if bad else 'PICTURES: DONE')
    return 3 if more else 1 if bad else 0


# A session: --start leaves this script running by itself (--serve), holding the browser. It listens on this machine
# only, on a free port, to calls that carry the secret in NAME.json, one at a time, and ends when unused for half an hour.
def note(name):
    return Path(tempfile.gettempdir()) / f'quest-look-{os.getuid() if hasattr(os, "getuid") else ""}' / f'{name}.json'


def serve(p, a):
    said = []
    look = Look(p, a, said.append)
    ok = look.play(a.do)
    door = socket.create_server(('127.0.0.1', 0))
    door.settimeout(IDLE_S)
    secret, where = secrets.token_hex(16), note(a.session)
    fd = os.open(where.with_suffix('.new'), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump({'port': door.getsockname()[1], 'secret': secret, 'said': said[:], 'ok': ok}, f)
    os.replace(where.with_suffix('.new'), where)
    said.clear()
    try:
        while True:
            c, _ = door.accept()
            with c, c.makefile('rw', encoding='utf-8') as f:
                try:
                    c.settimeout(10)
                    asked = json.loads(f.readline(1 << 20))
                    if asked.get('secret') != secret:
                        continue
                    ok = True if asked.get('stop') else look.play(asked['do'])
                    f.write(json.dumps({'said': said, 'ok': ok}) + '\n')
                    f.flush()
                    said.clear()
                    if asked.get('stop'):
                        return 0
                except (OSError, ValueError, KeyError, AttributeError):
                    continue  # a call that was cut off: the next one is told what was said
    except TimeoutError:
        return 0
    finally:
        where.unlink(missing_ok=True)
        look.close()


def finish(said, ok):
    print('\n'.join(said) + ('\n' if said else '') + ('LOOK: DONE' if ok else 'LOOK: FAILED'))
    return 0 if ok else 1


def call(a):
    try:
        info = json.loads(note(a.session).read_text(encoding='utf-8'))
        with socket.create_connection(('127.0.0.1', info['port']), timeout=CALL_S) as c, c.makefile('rw', encoding='utf-8') as f:
            f.write(json.dumps({'secret': info['secret'], 'do': a.do, 'stop': a.stop}) + '\n')
            f.flush()
            back = json.loads(f.readline())
    except TimeoutError:
        return finish(['the page does not answer: the game may be stuck in a loop'], False)
    except (OSError, ValueError) as e:
        return finish([f'no session {a.session} is running: start it first'] if not isinstance(e, TimeoutError) else [], False)
    return finish(back['said'], back['ok'])


def start(a, argv):
    where = note(a.session)
    where.parent.mkdir(mode=0o700, exist_ok=True)
    if where.exists():
        try:
            socket.create_connection(('127.0.0.1', json.loads(where.read_text(encoding='utf-8'))['port']), timeout=5).close()
            return finish([f'session {a.session} is already running: use it, or --stop it'], False)
        except (OSError, ValueError, KeyError):
            where.unlink(missing_ok=True)  # left by one that died
    log = where.with_suffix('.log')
    with open(log, 'w', encoding='utf-8') as f:
        p = subprocess.Popen([sys.executable, '-B', __file__, *argv, '--serve'], stdin=subprocess.DEVNULL, stdout=f, stderr=f, start_new_session=True)
    while p.poll() is None:
        if where.exists():
            info = json.loads(where.read_text(encoding='utf-8'))
            return finish(info['said'], info['ok'])
        time.sleep(0.2)
    return finish([log.read_text(encoding='utf-8')[-1500:]], False)


def main():
    argv = sys.argv[1:]
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('game', nargs='?')
    for flag in ('phone', 'laptop', 'webkit', 'reduced', 'newcomer', 'start', 'stop'):
        ap.add_argument('--' + flag, action='store_true')
    ap.add_argument('--serve', action='store_true', help=argparse.SUPPRESS)
    ap.add_argument('--session')
    ap.add_argument('--do', action='append', default=[], metavar='STEP')
    ap.add_argument('--out')
    ap.add_argument('--pictures', metavar='DIR')
    ap.add_argument('--visits')
    ap.add_argument('--max', type=float, default=420)
    a = ap.parse_args(argv)
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
    if a.phone and a.laptop:
        ap.error('--phone or --laptop, not both')
    if a.session and not NAME.fullmatch(a.session):
        ap.error('--session NAME: letters, digits, - and _')
    if a.session and not a.start and not a.serve:
        return call(a)
    if not a.game or not (Path(a.game) / 'index.html').is_file():
        ap.error('GAME must be the folder that holds index.html')
    a.game, a.laptop_only = str(Path(a.game).resolve()), a.laptop
    a.out = a.out or str(Path(a.game).parent / f'look-{a.session or "one"}')
    if Path(a.game) in [Path(x).resolve() for x in (a.out, a.pictures) if x] + [q for x in (a.out, a.pictures) if x for q in Path(x).resolve().parents]:
        ap.error('pictures never go inside the game')
    if a.start and not a.serve:
        return start(a, argv)
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return finish(['Python Playwright is missing: python3 -m pip install playwright, then python3 -m playwright install chromium webkit'], False)
    with sync_playwright() as p:
        try:
            if a.pictures:
                return pictures(p, a)
            if a.serve:
                return serve(p, a)
            look = Look(p, a)
            ok = look.play(a.do)
            look.close()
            return finish([], ok)
        except Bad as e:
            return finish([str(e)], False)


if __name__ == '__main__':
    sys.exit(main())
