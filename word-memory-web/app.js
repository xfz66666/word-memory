const STORAGE_KEY = "word-memory-web-progress-v1"
const DAILY_GOAL = 60

let words = []
let state = {
  currentIndex: 0,
  book: "all",
  mode: "all",
  orderMode: "sequence",
  showMeaning: true,
  progress: defaultProgress()
}

const $ = (id) => document.getElementById(id)

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function todayKey() {
  return formatDate(new Date())
}

function yesterdayKey() {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return formatDate(date)
}

function defaultProgress() {
  return {
    knownIds: [],
    reviewIds: [],
    favoriteIds: [],
    history: [],
    studiedByDate: {},
    yesterdayReviewByDate: {},
    todayKey: todayKey(),
    todayCount: 0
  }
}

function loadProgress() {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")
  const progress = { ...defaultProgress(), ...(stored || {}) }
  progress.studiedByDate = progress.studiedByDate || {}
  progress.yesterdayReviewByDate = progress.yesterdayReviewByDate || {}
  if (progress.todayKey !== todayKey()) {
    progress.todayKey = todayKey()
    progress.todayCount = 0
  }
  return progress
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  state.progress = progress
  renderStats()
}

function uniqueIds(ids) {
  return Array.from(new Set(ids))
}

function getYesterdayReviewIds(progress = state.progress) {
  const yesterdayIds = progress.studiedByDate[yesterdayKey()] || []
  const reviewedIds = progress.yesterdayReviewByDate[todayKey()] || []
  const reviewedSet = new Set(reviewedIds)
  return yesterdayIds.filter((id) => !reviewedSet.has(id))
}

function getVisibleWords() {
  const bookWords = state.book === "all"
    ? words
    : words.filter((item) => item.tags ? item.tags.includes(state.book) : item.level === state.book)

  if (state.mode === "yesterday") {
    const reviewIds = new Set(getYesterdayReviewIds())
    return bookWords.filter((item) => reviewIds.has(item.id))
  }
  if (state.mode === "review") {
    return bookWords.filter((item) => state.progress.reviewIds.includes(item.id))
  }
  if (state.mode === "favorite") {
    return bookWords.filter((item) => state.progress.favoriteIds.includes(item.id))
  }
  return bookWords
}

function currentWord() {
  const visibleWords = getVisibleWords()
  state.currentIndex = Math.min(state.currentIndex, Math.max(visibleWords.length - 1, 0))
  return visibleWords[state.currentIndex] || null
}

function renderStats() {
  const progress = state.progress
  const learnedIds = new Set([...progress.knownIds, ...progress.reviewIds])
  const percent = Math.min(100, Math.round((progress.todayCount / DAILY_GOAL) * 100))
  $("todayCount").textContent = progress.todayCount
  $("todayInline").textContent = progress.todayCount
  $("dailyGoal").textContent = DAILY_GOAL
  $("progressFill").style.width = `${percent}%`
  $("learnedCount").textContent = learnedIds.size
  $("yesterdayCount").textContent = getYesterdayReviewIds(progress).length
  $("reviewCount").textContent = progress.reviewIds.length
  $("favoriteCount").textContent = progress.favoriteIds.length
}

function renderWord() {
  const word = currentWord()
  $("wordCard").classList.toggle("hidden", !word)
  $("emptyCard").classList.toggle("hidden", Boolean(word))
  if (!word) return

  $("level").textContent = word.level
  $("wordText").textContent = word.word
  $("phonetic").textContent = word.phonetic || ""
  $("meaning").textContent = word.meaning || ""
  $("phrase").textContent = word.phrase || ""
  $("example").textContent = word.example || ""
  const favorite = state.progress.favoriteIds.includes(word.id)
  $("favoriteBtn").textContent = favorite ? "★" : "☆"
  $("favoriteBtn").classList.toggle("selected", favorite)
  $("meaningBox").classList.toggle("hidden", !state.showMeaning)
  $("toggleMeaning").textContent = state.showMeaning ? "隐藏释义" : "显示释义"
}

function renderActiveButtons() {
  document.querySelectorAll("[data-book]").forEach((button) => {
    button.classList.toggle("active", button.dataset.book === state.book)
  })
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode)
  })
  document.querySelectorAll("[data-order]").forEach((button) => {
    button.classList.toggle("active", button.dataset.order === state.orderMode)
  })
}

function render() {
  renderStats()
  renderActiveButtons()
  renderWord()
}

function switchMode(mode) {
  state.mode = mode
  state.currentIndex = 0
  state.showMeaning = mode === "all"
  render()
}

function nextWord() {
  const visibleWords = getVisibleWords()
  if (!visibleWords.length) return render()
  if (state.orderMode === "random") {
    randomWord()
    return
  }
  state.currentIndex = (state.currentIndex + 1) % visibleWords.length
  state.showMeaning = state.mode === "all"
  render()
}

function randomWord() {
  const visibleWords = getVisibleWords()
  if (!visibleWords.length) return render()
  let nextIndex = Math.floor(Math.random() * visibleWords.length)
  if (visibleWords.length > 1 && nextIndex === state.currentIndex) {
    nextIndex = (nextIndex + 1) % visibleWords.length
  }
  state.currentIndex = nextIndex
  state.showMeaning = state.mode === "all"
  render()
}

function markWord(result) {
  const word = currentWord()
  if (!word) return
  const progress = state.progress
  const knownIds = progress.knownIds.filter((id) => id !== word.id)
  const reviewIds = progress.reviewIds.filter((id) => id !== word.id)
  const today = todayKey()
  const studiedToday = progress.studiedByDate[today] || []
  const reviewedToday = progress.yesterdayReviewByDate[today] || []
  const isNewStudy = state.mode === "all" && !progress.knownIds.includes(word.id) && !progress.reviewIds.includes(word.id)
  const nextProgress = {
    ...progress,
    knownIds: result === "known" ? [...knownIds, word.id] : knownIds,
    reviewIds: result === "unknown" ? [...reviewIds, word.id] : reviewIds,
    todayCount: state.mode === "all" ? progress.todayCount + 1 : progress.todayCount,
    studiedByDate: {
      ...progress.studiedByDate,
      [today]: isNewStudy ? uniqueIds([...studiedToday, word.id]) : studiedToday
    },
    yesterdayReviewByDate: {
      ...progress.yesterdayReviewByDate,
      [today]: state.mode === "yesterday" ? uniqueIds([...reviewedToday, word.id]) : reviewedToday
    },
    history: [
      ...progress.history.slice(-199),
      { id: word.id, mode: state.mode, result, date: today, time: Date.now() }
    ]
  }
  saveProgress(nextProgress)
  if (state.mode === "yesterday" && !getYesterdayReviewIds(nextProgress).length) {
    switchMode("all")
    return
  }
  nextWord()
}

function bindEvents() {
  document.querySelectorAll("[data-book]").forEach((button) => {
    button.addEventListener("click", () => {
      state.book = button.dataset.book
      state.currentIndex = 0
      render()
    })
  })
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => switchMode(button.dataset.mode))
  })
  document.querySelectorAll("[data-order]").forEach((button) => {
    button.addEventListener("click", () => {
      state.orderMode = button.dataset.order
      if (state.orderMode === "random") randomWord()
      else render()
    })
  })
  $("toggleMeaning").addEventListener("click", () => {
    state.showMeaning = !state.showMeaning
    renderWord()
  })
  $("favoriteBtn").addEventListener("click", () => {
    const word = currentWord()
    if (!word) return
    const ids = state.progress.favoriteIds.includes(word.id)
      ? state.progress.favoriteIds.filter((id) => id !== word.id)
      : [...state.progress.favoriteIds, word.id]
    saveProgress({ ...state.progress, favoriteIds: ids })
    renderWord()
  })
  $("knownBtn").addEventListener("click", () => markWord("known"))
  $("unknownBtn").addEventListener("click", () => markWord("unknown"))
  $("nextBtn").addEventListener("click", nextWord)
  $("prevBtn").addEventListener("click", () => {
    const visibleWords = getVisibleWords()
    if (!visibleWords.length) return render()
    state.currentIndex = (state.currentIndex - 1 + visibleWords.length) % visibleWords.length
    state.showMeaning = state.mode === "all"
    render()
  })
  $("resetBtn").addEventListener("click", () => {
    if (!confirm("确认清空学习记录、错词和收藏吗？")) return
    state.progress = defaultProgress()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress))
    state.currentIndex = 0
    state.mode = "all"
    state.book = "all"
    state.orderMode = "sequence"
    state.showMeaning = true
    render()
  })
}

async function init() {
  words = await fetch("/word-memory-web/words.json").then((res) => res.json())
  state.progress = loadProgress()
  state.mode = getYesterdayReviewIds(state.progress).length ? "yesterday" : "all"
  state.showMeaning = state.mode === "all"
  bindEvents()
  render()
}

init()
