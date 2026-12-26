"""Trains the small neural network used by the "how an AI model reads a drawing" diagram.

Pure Python on purpose: every number the page shows can be reproduced with nothing installed.
Run:  python scripts/train_digits.py     ->  src/visuals/digit-net.json
"""

import json
import math
import pathlib
import random

random.seed(7)
SHAPES = {
    "0": ["01110,10001,10001,10001,01110", "01110,01010,01010,01010,01110", "11111,10001,10001,10001,11111", "00100,01010,01010,01010,00100"],
    "1": ["00100,01100,00100,00100,01110", "00100,00100,00100,00100,00100", "01000,01000,01000,01000,01000", "00010,00110,00010,00010,00010"],
    "4": ["10010,10010,11111,00010,00010", "01010,01010,01110,00010,00010", "10001,10001,11111,00001,00001", "00110,01010,11111,00010,00010"],
    "7": ["11111,00001,00010,00100,00100", "11110,00010,00100,01000,01000", "11111,00001,00001,00001,00001", "01110,00010,00010,00100,00100"],
}
LABELS = list(SHAPES)
N_IN, N_HID, N_OUT = 25, 8, len(LABELS)


def grid(s):
    return [int(c) for c in s.replace(",", "")]


def sample():
    y = random.randrange(N_OUT)
    g = grid(random.choice(SHAPES[LABELS[y]]))
    for _ in range(random.choice([0, 0, 1, 1, 2])):  # a shaky hand
        i = random.randrange(N_IN)
        g[i] = 1 - g[i]
    return g, y


def forward(net, x):
    h = [math.tanh(sum(w * v for w, v in zip(row, x)) + b) for row, b in zip(net["w1"], net["b1"])]
    z = [sum(w * v for w, v in zip(row, h)) + b for row, b in zip(net["w2"], net["b2"])]
    top = max(z)
    e = [math.exp(v - top) for v in z]
    s = sum(e)
    return h, [v / s for v in e]


net = {
    "w1": [[random.gauss(0, 0.35) for _ in range(N_IN)] for _ in range(N_HID)],
    "b1": [0.0] * N_HID,
    "w2": [[random.gauss(0, 0.35) for _ in range(N_HID)] for _ in range(N_OUT)],
    "b2": [0.0] * N_OUT,
}
rate = 0.05
for step in range(60000):
    x, y = sample()
    h, p = forward(net, x)
    d2 = [p[k] - (k == y) for k in range(N_OUT)]
    d1 = [(1 - h[j] ** 2) * sum(d2[k] * net["w2"][k][j] for k in range(N_OUT)) for j in range(N_HID)]
    for k in range(N_OUT):
        for j in range(N_HID):
            net["w2"][k][j] -= rate * d2[k] * h[j]
        net["b2"][k] -= rate * d2[k]
    for j in range(N_HID):
        for i in range(N_IN):
            if x[i]:
                net["w1"][j][i] -= rate * d1[j]
        net["b1"][j] -= rate * d1[j]

tests = [sample() for _ in range(4000)]
acc = sum(max(range(N_OUT), key=forward(net, x)[1].__getitem__) == y for x, y in tests) / len(tests)
clean = sum(max(range(N_OUT), key=forward(net, grid(s))[1].__getitem__) == k for k, l in enumerate(LABELS) for s in SHAPES[l])
rounded = {k: [[round(v, 3) for v in r] if isinstance(r, list) else round(r, 3) for r in m] for k, m in net.items()}
out = pathlib.Path(__file__).resolve().parent.parent / "src" / "visuals" / "digit-net.json"
out.write_text(json.dumps({"labels": LABELS, "accuracy": round(acc, 3), **rounded}, separators=(",", ":")), encoding="utf-8")
print(f"accuracy on 4000 new shaky drawings: {acc:.1%}; clean shapes right: {clean}/16")
