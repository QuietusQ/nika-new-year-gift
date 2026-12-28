import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX, Sparkles, Heart as HeartIcon } from 'lucide-react'
import Heart from './Heart'

const wishes = [
  'Пусть у тебя будет много-много поводов улыбаться — искренне, легко и от всего сердца.',
  'Пусть сбываются даже те мечты, о которых ты пока рассказываешь только самой себе.',
  'Желаю тебе спокойствия в непростые дни, уверенности в своих силах и ощущения, что всё обязательно получится.',
  'Пусть рядом будут люди, с которыми можно быть собой, смеяться до слёз и говорить о важном.',
  'Пусть каждый месяц принесёт что-нибудь хорошее: маленькие открытия, приятные сюрпризы и моменты, которые захочется сохранить.',
  'Желаю вдохновения, новых любимых занятий, красивых впечатлений и смелости идти к тому, чего ты действительно хочешь.',
  'Пусть в твоей жизни будет побольше уюта, нежности, тёплых объятий близких и дней, когда на душе спокойно.',
  'И пусть у нас с тобой впереди будет ещё очень много счастливых историй — больших и совсем маленьких. ❤️',
]

const loveWords = [
  'Я тебя люблю', 'I love you', 'Je t’aime', 'Te amo',
  'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Seni seviyorum',
  '愛してる', '사랑해', '我爱你', 'أحبك',
  'Σε αγαπώ', 'Kocham cię', 'Я тебе кохаю', 'Ik hou van jou',
  'я цябе кахаю', 'Mahal kita', 'אני אוהב אותך', 'Volim te',
  'Aš tave myliu', 'Jeg elsker dig', '愛してるよ', 'Te iubesc',
]

const galaxyDust = Array.from({ length: 76 }, (_, i) => {
  const angle = i * 2.399
  const radius = 15 + (i % 19) * 4.5
  return { id: i, left: 50 + Math.cos(angle) * radius / 2.7, top: 50 + Math.sin(angle) * radius / 4.3, delay: (i % 13) * 0.17, size: i % 7 === 0 ? 2.8 : 1 + (i % 3) * 0.55 }
})

function makeSnow() {
  return Array.from({ length: 42 }, (_, i) => ({ id: i, left: Math.random() * 100, delay: Math.random() * 12, duration: 9 + Math.random() * 12, size: 2 + Math.random() * 4 }))
}

export default function App() {
  const [phase, setPhase] = useState<'idle' | 'burst' | 'galaxy' | 'ready' | 'letter'>('idle')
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
      master.gain.value = 0.22
      master.connect(ctx.destination)

      // Original, gentle music-box / warm piano-like ambient loop.
      // Four soft chords with a delicate arpeggio; no external track required.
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
        chord.slice(0, 3).forEach((note, i) => playTone(note / 2, start, 4.55, 0.026, 'sine', 1.1 + i * 0.12))
        chord.forEach((note, i) => playTone(note, start + 0.12 + i * 0.22, 3.9, 0.018, 'sine', 0.22))
        const melody = [chord[3], chord[2], chord[1], chord[2], chord[3], chord[1]]
        melody.forEach((note, i) => playTone(note * (i === 4 ? 2 : 1), start + 0.45 + i * 0.68, 1.35, 0.025, 'triangle', 0.035))
        bar += 1
      }
      playBar()
      timer.current.push(window.setInterval(playBar, 4800))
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
    timer.current.push(window.setTimeout(() => setPhase('galaxy'), 1500))
    timer.current.push(window.setTimeout(() => setPhase('ready'), 9900))
  }

  const turnPage = () => {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light')
    setPhase('letter')
  }

  return <main className="page">
    <div className="aurora aurora-one" /><div className="aurora aurora-two" />
    {snow.current.map(f => <i key={f.id} className="snowflake" style={{ left: f.left + '%', animationDelay: f.delay + 's', animationDuration: f.duration + 's', width: f.size, height: f.size }} />)}
    <button className="sound-toggle" onClick={toggleMusic} aria-label="Музыка">{music ? <Volume2 /> : <VolumeX />}</button>
    <div className="topline"><Sparkles size={14} /> НОВОГОДНЕЕ ЧУДО <Sparkles size={14} /></div>
    <motion.header initial={{ opacity: 0, y: -18 }} animate={{ opacity: phase === 'idle' ? 1 : 0.35, y: 0 }} transition={{ duration: 1 }}>
      <p className="eyebrow">31 декабря · 2026</p>
      <h1>Для тебя,<br /><em>моё солнышко</em></h1>
      <p className="subtitle">{phase === 'idle' ? 'У меня есть кое-что особенное для тебя…' : 'Сотни чувств в трёх маленьких столбцах — и все они о тебе.'}</p>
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
          <p>Моя Ника, с Новым годом! Я очень хочу, чтобы этот год был к тебе добрым, светлым и щедрым на счастливые моменты. Чтобы ты чаще улыбалась, чувствовала себя любимой и никогда не сомневалась в том, сколько всего прекрасного есть впереди.</p>
          <p>Пусть сбываются твои мечты — и большие, и те маленькие желания, которые делают обычный день чуточку лучше. Желаю тебе вдохновения, интересных открытий, приятных неожиданностей и сил на всё, что для тебя важно.</p>
          <p>Пусть рядом всегда будут люди, с которыми тепло и спокойно. Пусть в сложные дни находится поддержка, в тревожные — уверенность, а в самые обычные вечера — что-нибудь уютное и радостное.</p>
          <p>Желаю тебе много поводов гордиться собой, смелости пробовать новое, удачи в важных делах, лёгкости в учёбе и времени на то, что заставляет твоё сердце радоваться. Пусть этот год подарит тебе красивые воспоминания, добрые встречи и моменты, которые захочется пережить ещё раз.</p>
          <p>И отдельно я желаю нам с тобой побольше совместных приключений, искренних разговоров, смешных историй, нежности и простых счастливых дней. Мне хочется, чтобы впереди у нас было много-много такого.</p>
          <p>Я очень дорожу тобой. Спасибо за твою нежность, за твой характер, за наши моменты и даже за маленькие глупости, над которыми мы смеёмся. Ты делаешь мою жизнь теплее просто тем, что ты в ней есть.</p>
          <div className="wish-list">
            <p className="wish-list-title">Пусть в новом году у тебя будет…</p>
            {wishes.map((wish, i) => <p className="wish-item" key={i}><span>✧</span>{wish}</p>)}
          </div>
          <p className="love-line">Я очень-очень сильно тебя люблю, Ника. ❤️</p>
          <p className="signature">Твой Никита <span>♡</span></p>
          <button className="secret-button" onClick={() => setSecret(v => !v)}>{secret ? 'Спрятать секретное послание' : 'У тебя есть ещё одно послание…'} <span>✦</span></button>
          <AnimatePresence>{secret && <motion.div className="secret-note" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><p>Если бы мне предложили загадать одно желание на весь новый год, я бы загадал, чтобы у нас впереди было как можно больше счастливых моментов вместе. Не только в праздники — в самых обычных днях тоже.</p><strong>Ты моё любимое новогоднее чудо. ❤️</strong></motion.div>}</AnimatePresence>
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
