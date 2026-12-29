import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX, Sparkles, Heart as HeartIcon } from 'lucide-react'
import Heart from './Heart'

const wishes = [
  'Пусть новый год будет добрым к тебе, а поводов улыбаться станет ещё больше.',
  'Пусть сбываются твои мечты, даже самые тихие и сокровенные.',
  'Желаю тебе спокойствия, уверенности в себе и людей, рядом с которыми тепло.',
  'Пусть впереди будет много вдохновения, приятных сюрпризов и красивых воспоминаний.',
  'И пусть у нас с тобой будет ещё больше нежных, смешных и счастливых моментов. ❤️',
]

const loveWords = [
  'Я тебя люблю', 'I love you', 'Je t’aime', 'Te amo',
  'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Seni seviyorum',
  '愛してる', '사랑해', '我爱你', 'أحبك',
  'Σε αγαπώ', 'Kocham cię', 'Я тебе кохаю', 'Ik hou van jou',
  'я цябе кахаю', 'Mahal kita', 'אני אוהב אותך', 'Volim te',
  'Aš tave myliu', 'Jeg elsker dig', '愛してるよ', 'Te iubesc',
]

function makeSnow() {
  return Array.from({ length: 42 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 12, duration: 9 + Math.random() * 12, size: 2 + Math.random() * 4 }))
}

function makeFallingWords() {
  return Array.from({ length: 34 }, (_, i) => ({
    id: i,
    word: loveWords[(i * 5 + 2) % loveWords.length],
    left: 3 + Math.random() * 94,
    delay: Math.random() * 14,
    duration: 10 + Math.random() * 8,
    size: 12 + Math.random() * 8,
    drift: -14 + Math.random() * 28,
  }))
}

export default function App() {
  const [phase, setPhase] = useState<'idle' | 'burst' | 'galaxy' | 'ready' | 'letter'>('idle')
  const [soundIntro, setSoundIntro] = useState(true)
  const [secret, setSecret] = useState(false)
  const [music, setMusic] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const timer = useRef<number[]>([])
  const musicLoop = useRef<number | null>(null)
  const snow = useRef(makeSnow())
  const fallingWords = useRef(makeFallingWords())

  const ensureAudio = () => {
    if (audio.current) return audio.current
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    const ctx = new AudioCtx()
    audio.current = ctx
    const master = ctx.createGain()
    master.gain.value = 0.46
    master.connect(ctx.destination)

    const progression = [
      [261.63, 329.63, 392.00, 523.25],
      [220.00, 261.63, 329.63, 440.00],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00],
    ]
    const playTone = (frequency: number, start: number, duration: number, volume: number, type: OscillatorType, attack = 0.55) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(volume, start + attack)
      gain.gain.setValueAtTime(volume, start + Math.max(attack + 0.05, duration - 0.5))
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      osc.connect(gain)
      gain.connect(master)
      osc.start(start)
      osc.stop(start + duration + 0.05)
    }
    let bar = 0
    const playBar = () => {
      const start = ctx.currentTime + 0.08
      const chord = progression[bar % progression.length]
      chord.slice(0, 3).forEach((note, i) => playTone(note / 2, start, 4.55, 0.034, 'sine', 1.25 + i * 0.12))
      chord.forEach((note, i) => playTone(note, start + 0.12 + i * 0.22, 3.9, 0.028, 'sine', 0.3))
      const melody = [chord[3], chord[2], chord[1], chord[2], chord[3], chord[1]]
      melody.forEach((note, i) => playTone(note * (i === 4 ? 2 : 1), start + 0.45 + i * 0.68, 1.65, 0.032, 'sine', 0.06))
      bar += 1
    }
    ;(ctx as AudioContext & { __playBar?: () => void }).__playBar = playBar
    return ctx
  }

  const startMusic = () => {
    const ctx = ensureAudio()
    if (!ctx) {
      setMusic(false)
      return
    }

    // iOS Telegram WKWebView can be strict about the user-gesture window.
    // Request resume AND schedule the first notes synchronously in the tap handler.
    const playBar = (ctx as AudioContext & { __playBar?: () => void }).__playBar
    const shouldStartLoop = musicLoop.current === null
    const resumeRequest = ctx.state === 'running' ? Promise.resolve() : ctx.resume()

    if (shouldStartLoop) playBar?.()

    void resumeRequest.then(() => {
      if (ctx.state !== 'running') {
        setMusic(false)
        return
      }
      if (musicLoop.current === null) {
        musicLoop.current = window.setInterval(() => {
          if (ctx.state === 'running') playBar?.()
        }, 5600)
      }
      setMusic(true)
    }).catch(error => {
      console.warn('Audio could not start:', error)
      setMusic(false)
    })
  }

  const toggleMusic = async () => {
    if (music) {
      await audio.current?.suspend()
      setMusic(false)
    } else {
      await startMusic()
    }
  }

  const playSfx = (kind: 'burst' | 'gather' | 'flip') => {
    const ctx = audio.current
    if (!ctx) return
    const now = ctx.currentTime
    const tone = (frequency: number, delay: number, duration: number, volume: number, type: OscillatorType, endFrequency?: number) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(frequency, now + delay)
      if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, now + delay + duration)
      gain.gain.setValueAtTime(0.0001, now + delay)
      gain.gain.exponentialRampToValueAtTime(volume, now + delay + Math.min(0.035, duration / 3))
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + delay)
      osc.stop(now + delay + duration + 0.02)
    }

    if (kind === 'burst') {
      tone(180, 0, 0.42, 0.12, 'sine', 48)
      tone(520, 0.015, 0.65, 0.045, 'triangle', 120)
      ;[880, 1174.66, 1567.98].forEach((n, i) => tone(n, 0.12 + i * 0.075, 0.8, 0.025, 'sine'))
    } else if (kind === 'gather') {
      ;[659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((n, i) => tone(n, i * 0.105, 0.72, 0.022, 'sine'))
    } else {
      tone(587.33, 0, 0.22, 0.035, 'sine')
      tone(880, 0.075, 0.3, 0.025, 'sine')
    }
  }

  useEffect(() => () => {
    timer.current.forEach(clearTimeout)
    if (musicLoop.current !== null) window.clearInterval(musicLoop.current)
    void audio.current?.close()
  }, [])

  const openGift = () => {
    if (phase !== 'idle') return
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('heavy')
    // Browsers allow audio after the first deliberate tap: start the music with the heart.
    void startMusic()
    window.setTimeout(() => playSfx('burst'), 80)
    setPhase('burst')
    timer.current.push(window.setTimeout(() => {
      setPhase('galaxy')
      playSfx('gather')
    }, 1500))
    timer.current.push(window.setTimeout(() => setPhase('ready'), 9900))
  }

  const turnPage = () => {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light')
    playSfx('flip')
    setPhase('letter')
  }

  return <main className="page">
    <div className="aurora aurora-one" /><div className="aurora aurora-two" />
    <div className="falling-love-layer" aria-hidden="true">
      {fallingWords.current.map(f => <span key={f.id} className="falling-love-word" style={{ left: f.left + '%', animationDelay: f.delay + 's', animationDuration: f.duration + 's', fontSize: f.size + 'px', '--word-drift': f.drift + 'px' } as React.CSSProperties}>{f.word}</span>)}
    </div>
    {snow.current.map(f => <i key={f.id} className="snowflake" style={{ left: f.left + '%', animationDelay: f.delay + 's', animationDuration: f.duration + 's', width: f.size, height: f.size }} />)}
    {!soundIntro && <button className="sound-toggle" onClick={toggleMusic} aria-label="Музыка">{music ? <Volume2 /> : <VolumeX />}</button>}
    <AnimatePresence>
      {soundIntro && <motion.div className="sound-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.65 }}>
        <motion.div className="sound-intro-card" initial={{ opacity: 0, y: 22, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, delay: 0.12 }}>
          <div className="sound-intro-heart">♡</div>
          <p className="sound-intro-kicker">ОДНА МАЛЕНЬКАЯ ПРОСЬБА</p>
          <h2>Отключи бесшумный режим,<br /><em>моя любовь</em></h2>
          <p className="sound-intro-copy">Я приготовил для тебя не только красивые слова, но и маленькую мелодию. Включи звук на телефоне, чтобы ничего не пропустить.</p>
          <button className="sound-intro-button" onClick={() => setSoundIntro(false)}>Я отключила ♡</button>
          <p className="sound-intro-footnote">А теперь - твой маленький сюрприз ✧</p>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
    <div className="topline"><Sparkles size={14} /> НОВОГОДНЕЕ ЧУДО <Sparkles size={14} /></div>
    <motion.header initial={{ opacity: 0, y: -18 }} animate={{ opacity: phase === 'idle' ? 1 : 0.92, y: 0 }} transition={{ duration: 1 }}>
      <p className="eyebrow">31 декабря · 2026</p>
      <h1>Для тебя,<br /><em>моё солнышко</em></h1>
      <p className="subtitle">{phase === 'idle' ? 'У меня есть кое-что особенное для тебя…' : 'Сотни чувств в трёх маленьких столбцах - и все они о тебе.'}</p>
    </motion.header>
    <section className={`gift-area ${phase !== 'idle' && phase !== 'letter' ? 'gift-area-show' : ''} ${phase === 'letter' ? 'gift-area-letter' : ''}`}>
      {phase === 'idle' && <Heart onTap={openGift} />}
      <AnimatePresence>
        {(phase === 'burst' || phase === 'galaxy' || phase === 'ready') && <motion.div className={`love-explosion ${phase !== 'burst' ? 'is-galaxy' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-hidden="true">
          <motion.div className="shockwave shockwave-one" initial={{ scale: 0.08, opacity: 0.95 }} animate={{ scale: 4.8, opacity: 0 }} transition={{ duration: 1.8, ease: 'easeOut' }} />
          <motion.div className="shockwave shockwave-two" initial={{ scale: 0.08, opacity: 0.8 }} animate={{ scale: 3.8, opacity: 0 }} transition={{ duration: 2.2, delay: 0.18, ease: 'easeOut' }} />
          <div className="columns-glow"><i /><i /><i /></div>
          {loveWords.map((word, i) => {
            const column = Math.floor(i / 8)
            const row = i % 8
            const columnX = (column - 1) * 112
            const rowY = (row - 3.5) * 31
            const blastAngle = i * 2.399 + 0.3
            const blastRadius = 155 + (i % 4) * 25
            return <motion.span
              key={word}
              className={`love-word love-column-${column}`}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.28, rotate: 0 }}
              animate={{
                x: [0, Math.cos(blastAngle) * blastRadius, columnX],
                y: [0, Math.sin(blastAngle) * blastRadius * 0.72, rowY],
                opacity: [0, 1, 1],
                scale: [0.28, 1.14, 1],
                rotate: [0, (i % 2 ? 1 : -1) * 24, 0],
              }}
              transition={{ duration: 8.4, times: [0, 0.17, 1], ease: ['easeOut', 'easeInOut'], delay: i * 0.018 }}
              style={{ zIndex: 5 + (i % 3) }}
            >{word}</motion.span>
          })}
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>
        {phase === 'letter' && <motion.article className="letter" initial={{ opacity: 0, y: 35, scale: .88, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1.15, ease: 'easeOut' }}>
          <div className="letter-icon"><HeartIcon fill="currentColor" /></div>
          <p className="letter-kicker">МОЕЙ ЛЮБИМОЙ НИКЕ</p>
          <h2>С Новым годом,<br /><em>любимая!</em></h2>
          <p>Моя Ника, с Новым годом! Пусть этот год будет к тебе добрым, светлым и полным счастливых моментов. Улыбайся чаще, верь в себя и никогда не забывай, сколько прекрасного ждёт тебя впереди.</p>
          <p>Пусть сбываются твои мечты, рядом будут близкие люди, а в каждом месяце найдётся место для вдохновения, приятных сюрпризов и новых воспоминаний.</p>
          <p>Я желаю тебе спокойствия в трудные дни, уверенности в своих силах, лёгкости в учёбе и побольше поводов гордиться собой. И очень хочу, чтобы у нас с тобой впереди было много приключений, искренних разговоров, смеха и нежных, счастливых дней.</p>
          <p>Я очень дорожу тобой. Спасибо за наши моменты, за твою нежность и за то тепло, которое ты приносишь в мою жизнь. Я счастлив, что ты у меня есть.</p>
          <div className="wish-list">
            <p className="wish-list-title">Пусть в новом году у тебя будет…</p>
            {wishes.map((wish, i) => <p className="wish-item" key={i}><span>✧</span>{wish}</p>)}
          </div>
          <p className="love-line">Я очень-очень сильно тебя люблю, Ника. ❤️</p>
          <p className="signature">Твой Никита <span>♡</span></p>
          <button className="secret-button" onClick={() => setSecret(v => !v)}>{secret ? 'Спрятать секретное послание' : 'У тебя есть ещё одно послание…'} <span>✦</span></button>
          <AnimatePresence>{secret && <motion.div className="secret-note" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><p>Если бы мне предложили загадать одно желание на весь новый год, я бы загадал, чтобы у нас впереди было как можно больше счастливых моментов вместе. Не только в праздники - в самых обычных днях тоже.</p><strong>Ты моё любимое новогоднее чудо. ❤️</strong></motion.div>}</AnimatePresence>
          <div className="handmade-note">
            <span className="handmade-hearts">♡ ✧ ♡</span>
            <p>Всё сделано с любовью и своими руками - от музыки до каждого пожелания.</p>
            <span className="handmade-smiles">Для тебя, моя Ника. 💗🥹✨</span>
          </div>
        </motion.article>}
      </AnimatePresence>
    </section>
    <AnimatePresence>
      {phase === 'ready' && <motion.button className="turn-page" onClick={turnPage} initial={{ opacity: 0, y: 18, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 1.1 }}>Перелистнуть дальше <span>♡</span></motion.button>}
    </AnimatePresence>
    {phase === 'idle' && <p className="bottom-hint">Твой маленький сюрприз ждёт ✧</p>}
    {phase === 'ready' && <p className="bottom-hint">Три столбца. Двадцать четыре признания. И одно большое чувство. ✧</p>}
    {phase === 'letter' && <p className="bottom-hint">С любовью, Никита · Новый год 2027 ✧</p>}
    <div className="wish-dots">{wishes.map((w,i)=><span key={i} title={w} />)}</div>
  </main>
}
