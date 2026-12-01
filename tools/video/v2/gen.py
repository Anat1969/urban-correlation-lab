import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
name = sys.argv[1]
S = json.load(open(f"{name}.json"))
os.makedirs(f"tts_{name}", exist_ok=True)
jobs = []
for s in S:
    for i, l in enumerate(s["lines"]):
        jobs.append((f"tts_{name}/{s['id']}_{i}", l["say"]))
def run(j):
    base, text = j
    if not os.path.exists(base + ".raw.mp3"):
        subprocess.run(["python3", "-I", "tts.py", "Aoede", base + ".raw.mp3", text], check=True)
    # קצב 1.2, בלי שינוי גובה הקול
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", base + ".raw.mp3", "-af", "atempo=1.2", "-b:a", "160k", base + ".mp3"], check=True)
with ThreadPoolExecutor(1) as ex: list(ex.map(run, jobs))
man = []
for s in S:
    for i, l in enumerate(s["lines"]):
        f = f"tts_{name}/{s['id']}_{i}.mp3"
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
        man.append({"scene": s["id"], "i": i, "file": os.path.abspath(f), "dur": d, "text": l["sub"]})
json.dump(man, open(f"manifest_{name}.json", "w"), ensure_ascii=False)
print(name, len(man), "clips", round(sum(m["dur"] for m in man)), "s")
