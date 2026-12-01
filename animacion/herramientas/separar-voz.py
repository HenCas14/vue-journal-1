#!/usr/bin/env python3
"""Separa la voz de una canción con un modelo MDX-Net (UVR-MDX-NET-Voc_FT.onnx, onnxruntime, solo CPU).

Uso: python3 separar-voz.py cancion.mp3 voz.wav [modelo.onnx]
Modelo: https://github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/UVR-MDX-NET-Voc_FT.onnx
La voz aislada sirve para alinear la letra con más precisión (la música confunde al alineador).
"""
import subprocess, sys, wave
import numpy as np
import onnxruntime as ort

src, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else 'UVR-MDX-NET-Voc_FT.onnx'
SR, N_FFT, HOP, DIM_F, DIM_T, COMP = 44100, 7680, 1024, 3072, 256, 1.021
NB = N_FFT // 2 + 1; CHUNK = HOP * (DIM_T - 1); TRIM = N_FFT // 2; GEN = CHUNK - 2 * TRIM
WIN = np.hanning(N_FFT + 1)[:-1].astype(np.float32)  # Hann periódica

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mix = np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy(); n = mix.shape[1]
pad = GEN - n % GEN
mixp = np.concatenate([np.zeros((2, TRIM), np.float32), mix, np.zeros((2, pad + TRIM), np.float32)], 1)

def stft(x):  # x: (2, CHUNK) → (4, DIM_F, DIM_T)
    xp = np.pad(x, ((0, 0), (N_FFT // 2, N_FFT // 2)), mode='reflect')
    idx = np.arange(N_FFT)[None, :] + HOP * np.arange(DIM_T)[:, None]
    S = np.fft.rfft(xp[:, idx] * WIN, axis=2).transpose(0, 2, 1)  # (2, NB, T)
    out = np.stack([S.real, S.imag], 1).reshape(4, NB, DIM_T)
    return out[:, :DIM_F].astype(np.float32)

def istft(y):  # (4, DIM_F, DIM_T) → (2, CHUNK)
    y = np.concatenate([y, np.zeros((4, NB - DIM_F, DIM_T), np.float32)], 1).reshape(2, 2, NB, DIM_T)
    S = (y[:, 0] + 1j * y[:, 1]).transpose(0, 2, 1)  # (2, T, NB)
    fr = np.fft.irfft(S, n=N_FFT, axis=2) * WIN
    L = N_FFT + HOP * (DIM_T - 1); acc = np.zeros((2, L)); wsum = np.zeros(L)
    for t in range(DIM_T): acc[:, t * HOP:t * HOP + N_FFT] += fr[:, t]; wsum[t * HOP:t * HOP + N_FFT] += WIN ** 2
    acc /= np.maximum(wsum, 1e-8)
    return acc[:, N_FFT // 2:N_FFT // 2 + CHUNK]

sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
parts = []; starts = range(0, n + pad, GEN)
for k, i in enumerate(starts):
    spec = stft(mixp[:, i:i + CHUNK])[None]
    pred = sess.run(None, {'input': spec})[0][0]
    parts.append(istft(pred)[:, TRIM:-TRIM])
    print(f'\r{k + 1}/{len(starts)}', end='', flush=True)
voc = np.concatenate(parts, 1)[:, :n] * COMP
pcm = (np.clip(voc.T, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('\nvoz →', out)
