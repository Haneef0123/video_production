"""Spike: does CapCut's TTS backend honour SSML emphasis / emotion?
The house wrapper hardcodes emotion="" emotion_scale="0" style="" and <prosody rate="1.0">.
This monkeypatches the request builder to send four variants of the same line and saves them.
"""
import sys, json, uuid, types, requests
from urllib.parse import urlencode
from pathlib import Path

ROOT = Path('/Users/haneefshaikh/Documents/Default Project/capcut-tts-api')
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / 'studio'))

from capcut_tts_api.client import (CapCutClient, compact_json, common_query, base_headers,
                                   make_sign_header, make_tts_payload_sign, escape_xml)
from capcut_tts_api import CapCutClient as _C
import engine  # studio engine: has unblock()

TEXT = "Stop creating Instagram content from scratch."
VARIANTS = {
    'a_plain':       dict(emotion='', scale='0', body=escape_xml(TEXT)),
    'b_emotion':     dict(emotion='happy', scale='2', body=escape_xml(TEXT)),
    'c_prosody':     dict(emotion='', scale='0',
                          body='Stop creating <prosody rate="1.0" volume="+6dB" pitch="+3st">Instagram</prosody> content from scratch.'),
    'd_emphasis':    dict(emotion='', scale='0',
                          body='Stop creating <emphasis level="strong">Instagram</emphasis> content from scratch.'),
    'e_prosody_lo':  dict(emotion='', scale='0',
                          body='Stop creating <prosody rate="0.9" volume="+4dB">Instagram</prosody> content from scratch.'),
}
CUR = {'name': 'a_plain'}


def build(self, texts, voice=None, resource_id=None, payload_sign=None):
    v = VARIANTS[CUR['name']]
    text_list = [texts] if isinstance(texts, str) else list(texts)
    voice_type, final_resource_id = self.resolve_voice(voice=voice, resource_id=resource_id)
    device_dict = self.device.to_dict()
    babi = {"feature_entrance": "editor", "feature_entrance_detail": "editor-feature-text_to_speech",
            "feature_key": "text_to_speech", "scenario": "video_editor"}
    blocks = []
    for _ in text_list:
        blocks.append(
            f'    <voice name="{escape_xml(voice_type)}" mock_tone_info="" platform="sami" '
            f'resource_id="{escape_xml(final_resource_id)}" emotion="{v["emotion"]}" emotion_scale="{v["scale"]}" style="" role="" '
            f'moyin_emotion="" is_clone_tone="false" need_subtitle_timestamp="false">\n'
            f'        <prosody rate="1.0">{v["body"]}</prosody>\n'
            f'    </voice>')
    ssml = ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">\n'
            + "\n".join(blocks) + "\n</speak>")
    extra_info = compact_json({"benefit_info": {}})
    payload = {"audio_format": "mp3", "babi_param": compact_json(babi), "credit_disable": False,
               "extra_info": extra_info, "need_merge_voice": False, "need_subtitle_timestamp": False,
               "scene": "text_to_speech", "ssml": ssml}
    payload["sign"] = payload_sign or make_tts_payload_sign(ssml, extra_info, device_dict["device_id"], device_dict["aid"])
    body = {"bind_id": str(uuid.uuid4()), "can_queue": True, "enter_from": "text_to_speech",
            "tasks": [{"context": str(uuid.uuid4()), "payload": compact_json(payload),
                       "req_key": "sami_text_to_speech", "task_version": "v3"}]}
    body_text = compact_json(body)
    query = common_query(device_dict, babi, include_region=True)
    url = self.base_url + "/lv/v1/common_task/new" + "?" + urlencode(query)
    headers = base_headers(device_dict, body_text, appid=True)
    lower = {k.lower(): v for k, v in headers.items()}
    headers["sign"] = self.extra_headers.get("sign") or make_sign_header(
        url, device_dict["appvr"], lower["device-time"], device_dict["tdid"])
    return url, self._headers(headers), body_text


CapCutClient.build_tts_new_request = build
client = CapCutClient(timeout=60)
out = Path('/Users/haneefshaikh/Documents/Video_production/work/tts_test')
for name in VARIANTS:
    CUR['name'] = name
    try:
        res = client.generate_speech(TEXT, voice='ICL_en_male_310M_CoreyK', timeout=180)
        arts = client.extract_tts_artifacts(res)
        if not arts:
            print(name, 'no artifact', json.dumps(res)[:200]); continue
        data = requests.get(engine.unblock(arts[0]['speech_url']), timeout=60).content
        (out / f'ssml_{name}.mp3').write_bytes(data)
        print(name, 'ok', len(data), 'bytes')
    except Exception as e:
        print(name, 'FAIL', type(e).__name__, str(e)[:200])
