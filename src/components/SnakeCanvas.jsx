import { useRef, useEffect, useState, useCallback } from 'react'

const CELL = 20
const COLS = 20
const ROWS = 20
const W = COLS * CELL
const H = ROWS * CELL
const INITIAL_SPEED = 150
const SPEED_STEP = 3
const MIN_SPEED = 60

const DIR = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
}

const OPPOSITE = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' }

function randomFood(snake) {
  let pos
  do {
    pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y))
  return pos
}

export default function SnakeCanvas({ onGameOver, isPaused }) {
  const canvasRef = useRef(null)
  const [score, setScore] = useState(0)
  const dirRef = useRef('RIGHT')
  const nextDirRef = useRef('RIGHT')
  const snakeRef = useRef([{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }])
  const foodRef = useRef(randomFood(snakeRef.current))
  const speedRef = useRef(INITIAL_SPEED)
  const lastTickRef = useRef(0)
  const animFrameRef = useRef(null)
  const [gameOver, setGameOver] = useState(false)
  const gameOverRef = useRef(false)
  const pausedRef = useRef(isPaused)

  useEffect(() => {
    pausedRef.current = isPaused
  }, [isPaused])

  const resetGame = useCallback(() => {
    snakeRef.current = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]
    dirRef.current = 'RIGHT'
    nextDirRef.current = 'RIGHT'
    foodRef.current = randomFood(snakeRef.current)
    speedRef.current = INITIAL_SPEED
    setScore(0)
    setGameOver(false)
    gameOverRef.current = false
    lastTickRef.current = 0
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      const key = e.key
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault()
      }
      let newDir = null
      if (key === 'ArrowUp' || key === 'w') newDir = 'UP'
      if (key === 'ArrowDown' || key === 's') newDir = 'DOWN'
      if (key === 'ArrowLeft' || key === 'a') newDir = 'LEFT'
      if (key === 'ArrowRight' || key === 'd') newDir = 'RIGHT'
      if (newDir && newDir !== OPPOSITE[dirRef.current]) {
        nextDirRef.current = newDir
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const draw = (timestamp) => {
      if (gameOverRef.current) return

      if (!pausedRef.current && timestamp - lastTickRef.current >= speedRef.current) {
        lastTickRef.current = timestamp
        dirRef.current = nextDirRef.current
        const dir = DIR[dirRef.current]
        const snake = snakeRef.current
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }

        if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
          gameOverRef.current = true
          setGameOver(true)
          onGameOver(score)
          return
        }
        if (snake.some((s) => s.x === head.x && s.y === head.y)) {
          gameOverRef.current = true
          setGameOver(true)
          onGameOver(score)
          return
        }

        snake.unshift(head)

        const food = foodRef.current
        if (head.x === food.x && head.y === food.y) {
          const newScore = score + 10
          setScore(newScore)
          foodRef.current = randomFood(snake)
          if (speedRef.current > MIN_SPEED) {
            speedRef.current -= SPEED_STEP
          }
        } else {
          snake.pop()
        }
      }

      // draw
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, W, H)

      // grid
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 0.5
      for (let x = 0; x <= W; x += CELL) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, H)
        ctx.stroke()
      }
      for (let y = 0; y <= H; y += CELL) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(W, y)
        ctx.stroke()
      }

      // food
      const food = foodRef.current
      ctx.fillStyle = '#ef4444'
      ctx.shadowColor = '#ef4444'
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      // snake
      const snake = snakeRef.current
      snake.forEach((seg, i) => {
        const ratio = 1 - i / snake.length
        const g = Math.floor(180 + 75 * ratio)
        ctx.fillStyle = i === 0 ? '#4ade80' : `rgb(34, ${g}, 80)`
        if (i === 0) {
          ctx.shadowColor = '#4ade80'
          ctx.shadowBlur = 6
        }
        const pad = i === 0 ? 1 : 2
        ctx.beginPath()
        ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 4)
        ctx.fill()
        ctx.shadowBlur = 0
      })

      animFrameRef.current = requestAnimationFrame(draw)
    }

    animFrameRef.current = requestAnimationFrame(draw)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [score, onGameOver])

  useEffect(() => {
    if (gameOver) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [gameOver])

  useEffect(() => {
    resetGame()
  }, [resetGame])

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="rounded-lg border border-border"
        tabIndex={0}
      />
      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg">
          <div className="text-center space-y-2">
            <p className="text-2xl font-bold text-white">Игра окончена!</p>
            <p className="text-lg text-slate-300">Счёт: {score}</p>
          </div>
        </div>
      )}
      {isPaused && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
          <p className="text-xl font-bold text-white">Пауза</p>
        </div>
      )}
    </div>
  )
}
