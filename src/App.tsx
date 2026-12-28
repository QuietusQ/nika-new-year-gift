import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX, Sparkles, Heart as HeartIcon } from 'lucide-react'
import Heart from './Heart'

const wishes = [
  'Пусть в новом году у тебя будет как можно больше поводов улыбаться.',
  'Пусть сбывается то, о чём ты мечтаешь, а рядом всегда будут тепло и забота.',
  'Пусть каждый день приносит что-нибудь светлое, доброе и по-настоящему твоё.',
]

const loveWords = [
  'Я тебя люблю', 'I love you', 'Je t’aime', 'Te amo',
  'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Seni seviyorum',
  '愛してる', '사랑해', '我爱你', 'أحبك',
  'Σε αγαπώ', 'Kocham cię', 'Я тебе кохаю', 'Ik hou van jou',
  'я цябе кахаю', 'Mahal kita', 'אני אוהב אותך', 'Volim te',
]

function makeSnow() {
  return Array.from({ length: 42 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 12, duration: 9 + Math.random() * 12, size: 2 + Math.random() * 4 }))
}

export default function App() {
  const [phase, setPhase] = useState<'idle' | 'burst' | 'galaxy' | 'letter'>('idle')
  const [secret, setSecret] = useState(false)
  const [music, setMusic] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const timer = useRef<number[]>([])
  const snow = useRef(makeSnow())

  const toggleMusic = async () => {
    if (music) {
      await audio.current?.suspend()
      setMusic(false)
      return
    }
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    if (!audio.current) {
      const ctx = new AudioCtx()
      audio.current = ctx
      const master = ctx.createGain()
      master.gain.value = 0.035
      master.connect(ctx.destination)
      const notes = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23]
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.value = 0
        osc.connect(gain); gain.connect(master)
        osc.start()
        const start = ctx.currentTime + i * 0.48
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.65, start + 0.08)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.43)
        const loop = () => {
          const t = ctx.currentTime
          gain.gain.cancelScheduledValues(t)
          gain.gain.setValueAtTime(0, t)
          gain.gain.linearRampToValueAtTime(0.65, t + 0.08)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.43)
          timer.current.push(window.setTimeout(loop, 3840))
        }
        if (i === 0) timer.current.push(window.setTimeout(loop, 3840))
      })
    }
    await audio.current.resume()
    setMusic(true)
  }

  useEffect(() => () => {
    timer.current.forEach(clearTimeout)
    void audio.current?.close()
  }, [])

  const openGift = () => {
    if (phase !== 'idle') return
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('heavy')
    setPhase('burst')
    timer.current.push(window.setTimeout(() => setPhase('galaxy'), 1900))
    timer.current.push(window.setTimeout(() => setPhase('letter'), 6900))
  }

  return <main className="page">
    <div className="aurora aurora-one" /><div className="aurora aurora-two" />
    {snow.current.map(f => <i key={f.id} className="snowflake" style={{ left: f.left + '%', animationDelay: f.delay + 's', animationDuration: f.duration + 's', width: f.size, height: f.size }} />)}
    <button className="sound-toggle" onClick={toggleMusic} aria-label="Музыка">{music ? <Volume2 /> : <VolumeX />}</button>
    <div className="topline"><Sparkles size={14} /> НОВОГОДНЕЕ ЧУДО <Sparkles size={14} /></div>
    <motion.header initial={{ opacity: 0, y: -18 }} animate={{ opacity: phase === 'idle' ? 1 : 0.35, y: 0 }} transition={{ duration: 1 }}>
      <p className="eyebrow">31 декабря · 2026</p>
      <h1>Для тебя,<br /><em>моё солнышко</em></h1>
      <p className="subtitle">У меня есть кое-что особенное для тебя…</p>
    </motion.header>
    <section className={`gift-area ${phase !== 'idle' && phase !== 'letter' ? 'gift-area-show' : ''}`}>
      {phase === 'idle' && <Heart onTap={openGift} />}
      <AnimatePresence>
        {(phase === 'burst' || phase === 'galaxy') && <motion.div className={`love-explosion ${phase === 'galaxy' ? 'is-galaxy' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-hidden="true">
          <motion.div className="shockwave shockwave-one" initial={{ scale: 0.08, opacity: 0.95 }} animate={{ scale: 4.8, opacity: 0 }} transition={{ duration: 1.8, ease: 'easeOut' }} />
          <motion.div className="shockwave shockwave-two" initial={{ scale: 0.08, opacity: 0.8 }} animate={{ scale: 3.8, opacity: 0 }} transition={{ duration: 2.2, delay: 0.18, ease: 'easeOut' }} />
          <div className="galaxy-glow" />
          <div className="galaxy-ring ring-one" /><div className="galaxy-ring ring-two" /><div className="galaxy-ring ring-three" />
          <div className="galaxy-center"><HeartIcon fill="currentColor" /></div>
          {loveWords.map((word, i) => {
            const angle = i * 2.399
            const blastRadius = 150 + (i % 4) * 28
            const spiralRadius = 24 + i * 6.1
            const endX = Math.cos(angle) * spiralRadius
            const endY = Math.sin(angle) * spiralRadius * 0.62
            return <motion.span
              key={word}
              className="love-word"
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.35, rotate: 0 }}
              animate={{
                x: [0, Math.cos(angle) * blastRadius, endX],
                y: [0, Math.sin(angle) * blastRadius, endY],
                opacity: [0, 1, 1],
                scale: [0.35, 1.12, 0.82],
                rotate: [0, (i % 2 ? 1 : -1) * 24, i * 13],
              }}
              transition={{ duration: 6.55, times: [0, 0.27, 1], ease: ['easeOut', 'easeInOut'], delay: i * 0.018 }}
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
          <p>Моя Ника, я хочу, чтобы в новом году у тебя было как можно больше поводов улыбаться. Пусть сбывается то, о чём ты мечтаешь, рядом будут хорошие люди, а каждый день приносит что-нибудь светлое и приятное.</p>
          <p>Я очень дорожу тобой. Спасибо за твою нежность, за твой характер, за наши моменты и даже за маленькие глупости, над которыми мы смеёмся. Ты делаешь мою жизнь теплее просто тем, что ты в ней есть.</p>
          <p>Я желаю тебе счастья, спокойствия, вдохновения, исполнения желаний и бесконечно много уютных моментов. А ещё хочу, чтобы ты никогда не забывала, насколько ты для меня важна.</p>
          <p className="love-line">Я очень-очень сильно тебя люблю, Ника. ❤️</p>
          <p className="signature">Твой Никита <span>♡</span></p>
          <button className="secret-button" onClick={() => setSecret(v => !v)}>{secret ? 'Спрятать секретное послание' : 'У тебя есть ещё одно послание…'} <span>✦</span></button>
          <AnimatePresence>{secret && <motion.div className="secret-note" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><p>Если бы мне предложили загадать одно желание на весь новый год, я бы загадал, чтобы у нас впереди было как можно больше счастливых моментов вместе. Не только в праздники — в самых обычных днях тоже.</p><strong>Ты моё любимое новогоднее чудо. ❤️</strong></motion.div>}</AnimatePresence>
        </motion.article>}
      </AnimatePresence>
    </section>
    {phase === 'idle' && <p className="bottom-hint">Твой маленький сюрприз ждёт ✧</p>}
    {phase === 'letter' && <p className="bottom-hint">С любовью, Никита · Новый год 2027 ✧</p>}
    <div className="wish-dots">{wishes.map((w,i)=><span key={i} title={w} />)}</div>
  </main>
}
