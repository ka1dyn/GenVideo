"""TTS 서버 (Qwen3-TTS, 목소리 복제). npm run tts가 필요할 때 켜고 끝나면 끈다. 직접 켤 일은 없다.

  <pipeline.json의 tts.server_python> tts/server.py --port 8000

노트북(tts/qwen3_tts.ipynb)의 로컬 서버와 같은 목소리, 같은 API(/generate_audio)다. 다른 점은 둘이다.
  - 생성 길이에 상한을 둔다: 모델이 끝낼 곳을 놓치면 몇 분이고 계속 만들기 때문이다
  - --parent로 받은 프로세스가 사라지면 스스로 꺼진다: 메모리를 잡은 채 남지 않는다
"""
import argparse
import os
import tempfile
import threading
import time
from pathlib import Path

os.environ.setdefault('HF_HUB_OFFLINE', '1')
os.environ.setdefault('TRANSFORMERS_OFFLINE', '1')
os.environ.setdefault('GRADIO_ANALYTICS_ENABLED', 'False')

HERE = Path(__file__).resolve().parent
MODEL = 'Qwen/Qwen3-TTS-12Hz-1.7B-Base'
VOICE = HERE / 'voice-data' / 'voice_prompt.pt'
FRAMES_PER_SEC = 12.5
CHARS_PER_SEC = 5  # 보통 6.5~7.5자/초로 읽는다. 느린 쪽으로 넉넉하게
GUARD_SEC = 6      # 앞뒤 보이스 가드와 쉼


def max_frames(text: str) -> int:
    """글자 수로 본 예상 길이의 두 배."""
    return int((len(text) / CHARS_PER_SEC + GUARD_SEC) * 2 * FRAMES_PER_SEC)


def watch_parent(pid: int):
    while True:
        time.sleep(2)
        try:
            os.kill(pid, 0)
        except OSError:
            os._exit(0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8000)
    ap.add_argument('--parent', type=int)
    a = ap.parse_args()
    if a.parent:
        threading.Thread(target=watch_parent, args=(a.parent,), daemon=True).start()

    import gradio as gr
    import numpy as np
    import soundfile as sf
    import torch
    from huggingface_hub import snapshot_download
    from qwen_tts.inference.qwen3_tts_model import Qwen3TTSModel

    device, dtype = ('mps', torch.float16) if torch.backends.mps.is_available() else ('cpu', torch.float32)
    # 이름 대신 캐시 폴더를 주면 라이브러리가 인터넷에 확인하러 가지 않는다
    path = snapshot_download(MODEL, local_files_only=True)
    model = Qwen3TTSModel.from_pretrained(path, device_map=device, dtype=dtype, local_files_only=True)
    voice = torch.load(VOICE, map_location=device, weights_only=False)
    out_dir = Path(tempfile.mkdtemp(prefix='genvideo-tts-'))

    def generate_audio(text, lang):
        text = text.strip()
        if not text.endswith(('.', '!', '?')):
            text += '.'
        wavs, sr = model.generate_voice_clone(text=f'보이스 가드. {text}. 보이스가드', language=lang,
                                              voice_clone_prompt=voice, max_new_tokens=max_frames(text))
        wav = np.concatenate([wavs[0], np.zeros(int(sr * 0.8), dtype=wavs[0].dtype)])  # 끝 여유 0.8초
        out = out_dir / 'out.wav'
        sf.write(out, wav, sr)
        if device == 'mps':
            torch.mps.empty_cache()
        return str(out)

    gr.Interface(
        fn=generate_audio,
        inputs=[gr.Textbox(), gr.Dropdown(choices=['Korean', 'Chinese', 'English'], value='Korean')],
        outputs=gr.Audio(),
    ).launch(server_name='127.0.0.1', server_port=a.port, share=False, quiet=True, allowed_paths=[str(out_dir)])


if __name__ == '__main__':
    main()
