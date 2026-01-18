'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface Entity {
  text: string
  label: string
  start: number
  end: number
}

export default function Home() {
  const [text, setText] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [entities, setEntities] = useState<Entity[]>([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [numSuggestions, setNumSuggestions] = useState(5)

  // Auto-suggest on text change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim()) {
        fetchSuggestions()
      } else {
        setSuggestions([])
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [text, numSuggestions])

  const fetchSuggestions = async () => {
    if (!text.trim()) return

    setIsLoadingSuggestions(true)
    try {
      const response = await axios.post(`${API_URL}/suggest`, {
        text,
        top_k: numSuggestions
      })
      setSuggestions(response.data.suggestions || [])
    } catch (error) {
      console.error('Error fetching suggestions:', error)
      setSuggestions([])
    } finally {
      setIsLoadingSuggestions(false)
    }
  }

  const analyzeEntities = async () => {
    if (!text.trim()) return

    setIsAnalyzing(true)
    try {
      const response = await axios.post(`${API_URL}/ner`, {
        text
      })
      setEntities(response.data.entities || [])
    } catch (error) {
      console.error('Error analyzing entities:', error)
      setEntities([])
    } finally {
      setIsAnalyzing(false)
    }
  }

  const applySuggestion = (suggestion: string) => {
    setText(text + suggestion)
    setSuggestions([])
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Khmer AI Writer</h1>
        <p>AI-powered writing assistant with deep learning (GRU) models</p>
        <p className="header-subtitle">Auto-suggestions and entity recognition for Person and Location</p>
      </header>

      <main>
        <div className="card">
          <div className="control-panel">
            <label className="control-label">
              Number of suggestions:
              <select
                className="control-select"
                value={numSuggestions}
                onChange={(e) => setNumSuggestions(Number(e.target.value))}
              >
                <option value="3">3</option>
                <option value="5">5</option>
                <option value="7">7</option>
                <option value="10">10</option>
              </select>
            </label>
          </div>

          <div className="textarea-wrapper">
            <textarea
              className="textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing in Khmer..."
            />
          </div>

          {suggestions.length > 0 && (
            <div className="suggestions">
              <div className="suggestions-title">
                {isLoadingSuggestions && <span className="loading"></span>}
                Suggestions:
              </div>
              <div className="suggestions-list">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="suggestion-chip"
                    onClick={() => applySuggestion(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            className="button"
            onClick={analyzeEntities}
            disabled={!text.trim() || isAnalyzing}
          >
            {isAnalyzing && <span className="loading"></span>}
            Analyze Named Entities
          </button>
        </div>

        {entities.length > 0 && (
          <div className="card">
            <div className="entities">
              <h2 className="entities-title">Named Entities</h2>
              <div className="entity-list">
                {entities.map((entity, index) => (
                  <div key={index} className={`entity-item ${entity.label}`}>
                    <span className="entity-text">{entity.text}</span>
                    <span className={`entity-label ${entity.label}`}>
                      {entity.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {text.trim() && entities.length === 0 && !isAnalyzing && (
          <div className="card">
            <div className="empty-state">
              Click "Analyze Named Entities" to identify people (PER) and locations (LOC) in your text using our GRU deep learning model.
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Free to use - No login required</p>
      </footer>
    </div>
  )
}
