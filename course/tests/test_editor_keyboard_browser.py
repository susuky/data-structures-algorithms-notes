"""Real keyboard traversal and execution in JavaScript, Python and bug-repair editors."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def entry(context, edition, overlay):
    if not overlay:
        return (ROOT / edition).as_uri()
    body = (ROOT / 'offline.html').read_text(encoding='utf-8')
    for name in ('code-arena.js', 'transfer-assessment.js'):
        content = (ROOT / 'source' / name).read_text(encoding='utf-8')
        start = body.index(content[:160])
        end = body.index(content[-160:], start) + 160
        body = body[:start] + content + body[end:]
    context.route('https://keyboard-editors.test/**', lambda route: route.fulfill(
        status=200, content_type='text/html', body=body))
    return 'https://keyboard-editors.test/' + edition


def traverse(page, editor, before, after, prefix, indent):
    editor.fill(prefix)
    editor.press('Control+End')
    editor.press('Tab')
    draft = prefix + ' ' * indent
    expect(editor).to_have_value(draft)
    expect(editor).to_be_focused()

    editor.press('Shift+Tab')
    expect(before).to_be_focused()
    page.keyboard.press('Tab')
    expect(editor).to_be_focused()
    expect(editor).to_have_value(draft)

    editor.press('Escape')
    page.keyboard.press('Tab')
    expect(after).to_be_focused()
    page.keyboard.press('Shift+Tab')
    expect(editor).to_be_focused()
    expect(editor).to_have_value(draft)

    editor.press('Control+End')
    editor.press('Tab')
    draft += ' ' * indent
    expect(editor).to_have_value(draft)
    expect(editor).to_be_focused()

    # An unused Escape must not leak into the next editing visit.
    editor.press('Escape')
    before.focus()
    page.keyboard.press('Tab')
    expect(editor).to_be_focused()
    editor.press('Tab')
    draft += ' ' * indent
    expect(editor).to_have_value(draft)
    expect(editor).to_be_focused()
    return draft


def arena(page, url):
    page.goto(url + '#engineering-workshop')
    page.locator('.arena-select').select_option('code-lower-bound')
    page.evaluate("""() => {
        window.keyboardAttempts=[];
        window.addEventListener('course:attempt', e => {
            if(e.detail.kind === 'code') keyboardAttempts.push(e.detail);
        });
    }""")
    drafts = {}
    for language, indent, prefix in [
        ('js', 2, '// keyboard draft'),
        ('py', 4, '# keyboard draft'),
    ]:
        page.locator('.arena-language').select_option(language)
        editor = page.locator('#arena-editor')
        expect(page.locator('#arena-shortcut')).to_contain_text('Esc 後 Tab')
        assert editor.get_attribute('aria-describedby') == 'arena-shortcut'
        drafts[language] = traverse(page, editor, page.locator('.arena-language'),
                                    page.locator('.arena-run'), prefix, indent)
        page.locator('.arena-language').select_option('py' if language == 'js' else 'js')
        page.locator('.arena-language').select_option(language)
        expect(editor).to_have_value(drafts[language])

        solution = page.locator('.arena-solution code').text_content()
        editor.fill(solution)
        attempts = page.evaluate('() => keyboardAttempts.length')
        editor.press('Control+Enter')
        page.wait_for_function('(count) => keyboardAttempts.length > count', arg=attempts, timeout=30000)
        outcome = page.evaluate('() => keyboardAttempts.at(-1)')
        assert outcome['passed'] and outcome['language'] == language, outcome
        editor.fill(drafts[language])

    page.reload()
    expect(page.locator('.arena-language')).to_have_value('py')
    expect(page.locator('#arena-editor')).to_have_value(drafts['py'])
    page.locator('.arena-language').select_option('js')
    expect(page.locator('#arena-editor')).to_have_value(drafts['js'])
    assert not page.evaluate('() => document.documentElement.scrollWidth > innerWidth')


def repair(page, url):
    page.goto(url + '#transfer-lab')
    page.locator('#transfer-topic').select_option('_repair')
    editor = page.locator('#repair-source')
    expect(editor).to_be_visible()
    expect(page.locator('#repair-shortcut')).to_contain_text('Esc 後 Tab')
    assert editor.get_attribute('aria-describedby') == 'repair-shortcut'
    witness = '{"args":[[2,2],2],"expected":0}'
    page.locator('#repair-witness').fill(witness)
    starter = editor.input_value()
    draft = traverse(page, editor,
                     page.get_by_role('button', name='重現問題', exact=True),
                     page.get_by_role('button', name='執行反例與回歸', exact=True),
                     starter + '\n// keyboard repair draft', 2)
    expect(page.locator('#repair-witness')).to_have_value(witness)
    page.reload()
    expect(page.locator('#repair-source')).to_have_value(draft)
    expect(page.locator('#repair-witness')).to_have_value(witness)
    editor = page.locator('#repair-source')
    editor.fill(page.locator('.assessment-explanation pre').text_content())
    editor.press('Control+Enter')
    expect(page.locator('#repair-results')).to_contain_text('全部通過', timeout=10000)
    assert page.evaluate('() => TransferAssessment.snapshot().attempts.at(-1).passed')
    assert not page.evaluate('() => document.documentElement.scrollWidth > innerWidth')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-overlay', action='store_true')
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            for edition, width in [('index.html', 1280), ('offline.html', 320)]:
                context = browser.new_context(viewport={'width': width, 'height': 900}, offline=True)
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                try:
                    url = entry(context, edition, args.source_overlay)
                    arena(page, url)
                    repair(page, url)
                    assert not errors, errors
                    print('PASS', 'source overlay' if args.source_overlay else edition, width,
                          'JS/Python/repair: Tab indentation, Shift+Tab and Escape+Tab exit, reentry/blur reset, saved drafts, real Ctrl+Enter execution', flush=True)
                finally:
                    context.close()
        finally:
            browser.close()


if __name__ == '__main__':
    main()
