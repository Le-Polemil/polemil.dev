/** Short sounds made on the fly, never before the visitor's first click. */
let context: AudioContext | undefined
let isOn = true

export const setSound = (on: boolean) => {
  isOn = on
}

function getContext() {
  if (!isOn || !navigator.userActivation?.hasBeenActive) return undefined
  context ??= new AudioContext()
  if (context.state === "suspended") void context.resume()
  return context
}

/** A breath: something slides, falls or is put down. */
export function noise(duration: number, frequency: number, volume: number) {
  const audio = getContext()
  if (!audio) return

  const length = Math.floor(audio.sampleRate * duration)
  const buffer = audio.createBuffer(1, length, audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  }

  const source = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  source.buffer = buffer
  filter.type = "bandpass"
  filter.frequency.value = frequency
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start()
}

/** A note going from one pitch to another. */
export function tone(
  from: number,
  to: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine"
) {
  const audio = getContext()
  if (!audio) return

  const now = audio.currentTime
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, now)
  oscillator.frequency.exponentialRampToValueAtTime(to, now + duration)
  gain.gain.setValueAtTime(volume, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start()
  oscillator.stop(now + duration)
}
