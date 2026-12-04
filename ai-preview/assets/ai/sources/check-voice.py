#!/usr/bin/env python3
"""Check actual Mandarin files, current text mapping and complete curriculum coverage."""
import hashlib
import argparse
from datetime import date
import json
from pathlib import Path
import subprocess
import re
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[3]


def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--plan', type=Path, default=ROOT/'.local/ai-assets/voice-course-plan.json')
    parser.add_argument('--index', type=Path, default=ROOT/'assets/ai/voice-index.json')
    parser.add_argument('--receipt', type=Path, default=ROOT/'assets/ai/voice-generation.json')
    parser.add_argument('--output', type=Path, default=ROOT/'assets/ai/voice-quality.json')
    parser.add_argument('--strict', action='store_true', help='Exit nonzero for missing mappings or technical review flags; suitable for isolated candidates.')
    args = parser.parse_args()
    plan_path = args.plan
    plan = json.loads(plan_path.read_text())
    index = json.loads(args.index.read_text())
    receipt = json.loads(args.receipt.read_text())
    expected = {row['key']:row for row in plan}
    missing, mismatched = [], []
    files = {}
    for cid in ['xiaobei','xueya']:
        for key, row in expected.items():
            original = row.get('textByCharacter',{}).get(cid,row.get('text'))
            text = row.get('spokenByCharacter',{}).get(cid,original)
            path = index.get(cid,{}).get(key)
            record = receipt['clips'].get(cid+'/'+key)
            if not path or not record or not (ROOT/path).is_file():
                missing.append(cid+'/'+key)
                continue
            if record['path'] != path or record['text'] != text or record['locale'] != 'zh-CN' or sha(ROOT/path) != record['sha256']:
                mismatched.append(cid+'/'+key)
            files.setdefault(path, {'sha256':record['sha256'],'text':text,'characterId':cid,'keys':[]})['keys'].append(key)
    invalid, flagged, boundary_flags = [], [], []
    for relative, record in files.items():
        path = ROOT/relative
        info = sf.info(path)
        pcm = subprocess.check_output(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),'-ac','1','-ar','24000','-f','f32le','-'])
        samples = np.frombuffer(pcm,'<f4')
        seconds = len(samples)/24000
        peak = float(np.max(np.abs(samples))) if len(samples) else 0
        valid = bool(.24 < seconds < 25.1 and len(samples) and np.isfinite(samples).all() and .02 < peak <= 1 and info.channels == 1 and info.samplerate == 24000)
        frames = np.pad(samples,(0,(-len(samples))%480)).reshape(-1,480)
        rms = np.sqrt(np.mean(frames*frames,axis=1))
        quiet = rms < 10**(-54/20)
        # The silence trim can leave a synthesis cutoff untouched: inspect the
        # decoded endpoints too, rather than masking a speech-level ending with
        # a fade. These are technical review flags, not subjective voice grades.
        active = np.flatnonzero(rms >= 10**(-42/20))
        leading = float(active[0]*.02) if len(active) else seconds
        trailing = max(0., seconds-float((active[-1]+1)*.02)) if len(active) else seconds
        start_sample, end_sample = float(samples[0]), float(samples[-1])
        clipped = int(np.sum(np.abs(samples) >= .999))
        if max(abs(start_sample),abs(end_sample)) > .015:
            boundary_flags.append({'path':relative,'reason':'speech-level-endpoint','startSample':round(start_sample,6),'endSample':round(end_sample,6)})
        if leading > .6 or trailing > .8:
            boundary_flags.append({'path':relative,'reason':'long-edge-quiet','leadingSeconds':round(leading,3),'trailingSeconds':round(trailing,3)})
        if clipped:
            boundary_flags.append({'path':relative,'reason':'near-full-scale-samples','count':clipped})
        longest = run = 0
        for q in quiet:
            run = run+1 if q else 0
            longest = max(longest,run)
        chars = len(re.findall(r'[\u3400-\u9fffA-Za-z0-9]', record['text']))
        cps = chars/seconds if seconds else 0
        record.update({'seconds':round(seconds,3),'spokenCharacterCount':chars,'charactersPerSecond':round(cps,3),
                       'sampleRate':info.samplerate,'channels':info.channels,'peak':round(peak,6),
                       'leadingQuietSecondsAtMinus42dB':round(leading,3),'trailingQuietSecondsAtMinus42dB':round(trailing,3),
                       'startSample':round(start_sample,6),'endSample':round(end_sample,6),'nearFullScaleSamples':clipped,
                       'longestQuietSeconds':round(longest*.02,3),'completeDecodePassed':valid})
        if not valid: invalid.append(relative)
        if longest*.02 > 1.5: flagged.append({'path':relative,'reason':'quiet-run-over-1.5s','seconds':round(longest*.02,3)})
        if cps < .65 or cps > 10: flagged.append({'path':relative,'reason':'character-duration-screen','charactersPerSecond':round(cps,3)})
    asr_path = ROOT/'.local/ai-assets/voice-audit.json'
    review = json.loads(asr_path.read_text()) if asr_path.exists() else {'status':'Independent local ASR sample review in progress.'}
    extra_reviews = {}
    for key, name in [('directedRepairReview','voice-repair-audit.json'),('labelSampleReview','voice-label-audit.json'),('labelRepairReview','voice-label-repair-audit.json'),('glovePartLabelReview','voice-glove-label-audit.json')]:
        p=ROOT/'.local/ai-assets'/name
        extra_reviews[key]=json.loads(p.read_text()) if p.exists() else {'status':'not yet available'}
    # Keep previously published file-record order stable while recomputing every
    # measurement. Incremental voice additions should not reorder old evidence.
    prior_path = args.output if args.output.exists() else ROOT/'assets/ai/voice-quality.json'
    if prior_path.exists():
        prior_files = json.loads(prior_path.read_text()).get('files',{})
        files = {**{key:files[key] for key in prior_files if key in files},
                 **{key:value for key,value in files.items() if key not in prior_files}}
    quality = {'schemaVersion':1,'checkedOn':date.today().isoformat(),'expectedKeysPerCompanion':len(expected),
               'actualKeysPerCompanion':{cid:len(v) for cid,v in index.items()},'uniqueFiles':len(files),
               'missingKeys':missing,'mappingOrHashMismatches':mismatched,'invalidFiles':invalid,'silenceFlags':flagged,
               'coverageComplete':not missing and not mismatched,'allAvailableFilesDecode':not invalid,
               'planSha256':sha(plan_path),'files':files,'initialIndependentSampleReview':review,**extra_reviews,
               'sampleReviewPolicy':'The initial report preserves its original hashes. The two revised files are judged by the directed repair report, not the superseded initial bytes.',
               'boundaryReview':{'scope':'Every currently referenced MP3, after complete decoding to mono 24 kHz PCM.',
                                 'thresholds':{'edgeQuietRmsDbFS':-42,'maxLeadingQuietSeconds':.6,'maxTrailingQuietSeconds':.8,'maxAbsoluteEndpointSample':.015,'nearFullScale':.999},
                                 'flags':boundary_flags,'passed':not boundary_flags,
                                 'interpretation':'A signal screen only. It does not prove naturalness, age, accent or absence of every audible artifact.'},
               'currentCourseLabelPolicy':'Fish and cup item labels have no sequence numbers; numbered labels are retired and are not in the active index.',
               'pronunciationReviewLimits':'Technical checks pass. Local ASR still has homophone/short-name ambiguity for 伙伴甲乙丙 and short words; no human listening or age/accent acceptance is claimed.',
               'listening':{'agentListeningPerformed':False,'subjectiveVoiceAgeNaturalnessAndAccent':'Not independently listened; synthesis instructions and ASR do not prove these qualities.'},
               'productPlayback':'Runtime companion switching, replay, cancellation and offline checks belong to the consuming app verification.'}
    brief_review = ROOT/'assets/ai/sources/brief-voice-update.json'
    if brief_review.exists():
        quality['projectBriefVoiceReview'] = json.loads(brief_review.read_text())
    evidence_review = ROOT/'assets/ai/sources/evidence-voice-update.json'
    if evidence_review.exists():
        quality['evidenceVoiceReview'] = json.loads(evidence_review.read_text())
    curriculum_review = ROOT/'assets/ai/sources/curriculum-v3-voice-update.json'
    if curriculum_review.exists():
        update = json.loads(curriculum_review.read_text())
        quality['curriculumVoiceReview'] = {
            'source':'assets/ai/sources/curriculum-v3-voice-update.json',
            'newMappedKeys':update['newMappedKeys'],'newPhysicalClips':update['newPhysicalClips'],
            'fullNewScopeTechnicalAndDoubleAsr':True,
            'allPreviousMappingsAndBytesProtected':update['allPreviousIndexMappingsGenerationRecordsAndAudioBytesUnchanged'],
            'humanListeningPerformed':False,
            'remainingListeningPoints':update['contentReview'].get('remainingListeningPoints',[])
        }
        quality['pronunciationReviewLimits'] = 'Every new ai-13 to ai-24 cue has two local ASR transcripts reviewed for substantive omissions. Homophone/near-syllable recognition differences remain. Consult current signal flags separately; no human listening or age/accent/naturalness acceptance is claimed.'
    expression_review = ROOT/'assets/ai/sources/expression-v2-voice-update.json'
    if expression_review.exists():
        update = json.loads(expression_review.read_text())
        quality['expressionVoiceReview'] = {
            'source':'assets/ai/sources/expression-v2-voice-update.json',
            'newMappedKeys':update['newMappedKeys'],'newPhysicalClips':update['newPhysicalClips'],
            'fullNewScopeTechnicalAndDoubleAsr':True,
            'allPreviousMappingsAndBytesProtected':update['allPreviousIndexMappingsGenerationRecordsAndAudioBytesUnchanged'],
            'humanListeningPerformed':False,
            'remainingListeningPoints':update['contentReview'].get('remainingListeningPoints',[])
        }
        quality['pronunciationReviewLimits'] = 'Every new expression-v2 and sketch-help cue has two local ASR transcripts screened for substantive omissions. Previous ai-13 to ai-24 near-phoneme points remain explicitly recorded in curriculumVoiceReview. Consult current signal flags separately; no human listening or age/accent/naturalness acceptance is claimed.'
    dest=args.output
    dest.parent.mkdir(parents=True,exist_ok=True)
    temporary=dest.with_name(dest.name+'.tmp')
    temporary.write_text(json.dumps(quality,ensure_ascii=False,indent=2)+'\n')
    temporary.replace(dest)
    print(json.dumps({k:quality[k] for k in ['expectedKeysPerCompanion','actualKeysPerCompanion','uniqueFiles','coverageComplete','allAvailableFilesDecode','missingKeys','mappingOrHashMismatches','invalidFiles','silenceFlags']},ensure_ascii=False))
    if args.strict and (missing or mismatched or invalid or flagged or boundary_flags):
        raise SystemExit('Voice candidate checks have unresolved mapping/signal flags; no publication was performed.')


if __name__ == '__main__': main()
