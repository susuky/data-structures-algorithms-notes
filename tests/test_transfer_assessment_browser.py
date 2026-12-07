"""Real UI regression for mixed assessments and executable bug repair."""
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CAPTURE = os.environ.get('COURSE_SCREENSHOTS')



def assessment_entry(context, edition):
    if not os.environ.get('ASSESSMENT_SOURCE_OVERLAY'):
        return (ROOT / edition).as_uri()
    body = (ROOT / 'offline.html').read_text(encoding='utf-8')
    for source in (ROOT.parent / 'system-design-notes/source/growth-path.js', ROOT / 'source/training-ui.js', ROOT / 'source/transfer-lab.js', ROOT / 'source/transfer-assessment.js'):
        content = source.read_text(encoding='utf-8')
        start = body.index(content[:160])
        end = body.index(content[-160:], start) + 160
        body = body[:start] + content + body[end:]
    context.route('https://assessment-flow.test/**', lambda route: route.fulfill(status=200, content_type='text/html', body=body))
    return 'https://assessment-flow.test/' + edition

def quiz_work(session):
    return {key:session.get(key) for key in ('ids','cursor','mode','started','answers','draft')}

def choose_transfer(page, key):
    card = page.locator('#transfer-lab-content .gallery-catalog [data-gallery-choice="'+key+'"]')
    picker = page.locator('#transfer-topic')
    expect(card.filter(visible=True).or_(picker.filter(visible=True)).first).to_be_visible()
    if card.is_visible():
        card.click()
    else:
        picker.select_option(key)

def check_daily_assessment(browser, edition, width):
    """The daily CTA resumes the most recent mixed work and keeps an older quiz."""
    context = browser.new_context(viewport={'width': width, 'height': 900 if width == 1440 else 844}, offline=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    overlay = os.environ.get('ASSESSMENT_SOURCE_OVERLAY')
    if overlay:
        body = (ROOT / 'offline.html').read_text(encoding='utf-8')
        for source in (ROOT.parent / 'system-design-notes/source/growth-path.js', ROOT / 'source/training-ui.js', ROOT / 'source/transfer-lab.js', ROOT / 'source/transfer-assessment.js'):
            content = source.read_text(encoding='utf-8')
            start = body.index(content[:160])
            end = body.index(content[-160:], start) + 160
            body = body[:start] + content + body[end:]
        context.route('https://assessment.test/**', lambda route: route.fulfill(status=200, content_type='text/html', body=body))
        url = 'https://assessment.test/' + edition
    else:
        url = (ROOT / edition).as_uri()
    page.goto(url + '#practice-library')
    page.locator('.practice-catalogue a[href="#practice-session"]').click()
    page.locator('#practice-content .gallery-catalog [data-gallery-choice]').first.click()
    expect(page.locator('#practice-session')).to_be_visible()
    basic = page.evaluate('() => CourseTraining.snapshot().session')
    page.locator('#practice-pause').click()
    page.locator('.training-nav a[href="#practice-library"]').click()
    page.locator('.practice-catalogue a[href="#transfer-lab"]').click()
    choose_transfer(page, '_mixed')
    page.get_by_role('button', name='開始 5 題', exact=True).click()
    answer = page.evaluate('''() => {
        const state=TransferAssessment.snapshot(), s=state.sessions[state.active], t=s.tasks[s.cursor];
        return JSON.stringify(TransferLab.generate(t.family,t.variant).answer);
    }''')
    page.locator('#assessment-answer').fill(answer)
    page.get_by_role('button', name='提交答案', exact=True).click()
    page.get_by_role('button', name='下一題', exact=True).click()
    draft = '[unfinished-second-task'
    page.locator('#assessment-answer').fill(draft)
    state = page.evaluate('() => TransferAssessment.snapshot()')
    page.locator('.training-nav a[href="#learning-hub"]').click()
    expect(page.locator('#training-plan-title')).to_contain_text('混合驗收')
    page.reload()
    expect(page.locator('#training-plan-title')).to_contain_text('混合驗收')
    page.locator('#training-start').click()
    expect(page.locator('#assessment-answer')).to_have_value(draft)
    expect(page.get_by_role('heading', name='任務 2 / 5', exact=True)).to_be_visible()
    resumed = page.evaluate('() => TransferAssessment.snapshot()')
    assert resumed['active'] == state['active']
    assert resumed['sessions'][resumed['active']]['tasks'] == state['sessions'][state['active']]['tasks']
    assert quiz_work(page.evaluate('() => CourseTraining.snapshot().session')) == quiz_work(basic)
    page.locator('.training-nav a[href="#practice-library"]').click()
    page.locator('.practice-catalogue a[href="#practice-session"]').click()
    expect(page.locator('#practice-session')).to_be_visible()
    assert quiz_work(page.evaluate('() => CourseTraining.snapshot().session')) == quiz_work(basic)

    # Complete the current assessment; manual entry still exposes its review.
    page.locator('.training-nav a[href="#learning-hub"]').click()
    page.locator('#training-start').click()
    for i in range(1, 5):
        answer = page.evaluate('''() => {
            const state=TransferAssessment.snapshot(), s=state.sessions[state.active], t=s.tasks[s.cursor];
            return JSON.stringify(TransferLab.generate(t.family,t.variant).answer);
        }''')
        page.locator('#assessment-answer').fill(answer)
        page.get_by_role('button', name='提交答案', exact=True).click()
        page.get_by_role('button', name='查看結果' if i == 4 else '下一題', exact=True).click()
    expect(page.get_by_role('heading', name='5 / 5 題首次獨立通過', exact=True)).to_be_visible()
    completed = page.evaluate('() => TransferAssessment.snapshot()')
    completed_id = completed['active']
    old_tasks = [(x['family'], x['variant']) for x in completed['sessions'][completed_id]['tasks']]
    page.get_by_role('button', name='返回陌生題', exact=True).click()
    choose_transfer(page, '_mixed')
    expect(page.get_by_role('heading', name='5 / 5 題首次獨立通過', exact=True)).to_be_visible()
    assert page.evaluate('() => TransferAssessment.snapshot().active') == completed_id

    # Move the browser clock forward, then cold-load the daily entry.
    now = page.evaluate('() => Date.now()')
    page.clock.install(time=now)
    page.clock.set_fixed_time(now + 2 * 86400000)
    page.locator('.training-nav a[href="#learning-hub"]').click()
    expect(page.locator('#training-plan-title')).to_contain_text('陌生題新變式')
    page.reload()
    expect(page.locator('#training-plan-title')).to_contain_text('陌生題新變式')
    page.locator('#training-start').click()
    expect(page.locator('#assessment-answer')).to_be_visible()
    expect(page.get_by_role('heading', name='任務 1 / 5', exact=True)).to_be_visible()
    due_state = page.evaluate('() => TransferAssessment.snapshot()')
    assert due_state['active'] != completed_id
    assert due_state['sessions'][completed_id]['cursor'] == 5
    new_tasks = [(x['family'], x['variant']) for x in due_state['sessions'][due_state['active']]['tasks']]
    assert not set(old_tasks).intersection(new_tasks)
    assert quiz_work(page.evaluate('() => CourseTraining.snapshot().session')) == quiz_work(basic)
    assert not errors, errors
    print(json.dumps({'dailyAssessment': 'source overlay' if overlay else edition, 'width': width, 'verified': ['daily title and click agree', 'reload resumes same mixed task 2 and draft', 'older ordinary quiz remains accessible', 'manual completed review', 'cold daily due entry starts fresh variants']}, ensure_ascii=False))
    context.close()


def check_forked_assessment(browser):
    """Two devices answer the same exported item, then merge both directions."""
    contexts = []
    errors = []
    def new_page(edition, width):
        context = browser.new_context(viewport={'width':width,'height':900 if width == 1440 else 844}, offline=True, accept_downloads=True)
        contexts.append(context)
        if os.environ.get('ASSESSMENT_SOURCE_OVERLAY'):
            body = (ROOT / 'offline.html').read_text(encoding='utf-8')
            for source in (ROOT.parent / 'system-design-notes/source/growth-path.js', ROOT / 'source/training-ui.js', ROOT / 'source/transfer-lab.js', ROOT / 'source/transfer-assessment.js'):
                content = source.read_text(encoding='utf-8')
                start = body.index(content[:160])
                end = body.index(content[-160:], start) + 160
                body = body[:start] + content + body[end:]
            context.route('https://assessment-fork.test/**', lambda route: route.fulfill(status=200, content_type='text/html', body=body))
            url = 'https://assessment-fork.test/' + edition
        else:
            url = (ROOT / edition).as_uri()
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        return page, url
    def export(page, path):
        page.locator('.training-nav a[href="#learning-progress"]').click()
        with page.expect_download() as pending:
            if not page.locator('.gallery-progress-tools').evaluate('(el) => el.open'): page.locator('.gallery-progress-tools > summary').click()
            page.locator('#training-export').click()
        pending.value.save_as(str(path))
    def import_progress(page, path, merge=True):
        if not page.locator('.gallery-progress-tools').evaluate('(el) => el.open'): page.locator('.gallery-progress-tools > summary').click()
        page.locator('#training-import-file').set_input_files(str(path))
        name = '合併兩份進度' if merge else '匯入這份進度'
        expect(page.get_by_role('button', name=name, exact=True)).to_be_visible()
        with page.expect_navigation(wait_until='load'):
            page.get_by_role('button', name=name, exact=True).click()
    def open_mixed(page):
        page.locator('.training-nav a[href="#practice-library"]').click()
        page.locator('.practice-catalogue a[href="#transfer-lab"]').click()
        expect(page.locator('#transfer-lab')).to_be_visible()
        if not page.locator('#assessment-answer').is_visible():
            choose_transfer(page, '_mixed')
        expect(page.locator('#assessment-answer')).to_be_visible()
    def check_state(page, total, independent):
        snapshot = page.evaluate('() => TransferAssessment.snapshot()')
        saved = page.evaluate('() => JSON.parse(localStorage.getItem(TransferAssessment.storageKey))')
        assert snapshot['attempts'] == saved['attempts'], 'live metrics/export use the persisted canonical history'
        assert len(snapshot['attempts']) == total
        assert page.evaluate('() => TransferAssessment.metrics().independentPassed') == independent
        first = [a for a in snapshot['attempts'] if a['position'] == 0 and a['firstAttempt']]
        assert len(first) == 1 and first[0]['passed'] is False
        assert len([a for a in snapshot['attempts'] if a['position'] == 0 and a['passed']]) == 1
        return snapshot
    try:
        with tempfile.TemporaryDirectory(prefix='dsa-assessment-fork-') as folder:
            folder = Path(folder)
            a, a_url = new_page('index.html',1440)
            a.goto(a_url + '#transfer-lab')
            choose_transfer(a, '_mixed')
            a.get_by_role('button', name='開始 5 題', exact=True).click()
            original = a.evaluate('() => TransferAssessment.snapshot()')
            session_id = original['active']
            export(a, folder / 'base.json')

            b, b_url = new_page('offline.html',390)
            b.goto(b_url + '#learning-progress')
            import_progress(b, folder / 'base.json', merge=False)
            open_mixed(b)
            assert b.evaluate('() => TransferAssessment.snapshot().active') == session_id
            open_mixed(a)

            # Both contexts think this is their first attempt; the earlier one fails.
            a.locator('#assessment-answer').fill('null')
            a.get_by_role('button', name='提交答案', exact=True).click()
            expect(a.locator('#assessment-feedback')).to_have_class('transfer-retry')
            first = a.evaluate('() => TransferAssessment.snapshot().attempts[0]')
            answer = b.evaluate('''() => {
                const state=TransferAssessment.snapshot(), s=state.sessions[state.active], t=s.tasks[s.cursor];
                return JSON.stringify(TransferLab.generate(t.family,t.variant).answer);
            }''')
            b.locator('#assessment-answer').fill(answer)
            b.get_by_role('button', name='提交答案', exact=True).click()
            expect(b.locator('#assessment-feedback')).to_have_class('transfer-pass')
            later = b.evaluate('() => TransferAssessment.snapshot().attempts[0]')
            assert first['firstAttempt'] and later['firstAttempt']
            assert first['at'] < later['at']
            export(a, folder / 'earlier-failure.json')
            export(b, folder / 'later-success.json')

            import_progress(a, folder / 'later-success.json')
            merged_a = check_state(a,2,0)
            assert merged_a['sessions'][session_id]['drafts']['0'] == answer
            import_progress(b, folder / 'earlier-failure.json')
            merged_b = check_state(b,2,0)
            assert merged_a['attempts'] == merged_b['attempts'], 'merge direction keeps the same first-attempt evidence'
            import_progress(a, folder / 'later-success.json')
            check_state(a,2,0)
            import_progress(b, folder / 'earlier-failure.json')
            check_state(b,2,0)

            # Continue after merging: editor references and live history must stay current.
            open_mixed(a)
            expect(a.locator('#assessment-answer')).to_have_value(answer)
            a.get_by_role('button', name='下一題', exact=True).click()
            next_answer = a.evaluate('''() => {
                const state=TransferAssessment.snapshot(), s=state.sessions[state.active], t=s.tasks[s.cursor];
                return JSON.stringify(TransferLab.generate(t.family,t.variant).answer);
            }''')
            a.locator('#assessment-answer').fill(next_answer)
            a.get_by_role('button', name='提交答案', exact=True).click()
            expect(a.locator('#assessment-feedback')).to_have_class('transfer-pass')
            check_state(a,3,1)
            export(a, folder / 'continued.json')
            exported = json.loads((folder / 'continued.json').read_text(encoding='utf-8'))['storage']['dsa-transfer-assessment-v1']
            assert exported['attempts'] == a.evaluate('() => TransferAssessment.snapshot().attempts')
            import_progress(b, folder / 'continued.json')
            check_state(b,3,1)
            import_progress(b, folder / 'continued.json')
            check_state(b,3,1)
            assert not errors, errors
            print(json.dumps({'forkedDevices': 'desktop and fresh mobile answer one exported session independently', 'verified': ['both histories retained', 'earliest failure stays first', 'later pass is a retry', 'both merge directions agree', 'repeated merges stable', 'new answer after merge persists', 'memory/export/storage agree']}, ensure_ascii=False))
    finally:
        for context in contexts:
            context.close()

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH'))
    try:
        if not os.environ.get('ASSESSMENT_DAILY_ONLY') and not os.environ.get('ASSESSMENT_TRANSFER_ONLY') and not os.environ.get('ASSESSMENT_FLOWS_ONLY'):
            check_forked_assessment(browser)
        if not os.environ.get('ASSESSMENT_TRANSFER_ONLY') and not os.environ.get('ASSESSMENT_FORK_ONLY') and not os.environ.get('ASSESSMENT_FLOWS_ONLY'):
            for entry, width in [('index.html', 1440), ('offline.html', 390)]:
                check_daily_assessment(browser, entry, width)
        for edition in (() if os.environ.get('ASSESSMENT_TRANSFER_ONLY') or os.environ.get('ASSESSMENT_DAILY_ONLY') or os.environ.get('ASSESSMENT_FORK_ONLY') else ('index.html', 'offline.html')):
            for width in (1440, 390, 320):
                context = browser.new_context(viewport={'width': width, 'height': 900 if width == 1440 else 844}, offline=True)
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.goto(assessment_entry(context, edition) + '#transfer-lab')
                choose_transfer(page, '_mixed')
                expect(page.get_by_role('heading', name='混合驗收', exact=True)).to_be_visible()
                page.get_by_role('button', name='開始 5 題', exact=True).click()
                expect(page.locator('#assessment-answer')).to_be_visible()
                page.locator('#assessment-answer').fill('draft-before-reload')
                page.reload()
                expect(page.locator('#assessment-answer')).to_have_value('draft-before-reload')
                state = page.evaluate('() => TransferAssessment.snapshot()')
                session = state['sessions'][state['active']]
                original = [(x['family'], x['variant']) for x in session['tasks']]
                for i in range(5):
                    payload = page.evaluate('''() => {
                        const state = TransferAssessment.snapshot(), s = state.sessions[state.active], spec = s.tasks[s.cursor];
                        const task = TransferLab.generate(spec.family, spec.variant);
                        return {title:task.title, answer:JSON.stringify(task.answer)};
                    }''')
                    expect(page.get_by_role('heading', name='任務 ' + str(i+1) + ' / 5', exact=True)).to_be_visible()
                    # The topic and worked answer remain concealed until an answer is submitted.
                    expect(page.locator('.assessment-explanation')).to_be_hidden()
                    page.locator('#assessment-answer').fill(payload['answer'])
                    page.get_by_role('button', name='提交答案', exact=True).click()
                    expect(page.locator('#assessment-feedback')).to_have_class('transfer-pass')
                    page.get_by_role('button', name='查看結果' if i == 4 else '下一題', exact=True).click()
                expect(page.get_by_role('heading', name='5 / 5 題首次獨立通過', exact=True)).to_be_visible()
                assert page.evaluate('() => TransferAssessment.metrics().independentPassed') == 5
                page.get_by_role('button', name='再開 5 題', exact=True).click()
                newer = page.evaluate('() => {const s=TransferAssessment.snapshot(); return s.sessions[s.active].tasks;}')
                assert not set(original).intersection((x['family'], x['variant']) for x in newer)
                page.get_by_role('button', name='返回陌生題', exact=True).click()
                choose_transfer(page, '_repair')
                expect(page.locator('#repair-source')).to_be_visible()
                page.locator('#repair-witness').fill('{"args":[[1,2,3],9],"expected":3}')
                page.get_by_role('button', name='重現問題', exact=True).click()
                expect(page.locator('#repair-witness-feedback')).to_contain_text('目前程式也會通過')
                page.locator('#repair-witness').fill('{"args":[[2,2],2],"expected":0}')
                page.get_by_role('button', name='重現問題', exact=True).click()
                expect(page.locator('#repair-witness-feedback')).to_contain_text('已重現')
                page.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(page.locator('#repair-results')).to_contain_text('個案例通過')
                expect(page.get_by_role('button', name='執行反例與回歸', exact=True)).to_be_enabled()
                # Repair the operator through the editor rather than loading a worked answer.
                starter = page.locator('#repair-source').input_value()
                page.locator('#repair-source').fill(starter.replace('nums[mid] <= target', 'nums[mid] < target'))
                page.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(page.locator('#repair-results')).to_contain_text('全部通過')
                assert page.evaluate('() => TransferAssessment.metrics().repairPassed') == 1
                assert page.evaluate('() => TransferAssessment.snapshot().attempts.at(-1).assisted') is False
                page.reload()
                expect(page.locator('#repair-source')).to_have_value(starter.replace('nums[mid] <= target', 'nums[mid] < target'))
                page.locator('#repair-topic').select_option('repair-prefix')
                page.locator('#repair-witness').fill('{"args":[[0],0],"expected":1}')
                page.locator('.assessment-explanation summary').click()
                reference = page.locator('.assessment-explanation pre').inner_text()
                page.locator('#repair-source').fill(reference)
                page.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(page.locator('#repair-results')).to_contain_text('看過提示')
                assert page.evaluate('() => TransferAssessment.metrics().repairPassed') == 1
                page.reload()
                expect(page.locator('#repair-topic')).to_have_value('repair-prefix')
                page.locator('#repair-source').fill('function solve() { while(true) {} }')
                page.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(page.locator('#repair-results')).to_contain_text('超過 2 秒', timeout=7000)
                expect(page.get_by_role('button', name='執行反例與回歸', exact=True)).to_be_enabled()
                for theme in ('light', 'dark'):
                    page.locator('.theme-control select').select_option(theme)
                    assert page.evaluate('() => document.documentElement.scrollWidth <= innerWidth + 1')
                    if CAPTURE:
                        Path(CAPTURE).mkdir(parents=True, exist_ok=True)
                        page.screenshot(path=str(Path(CAPTURE) / ('assessment-' + edition + '-' + str(width) + '-' + theme + '.png')))
                assert not errors, errors
                print(json.dumps({'edition': edition, 'width': width, 'mixed': '5/5, no topic leak, fresh variants, resume', 'repair': 'red-green, assisted, persisted selection, timeout, themes'}, ensure_ascii=False))
                context.close()

        if not os.environ.get('ASSESSMENT_DAILY_ONLY') and not os.environ.get('ASSESSMENT_FORK_ONLY') and not os.environ.get('ASSESSMENT_FLOWS_ONLY'):
            # Move real learner work through the product's export/import UI into a new device context.
            with tempfile.TemporaryDirectory(prefix='dsa-assessment-transfer-') as folder:
                donor_context = browser.new_context(viewport={'width': 1440, 'height': 900}, offline=True, accept_downloads=True)
                donor = donor_context.new_page()
                donor.goto((ROOT / 'index.html').as_uri() + '#transfer-lab')
                choose_transfer(donor, '_repair')
                donor.locator('#repair-witness').fill('{"args":[[2,2],2],"expected":0}')
                starter = donor.locator('#repair-source').input_value()
                donor.locator('#repair-source').fill(starter.replace('nums[mid] <= target', 'nums[mid] < target'))
                donor.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(donor.locator('#repair-results')).to_contain_text('全部通過')
                donor.locator('#repair-topic').select_option('repair-prefix')
                witness_draft = '{"args":[[0],0],"expected":1}'
                code_draft = 'function solve(nums, target) {\n  // Continue this repair on the phone.\n  return -1;\n}'
                donor.locator('#repair-witness').fill(witness_draft)
                donor.locator('.assessment-explanation summary').click()
                donor.locator('#repair-source').fill(code_draft)
                donor.get_by_role('button', name='返回陌生題', exact=True).click()
                choose_transfer(donor, '_mixed')
                donor.get_by_role('button', name='開始 5 題', exact=True).click()
                mixed_draft = '[42,'
                donor.locator('#assessment-answer').fill(mixed_draft)
                donor_state = donor.evaluate('() => TransferAssessment.snapshot()')
                donor.locator('.training-nav a[href="#learning-progress"]').click()
                with donor.expect_download() as pending:
                    if not donor.locator('.gallery-progress-tools').evaluate('(el) => el.open'): donor.locator('.gallery-progress-tools > summary').click()
                    donor.locator('#training-export').click()
                backup = Path(folder) / 'progress.json'
                pending.value.save_as(str(backup))
                bundle = json.loads(backup.read_text(encoding='utf-8'))
                assert 'dsa-transfer-assessment-v1' in bundle['storage']
                donor_context.close()

                mobile_context = browser.new_context(viewport={'width': 390, 'height': 844}, offline=True)
                mobile = mobile_context.new_page()
                mobile_errors = []
                mobile.on('pageerror', lambda e: mobile_errors.append(str(e)))
                mobile.goto((ROOT / 'offline.html').as_uri() + '#learning-progress')
                if not mobile.locator('.gallery-progress-tools').evaluate('(el) => el.open'): mobile.locator('.gallery-progress-tools > summary').click()
                mobile.locator('#training-import-file').set_input_files(str(backup))
                expect(mobile.get_by_role('button', name='匯入這份進度', exact=True)).to_be_visible()
                with mobile.expect_navigation(wait_until='load'):
                    mobile.get_by_role('button', name='匯入這份進度', exact=True).click()
                mobile.locator('.training-nav a[href="#practice-library"]').click()
                mobile.locator('.practice-catalogue a[href="#transfer-lab"]').click()
                choose_transfer(mobile, '_mixed')
                expect(mobile.locator('#assessment-answer')).to_have_value(mixed_draft)
                restored = mobile.evaluate('() => TransferAssessment.snapshot()')
                assert restored['active'] == donor_state['active']
                assert restored['sessions'][restored['active']]['tasks'] == donor_state['sessions'][donor_state['active']]['tasks']
                mobile.get_by_role('button', name='返回陌生題', exact=True).click()
                choose_transfer(mobile, '_repair')
                expect(mobile.locator('#repair-topic')).to_have_value('repair-prefix')
                expect(mobile.locator('#repair-witness')).to_have_value(witness_draft)
                expect(mobile.locator('#repair-source')).to_have_value(code_draft)
                assert mobile.evaluate('() => TransferAssessment.snapshot().repairDrafts["repair-prefix-0"].assisted') is True
                mobile.locator('.assessment-explanation summary').click()
                mobile.locator('#repair-source').fill(mobile.locator('.assessment-explanation pre').inner_text())
                mobile.get_by_role('button', name='執行反例與回歸', exact=True).click()
                expect(mobile.locator('#repair-results')).to_contain_text('看過提示')
                attempts = mobile.evaluate('() => TransferAssessment.snapshot().attempts.length')
                for _ in range(2):
                    mobile.locator('.training-nav a[href="#learning-progress"]').click()
                    if not mobile.locator('.gallery-progress-tools').evaluate('(el) => el.open'): mobile.locator('.gallery-progress-tools > summary').click()
                    mobile.locator('#training-import-file').set_input_files(str(backup))
                    expect(mobile.get_by_role('button', name='合併兩份進度', exact=True)).to_be_visible()
                    with mobile.expect_navigation(wait_until='load'):
                        mobile.get_by_role('button', name='合併兩份進度', exact=True).click()
                    assert mobile.evaluate('() => TransferAssessment.snapshot().attempts.length') == attempts
                    assert mobile.evaluate('() => TransferAssessment.metrics().repairPassed') == 1
                    assert mobile.evaluate('() => TransferAssessment.snapshot().active') == donor_state['active']
                assert not mobile_errors, mobile_errors
                print(json.dumps({'crossDevice': 'desktop index -> fresh mobile offline via UI download/import', 'verified': ['mixed session and partial answer', 'repair ticket/code/reproducer', 'assisted provenance', 'new mobile attempt retained', 'two merges do not duplicate results']}, ensure_ascii=False))
                mobile_context.close()
    finally:
        browser.close()
