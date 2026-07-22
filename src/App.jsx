import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Gamepad2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import SnakeCanvas from '@/components/SnakeCanvas'
import Leaderboard from '@/components/Leaderboard'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [finalScore, setFinalScore] = useState(null)
  const [playerName, setPlayerName] = useState('')
  const [saved, setSaved] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastScore, setLastScore] = useState(0)

  const startGame = () => {
    setIsPlaying(true)
    setIsPaused(false)
    setFinalScore(null)
    setSaved(false)
    setPlayerName('')
  }

  const handleGameOver = useCallback((score) => {
    setFinalScore(score)
    setLastScore(score)
    setIsPlaying(false)
    setIsPaused(false)
  }, [])

  const saveScore = async () => {
    if (!playerName.trim()) return
    try {
      await fetch(`${API_URL}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playerName.trim(), score: finalScore }),
      })
      setSaved(true)
      setRefreshKey((k) => k + 1)
    } catch {
      alert('Не удалось сохранить результат')
    }
  }

  const handleKey = (e) => {
    if (e.key === ' ' && isPlaying) {
      e.preventDefault()
      setIsPaused((p) => !p)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-start justify-center p-4 sm:p-8" onKeyDown={handleKey} tabIndex={0}>
      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-1"
        >
          <h1 className="text-3xl font-bold text-white flex items-center justify-center gap-2">
            <Gamepad2 className="h-8 w-8 text-green-400" />
            Змейка
          </h1>
          <p className="text-sm text-slate-400">Управление: WASD или стрелки · Пауза: пробел</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Game */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2"
          >
            <Card className="bg-slate-900/80 border-slate-800 overflow-hidden">
              <CardContent className="p-4">
                {isPlaying ? (
                  <SnakeCanvas onGameOver={handleGameOver} isPaused={isPaused} />
                ) : (
                  <div className="flex items-center justify-center" style={{ width: 400, height: 400 }}>
                    <AnimatePresence mode="wait">
                      {finalScore !== null ? (
                        <motion.div
                          key="result"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center space-y-4"
                        >
                          <div>
                            <p className="text-xl font-bold text-white">Игра окончена!</p>
                            <p className="text-4xl font-bold text-green-400 mt-2">{finalScore}</p>
                            <p className="text-sm text-slate-400 mt-1">очков</p>
                          </div>
                          {!saved ? (
                            <div className="space-y-2">
                              <Input
                                placeholder="Ваше имя"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && saveScore()}
                                className="bg-slate-800 border-slate-700 text-white text-center max-w-[200px] mx-auto"
                              />
                              <div className="flex gap-2 justify-center">
                                <Button size="sm" onClick={saveScore} disabled={!playerName.trim()}>
                                  Сохранить
                                </Button>
                                <Button size="sm" variant="outline" onClick={startGame}>
                                  Заново
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Badge variant="secondary" className="text-green-400">Сохранено!</Badge>
                              <div>
                                <Button size="sm" onClick={startGame}>
                                  <RotateCcw className="h-4 w-4 mr-1" />
                                  Заново
                                </Button>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="start"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center space-y-4"
                        >
                          <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                            <Gamepad2 className="h-8 w-8 text-green-400" />
                          </div>
                          <div>
                            <p className="text-lg font-semibold text-white">Готовы играть?</p>
                            <p className="text-sm text-slate-400">Нажмите чтобы начать</p>
                          </div>
                          <Button onClick={startGame} className="bg-green-600 hover:bg-green-700">
                            <Play className="h-4 w-4 mr-1" />
                            Начать игру
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
              {isPlaying && (
                <div className="px-4 pb-4 flex items-center justify-between">
                  <Badge variant="outline" className="text-green-400 border-green-500/30">
                    Пауза: пробел
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsPaused((p) => !p)}
                    className="text-slate-400 hover:text-white"
                  >
                    {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </Button>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <Card className="bg-slate-900/80 border-slate-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Статистика</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Последний счёт</span>
                  <span className="font-bold text-white">{lastScore}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Рекорд</span>
                  <span className="font-bold text-green-400">{lastScore}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/80 border-slate-800">
              <CardContent className="p-4">
                <Leaderboard refreshKey={refreshKey} />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
