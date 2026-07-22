let scores = []

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method === 'GET') {
    const sorted = [...scores].sort((a, b) => b.score - a.score).slice(0, 10)
    return res.status(200).json({ scores: sorted })
  }

  if (req.method === 'POST') {
    const { name, score } = req.body || {}
    if (!name || typeof score !== 'number' || score < 0) {
      return res.status(400).json({ error: 'invalid data' })
    }
    scores.push({ name, score })
    scores.sort((a, b) => b.score - a.score)
    if (scores.length > 100) scores = scores.slice(0, 100)
    return res.status(201).json({ status: 'ok' })
  }

  return res.status(405).json({ error: 'method not allowed' })
}
