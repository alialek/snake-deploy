import { useEffect, useState } from 'react'
import { Trophy, Medal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export default function Leaderboard({ refreshKey }) {
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/api/scores`)
      .then((r) => r.json())
      .then((data) => {
        setScores(data.scores || [])
        setLoading(false)
      })
      .catch(() => {
        setScores([])
        setLoading(false)
      })
  }, [refreshKey])

  const medals = [
    <Trophy className="h-4 w-4 text-yellow-500" />,
    <Medal className="h-4 w-4 text-slate-400" />,
    <Medal className="h-4 w-4 text-amber-700" />,
  ]

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        Таблица лидеров
      </h3>
      {loading ? (
        <p className="text-sm text-muted-foreground">Загрузка...</p>
      ) : scores.length === 0 ? (
        <p className="text-sm text-muted-foreground">Пока нет результатов</p>
      ) : (
        <div className="space-y-1">
          {scores.map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <span className="w-6 flex items-center justify-center">
                {i < 3 ? medals[i] : <span className="text-xs text-muted-foreground">{i + 1}</span>}
              </span>
              <span className="flex-1 text-sm font-medium truncate">{s.name}</span>
              <Badge variant={i === 0 ? 'default' : 'secondary'} className="text-xs">
                {s.score}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
