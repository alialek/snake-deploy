package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"sort"
	"sync"
)

type Score struct {
	Name  string `json:"name"`
	Score int    `json:"score"`
}

type ScoresResponse struct {
	Scores []Score `json:"scores"`
}

type ScoreRequest struct {
	Name  string `json:"name"`
	Score int    `json:"score"`
}

var (
	scores []Score
	mu     sync.RWMutex
	file   = "scores.json"
)

func loadScores() {
	data, err := os.ReadFile(file)
	if err != nil {
		return
	}
	json.Unmarshal(data, &scores)
}

func saveScores() {
	data, _ := json.MarshalIndent(scores, "", "  ")
	os.WriteFile(file, data, 0644)
}

func getCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next(w, r)
	}
}

func handleGetScores(w http.ResponseWriter, r *http.Request) {
	mu.RLock()
	defer mu.RUnlock()

	sorted := make([]Score, len(scores))
	copy(sorted, scores)
	sort.Slice(sorted, func(i, j int) bool {
		return sorted[i].Score > sorted[j].Score
	})
	if len(sorted) > 10 {
		sorted = sorted[:10]
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(ScoresResponse{Scores: sorted})
}

func handlePostScore(w http.ResponseWriter, r *http.Request) {
	var req ScoreRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	if req.Name == "" || req.Score < 0 {
		http.Error(w, "invalid data", http.StatusBadRequest)
		return
	}

	mu.Lock()
	scores = append(scores, Score{Name: req.Name, Score: req.Score})
	sort.Slice(scores, func(i, j int) bool {
		return scores[i].Score > scores[j].Score
	})
	if len(scores) > 100 {
		scores = scores[:100]
	}
	saveScores()
	mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}

func main() {
	loadScores()

	fs := http.FileServer(http.Dir("./dist"))

	http.HandleFunc("/api/scores", getCORS(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case "GET":
			handleGetScores(w, r)
		case "POST":
			handlePostScore(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	}))

	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			if _, err := os.Stat("./dist" + r.URL.Path); err == nil {
				fs.ServeHTTP(w, r)
				return
			}
			http.ServeFile(w, r, "./dist/index.html")
			return
		}
		fs.ServeHTTP(w, r)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("Server running on http://0.0.0.0:%s\n", port)
	log.Fatal(http.ListenAndServe("0.0.0.0:"+port, nil))
}
