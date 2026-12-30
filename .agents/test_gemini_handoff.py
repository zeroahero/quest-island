#!/usr/bin/env python3
"""Tests of skills/gemini-review/handoff.py: both sides, each in a clone of its own, on a throwaway local origin. Its
path ends like the real address, so the check of the repository is the real one. Nothing reaches GitHub."""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import unittest

HERE = pathlib.Path(__file__).resolve().parent
SCRIPT = HERE / 'skills' / 'gemini-review' / 'handoff.py'
NAME = 'visit1'


def git(repo, *args):
    return subprocess.run(['git', '-C', str(repo), *args], capture_output=True, text=True, check=True).stdout.strip()


class Handoff(unittest.TestCase):
    def setUp(self):
        self.root = pathlib.Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.root, ignore_errors=True)
        self.origin, seed = self.root / 'remote' / 'zeroahero' / 'quest-island.git', self.root / 'seed'
        subprocess.run(['git', 'init', '-q', '--bare', '-b', 'main', str(self.origin)], check=True)
        subprocess.run(['git', 'init', '-q', '-b', 'main', str(seed)], check=True)
        for path in (SCRIPT, SCRIPT.parent / 'look.py'):
            inside = seed / path.relative_to(HERE.parent)
            inside.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(path, inside)
        self.commit(seed, 'seed')
        git(seed, 'push', '-q', str(self.origin), 'main')
        for side in ('claude', 'gemini'):
            subprocess.run(['git', 'clone', '-q', str(self.origin), str(self.root / side)], check=True)
        for path, content in {'game/index.html': b'<p>', 'game/app.js': b'one\nthree', 'game/CONTRACT.md': b'SPOILER',
                              'game/test/run.mjs': b'SPOILER', 'game/a.mp3': b'\0new', 'base/index.html': b'<p>',
                              'base/app.js': b'one\ntwo\n', 'base/a.mp3': b'\0old', 'story/STORY.md': 'SPOILER é'.encode(),
                              'frames/04a.jpg': b'\xff\xd8\0'}.items():
            (self.root / path).parent.mkdir(parents=True, exist_ok=True)
            (self.root / path).write_bytes(content)

    def commit(self, repo, message):
        git(repo, 'add', '-A')
        git(repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', message)

    def start(self, side, *args):
        """Run as that side does: the script inside its own clone, with no --repo."""
        env = dict(os.environ, GEMINI_REVIEW_DIR=str(self.root / (side + '-out')))
        return subprocess.Popen([sys.executable, '-I', '-B', str(self.root / side / SCRIPT.relative_to(HERE.parent)), *map(str, args)],
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8', env=env, cwd=self.root / side)

    def run_(self, side, *args, code=0):
        p = self.start(side, *args)
        out = p.communicate(timeout=60)[0]
        self.assertEqual(p.returncode, code, out)
        return out

    def send(self, *ids, more=None, code=0, name=NAME):
        briefs = self.root / 'briefs'
        shutil.rmtree(briefs, ignore_errors=True)
        briefs.mkdir()
        for i in ids:
            (briefs / f'{i}.md').write_text(f'Review as {i}.\n')
        more = ['--game', self.root / 'game'] if more is None else more
        return self.run_('claude', 'send', name, '--briefs', briefs, *more, code=code)

    def answer(self, *ids, **change):
        out = self.root / 'answers'
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir()
        for i in ids:
            one = {'reviewer': i, 'summary': 'read it all', 'findings': [
                {'severity': 'high', 'file': 'game/app.js', 'line': 2, 'title': 'three is wrong', 'scenario': 'press two'}]}
            (out / f'{i}.json').write_text(json.dumps(one | change))
        return out

    def publish(self, answers, n=1, code=0):
        return self.run_('gemini', 'publish', NAME, '--round', n, '--findings', answers, code=code)

    def wait(self, code=0):
        return self.run_('gemini', 'wait', NAME, '--max', '0.5', '--every', '0.05', code=code)

    def findings(self, n=1, code=0):
        return self.run_('claude', 'wait-findings', NAME, '--round', n, '--max', '0.5', '--every', '0.05', code=code)

    def by_hand(self, change):
        """Change the review's branch as nothing in the script would."""
        g = self.root / 'hand'
        if not g.exists():
            subprocess.run(['git', 'clone', '-q', str(self.origin), str(g)], check=True)
        git(g, 'fetch', '-q', 'origin', f'gemini-review/{NAME}')
        git(g, 'checkout', '-q', '-B', 'stray', 'FETCH_HEAD')
        change(g)
        self.commit(g, 'stray')
        git(g, 'push', '-q', 'origin', f'HEAD:gemini-review/{NAME}')

    def test_gemini_first_then_two_rounds_and_the_close(self):
        gemini = self.start('gemini', 'wait', 'Visit1', '--max', '40', '--every', '0.2')
        self.send('rules', 'code-replay', more=['--game', self.root / 'game', '--file', self.root / 'story', '--note', 'Only visit 1.'])
        out = gemini.communicate(timeout=60)[0]
        self.assertTrue(out.strip().endswith('REQUEST: READY'), out)
        self.assertIn('note: Only visit 1.\nreviewer: code-replay reads\nreviewer: rules reads\n', out)
        folder = self.root / 'gemini-out' / NAME / 'round-1'
        self.assertEqual((folder / 'files/story/STORY.md').read_text(encoding='utf-8'), 'SPOILER é')
        self.assertEqual((folder / 'game/a.mp3').read_bytes(), b'\0new')
        self.assertFalse((folder / 'change.diff').exists() or (folder / 'base').exists(), 'no base in a first round')

        claude = self.start('claude', 'wait-findings', NAME, '--round', '1', '--max', '40', '--every', '0.2')
        self.publish(self.answer('rules', 'code-replay', notes='a good line'))
        out = claude.communicate(timeout=60)[0]
        self.assertIn('high: app.js:2 three is wrong\n', out)
        self.assertIn('notes: a good line', out)
        self.assertIn('FINDINGS: READY (round 1', out)

        self.assertIn('WAITING', self.wait(code=3))
        self.assertIn('another chat has this name', self.send('rules', code=1))
        self.assertIn('round 2 was not sent', self.findings(2, code=1), 'never the findings of the round before')
        (self.root / 'game/app.js').write_bytes(b'one\nfour')
        self.send('code-replay', more=['--game', self.root / 'game', '--round', '2'])
        self.assertIn('round: 2', self.wait())
        self.assertIn('-three', (folder.parent / 'round-2/change.diff').read_text(), 'compared with the round before')
        self.assertIn('round 1 is over', self.findings(1, code=1))
        self.publish(self.answer('code-replay', findings=[]), 2)
        self.assertIn('0 findings', self.findings(2))
        self.run_('claude', 'close', NAME)
        self.assertIn('0 findings', self.findings(2), 'still read once closed')
        self.assertIn('CLOSED', self.wait())
        self.assertIn('take another name', self.send('rules', code=1))
        for side in ('claude', 'gemini'):
            self.assertEqual(git(self.root / side, 'status', '--porcelain'), '', 'the checkout is never touched')
        self.assertEqual(git(self.origin, 'rev-list', '--count', 'main'), '1', 'main is never pushed')

    def test_those_who_play_or_look_are_told_nothing(self):
        planted = self.root / 'planted'
        shutil.copytree(self.root / 'game', planted)
        (planted / 'app.js').write_text('fault')
        self.send('break-newcomer', 'visual-phone', 'rules', more=[
            '--game', self.root / 'game', '--base', self.root / 'base', '--file', self.root / 'story/STORY.md',
            '--pictures', self.root / 'frames/04a.jpg', '--play', planted])
        out, top = self.wait(), self.root / 'gemini-out' / NAME
        for who, does, js in (('break-newcomer', 'plays', b'fault'), ('visual-phone', 'looks', b'one\nthree')):
            own = top / f'own-1-{who}'
            self.assertIn(f'reviewer: {who} {does} {own}\n', out)
            self.assertEqual({p.relative_to(own).as_posix() for p in own.rglob('*') if p.is_file()},
                             {'look.py', 'game/index.html', 'game/app.js', 'game/a.mp3'})
            self.assertEqual((own / 'game/app.js').read_bytes(), js)
        self.assertIn(f'pictures: {top / "pictures-1"}\n', out)
        self.assertEqual([p.name for p in (top / 'pictures-1').rglob('*') if p.is_file()], ['04a.jpg'])
        self.assertIn('+three', (top / 'round-1/change.diff').read_text())
        self.assertFalse((top / 'round-1/play').exists(), 'the readers are not shown the planted copy')

        shot = 'break-newcomer-1.png'
        finding = {'severity': 'high', 'file': 'the knock', 'line': None, 'title': 't', 'scenario': 's', 'pictures': [shot]}
        answers = self.answer('break-newcomer', 'visual-phone', 'rules', findings=[])
        one = {'reviewer': 'break-newcomer', 'summary': 's', 'findings': [finding]}
        (answers / 'break-newcomer.json').write_text(json.dumps(one))
        self.assertIn(shot, self.publish(answers, code=1), 'a picture that is not there')
        (answers / shot).write_bytes(b'\x89PNG\0')
        finding['pictures'] = ['../' + shot]
        (answers / 'break-newcomer.json').write_text(json.dumps(one))
        self.assertIn('"pictures" must be', self.publish(answers, code=1), 'nothing from another folder')
        finding['pictures'] = [shot]
        (answers / 'break-newcomer.json').write_text(json.dumps(one))
        self.publish(answers)
        self.assertEqual(pathlib.Path(self.findings().split('picture: ')[1].splitlines()[0]).read_bytes(), b'\x89PNG\0')

    def test_the_story_alone(self):
        self.send('story-sense', 'visual-newcomer', more=['--file', self.root / 'story/STORY.md', '--pictures', self.root / 'frames'])
        self.wait()
        top = self.root / 'gemini-out' / NAME
        self.assertFalse((top / 'round-1/game').exists())
        self.assertTrue((top / 'pictures-1/sent/frames/04a.jpg').is_file())
        self.assertEqual([p.name for p in (top / 'own-1-visual-newcomer').rglob('*')], ['look.py'])
        answers = self.answer('story-sense', findings=[
            {'severity': 'low', 'file': f, 'line': None, 'title': 't', 'scenario': 's'} for f in ('STORY.md', 'nope.md')])
        (answers / 'visual-newcomer.json').write_text(json.dumps({'reviewer': 'visual-newcomer', 'failed': 'out of quota'}))
        self.publish(answers)
        out = self.findings()
        self.assertIn('visual-newcomer: NOT REVIEWED (out of quota)', out)
        self.assertIn('STORY.md:? t\n', out)
        self.assertIn('nope.md:? t  [no such file sent]', out)

    def test_refusals(self):
        game, story = ['--game', self.root / 'game'], self.root / 'story/STORY.md'
        for ids, more, said in ((['rules'], [], 'nothing to review'), (['break-phone'], ['--file', story], 'add --game'),
                                (['visual-phone'], ['--file', story], 'something to look at'),
                                (['visual-newcomer'], ['--pictures', story], 'only pictures'),
                                (['rules'], [*game, '--base', self.root / 'game'], 'are the same'),
                                (['Bad_Name'], game, 'one ID.md per reviewer')):
            self.assertIn(said, self.send(*ids, more=more, code=1))
        self.assertIn('round 1 was not sent', self.findings(code=1))
        self.send('rules')
        self.assertIn('no findings yet', self.send('rules', more=[*game, '--round', '2'], code=1))
        self.assertIn('the last one is round 1', self.send('rules', more=[*game, '--round', '3'], code=1))
        for change, said in (({'summary': ''}, '"summary"'), ({'findings': 'none'}, 'must be a list'),
                             ({'findings': [{'severity': 'bad'}]}, '"scenario"'), ({'reviewer': 'x'}, '"reviewer"')):
            self.assertIn(said, self.publish(self.answer('rules', **change), code=1))
        for url in ('https://github.com/zeroahero/zeroahero', 'https://github.com/zeroahero/hero'):
            git(self.root / 'claude', 'remote', 'set-url', 'origin', url)
            self.assertIn('not a clone of the repository', self.send('rules', name='other', code=1))

    def test_what_is_on_the_branch_is_not_trusted(self):
        self.send('break-phone')
        victim = self.root / 'victim'
        victim.mkdir()
        (victim / 'mine.txt').write_text('keep')
        good = []

        def rename(g):
            path = g / 'round-1/request.json'
            good.append(path.read_text(encoding='utf-8'))
            path.write_text(json.dumps(json.loads(good[0]) | {'reviewers': ['break-/../../../victim']}))
        self.by_hand(rename)
        self.assertIn('not one that send wrote', self.wait(code=1))
        self.assertTrue((victim / 'mine.txt').is_file())
        self.by_hand(lambda g: ((g / 'round-1/request.json').write_text(good[0], encoding='utf-8'),
                                (g / 'round-1/tools/look.py').write_text('another')))
        self.assertIn('did not arrive as it was sent', self.wait(code=1))
        if os.name != 'nt':
            self.by_hand(lambda g: (g / 'round-1/game/link').symlink_to('/etc'))
            self.assertIn('not a plain file', self.wait(code=1))

    def test_anything_changed_beside_the_findings_is_caught(self):
        self.send('rules')
        self.publish(self.answer('rules'))
        self.by_hand(lambda g: (g / 'round-1/game/app.js').write_text('changed'))
        self.assertIn('round-1/game/app.js', self.findings(code=1))

    def test_an_outage_never_ends_a_wait_but_eight_hours_do(self):
        git(self.root / 'gemini', 'remote', 'set-url', 'origin', 'http://127.0.0.1:9/zeroahero/quest-island')
        self.assertIn('cannot be reached just now', self.run_('gemini', 'wait', NAME, '--max', '2', '--every', '0.01', code=3))
        git(self.root / 'gemini', 'remote', 'set-url', 'origin', str(self.origin))
        (self.root / 'gemini-out' / NAME / 'waiting-since.txt').write_text('1000')
        self.assertIn('GAVE UP', self.wait())

    def test_close_and_findings_at_the_same_moment(self):
        self.send('rules')
        both = [self.start('claude', 'close', NAME),
                self.start('gemini', 'publish', NAME, '--round', '1', '--findings', self.answer('rules'))]
        said = [p.communicate(timeout=60)[0] for p in both]
        self.assertEqual(both[0].returncode, 0, said[0])
        self.assertIn('CLOSED', self.wait())


if __name__ == '__main__':
    unittest.main()
