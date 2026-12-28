import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX, Sparkles, Heart as HeartIcon } from 'lucide-react'
import Heart from './Heart'

const wishes = [
  'Пусть в новом году у тебя будет как можно больше поводов улыбаться.',
  'Пусть сбывается то, о чём ты мечтаешь, а рядом всегда будут тепло и забота.',
  'Пусть каждый день приносит что-нибудь светлое, доброе и по-настоящему твоё.',
]

function makeSnow() {
  return Array.from({ length: 42 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 12, duration: 9 + Math.random() * 12, size: 2 + Math.random() * 4 }))
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [secret, setSecret] = useState(false)
  const [music, setMusic] = useState(false)
  const [burst, setBurst] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const timer = useRef<number | null>(null)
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
          timer.current = window.setTimeout(loop, 3840)
        }
        if (i === 0) timer.current = window.setTimeout(loop, 3840)
      })
    }
    await audio.current.resume()
    setMusic(true)
  }

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); void audio.current?.close() }, [])

  const openGift = () => {
    if (opened) return
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium')
    setBurst(true)
    setOpened(true)
    window.setTimeout(() => setBurst(false), 1500)
  }

  return <main className="page">
    <div className="aurora aurora-one" /><div className="aurora aurora-two" />
    {snow.current.map(f => <i key={f.id} className="snowflake" style={{ left: f.left + '%', animationDelay: f.delay + 's', animationDuration: f.duration + 's', width: f.size, height: f.size }} />)}
    <button className="sound-toggle" onClick={toggleMusic} aria-label="Музыка">{music ? <Volume2 /> : <VolumeX />}</button>
    <div className="topline"><Sparkles size={14} /> НОВОГОДНЕЕ ЧУДО <Sparkles size={14} /></div>
    <motion.header initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
      <p className="eyebrow">31 декабря · 2026</p>
      <h1>Для тебя,<br /><em>моё солнышко</em></h1>
      <p className="subtitle">У меня есть кое-что особенное для тебя…</p>
    </motion.header>
    <section className="gift-area">
      {!opened && <Heart onTap={openGift} />}
      <AnimatePresence>
        {burst && <motion.div className="burst" initial={{ opacity: 1, scale: .3 }} animate={{ opacity: 0, scale: 1.7 }} exit={{ opacity: 0 }}>{['🦋','💗','✨','🌸','💫','💕','🦋','⭐'].map((e,i)=><span key={i} style={{ transform: `rotate(${i*45}deg) translateY(-100px)` }}>{e}</span>)}</motion.div>}
      </AnimatePresence>
      <AnimatePresence>
        {opened && <motion.article className="letter" initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .8, ease: 'easeOut' }}>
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
    {!opened && <p className="bottom-hint">Твой маленький сюрприз ждёт ✧</p>}
    {opened && <p className="bottom-hint">С любовью, Никита · Новый год 2027 ✧</p>}
    <div className="wish-dots">{wishes.map((w,i)=><span key={i} title={w} />)}</div>
  </main>
}