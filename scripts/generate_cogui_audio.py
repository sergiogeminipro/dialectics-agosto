import asyncio
import json
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DIALOGUES_PATH = ROOT / "scripts" / "cogui_dialogues.json"
OUTPUT_DIR = ROOT / "public" / "audio" / "cogui"

VOICE = "es-CO-SalomeNeural"
RATE = "+7%"
PITCH = "+5Hz"


def ensure_edge_tts():
    try:
        import edge_tts  # type: ignore

        return edge_tts
    except ImportError:
        print("Instalando edge-tts para generar voces gratuitas...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "edge-tts"])
        import edge_tts  # type: ignore

        return edge_tts


async def generate_audio():
    edge_tts = ensure_edge_tts()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    dialogues = json.loads(DIALOGUES_PATH.read_text(encoding="utf-8"))
    manifest = {}

    for item in dialogues:
        audio_path = OUTPUT_DIR / f"{item['id']}.mp3"
        communicate = edge_tts.Communicate(
            item["text"],
            voice=VOICE,
            rate=RATE,
            pitch=PITCH,
        )
        await communicate.save(str(audio_path))
        manifest[item["id"]] = {
            "text": item["text"],
            "audio": f"/audio/cogui/{item['id']}.mp3",
        }
        print(f"Generado: {audio_path.relative_to(ROOT)}")

    manifest_path = OUTPUT_DIR / "manifest.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Manifest: {manifest_path.relative_to(ROOT)}")


if __name__ == "__main__":
    asyncio.run(generate_audio())
