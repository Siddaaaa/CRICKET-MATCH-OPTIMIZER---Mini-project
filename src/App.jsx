import React, { useState, useMemo } from 'react'
import {
  Trophy,
  Award,
  DollarSign,
  Calendar,
  Users,
  Sliders,
  ChevronRight,
  Activity,
  Plus,
  Trash2,
  Check,
  Info,
  AlertTriangle,
  RefreshCw,
  Star,
  Zap,
  Clock,
  Heart,
  Edit2
} from 'lucide-react'
import './App.css'

// ==========================================
// 📊 INITIAL IPL DATASET (18 Players)
// ==========================================
const INITIAL_PLAYER_POOL = [
  { id: "1", name: "Virat Kohli", role: "Top-Order Batsman", cost: 15, performance_score: 92, powerplay_weight: 90, middle_weight: 85, death_weight: 65 },
  { id: "2", name: "Jasprit Bumrah", role: "Bowler", cost: 14, performance_score: 95, powerplay_weight: 95, middle_weight: 80, death_weight: 98 },
  { id: "3", name: "MS Dhoni", role: "Wicketkeeper-Batsman", cost: 12, performance_score: 88, powerplay_weight: 40, middle_weight: 75, death_weight: 96 },
  { id: "4", name: "Andre Russell", role: "All-Rounder", cost: 13, performance_score: 90, powerplay_weight: 45, middle_weight: 80, death_weight: 97 },
  { id: "5", name: "Suryakumar Yadav", role: "Middle-Order Batsman", cost: 14, performance_score: 91, powerplay_weight: 70, middle_weight: 98, death_weight: 85 },
  { id: "6", name: "Rashid Khan", role: "Bowler", cost: 13, performance_score: 89, powerplay_weight: 75, middle_weight: 94, death_weight: 80 },
  { id: "7", name: "Yashasvi Jaiswal", role: "Top-Order Batsman", cost: 11, performance_score: 87, powerplay_weight: 94, middle_weight: 72, death_weight: 45 },
  { id: "8", name: "Rinku Singh", role: "Middle-Order Batsman", cost: 8, performance_score: 84, powerplay_weight: 35, middle_weight: 78, death_weight: 94 }, // Hidden Gem / Finisher
  { id: "9", name: "Heinrich Klaasen", role: "Wicketkeeper-Batsman", cost: 12, performance_score: 89, powerplay_weight: 55, middle_weight: 95, death_weight: 92 },
  { id: "10", name: "Shubman Gill", role: "Top-Order Batsman", cost: 12, performance_score: 88, powerplay_weight: 88, middle_weight: 82, death_weight: 55 },
  { id: "11", name: "Travis Head", role: "Top-Order Batsman", cost: 11, performance_score: 86, powerplay_weight: 98, middle_weight: 70, death_weight: 40 }, // Extreme Powerplay Specialist
  { id: "12", name: "Axar Patel", role: "All-Rounder", cost: 9, performance_score: 82, powerplay_weight: 75, middle_weight: 85, death_weight: 80 },
  { id: "13", name: "Hardik Pandya", role: "All-Rounder", cost: 11, performance_score: 85, powerplay_weight: 60, middle_weight: 80, death_weight: 90 },
  { id: "14", name: "Sunil Narine", role: "All-Rounder", cost: 10, performance_score: 88, powerplay_weight: 92, middle_weight: 76, death_weight: 70 }, // Versatile All-Rounder
  { id: "15", name: "Yuzvendra Chahal", role: "Bowler", cost: 8, performance_score: 81, powerplay_weight: 40, middle_weight: 90, death_weight: 65 },
  { id: "16", name: "Shivam Dube", role: "Middle-Order Batsman", cost: 8, performance_score: 83, powerplay_weight: 30, middle_weight: 93, death_weight: 75 }, // Middle-overs Spin Smasher
  { id: "17", name: "Arshdeep Singh", role: "Bowler", cost: 8, performance_score: 80, powerplay_weight: 80, middle_weight: 65, death_weight: 88 },
  { id: "18", name: "Matheesha Pathirana", role: "Bowler", cost: 7, performance_score: 82, powerplay_weight: 25, middle_weight: 70, death_weight: 95 } // Death Overs Gem
];

// ==========================================
// 🏏 DEFAULTS & INITIAL STATE
// ==========================================
const DEFAULT_TEAMS = ["MI", "CSK", "RCB", "KKR", "SRH", "DC", "GT", "RR"];

export default function App() {
  // Navigation Routing Tab State
  const [activeTab, setActiveTab] = useState('home')

  // Core Data States
  const [players, setPlayers] = useState(INITIAL_PLAYER_POOL)
  const [activePoolIds, setActivePoolIds] = useState(INITIAL_PLAYER_POOL.map(p => p.id))
  
  // Auction Module States
  const [budgetLimit, setBudgetLimit] = useState(90) // Crores

  // Batting Order Module States
  const [selectedSquadIds, setSelectedSquadIds] = useState(
    INITIAL_PLAYER_POOL.slice(0, 11).map(p => p.id) // Default active squad of 11
  )
  const [editingPlayerId, setEditingPlayerId] = useState(null)
  
  // Tournament Scheduler States
  const [participatingTeams, setParticipatingTeams] = useState(DEFAULT_TEAMS)
  const [newTeamName, setNewTeamName] = useState('')
  const [matchSimulations, setMatchSimulations] = useState({}) // e.g. { "QF1": "MI" }

  // Player creation form state
  const [showAddPlayerForm, setShowAddPlayerForm] = useState(false)
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    role: 'Top-Order Batsman',
    cost: 5,
    performance_score: 75,
    powerplay_weight: 70,
    middle_weight: 70,
    death_weight: 70
  })

  // ==========================================
  // ⚡ DYNAMIC PLAYER CRUD ACTIONS
  // ==========================================
  const togglePlayerInPool = (id) => {
    setActivePoolIds(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    )
  }

  const deletePlayerCompletely = (id) => {
    setPlayers(prev => prev.filter(p => p.id !== id))
    setActivePoolIds(prev => prev.filter(pId => pId !== id))
    setSelectedSquadIds(prev => prev.filter(pId => pId !== id))
  }

  const handleAddPlayer = (e) => {
    e.preventDefault()
    if (!newPlayer.name.trim()) return
    const id = Date.now().toString()
    const playerToAdd = {
      ...newPlayer,
      id,
      cost: parseInt(newPlayer.cost) || 1,
      performance_score: parseInt(newPlayer.performance_score) || 10,
      powerplay_weight: parseInt(newPlayer.powerplay_weight) || 10,
      middle_weight: parseInt(newPlayer.middle_weight) || 10,
      death_weight: parseInt(newPlayer.death_weight) || 10
    }
    setPlayers(prev => [...prev, playerToAdd])
    setActivePoolIds(prev => [...prev, id])
    
    // Auto-select if the active squad is below 11 players
    if (selectedSquadIds.length < 11) {
      setSelectedSquadIds(prev => [...prev, id])
    }

    // Reset Form
    setNewPlayer({
      name: '',
      role: 'Top-Order Batsman',
      cost: 5,
      performance_score: 75,
      powerplay_weight: 70,
      middle_weight: 70,
      death_weight: 70
    })
    setShowAddPlayerForm(false)
  }

  const handleUpdatePlayerWeights = (id, field, value) => {
    const intVal = Math.min(100, Math.max(0, parseInt(value) || 0))
    setPlayers(prev => prev.map(p => 
      p.id === id ? { ...p, [field]: intVal } : p
    ))
  }

  // ==========================================
  // 💰 MODULE 2 ALGORITHM: GREEDY VS DP KNAPSACK
  // ==========================================
  const availablePool = useMemo(() => {
    return players.filter(p => activePoolIds.includes(p.id))
  }, [players, activePoolIds])

  // 1. GREEDY ALGORITHM
  // Time Complexity: O(N log N) - Sorting N players, then O(N) selection pass
  // Space Complexity: O(N) - Storing sorted copy
  const greedySquad = useMemo(() => {
    // Sort players by Performance-to-Cost Ratio (Value / Cost)
    const sorted = [...availablePool].sort((a, b) => {
      const ratioA = a.performance_score / a.cost
      const ratioB = b.performance_score / b.cost
      return ratioB - ratioA // Descending
    })

    const selected = []
    let currentCost = 0
    
    for (let player of sorted) {
      if (selected.length < 11 && currentCost + player.cost <= budgetLimit) {
        selected.push(player)
        currentCost += player.cost
      }
    }
    return selected
  }, [availablePool, budgetLimit])

  // 2. DYNAMIC PROGRAMMING SQUAD SOLVER (0/1 Knapsack with Count Cap)
  // Optimization Objective: Maximize sum(performance_score)
  // Subject to constraints: sum(cost) <= budgetLimit, count(selected) <= 11
  // Time Complexity: O(N * W * K) where N is player pool size, W is budget, K is 11
  // Space Complexity: O(W * K) using space-optimized DP matrix
  const dpSquad = useMemo(() => {
    const N = availablePool.length
    const W = budgetLimit
    const K = 11

    // dp[w][k] represents the state containing the highest score and selected players list
    // Initialize 2D array of size (W + 1) x (K + 1)
    let dp = Array(W + 1).fill(null).map(() => 
      Array(K + 1).fill(null).map(() => ({
        score: -1,
        players: []
      }))
    )

    // Base Case: 0 cost, 0 players = 0 score
    dp[0][0] = { score: 0, players: [] }

    // Run DP transitions
    for (let i = 0; i < N; i++) {
      const player = availablePool[i]
      const cost = player.cost
      const score = player.performance_score

      // Iterate backwards through W and K to ensure each player is used at most once (0/1 Knapsack)
      for (let w = W; w >= cost; w--) {
        for (let k = K; k >= 1; k--) {
          const prevState = dp[w - cost][k - 1]
          if (prevState.score !== -1) {
            const nextScore = prevState.score + score
            if (nextScore > dp[w][k].score) {
              dp[w][k] = {
                score: nextScore,
                players: [...prevState.players, player]
              }
            }
          }
        }
      }
    }

    // Find the overall optimal state within budget constraints and <= 11 players
    let optimalState = { score: 0, players: [] }
    for (let w = 0; w <= W; w++) {
      for (let k = 0; k <= K; k++) {
        if (dp[w][k].score > optimalState.score) {
          optimalState = dp[w][k]
        }
      }
    }

    return optimalState.players
  }, [availablePool, budgetLimit])

  // Efficiency Computations
  const greedyMetrics = useMemo(() => {
    const totalScore = greedySquad.reduce((sum, p) => sum + p.performance_score, 0)
    const totalCost = greedySquad.reduce((sum, p) => sum + p.cost, 0)
    return { score: totalScore, cost: totalCost, count: greedySquad.length }
  }, [greedySquad])

  const dpMetrics = useMemo(() => {
    const totalScore = dpSquad.reduce((sum, p) => sum + p.performance_score, 0)
    const totalCost = dpSquad.reduce((sum, p) => sum + p.cost, 0)
    return { score: totalScore, cost: totalCost, count: dpSquad.length }
  }, [dpSquad])

  const efficiencyDelta = useMemo(() => {
    return dpMetrics.score - greedyMetrics.score
  }, [dpMetrics, greedyMetrics])

  // 3. ANALYST INSIGHT GENERATION
  const analystInsight = useMemo(() => {
    if (availablePool.length < 11) {
      return "The available player pool is smaller than 11. Add more active players in the toggle pool panel to enable a comprehensive squad simulation!"
    }
    if (efficiencyDelta === 0) {
      return `At a budget of ${budgetLimit} Crores, both the Greedy and DP algorithms achieved identical scores of ${dpMetrics.score}. This occurs because the budget is either highly generous or highly constrained, causing the greedy value-to-cost heuristic to align perfectly with the absolute DP optimal choice.`
    }

    // Identify players selected by DP but not by Greedy
    const greedyNames = new Set(greedySquad.map(p => p.name))
    const dpOnly = dpSquad.filter(p => !greedyNames.has(p.name))
    const greedyOnly = greedySquad.filter(p => !new Set(dpSquad.map(p => p.name)).has(p.name))

    const dpOnlyNames = dpOnly.map(p => p.name).join(', ')
    const greedyOnlyNames = greedyOnly.map(p => p.name).join(', ')

    return `DP achieved a higher score by +${efficiencyDelta} points. While the Greedy heuristic was attracted to expensive elite stars with high density ratios, it exhausted its resources too early. To optimize, DP rejected [${greedyOnlyNames}] and instead selected [${dpOnlyNames}]. This mathematical backtracking demonstrates how DP balances cost and score globally across all 11 slots rather than choosing myopically.`
  }, [greedySquad, dpSquad, greedyMetrics, dpMetrics, efficiencyDelta, budgetLimit, availablePool])


  // ==========================================
  // 🏏 MODULE 3 ALGORITHM: BATTING ORDER BITMASK DP
  // ==========================================
  const activeSquad = useMemo(() => {
    return players.filter(p => selectedSquadIds.includes(p.id))
  }, [players, selectedSquadIds])

  // Bitmask DP sequencing algorithm
  // Assigns N squad players to N batting order slots to maximize aggregate phase-weight efficiency
  // Positions 1-3: Powerplay; Positions 4-7: Middle; Positions 8-11: Death
  // Time Complexity: O(N * 2^N) - For N = 11, 11 * 2048 = 22,528 calculations (runs in ~1-2ms)
  // Space Complexity: O(2^N) - Subproblem results cached in memory
  const optimalBattingOrder = useMemo(() => {
    const N = activeSquad.length
    if (N === 0) return []

    const numStates = 1 << N
    // Initialize DP array
    let dp = Array(numStates).fill(null).map(() => ({
      weight: -1,
      order: []
    }))

    // Base Case
    dp[0] = { weight: 0, order: [] }

    // State transitions
    for (let mask = 0; mask < numStates; mask++) {
      if (dp[mask].weight === -1) continue

      const pos = dp[mask].order.length // current position index being assigned (0-indexed)
      if (pos >= N) continue

      // Define phase based on position
      let phase = "Powerplay"
      let weightKey = "powerplay_weight"
      let phaseBadge = "🔥 Powerplay Specialist"
      
      if (pos >= 3 && pos < 7) {
        phase = "Middle Overs"
        weightKey = "middle_weight"
        phaseBadge = "⏳ Middle-Order Anchor"
      } else if (pos >= 7) {
        phase = "Death Overs"
        weightKey = "death_weight"
        phaseBadge = "🚀 Death-Overs Finisher"
      }

      // Try assigning each available player to slot `pos`
      for (let i = 0; i < N; i++) {
        if ((mask & (1 << i)) === 0) {
          const nextMask = mask | (1 << i)
          const player = activeSquad[i]
          const weight = player[weightKey]
          const nextWeight = dp[mask].weight + weight

          if (nextWeight > dp[nextMask].weight) {
            dp[nextMask] = {
              weight: nextWeight,
              order: [
                ...dp[mask].order,
                {
                  player,
                  position: pos + 1,
                  phase,
                  phaseBadge,
                  weightKey,
                  weightVal: weight
                }
              ]
            }
          }
        }
      }
    }

    return dp[numStates - 1].order
  }, [activeSquad])

  // Total efficiency of batting assignment
  const battingEfficiencyIndex = useMemo(() => {
    if (optimalBattingOrder.length === 0) return 0
    const total = optimalBattingOrder.reduce((sum, item) => sum + item.weightVal, 0)
    return Math.round(total / optimalBattingOrder.length)
  }, [optimalBattingOrder])


  // ==========================================
  // 📅 MODULE 4 ALGORITHM: TOPO SORT SCHEDULE
  // ==========================================
  // Topological Sort (Kahn's algorithm) + Operational Rest Constraint Resolution
  // Graph Models: QF1, QF2, QF3, QF4 -> SF1, SF2 -> Final (Directed Acyclic Graph)
  // Time Complexity: O(V + E) - Linear check of match nodes and edges
  // Space Complexity: O(V + E) - Adjacency lists and sorting queues
  const tournamentSchedule = useMemo(() => {
    if (participatingTeams.length < 4) return []

    // 1. Build dynamic match configurations based on available teams
    // Let's take up to 8 teams
    const teams = participatingTeams.slice(0, 8)
    
    // We construct a dynamic knockout hierarchy:
    // If we have 8 teams, we have 4 QFs, 2 SFs, 1 Final
    // If we have fewer, say 4, we skip QFs and do 2 SFs, 1 Final
    const useQFs = teams.length >= 8

    let matches = []
    let dependencies = {}

    if (useQFs) {
      matches = [
        { id: "QF1", name: "Quarter Final 1", teamA: teams[0], teamB: teams[7], phase: "Quarter-Final", venue: "Wankhede Stadium, Mumbai", inDegree: 0, nextMatchId: "SF1" },
        { id: "QF2", name: "Quarter Final 2", teamA: teams[3], teamB: teams[4], phase: "Quarter-Final", venue: "M. Chinnaswamy Stadium, Bengaluru", inDegree: 0, nextMatchId: "SF1" },
        { id: "QF3", name: "Quarter Final 3", teamA: teams[1], teamB: teams[6], phase: "Quarter-Final", venue: "MA Chidambaram Stadium, Chennai", inDegree: 0, nextMatchId: "SF2" },
        { id: "QF4", name: "Quarter Final 4", teamA: teams[2], teamB: teams[5], phase: "Quarter-Final", venue: "Eden Gardens, Kolkata", inDegree: 0, nextMatchId: "SF2" },
        { id: "SF1", name: "Semi Final 1", teamA: "Winner QF1", teamB: "Winner QF2", phase: "Semi-Final", venue: "Narendra Modi Stadium, Ahmedabad", inDegree: 2, nextMatchId: "Final" },
        { id: "SF2", name: "Semi Final 2", teamA: "Winner QF3", teamB: "Winner QF4", phase: "Semi-Final", venue: "JSCA Stadium, Ranchi", inDegree: 2, nextMatchId: "Final" },
        { id: "Final", name: "Grand Finale", teamA: "Winner SF1", teamB: "Winner SF2", phase: "Finals", venue: "Narendra Modi Stadium, Ahmedabad", inDegree: 2, nextMatchId: null }
      ]
      dependencies = {
        "QF1": [],
        "QF2": [],
        "QF3": [],
        "QF4": [],
        "SF1": ["QF1", "QF2"],
        "SF2": ["QF3", "QF4"],
        "Final": ["SF1", "SF2"]
      }
    } else {
      // 4-team bracket: 2 SFs, 1 Final
      matches = [
        { id: "SF1", name: "Semi Final 1", teamA: teams[0], teamB: teams[3], phase: "Semi-Final", venue: "Wankhede Stadium, Mumbai", inDegree: 0, nextMatchId: "Final" },
        { id: "SF2", name: "Semi Final 2", teamA: teams[1], teamB: teams[2], phase: "Semi-Final", venue: "MA Chidambaram Stadium, Chennai", inDegree: 0, nextMatchId: "Final" },
        { id: "Final", name: "Grand Finale", teamA: "Winner SF1", teamB: "Winner SF2", phase: "Finals", venue: "Narendra Modi Stadium, Ahmedabad", inDegree: 2, nextMatchId: null }
      ]
      dependencies = {
        "SF1": [],
        "SF2": [],
        "Final": ["SF1", "SF2"]
      }
    }

    // 2. Kahn's Topological Sort Algorithm
    // Computes valid order respecting match dependencies
    const topoOrder = []
    const inDegrees = { ...matches.reduce((acc, m) => ({ ...acc, [m.id]: m.inDegree }), {}) }
    
    // Queue of nodes with in-degree 0
    const queue = matches.filter(m => inDegrees[m.id] === 0).map(m => m.id)

    while (queue.length > 0) {
      // Keep sort deterministic for visual bracket elegance: sort alphabetically
      queue.sort()
      const currId = queue.shift()
      topoOrder.push(currId)

      // Find children of this match
      const childMatches = matches.filter(m => dependencies[m.id]?.includes(currId))
      for (let child of childMatches) {
        inDegrees[child.id]--
        if (inDegrees[child.id] === 0) {
          queue.push(child.id)
        }
      }
    }

    // Map sorted IDs back to original match objects
    let linearSchedule = topoOrder.map(id => matches.find(m => m.id === id))

    // 3. APPLY CONSTRAINT: RESOLVE CONSECUTIVE MATCH-DAYS FOR THE SAME TEAM/POTENTIAL WINNER
    // Check if the winner of Match(i) could immediately play in Match(i+1).
    // If so, attempt to swap with independent nodes, or insert a Buffer Rest Day.
    let finalSchedule = []
    let matchCounter = 1

    for (let i = 0; i < linearSchedule.length; i++) {
      const currentMatch = { ...linearSchedule[i], matchId: `M-${matchCounter++}` }
      
      // Update actual team labels based on simulated results
      if (matchSimulations[currentMatch.id]) {
        currentMatch.winner = matchSimulations[currentMatch.id]
      }

      // Resolve team names based on prior simulations if placeholder is present
      currentMatch.resolvedTeamA = resolveTeamLabel(currentMatch.teamA, matches, matchSimulations)
      currentMatch.resolvedTeamB = resolveTeamLabel(currentMatch.teamB, matches, matchSimulations)

      finalSchedule.push(currentMatch)

      // Look ahead to check for consecutive conflict
      if (i < linearSchedule.length - 1) {
        const nextMatch = linearSchedule[i + 1]
        
        // Define active playing pools for comparison
        const currentActiveTeams = new Set([
          currentMatch.resolvedTeamA,
          currentMatch.resolvedTeamB,
          currentMatch.teamA, // fallback to placeholder names
          currentMatch.teamB
        ])

        const nextActiveTeams = new Set([
          resolveTeamLabel(nextMatch.teamA, matches, matchSimulations),
          resolveTeamLabel(nextMatch.teamB, matches, matchSimulations),
          nextMatch.teamA,
          nextMatch.teamB
        ])

        // Check if there is an intersection (e.g. winner of current plays in next)
        let hasOverlap = false
        for (let team of currentActiveTeams) {
          if (team && !team.includes("Winner") && nextActiveTeams.has(team)) {
            hasOverlap = true
          }
        }
        // Also check placeholder dependency overlap directly (e.g., winner of QF2 plays in SF1)
        if (nextMatch.teamA === `Winner ${currentMatch.id}` || nextMatch.teamB === `Winner ${currentMatch.id}`) {
          hasOverlap = true
        }

        if (hasOverlap) {
          // Conflict detected! A team playing in currentMatch is playing in the very next match.
          // In a standard 8-team tree: SF2 (M-6) is followed by Grand Final (M-7) where SF2's winner plays.
          // Since we cannot swap the Grand Final (it's the terminal sink node), we insert a Rest Day!
          finalSchedule.push({
            id: `REST-${currentMatch.id}`,
            matchId: `M-${matchCounter++}`,
            name: "Mandatory Rest & Strategy Buffer Day",
            phase: "Recovery",
            resolvedTeamA: "🛌 Rest Interval",
            resolvedTeamB: "📈 Performance Analytics Review",
            venue: "No Venue (Physio Room / Team Hotel)",
            isRestDay: true
          })
        }
      }
    }

    return finalSchedule
  }, [participatingTeams, matchSimulations])

  // Helper to resolve potential winners dynamically
  function resolveTeamLabel(teamStr, allMatches, simulations) {
    if (teamStr.startsWith("Winner ")) {
      const sourceMatchId = teamStr.replace("Winner ", "")
      if (simulations[sourceMatchId]) {
        return `🏆 ${simulations[sourceMatchId]}`
      }
      return teamStr // keeps "Winner QF1" if simulation hasn't run
    }
    return teamStr
  }

  // Handle simulations in the visual bracket
  const setWinner = (matchId, winnerName) => {
    setMatchSimulations(prev => ({
      ...prev,
      [matchId]: winnerName
    }))
  }

  const resetBracketSimulations = () => {
    setMatchSimulations({})
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col selection:bg-emerald-500 selection:text-[#0b0f19]">
      
      {/* ==========================================
          Header Section (Premium modern dark sports-analytics theme)
          ========================================== */}
      <header className="sticky top-0 z-50 bg-[#0f172a]/95 backdrop-blur border-b border-slate-800 shadow-lg px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20 glow-green-sm">
              <Trophy className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                CRICKET MATCH <span className="text-emerald-400">OPTIMIZER</span>
              </h1>
              <p className="text-xs text-slate-400 font-mono">ALG-SPORTS DECISION DASHBOARD // V2.0</p>
            </div>
          </div>
          
          {/* Top navigation routes simulated without page reloads */}
          <nav className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'home' 
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveTab('auction')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'auction' 
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              <span>Auction Builder</span>
            </button>
            <button
              onClick={() => setActiveTab('batting')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'batting' 
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Batting Order</span>
            </button>
            <button
              onClick={() => setActiveTab('scheduler')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'scheduler' 
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Bracket Scheduler</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ==========================================
          Main Content Container
          ========================================== */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* ==========================================
            TAB 1: DASHBOARD HOME
            ========================================== */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Hero Analytics Card */}
            <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
              <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
              <div className="flex-grow space-y-4 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-mono">
                  <Star className="w-3 h-3 fill-emerald-400 animate-spin-slow" /> COGNITIVE SPORTS COMPUTING
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Maximize Squad Performance with <span className="text-emerald-400 underline decoration-emerald-600 underline-offset-4">Discrete Algorithms</span>
                </h2>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                  Welcome to the ultimate sport-science command center. Cricket Match Optimizer bridges elite cricket strategy and core computer science paradigms. Tweak available rosters, test match schedules, customize player attributes, and observe real-time dynamic re-optimizations immediately in the browser.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-mono">
                    <span className="text-emerald-400">●</span> 18 Players Pre-loaded
                  </div>
                  <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-mono">
                    <span className="text-emerald-400">●</span> 100% Real-time updates
                  </div>
                </div>
              </div>
            </div>

            {/* Core Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Module Card 1: Knapsack */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition-all hover:translate-y-[-2px] shadow-lg group">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 text-emerald-400">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <span className="text-slate-500 text-xs font-mono">MODULE 01</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                      IPL Auction Team Builder
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Optimize player recruitment inside IPL salary caps. Contrast a fast greedy heuristic against an absolute Dynamic Programming Knapsack model.
                    </p>
                  </div>
                  
                  {/* Algorithmic Specs */}
                  <div className="bg-slate-950 p-3 rounded-lg space-y-1 text-[11px] font-mono border border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-500">Paradigm:</span> <span className="text-emerald-400">Dynamic Programming</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Complexity:</span> <span>O(N · W · 11) Time</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Problem:</span> <span className="text-slate-300">0/1 2D Knapsack</span></div>
                  </div>
                </div>
                
                <button
                  onClick={() => setActiveTab('auction')}
                  className="mt-6 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold py-2.5 rounded-lg transition-colors w-full cursor-pointer"
                >
                  <span>Launch Module</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Module Card 2: Batting Bitmask */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition-all hover:translate-y-[-2px] shadow-lg group">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 text-emerald-400">
                      <Users className="w-6 h-6" />
                    </div>
                    <span className="text-slate-500 text-xs font-mono">MODULE 02</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                      Optimal Batting Order
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Sequence a squad of 11 players across three game phases (Powerplay, Middle, Death) using structural state masks to maximize aggregate batting strength.
                    </p>
                  </div>
                  
                  {/* Algorithmic Specs */}
                  <div className="bg-slate-950 p-3 rounded-lg space-y-1 text-[11px] font-mono border border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-500">Paradigm:</span> <span className="text-emerald-400">Bitmask DP</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Complexity:</span> <span>O(N · 2^N) Time</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Problem:</span> <span className="text-slate-300">Assignment Problem</span></div>
                  </div>
                </div>
                
                <button
                  onClick={() => setActiveTab('batting')}
                  className="mt-6 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold py-2.5 rounded-lg transition-colors w-full cursor-pointer"
                >
                  <span>Launch Module</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Module Card 3: Tournament Topological DAG */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition-all hover:translate-y-[-2px] shadow-lg group">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 text-emerald-400">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <span className="text-slate-500 text-xs font-mono">MODULE 03</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                      Bracket Topological Scheduler
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Model knockout tournament trees as a Directed Acyclic Graph (DAG). Run topological sort to build a schedule and dynamically resolve physical rest conflicts.
                    </p>
                  </div>
                  
                  {/* Algorithmic Specs */}
                  <div className="bg-slate-950 p-3 rounded-lg space-y-1 text-[11px] font-mono border border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-500">Paradigm:</span> <span className="text-emerald-400">Topological Sort (DAG)</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Complexity:</span> <span>O(V + E) Time</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Problem:</span> <span className="text-slate-300">Conflict-Free Linearization</span></div>
                  </div>
                </div>
                
                <button
                  onClick={() => setActiveTab('scheduler')}
                  className="mt-6 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold py-2.5 rounded-lg transition-colors w-full cursor-pointer"
                >
                  <span>Launch Module</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: IPL AUCTION TEAM BUILDER (KNAPSACK)
            ========================================== */}
        {activeTab === 'auction' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header Description */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">💰 IPL Auction Team Builder</h2>
                <p className="text-xs text-slate-400 max-w-3xl">
                  Solving the <strong>0/1 Knapsack Problem with a Size Limit of 11</strong>. Adjust the slider to alter the budget constraint, check/uncheck players to alter the available pool, and witness how the dynamic programming algorithm consistently finds mathematically superior combinations compared to the greedy heuristics.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl font-mono text-[11px] h-fit">
                <span className="text-slate-500 text-right">Complexity:</span>
                <span className="text-emerald-400 font-bold">O(N · W · 11) DP Solver</span>
              </div>
            </div>

            {/* Slider & Actions Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Slider Panel */}
              <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <label htmlFor="budget-slider" className="text-sm font-bold text-slate-300 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    <span>Set Squad Budget Cap:</span>
                  </label>
                  <span className="bg-emerald-500/10 text-emerald-400 font-mono text-base font-bold border border-emerald-500/20 px-3 py-1 rounded-lg">
                    {budgetLimit} Crores
                  </span>
                </div>
                <input
                  id="budget-slider"
                  type="range"
                  min="30"
                  max="120"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
                />
                <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>30 Crores (Tight Budget)</span>
                  <span>75 Crores</span>
                  <span>120 Crores (Rich Budget)</span>
                </div>
              </div>

              {/* Pool Quick Stats */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-sm">
                <h4 className="text-xs font-mono text-slate-500 uppercase tracking-widest">Active Pool Status</h4>
                <div className="flex justify-between items-center py-2">
                  <div className="space-y-0.5">
                    <p className="text-2xl font-bold text-white">{availablePool.length}</p>
                    <p className="text-[10px] text-slate-400 font-mono">AVAILABLE PLAYERS</p>
                  </div>
                  <div className="h-8 w-[1px] bg-slate-800"></div>
                  <div className="space-y-0.5 text-right">
                    <p className="text-2xl font-bold text-emerald-400">
                      {availablePool.reduce((acc, p) => acc + p.cost, 0)} Cr
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">TOTAL VALUE IN POOL</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setActivePoolIds(players.map(p => p.id))}
                    className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-mono py-1 rounded-md text-slate-300 transition-colors"
                  >
                    Select All
                  </button>
                  <button 
                    onClick={() => setActivePoolIds([])}
                    className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-mono py-1 rounded-md text-slate-300 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Comparison Score Banner */}
            <div className={`p-4 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg ${
              efficiencyDelta > 0 
                ? 'bg-emerald-500/10 border-emerald-500/30' 
                : 'bg-slate-900 border-slate-800'
            }`}>
              <div className="flex items-center gap-3">
                {efficiencyDelta > 0 ? (
                  <div className="bg-emerald-500 text-slate-950 p-2 rounded-full glow-green-sm">
                    <Zap className="w-5 h-5 fill-slate-950" />
                  </div>
                ) : (
                  <div className="bg-slate-800 text-slate-400 p-2 rounded-full">
                    <Check className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-white text-base">
                    {efficiencyDelta > 0 
                      ? "Algorithm Performance Divergence Detected!" 
                      : "Algorithms Aligned!"}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {efficiencyDelta > 0 
                      ? `Dynamic Programming out-performed Greedy by selecting a squad with +${efficiencyDelta} greater aggregate performance points.` 
                      : "Greedy picked the identical optimal squad. Both models achieved maximum mathematical efficiency."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-center">
                  <p className="text-[10px] text-slate-500 font-mono">GREEDY SCORE</p>
                  <p className="text-lg font-extrabold text-slate-300">{greedyMetrics.score}</p>
                </div>
                <div className="text-2xl text-slate-600 font-bold">vs</div>
                <div className="bg-slate-950 border border-emerald-500/30 px-4 py-2 rounded-xl text-center glow-green-sm">
                  <p className="text-[10px] text-emerald-400 font-mono">DP OPTIMAL SCORE</p>
                  <p className="text-lg font-extrabold text-emerald-400">{dpMetrics.score}</p>
                </div>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Player Pool Panel (4/12 width) */}
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[700px] shadow-md">
                {/* Header */}
                <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-slate-400" />
                    <span className="font-bold text-sm text-white">Player Pool</span>
                  </div>
                  <button 
                    onClick={() => setShowAddPlayerForm(true)}
                    className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-md transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create</span>
                  </button>
                </div>

                {/* Inline Add Player Form */}
                {showAddPlayerForm && (
                  <form onSubmit={handleAddPlayer} className="p-4 border-b border-slate-800 bg-slate-950 space-y-3 animate-slideDown text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-400 font-mono">Name</label>
                        <input
                          required
                          type="text"
                          value={newPlayer.name}
                          placeholder="e.g. Rinku Singh"
                          onChange={e => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 text-white rounded p-1.5 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono">Role</label>
                        <select
                          value={newPlayer.role}
                          onChange={e => setNewPlayer(prev => ({ ...prev, role: e.target.value }))}
                          className="w-full bg-slate-900 border border-slate-800 text-white rounded p-1.5 focus:border-emerald-500 focus:outline-none"
                        >
                          <option>Top-Order Batsman</option>
                          <option>Middle-Order Batsman</option>
                          <option>All-Rounder</option>
                          <option>Bowler</option>
                          <option>Wicketkeeper-Batsman</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono">Cost (Crores)</label>
                        <input
                          type="number"
                          min="1"
                          max="25"
                          value={newPlayer.cost}
                          onChange={e => setNewPlayer(prev => ({ ...prev, cost: parseInt(e.target.value) || 0 }))}
                          className="w-full bg-slate-900 border border-slate-800 text-white rounded p-1.5 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono">Knapsack Score</label>
                        <input
                          type="number"
                          min="10"
                          max="100"
                          value={newPlayer.performance_score}
                          onChange={e => setNewPlayer(prev => ({ ...prev, performance_score: parseInt(e.target.value) || 0 }))}
                          className="w-full bg-slate-900 border border-slate-800 text-white rounded p-1.5 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono">P-Play Weight</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={newPlayer.powerplay_weight}
                          onChange={e => setNewPlayer(prev => ({ ...prev, powerplay_weight: parseInt(e.target.value) || 0 }))}
                          className="w-full bg-slate-900 border border-slate-800 text-white rounded p-1.5 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddPlayerForm(false)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1.5 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded"
                      >
                        Add Player
                      </button>
                    </div>
                  </form>
                )}

                {/* List Container (Custom Scrollbar) */}
                <div className="flex-grow overflow-y-auto p-4 space-y-2.5">
                  {players.map(player => {
                    const isActive = activePoolIds.includes(player.id)
                    return (
                      <div 
                        key={player.id}
                        onClick={() => togglePlayerInPool(player.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer select-none flex items-center justify-between ${
                          isActive 
                            ? 'bg-slate-900 border-emerald-500/40 glow-green-sm' 
                            : 'bg-slate-950 border-slate-800 opacity-60 hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Toggle status indicator */}
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            isActive ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700 bg-slate-900'
                          }`}>
                            {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div>
                            <p className="font-bold text-xs text-white leading-tight">{player.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{player.role}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xs font-bold font-mono text-emerald-400">{player.cost} Cr</p>
                            <p className="text-[10px] text-slate-500 font-mono">Score: {player.performance_score}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              deletePlayerCompletely(player.id)
                            }}
                            className="text-slate-600 hover:text-red-400 p-1 rounded hover:bg-slate-800 transition-all"
                            title="Delete completely"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Middle/Right Column: Side-by-Side Comparison Columns (8/12 width) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                
                {/* Side by Side Columns Container */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Greedy Column */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[520px] shadow-md relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-500"></div>
                    {/* Header Details */}
                    <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-sm text-white">Greedy Selection</h4>
                        <p className="text-[10px] text-amber-500 font-mono mt-0.5">Value-to-Cost Heuristic</p>
                      </div>
                      <span className="bg-amber-500/10 text-amber-400 text-xs font-mono px-2 py-0.5 rounded border border-amber-500/20">
                        {greedyMetrics.count} / 11 Players
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-950/50">
                      <div className="p-3 border-r border-slate-800 text-center">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Cost Spent</p>
                        <p className="text-base font-extrabold text-white">{greedyMetrics.cost} <span className="text-xs font-normal">Cr</span></p>
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1.5">
                          <div className="bg-amber-500 h-full" style={{ width: `${Math.min(100, (greedyMetrics.cost / budgetLimit) * 100)}%` }}></div>
                        </div>
                      </div>
                      <div className="p-3 text-center">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Total Score</p>
                        <p className="text-base font-extrabold text-white">{greedyMetrics.score}</p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">Efficiency: {greedyMetrics.count > 0 ? Math.round(greedyMetrics.score / greedyMetrics.count) : 0} avg</p>
                      </div>
                    </div>

                    {/* List container */}
                    <div className="flex-grow overflow-y-auto p-4 space-y-2">
                      {greedySquad.map(player => (
                        <div key={player.id} className="p-2.5 bg-slate-950 border border-slate-800/80 rounded-lg flex items-center justify-between text-xs hover:border-slate-700 transition-all">
                          <div>
                            <p className="font-bold text-white">{player.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{player.role}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-amber-400 font-mono">{player.cost} Cr</p>
                            <p className="text-[10px] text-slate-400 font-mono">Score: {player.performance_score}</p>
                          </div>
                        </div>
                      ))}
                      {greedySquad.length === 0 && (
                        <div className="text-center py-20 text-slate-500 font-mono text-xs">
                          No players selected. Ensure available pool contains players and budget {'>'} 0.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* DP Optimal Column */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[520px] shadow-md relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                    {/* Header Details */}
                    <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-sm text-white">DP Optimal Selection</h4>
                        <p className="text-[10px] text-emerald-400 font-mono mt-0.5">Mathematical Solver</p>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-xs font-mono px-2 py-0.5 rounded border border-emerald-500/20">
                        {dpMetrics.count} / 11 Players
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-950/50">
                      <div className="p-3 border-r border-slate-800 text-center">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Cost Spent</p>
                        <p className="text-base font-extrabold text-white">{dpMetrics.cost} <span className="text-xs font-normal">Cr</span></p>
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1.5">
                          <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(100, (dpMetrics.cost / budgetLimit) * 100)}%` }}></div>
                        </div>
                      </div>
                      <div className="p-3 text-center">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Total Score</p>
                        <p className="text-base font-extrabold text-emerald-400">{dpMetrics.score}</p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">Efficiency: {dpMetrics.count > 0 ? Math.round(dpMetrics.score / dpMetrics.count) : 0} avg</p>
                      </div>
                    </div>

                    {/* List container */}
                    <div className="flex-grow overflow-y-auto p-4 space-y-2">
                      {dpSquad.map(player => (
                        <div key={player.id} className="p-2.5 bg-slate-950 border border-emerald-500/20 rounded-lg flex items-center justify-between text-xs hover:border-emerald-500/40 transition-all glow-green-sm">
                          <div>
                            <p className="font-bold text-white">{player.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{player.role}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-400 font-mono">{player.cost} Cr</p>
                            <p className="text-[10px] text-slate-400 font-mono">Score: {player.performance_score}</p>
                          </div>
                        </div>
                      ))}
                      {dpSquad.length === 0 && (
                        <div className="text-center py-20 text-slate-500 font-mono text-xs">
                          No players selected. Ensure available pool contains players and budget {'>'} 0.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Analyst Insight Card (Bottom) */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Info className="w-4 h-4" />
                    <h5 className="font-bold text-xs uppercase tracking-wider font-mono">Strategic Analyst Insight</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{analystInsight}</p>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            TAB 3: BATTING ORDER OPTIMIZER (BITMASK DP)
            ========================================== */}
        {activeTab === 'batting' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header Info */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">🏏 Optimal Batting Order Planner</h2>
                <p className="text-xs text-slate-400 max-w-3xl">
                  Using a state-of-the-art <strong>Bitmask Dynamic Programming Sequence Solver</strong>. We assign your selected squad players to the 11 batting positions to maximize total team efficiency. Powerplay specialist weights govern positions 1-3, Anchors govern 4-7, and Finishers govern 8-11.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl font-mono text-[11px] h-fit">
                <span className="text-slate-500 text-right">Complexity:</span>
                <span className="text-emerald-400 font-bold">O(N · 2^N) Bitmask DP</span>
              </div>
            </div>

            {/* Quick imports and team checker */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-full ${activeSquad.length === 11 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Squad Selection Status</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {activeSquad.length === 11 
                      ? "Perfect! Active squad has exactly 11 players. Sequence DP is running in real-time." 
                      : `You have selected ${activeSquad.length} players. Please select exactly 11 players for full order sequence optimization.`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <button
                  onClick={() => setSelectedSquadIds(dpSquad.map(p => p.id))}
                  className="flex-1 md:flex-initial bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Import DP Optimal Squad (11)
                </button>
                <button
                  onClick={() => setSelectedSquadIds(greedySquad.map(p => p.id))}
                  className="flex-1 md:flex-initial bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono px-3 py-2 rounded-lg transition-colors"
                >
                  Import Greedy Squad
                </button>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Active Squad Selector & Weights Editor (5/12 width) */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[750px] shadow-md">
                <div className="p-4 border-b border-slate-800 bg-slate-950 rounded-t-xl">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    <span>Select Squad & Customize Weights</span>
                  </h3>
                </div>

                <div className="flex-grow overflow-y-auto p-4 space-y-4">
                  {/* Selector panel */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                      <span>Roster Pool</span>
                      <span>{selectedSquadIds.length} Selected (Needs 11)</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-slate-950 rounded-lg border border-slate-800">
                      {players.map(player => {
                        const isSelected = selectedSquadIds.includes(player.id)
                        return (
                          <div 
                            key={player.id}
                            onClick={() => {
                              setSelectedSquadIds(prev => 
                                prev.includes(player.id) 
                                  ? prev.filter(id => id !== player.id)
                                  : [...prev, player.id]
                              )
                            }}
                            className={`p-2 rounded border cursor-pointer select-none text-[11px] flex items-center justify-between transition-all ${
                              isSelected 
                                ? 'bg-slate-900 border-emerald-500/40 text-white font-semibold' 
                                : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                          >
                            <span className="truncate pr-1">{player.name}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-emerald-400 text-[10px]">{player.cost}Cr</span>
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                isSelected ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700 bg-slate-900'
                              }`}>
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* List of active squad players with interactive sliders to edit weights */}
                  <div className="space-y-2">
                    <div className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                      Active Squad Adjuster
                    </div>
                    
                    <div className="space-y-3">
                      {activeSquad.map(player => {
                        const isEditing = editingPlayerId === player.id
                        return (
                          <div 
                            key={player.id} 
                            className={`p-3 bg-slate-950 border rounded-lg transition-all ${
                              isEditing ? 'border-emerald-500/50' : 'border-slate-800'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="text-xs font-bold text-white">{player.name}</p>
                                <p className="text-[10px] text-slate-500 font-mono">{player.role}</p>
                              </div>
                              <button
                                onClick={() => setEditingPlayerId(isEditing ? null : player.id)}
                                className={`text-[10px] font-mono border px-2 py-0.5 rounded transition-all flex items-center gap-1 ${
                                  isEditing 
                                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold' 
                                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                <Edit2 className="w-2.5 h-2.5" />
                                <span>{isEditing ? 'Save' : 'Edit'}</span>
                              </button>
                            </div>

                            {/* Sliders (Rendered only when editing is expanded) */}
                            {isEditing ? (
                              <div className="space-y-2.5 mt-3 pt-3 border-t border-slate-900 text-[10px] font-mono">
                                <div className="space-y-1">
                                  <div className="flex justify-between text-slate-300">
                                    <span>Powerplay Strength:</span>
                                    <span className="text-emerald-400 font-bold">{player.powerplay_weight}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={player.powerplay_weight}
                                    onChange={(e) => handleUpdatePlayerWeights(player.id, 'powerplay_weight', e.target.value)}
                                    className="w-full accent-emerald-500"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between text-slate-300">
                                    <span>Middle Overs Strength:</span>
                                    <span className="text-emerald-400 font-bold">{player.middle_weight}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={player.middle_weight}
                                    onChange={(e) => handleUpdatePlayerWeights(player.id, 'middle_weight', e.target.value)}
                                    className="w-full accent-emerald-500"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between text-slate-300">
                                    <span>Death Overs Strength:</span>
                                    <span className="text-emerald-400 font-bold">{player.death_weight}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={player.death_weight}
                                    onChange={(e) => handleUpdatePlayerWeights(player.id, 'death_weight', e.target.value)}
                                    className="w-full accent-emerald-500"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-2">
                                <span>PP: <strong className="text-slate-300">{player.powerplay_weight}</strong></span>
                                <span>MID: <strong className="text-slate-300">{player.middle_weight}</strong></span>
                                <span>DTH: <strong className="text-slate-300">{player.death_weight}</strong></span>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Batting Order Timeline Visualization (7/12 width) */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[750px] shadow-md">
                
                {/* Header Stats */}
                <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-400" />
                    <span className="font-bold text-sm text-white">Optimal Batting Order Output</span>
                  </div>
                  <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-3">
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Team Efficiency Index:</span>
                    <span className="text-emerald-400 font-extrabold text-sm font-mono glow-green-sm">{battingEfficiencyIndex}/100</span>
                  </div>
                </div>

                {/* Timeline display */}
                <div className="flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  
                  {activeSquad.length === 11 ? (
                    <div className="relative border-l-2 border-slate-800 ml-4 space-y-6">
                      {optimalBattingOrder.map((item, idx) => {
                        const player = item.player
                        
                        // Set colors and badges according to phase
                        let phaseColor = "border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40"
                        let textBadgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        let posBadgeColor = "bg-amber-500 text-slate-950"

                        if (item.phase.includes("Middle")) {
                          phaseColor = "border-blue-500/20 bg-blue-500/5 hover:border-blue-500/40"
                          textBadgeColor = "bg-blue-500/10 text-blue-400 border-blue-500/30"
                          posBadgeColor = "bg-blue-500 text-slate-950"
                        } else if (item.phase.includes("Death")) {
                          phaseColor = "border-red-500/20 bg-red-500/5 hover:border-red-500/40"
                          textBadgeColor = "bg-red-500/10 text-red-400 border-red-500/30"
                          posBadgeColor = "bg-red-500 text-white"
                        }

                        return (
                          <div key={idx} className="relative pl-6 animate-slideLeft">
                            {/* Dot on the timeline */}
                            <div className={`absolute -left-[9px] top-4 w-4 h-4 rounded-full border-4 border-slate-900 ${
                              item.phase.includes("Powerplay") ? 'bg-amber-500' : item.phase.includes("Middle") ? 'bg-blue-500' : 'bg-red-500'
                            }`}></div>

                            {/* Card Body */}
                            <div className={`p-3.5 border rounded-xl transition-all shadow ${phaseColor}`}>
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                  {/* Batting Position Badge */}
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm font-mono ${posBadgeColor}`}>
                                    {item.position}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-sm text-white leading-tight">{player.name}</h4>
                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{player.role}</p>
                                  </div>
                                </div>
                                <span className={`text-[10px] font-mono border px-2.5 py-0.5 rounded-full w-fit ${textBadgeColor}`}>
                                  {item.phaseBadge}
                                </span>
                              </div>

                              {/* Progress bar visual for phase strength */}
                              <div className="mt-3.5 space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                                  <span>Assigned Phase Weight</span>
                                  <span className="font-bold text-slate-300">{item.weightVal} / 100</span>
                                </div>
                                <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800/40">
                                  <div 
                                    className={`h-full transition-all duration-500 ${
                                      item.phase.includes("Powerplay") ? 'bg-amber-500' : item.phase.includes("Middle") ? 'bg-blue-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${item.weightVal}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-16">
                      <div className="bg-slate-950 p-4 rounded-full border border-slate-800">
                        <AlertTriangle className="w-8 h-8 text-amber-500" />
                      </div>
                      <p className="font-mono text-xs text-slate-400 max-w-sm">
                        Batting Order optimization requires a squad of exactly 11 players. Import the DP optimal selection, or customize the roster above.
                      </p>
                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==========================================
            TAB 4: TOURNAMENT SCHEDULER (TOPO SORT)
            ========================================== */}
        {activeTab === 'scheduler' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header info */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">📅 Tournament Bracket & Topological Scheduler</h2>
                <p className="text-xs text-slate-400 max-w-3xl">
                  Modeling match dependencies as a <strong>Directed Acyclic Graph (DAG)</strong>. Quarter-Final winners feed Semi-Finals, leading to the Grand Finale. Kahn's Topological Sort linearizes the calendar, while our validator ensures no team plays on adjacent matches by scheduling <strong>Mandatory Rest Buffer Days</strong>.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl font-mono text-[11px] h-fit">
                <span className="text-slate-500 text-right">Complexity:</span>
                <span className="text-emerald-400 font-bold">O(V + E) Topological Sort</span>
              </div>
            </div>

            {/* Teams control board */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Teams controller (4/12 width) */}
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm h-fit">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span>Configure Roster Teams</span>
                </h3>

                {/* Team count alert */}
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs font-mono space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Bracket Mode:</span>
                    <span className="text-emerald-400 font-bold">{participatingTeams.length >= 8 ? "8-Team Full Tree" : "4-Team Mini Tree"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Active Teams:</span>
                    <span>{participatingTeams.length} / 8</span>
                  </div>
                </div>

                {/* Teams List (Toggle in/out) */}
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {participatingTeams.map((team, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-950 p-2 border border-slate-850 rounded text-xs">
                      <span className="font-bold font-mono text-white">{team}</span>
                      <button
                        onClick={() => setParticipatingTeams(prev => prev.filter(t => t !== team))}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                        title="Remove team"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Custom Team Form */}
                {participatingTeams.length < 8 ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength="4"
                      value={newTeamName}
                      placeholder="Add Team (e.g. KKR)"
                      onChange={e => setNewTeamName(e.target.value.toUpperCase())}
                      className="flex-grow bg-slate-950 border border-slate-800 rounded p-1.5 focus:border-emerald-500 focus:outline-none text-xs font-mono text-white"
                    />
                    <button
                      onClick={() => {
                        if (newTeamName.trim() && !participatingTeams.includes(newTeamName.trim())) {
                          setParticipatingTeams(prev => [...prev, newTeamName.trim()])
                          setNewTeamName('')
                        }
                      }}
                      className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3.5 rounded text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] text-center text-slate-500 font-mono">Maximum 8 teams active for the tournament bracket.</p>
                )}

                <div className="pt-2 border-t border-slate-800">
                  <button
                    onClick={resetBracketSimulations}
                    className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-mono py-1.5 rounded text-slate-300 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset Simulation Path</span>
                  </button>
                </div>
              </div>

              {/* Tournament Visual Tree Bracket (8/12 width) */}
              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-emerald-400" />
                    <span>Interactive Knockout Tournament Bracket</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Click teams to simulate winners</p>
                </div>

                {participatingTeams.length >= 4 ? (
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto">
                    {/* Visual tree structure using CSS Flexbox */}
                    <div className="flex justify-between items-center gap-6 min-w-[650px] py-4">
                      
                      {/* Column 1: Quarter Finals (Rendered only for 8 teams) */}
                      {participatingTeams.length >= 8 && (
                        <div className="flex flex-col gap-8 w-44">
                          <p className="text-[10px] font-mono text-slate-500 text-center uppercase tracking-widest border-b border-slate-800 pb-1 mb-2">Quarter-Finals</p>
                          
                          {/* QF1 */}
                          <div className="space-y-1">
                            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] font-mono space-y-1.5 relative">
                              <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">QF1</span>
                              <div 
                                onClick={() => setWinner("QF1", participatingTeams[0])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF1"] === participatingTeams[0] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[0]}</span>
                                {matchSimulations["QF1"] === participatingTeams[0] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                              <div 
                                onClick={() => setWinner("QF1", participatingTeams[7])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF1"] === participatingTeams[7] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[7]}</span>
                                {matchSimulations["QF1"] === participatingTeams[7] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            </div>
                          </div>

                          {/* QF2 */}
                          <div className="space-y-1">
                            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] font-mono space-y-1.5 relative">
                              <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">QF2</span>
                              <div 
                                onClick={() => setWinner("QF2", participatingTeams[3])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF2"] === participatingTeams[3] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[3]}</span>
                                {matchSimulations["QF2"] === participatingTeams[3] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                              <div 
                                onClick={() => setWinner("QF2", participatingTeams[4])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF2"] === participatingTeams[4] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[4]}</span>
                                {matchSimulations["QF2"] === participatingTeams[4] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            </div>
                          </div>

                          {/* QF3 */}
                          <div className="space-y-1">
                            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] font-mono space-y-1.5 relative">
                              <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">QF3</span>
                              <div 
                                onClick={() => setWinner("QF3", participatingTeams[1])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF3"] === participatingTeams[1] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[1]}</span>
                                {matchSimulations["QF3"] === participatingTeams[1] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                              <div 
                                onClick={() => setWinner("QF3", participatingTeams[6])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF3"] === participatingTeams[6] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[6]}</span>
                                {matchSimulations["QF3"] === participatingTeams[6] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            </div>
                          </div>

                          {/* QF4 */}
                          <div className="space-y-1">
                            <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-[10px] font-mono space-y-1.5 relative">
                              <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">QF4</span>
                              <div 
                                onClick={() => setWinner("QF4", participatingTeams[2])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF4"] === participatingTeams[2] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[2]}</span>
                                {matchSimulations["QF4"] === participatingTeams[2] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                              <div 
                                onClick={() => setWinner("QF4", participatingTeams[5])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["QF4"] === participatingTeams[5] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[5]}</span>
                                {matchSimulations["QF4"] === participatingTeams[5] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            </div>
                          </div>

                        </div>
                      )}

                      {/* Column 2: Semi Finals */}
                      <div className="flex flex-col gap-16 w-44">
                        <p className="text-[10px] font-mono text-slate-500 text-center uppercase tracking-widest border-b border-slate-800 pb-1 mb-2">Semi-Finals</p>
                        
                        {/* SF1 */}
                        <div className="space-y-1">
                          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[10px] font-mono space-y-2 relative">
                            <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">SF1</span>
                            
                            {/* Team A */}
                            {participatingTeams.length >= 8 ? (
                              <div 
                                onClick={() => matchSimulations["QF1"] && setWinner("SF1", matchSimulations["QF1"])}
                                className={`flex justify-between p-1 rounded ${matchSimulations["QF1"] ? 'cursor-pointer hover:bg-slate-800 text-slate-300' : 'text-slate-500'} ${matchSimulations["SF1"] === matchSimulations["QF1"] && matchSimulations["QF1"] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : ''}`}
                              >
                                <span>{matchSimulations["QF1"] || "Winner QF1"}</span>
                                {matchSimulations["SF1"] === matchSimulations["QF1"] && matchSimulations["QF1"] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            ) : (
                              <div 
                                onClick={() => setWinner("SF1", participatingTeams[0])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["SF1"] === participatingTeams[0] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[0]}</span>
                                {matchSimulations["SF1"] === participatingTeams[0] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            )}

                            {/* Team B */}
                            {participatingTeams.length >= 8 ? (
                              <div 
                                onClick={() => matchSimulations["QF2"] && setWinner("SF1", matchSimulations["QF2"])}
                                className={`flex justify-between p-1 rounded ${matchSimulations["QF2"] ? 'cursor-pointer hover:bg-slate-800 text-slate-300' : 'text-slate-500'} ${matchSimulations["SF1"] === matchSimulations["QF2"] && matchSimulations["QF2"] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : ''}`}
                              >
                                <span>{matchSimulations["QF2"] || "Winner QF2"}</span>
                                {matchSimulations["SF1"] === matchSimulations["QF2"] && matchSimulations["QF2"] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            ) : (
                              <div 
                                onClick={() => setWinner("SF1", participatingTeams[3])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["SF1"] === participatingTeams[3] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[3]}</span>
                                {matchSimulations["SF1"] === participatingTeams[3] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* SF2 */}
                        <div className="space-y-1">
                          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-[10px] font-mono space-y-2 relative">
                            <span className="absolute -top-2 left-2 bg-slate-950 text-[9px] px-1 text-slate-500">SF2</span>
                            
                            {/* Team A */}
                            {participatingTeams.length >= 8 ? (
                              <div 
                                onClick={() => matchSimulations["QF3"] && setWinner("SF2", matchSimulations["QF3"])}
                                className={`flex justify-between p-1 rounded ${matchSimulations["QF3"] ? 'cursor-pointer hover:bg-slate-800 text-slate-300' : 'text-slate-500'} ${matchSimulations["SF2"] === matchSimulations["QF3"] && matchSimulations["QF3"] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : ''}`}
                              >
                                <span>{matchSimulations["QF3"] || "Winner QF3"}</span>
                                {matchSimulations["SF2"] === matchSimulations["QF3"] && matchSimulations["QF3"] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            ) : (
                              <div 
                                onClick={() => setWinner("SF2", participatingTeams[1])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["SF2"] === participatingTeams[1] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[1]}</span>
                                {matchSimulations["SF2"] === participatingTeams[1] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            )}

                            {/* Team B */}
                            {participatingTeams.length >= 8 ? (
                              <div 
                                onClick={() => matchSimulations["QF4"] && setWinner("SF2", matchSimulations["QF4"])}
                                className={`flex justify-between p-1 rounded ${matchSimulations["QF4"] ? 'cursor-pointer hover:bg-slate-800 text-slate-300' : 'text-slate-500'} ${matchSimulations["SF2"] === matchSimulations["QF4"] && matchSimulations["QF4"] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : ''}`}
                              >
                                <span>{matchSimulations["QF4"] || "Winner QF4"}</span>
                                {matchSimulations["SF2"] === matchSimulations["QF4"] && matchSimulations["QF4"] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            ) : (
                              <div 
                                onClick={() => setWinner("SF2", participatingTeams[2])}
                                className={`flex justify-between p-1 rounded cursor-pointer ${matchSimulations["SF2"] === participatingTeams[2] ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'}`}
                              >
                                <span>{participatingTeams[2]}</span>
                                {matchSimulations["SF2"] === participatingTeams[2] && <Check className="w-3 h-3 text-emerald-400" />}
                              </div>
                            )}
                          </div>
                        </div>

                      </div>

                      {/* Column 3: Finals */}
                      <div className="flex flex-col gap-6 w-48 justify-center">
                        <p className="text-[10px] font-mono text-slate-500 text-center uppercase tracking-widest border-b border-slate-800 pb-1 mb-2">Grand Finale</p>
                        
                        <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-4 text-[10px] font-mono space-y-3 relative glow-green">
                          <span className="absolute -top-2 left-4 bg-slate-950 text-[9px] px-1.5 text-emerald-400 font-bold border border-emerald-500/20 rounded">FINALS</span>
                          
                          <div 
                            onClick={() => matchSimulations["SF1"] && setWinner("Final", matchSimulations["SF1"])}
                            className={`flex justify-between p-1.5 rounded ${matchSimulations["SF1"] ? 'cursor-pointer hover:bg-slate-800 text-slate-200' : 'text-slate-500'} ${matchSimulations["Final"] === matchSimulations["SF1"] && matchSimulations["SF1"] ? 'bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/30' : ''}`}
                          >
                            <span className="truncate pr-1">{matchSimulations["SF1"] || "Winner SF1"}</span>
                            {matchSimulations["Final"] === matchSimulations["SF1"] && matchSimulations["SF1"] && <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />}
                          </div>

                          <div 
                            onClick={() => matchSimulations["SF2"] && setWinner("Final", matchSimulations["SF2"])}
                            className={`flex justify-between p-1.5 rounded ${matchSimulations["SF2"] ? 'cursor-pointer hover:bg-slate-800 text-slate-200' : 'text-slate-500'} ${matchSimulations["Final"] === matchSimulations["SF2"] && matchSimulations["SF2"] ? 'bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/30' : ''}`}
                          >
                            <span className="truncate pr-1">{matchSimulations["SF2"] || "Winner SF2"}</span>
                            {matchSimulations["Final"] === matchSimulations["SF2"] && matchSimulations["SF2"] && <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />}
                          </div>
                        </div>

                        {/* Champion Spotlight! */}
                        {matchSimulations["Final"] && (
                          <div className="bg-emerald-500 text-slate-950 p-3.5 rounded-xl text-center space-y-1 shadow-lg animate-bounce-slow">
                            <p className="text-[9px] font-bold uppercase tracking-widest font-mono">🏆 Tournament Champion</p>
                            <p className="text-base font-black tracking-tight">{matchSimulations["Final"]}</p>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-xs font-mono text-center py-20 bg-slate-950 rounded-xl border border-slate-850">
                    Add at least 4 participating teams to launch the tournament bracket!
                  </p>
                )}

              </div>

            </div>

            {/* Generated Chronological Table Output */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold text-sm text-white">Chronological Match Schedule (Linearized by Topo Sort)</span>
                </div>
                <span className="bg-slate-950 border border-slate-800 px-3 py-1 rounded text-[10px] font-mono text-slate-400">
                  Total Slots: {tournamentSchedule.length}
                </span>
              </div>

              {/* Table Container */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-widest text-[9px] bg-slate-950">
                      <th className="p-3">Slot ID</th>
                      <th className="p-3">Stage Node</th>
                      <th className="p-3">Matchup</th>
                      <th className="p-3">Match Phase</th>
                      <th className="p-3">Venue / Recovery Center</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 bg-slate-900/50">
                    {tournamentSchedule.map((match, idx) => {
                      const isRest = match.isRestDay
                      
                      return (
                        <tr 
                          key={idx} 
                          className={`hover:bg-slate-800/40 transition-colors ${
                            isRest ? 'bg-emerald-950/20 text-emerald-400' : 'text-slate-300'
                          }`}
                        >
                          <td className="p-3 font-bold">{match.matchId}</td>
                          <td className="p-3 font-semibold text-white">{match.id}</td>
                          <td className="p-3">
                            {isRest ? (
                              <span className="flex items-center gap-1.5 font-bold">
                                🛌 Rest Interval
                              </span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{match.resolvedTeamA}</span>
                                <span className="text-slate-500 font-normal">vs</span>
                                <span className="font-bold text-white">{match.resolvedTeamB}</span>
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${
                              isRest 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : match.phase.includes("Final")
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  : 'bg-slate-950 text-slate-400 border border-slate-800'
                            }`}>
                              {match.phase}
                            </span>
                          </td>
                          <td className="p-3 text-slate-400">{match.venue}</td>
                          <td className="p-3">
                            {isRest ? (
                              <span className="text-emerald-400 font-semibold animate-pulse-slow">Mandatory Recovery</span>
                            ) : match.winner ? (
                              <span className="text-emerald-400 font-bold flex items-center gap-1">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                <span>Completed ({match.winner})</span>
                              </span>
                            ) : (
                              <span className="text-slate-500">Awaiting Simulation</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                    {tournamentSchedule.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-slate-500 font-mono">
                          Bracket matches are currently unpopulated. Ensure at least 4 teams are active.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* ==========================================
          Footer Section (Humble & Professional)
          ========================================== */}
      <footer className="bg-[#0f172a] border-t border-slate-800 py-6 px-6 mt-12 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Cricket Match Optimizer. All Rights Reserved.</p>
          <div className="flex gap-4">
            <span className="text-slate-400">⚡ Dynamic Programming</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">🌲 Graph DAG Sort</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">📈 Brutalist Sports Analytics</span>
          </div>
        </div>
      </footer>

    </div>
  )
}
