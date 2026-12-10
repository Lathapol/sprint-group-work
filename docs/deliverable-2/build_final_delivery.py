"""Build the CPE 334 Final Delivery report from versioned repository evidence.

Default output is a review draft. A submission-ready edition requires a final
release record, independent UAT, video details, and both students' sign-offs.
"""
from pathlib import Path
import argparse, hashlib, json, sys

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / 'docs/deliverable-2'
EVIDENCE = HERE / 'evidence/final-release'
sys.path.insert(0, str(HERE))
import build_report as common


def build(output: Path, require_complete=False):
    release_path = EVIDENCE / 'release.json'
    uat_path = EVIDENCE / 'independent-uat-report.md'
    video_path = EVIDENCE / 'video-record.md'
    signoff_path = EVIDENCE / 'student-signoffs.json'
    ready = False
    blockers = []
    uat_check = {}
    video_check = {}
    signoff_check = {}
    if all(p.exists() for p in (release_path, uat_path, video_path, signoff_path)):
        release_check = json.loads(release_path.read_text(encoding='utf-8'))
        uat_check = json.loads(uat_path.with_suffix('.json').read_text(encoding='utf-8')) if uat_path.with_suffix('.json').exists() else {}
        video_check = json.loads(video_path.with_suffix('.json').read_text(encoding='utf-8')) if video_path.with_suffix('.json').exists() else {}
        signoff_check = json.loads(signoff_path.read_text(encoding='utf-8'))
        sha = release_check.get('commit')
        ready = (
            release_check.get('status') == 'VERIFIED'
            and bool(sha) and len(sha) == 40
            and bool(release_check.get('tag'))
            and bool(release_check.get('revision'))
            and str(release_check.get('url', '')).startswith('https://')
            and release_check.get('trafficPercent') == 100
            and release_check.get('ci') == 'PASS'
            and release_check.get('migration') == 'PASS'
            and bool(release_check.get('imageDigest'))
            and release_check.get('health') == 'PASS'
            and release_check.get('version') == 'PASS'
            and uat_check.get('status') == 'PASS'
            and bool(uat_check.get('tester'))
            and uat_check.get('independentTester') is True
            and uat_check.get('testedCommit') == sha
            and uat_check.get('testedRevision') == release_check.get('revision')
            and len(uat_check.get('cases', [])) >= 4
            and all(case.get('result') == 'PASS' and case.get('expected') and case.get('actual') for case in uat_check.get('cases', []))
            and video_check.get('status') == 'PUBLISHED'
            and video_check.get('platform') == 'YouTube'
            and str(video_check.get('url', '')).startswith(('https://www.youtube.com/', 'https://youtu.be/'))
            and video_check.get('linkAccessVerified') is True
            and video_check.get('durationSeconds', 999) <= 240
            and video_check.get('bothStudentsPresentTogether') is True
            and len(video_check.get('timestampIndex', [])) >= 3
            and {item.get('studentId') for item in signoff_check.get('students', []) if item.get('approved') is True} >= {'67070503475', '67070503401'}
            and all(item.get('assessedCommit') == sha for item in signoff_check.get('students', []) if item.get('approved') is True)
        )
    if not ready:
        blockers = [str(p.relative_to(ROOT)) for p in (release_path, uat_path, video_path, signoff_path) if not p.exists()]
        if require_complete:
            raise SystemExit('Cannot build submission edition; release, matching passing UAT, published video and both student sign-offs must pass the final content checks. Missing: ' + ', '.join(blockers))
    release = json.loads(release_path.read_text(encoding='utf-8')) if release_path.exists() else {}
    common.INPUTS.clear()
    if ready:
        report_state = 'READY FOR SUBMISSION - not yet submitted'
    elif release.get('status') == 'VERIFIED' and uat_check.get('status') == 'PASS':
        approved_ids = {item.get('studentId') for item in signoff_check.get('students', []) if item.get('approved') is True}
        pending = []
        if not {'67070503475', '67070503401'} <= approved_ids:
            pending.append('student sign-offs')
        if video_check.get('bothStudentsPresentTogether') is not True:
            pending.append('confirmation that both students appear together in the video')
        report_state = 'PREPARATION DRAFT - ' + ' and '.join(pending) + ' incomplete' if pending else 'PREPARATION DRAFT - final submission checks remain'
    elif release.get('status') == 'DEPLOYED_CANDIDATE':
        report_state = 'PREPARATION DRAFT - independent UAT, video and student sign-offs are incomplete'
    else:
        report_state = 'PREPARATION DRAFT - final release, independent UAT, video and student sign-offs are incomplete'
    story = [common.Spacer(1, 36), common.p('CPE 334<br/>Final Project Delivery', 'Cover'),
             common.p('Complete integrated product release', 'Section'),
             common.p('**Workflow and Approval System - Theme 5**'), common.Spacer(1, 12)]
    story += common.table(['Student', 'Student ID'], [['Lathapol Srikhiao', '67070503475'], ['Kittakorn Poungpien', '67070503401']])
    story += [common.p('**Section:** 31 | **Team:** EN-003_P5 | **Repository:** https://github.com/Lathapol/sprint-group-work'),
              common.p('**' + ('Final release' if release.get('status') == 'VERIFIED' else 'Deployed candidate') + ':** ' + str(release.get('tag') or 'tag pending final acceptance') + ' / ' + str(release.get('commit', 'PENDING'))),
              common.p('**Deployed revision:** ' + str(release.get('revision', 'PENDING DEPLOYMENT'))),
              common.p('**Application:** ' + str(release.get('url', 'PENDING DEPLOYMENT'))),
              common.p('**Report state:** ' + report_state, 'Caption'),
              common.PageBreak(), common.heading('Contents and rubric navigation', 'contents', 0)]
    toc = common.TableOfContents(); toc.levelStyles = [common.styles['TOCMain'], common.styles['TOCSub']]
    story += [toc, common.p('Rubric: Part A 35, Part B 15, Part C 20, Part D 20, Part E 10 (100 total). Page references below are internal to this PDF.', 'SmallText')]

    story += common.part('Part A - Final working product (35)', 'part-a')
    story += common.markdown('docs/features.md', 'A1. Feature completion and current status', 'a-features')
    story += common.markdown('docs/deliverable-2/evidence/final-release/README.md', 'A2. Final release identity and runtime evidence', 'a-release')
    story += common.markdown('docs/deliverable-2/evidence/final-release/agent-uat-execution.md', 'A3. Agent-executed live UAT results', 'a-agent-uat')
    story += common.markdown('docs/deliverable-2/evidence/final-release/independent-uat-report.md' if uat_path.exists() else 'docs/deliverable-2/evidence/final-release/independent-uat-plan.md', 'A4. Independent UAT report and tester attestation', 'a-uat')
    story += common.markdown('docs/deliverable-2/evidence/F11/README.md', 'A5. Performance, usability, security and persistence checks', 'a-f11')
    screenshots = [
        ('final-release/screenshots/requester-created.png', 'A-DEMO-01: synthetic Requester result saved on the final release.'),
        ('final-release/screenshots/awaiting-second-review.png', 'A-DEMO-02: high-value request awaits a different second Reviewer.'),
        ('final-release/screenshots/approved-history.png', 'A-DEMO-03: final saved decision and complete history.'),
        ('final-release/screenshots/forbidden-operation.png', 'A-DEMO-04: final-version access restriction or validation error.'),
    ]
    for rel, caption in screenshots:
        if (EVIDENCE / rel.split('/', 1)[1]).exists():
            story += common.image('docs/deliverable-2/evidence/' + rel, caption)

    story += common.part('Part B - Engineering process and team evidence (15)', 'part-b')
    story += common.markdown('docs/deliverable-2/continuity-register.md', 'B1. Sprint history and continuity register', 'b-continuity')
    story += common.markdown('docs/deliverable-2/finish-plan.md', 'B2. Delivery plan, dependencies and ownership', 'b-plan')
    story += common.markdown('docs/deliverable-2/evidence/final-release/team-contributions.md', 'B3. Contribution table and selected review chains', 'b-team')
    story += common.markdown('docs/deliverable-2/evidence/final-release/student-signoffs.md', 'B4. Final release review and student sign-offs', 'b-signoffs')
    story += common.markdown('docs/deliverable-2/evidence/F07/README.md', 'B5. Sprint 2 domain rule TDD and test record', 'b-tdd')
    story += common.markdown('docs/ai_use.md', 'B6. Complete AI-use declaration', 'b-ai')

    story += common.part('Part C - Final requirements and verification traceability (20)', 'part-c')
    for rel, title, key in [
        ('docs/srs.md','C1. Complete final SRS','c-srs'), ('docs/features.md','C2. Complete final feature inventory','c-features'),
        ('docs/system-sds.md','C3. Complete final System-Level SDS','c-sds'),
        ('docs/sprints/sprint-1/contracts.md','C4. Sprint 1 contracts and AC/STS','c-s1'),
        ('docs/sprints/sprint-2/contracts.md','C5. Sprint 2 contracts and AC/STS','c-s2'),
        ('docs/sprints/sprint-3/contracts.md','C6. Sprint 3 contracts and AC/STS','c-s3'),
        ('docs/traceability.md','C7. Complete requirement-to-verification matrix','c-matrix')]:
        story += common.markdown(rel, title, key)

    story += common.part('Part D - Final QA and Product Definition of Done (20)', 'part-d')
    story += common.markdown('docs/deliverable-2/evidence/final-release/qa-and-dod.md', 'D1. Final QA, DoD, defects and technical debt', 'd-qa')
    story += common.markdown('docs/deliverable-2/evidence/final-release/agent-uat-execution.md', 'D2. Agent-executed live UAT results and blockers', 'd-agent-uat')
    story += common.markdown('docs/deliverable-2/evidence/final-release/independent-uat-plan.md', 'D3. Detailed Codex observations, self-attestation and evidence gaps', 'd-uat')
    story += common.markdown('docs/README.md' if (ROOT/'docs/README.md').exists() else 'README.md', 'D4. Reproducible setup and operating guide', 'd-setup')
    if release.get('ciLog'):
        story += common.markdown(release['ciLog'], 'D5. Final CI and deployment excerpts', 'd-ci')

    story += common.part('Part E - Demonstration video (10)', 'part-e')
    story += common.markdown('docs/deliverable-2/evidence/final-release/video-record.md' if video_path.exists() else 'docs/deliverable-2/evidence/final-release/demo-run-sheet.md', 'E1. Video reference and timestamp index', 'e-video')
    story += [common.p('The video is submitted separately through the required YouTube link with view access. A run sheet or placeholder is not video evidence.', 'Caption')]

    doc = common.Report(str(output), approved=False)
    doc.footer_label = 'Ready for submission - not submitted' if ready else 'Review copy - not submitted'
    doc.title = 'CPE 334 Final Project Delivery - Section 31'
    doc.multiBuild(story)
    manifest = {
        'state': 'ready-for-submission' if ready else 'preparation-draft',
        'reportStatus': 'ready for submission - not yet submitted' if ready else 'preparation draft - not submitted',
        'release': release or None, 'pdf': output.name,
        'pdfSha256': hashlib.sha256(output.read_bytes()).hexdigest(),
        'sectionPages': doc.pages_by_key,
        'sourceFiles': [{'path': str(p.relative_to(ROOT)).replace('\\','/'), 'sha256': common.source_hash(p)} for p in sorted(common.INPUTS)],
        'generatorSha256': common.source_hash(Path(__file__)),
    }
    output.with_suffix('.manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    return manifest

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, default=HERE/'output/final_delivery_sec31_EN-003_P5_REVIEW.pdf')
    parser.add_argument('--require-complete', action='store_true')
    args = parser.parse_args(); args.output.parent.mkdir(parents=True, exist_ok=True)
    print(json.dumps(build(args.output, args.require_complete), indent=2))
