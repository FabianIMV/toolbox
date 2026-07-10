import { useState, useRef, useEffect, useCallback } from 'react'
import * as Tone from 'tone'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('pulso')
const STEPS = 16

const ROWS = [
  { id: 'kick', label: 'Bombo', color: '#f25f5c' },
  { id: 'snare', label: 'Caja', color: '#e8a24b' },
  { id: 'hat', label: 'Hi-hat', color: '#5bc0eb' },
  { id: 'bass', label: 'Bajo · A1', color: '#8bd450' },
  { id: 'keyA', label: 'Synth · A3', color: '#b388eb' },
  { id: 'keyC', label: 'Synth · C4', color: '#f45b69' },
  { id: 'keyE', label: 'Synth · E4', color: '#d9a05b' },
]

// groove inicial para que suene apenas se aprieta play
const DEFAULT_PATTERN = {
  kick: [0, 4, 8, 12],
  snare: [4, 12],
  hat: [0, 2, 4, 6, 8, 10, 12, 14],
  bass: [0, 7, 8, 15],
  keyA: [0, 10],
  keyC: [4, 10],
  keyE: [7, 14],
}

function defaultGrid() {
  return ROWS.map((row) => {
    const cells = Array(STEPS).fill(false)
    for (const i of DEFAULT_PATTERN[row.id]) cells[i] = true
    return cells
  })
}

function emptyGrid() {
  return ROWS.map(() => Array(STEPS).fill(false))
}

function buildInstruments() {
  const kick = new Tone.MembraneSynth({ octaves: 6, pitchDecay: 0.04 }).toDestination()
  kick.volume.value = -2

  const snare = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.16, sustain: 0 },
  }).toDestination()
  snare.volume.value = -9

  const hat = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.05, release: 0.01 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
  }).toDestination()
  hat.volume.value = -18

  const bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    filter: { Q: 2, type: 'lowpass' },
    envelope: { attack: 0.005, decay: 0.2, sustain: 0.3, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.15, sustain: 0.3, baseFrequency: 90, octaves: 2.5 },
  }).toDestination()
  bass.volume.value = -7

  const keys = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.01, decay: 0.25, sustain: 0.15, release: 0.4 },
  }).toDestination()
  keys.volume.value = -10

  const triggers = {
    kick: (t) => kick.triggerAttackRelease('C1', '8n', t),
    snare: (t) => snare.triggerAttackRelease('8n', t),
    hat: (t) => hat.triggerAttackRelease('C6', '32n', t),
    bass: (t) => bass.triggerAttackRelease('A1', '8n', t),
    keyA: (t) => keys.triggerAttackRelease('A3', '8n', t),
    keyC: (t) => keys.triggerAttackRelease('C4', '8n', t),
    keyE: (t) => keys.triggerAttackRelease('E4', '8n', t),
  }
  const all = [kick, snare, hat, bass, keys]
  return { triggers, dispose: () => all.forEach((i) => i.dispose()) }
}

export default function Pulso() {
  const [grid, setGrid] = useState(defaultGrid)
  const [playing, setPlaying] = useState(false)
  const [bpm, setBpm] = useState(112)
  const [step, setStep] = useState(-1)

  const gridRef = useRef(grid)
  gridRef.current = grid
  const audioRef = useRef(null) // { triggers, dispose, seq }

  useEffect(() => {
    Tone.getTransport().bpm.value = bpm
  }, [bpm])

  useEffect(() => {
    return () => {
      const t = Tone.getTransport()
      t.stop()
      t.cancel()
      audioRef.current?.seq.dispose()
      audioRef.current?.dispose()
      audioRef.current = null
    }
  }, [])

  const togglePlay = useCallback(async () => {
    if (playing) {
      Tone.getTransport().stop()
      setPlaying(false)
      setStep(-1)
      return
    }
    await Tone.start()
    if (!audioRef.current) {
      const { triggers, dispose } = buildInstruments()
      const seq = new Tone.Sequence(
        (time, i) => {
          ROWS.forEach((row, r) => {
            if (gridRef.current[r][i]) triggers[row.id](time)
          })
          Tone.getDraw().schedule(() => setStep(i), time)
        },
        [...Array(STEPS).keys()],
        '16n',
      ).start(0)
      audioRef.current = { triggers, dispose, seq }
    }
    Tone.getTransport().start()
    setPlaying(true)
  }, [playing])

  const toggleCell = (r, c) =>
    setGrid((g) => g.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)))

  return (
    <ToolShell tool={tool} full>
      <div className="toolbar" style={{ '--accent': tool.accent }}>
        <button type="button" className="btn btn--primary" onClick={togglePlay}>
          {playing ? '■ parar' : '▶ tocar'}
        </button>
        <label className="field">
          tempo {bpm}
          <input
            type="range"
            min="60"
            max="180"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo en BPM"
          />
        </label>
        <span className="toolbar__spacer" />
        <button type="button" className="btn" onClick={() => setGrid(defaultGrid())}>
          groove
        </button>
        <button type="button" className="btn" onClick={() => setGrid(emptyGrid())}>
          limpiar
        </button>
      </div>
      <div className="workarea pulso" style={{ '--accent': tool.accent }}>
        <div className="pulso__grid" role="grid" aria-label="Secuenciador de 16 pasos">
          {ROWS.map((row, r) => (
            <div key={row.id} className="pulso__row" role="row">
              <span className="pulso__label">{row.label}</span>
              {grid[r].map((on, c) => (
                <button
                  key={c}
                  type="button"
                  role="gridcell"
                  className={`pulso__cell${c % 4 === 0 ? ' pulso__cell--beat' : ''}${c === step ? ' pulso__cell--now' : ''}`}
                  style={{ '--row-color': row.color }}
                  aria-pressed={on}
                  aria-label={`${row.label}, paso ${c + 1}`}
                  onClick={() => toggleCell(r, c)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  )
}
