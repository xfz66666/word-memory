const words = require("./words")

const STORAGE_KEY = "word-memory-progress-v1"
const DAILY_GOAL = 60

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

function uniqueIds(ids) {
  return Array.from(new Set(ids))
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

Page({
  data: {
    words,
    currentIndex: 0,
    currentWord: words[0],
    showMeaning: true,
    book: "all",
    mode: "all",
    orderMode: "sequence",
    progress: defaultProgress(),
    dailyGoal: DAILY_GOAL,
    progressPercent: 0,
    isFavorite: false,
    stats: {
      learned: 0,
      known: 0,
      review: 0,
      favorites: 0,
      today: 0,
      yesterday: 0
    }
  },

  onLoad() {
    const progress = this.loadProgress()
    const initialMode = this.getYesterdayReviewIds(progress).length ? "yesterday" : "all"
    this.setData({ progress, mode: initialMode }, () => {
      this.refreshCurrentWord()
      this.refreshStats()
    })
  },

  loadProgress() {
    const stored = wx.getStorageSync(STORAGE_KEY)
    if (!stored) {
      return defaultProgress()
    }

    const progress = {
      ...defaultProgress(),
      ...stored,
      studiedByDate: stored.studiedByDate || {},
      yesterdayReviewByDate: stored.yesterdayReviewByDate || {}
    }

    if (progress.todayKey !== todayKey()) {
      progress.todayKey = todayKey()
      progress.todayCount = 0
    }

    return progress
  },

  saveProgress(progress) {
    wx.setStorageSync(STORAGE_KEY, progress)
    this.setData({ progress }, () => {
      this.refreshStats()
    })
  },

  getYesterdayReviewIds(progress = this.data.progress) {
    const yesterdayIds = progress.studiedByDate[yesterdayKey()] || []
    const reviewedIds = progress.yesterdayReviewByDate[todayKey()] || []
    const reviewedSet = new Set(reviewedIds)
    return yesterdayIds.filter((id) => !reviewedSet.has(id))
  },

  getVisibleWords() {
    const { book, mode, progress } = this.data
    const bookWords = book === "all"
      ? words
      : words.filter((item) => item.tags ? item.tags.includes(book) : item.level === book)

    if (mode === "yesterday") {
      const reviewIds = new Set(this.getYesterdayReviewIds(progress))
      return bookWords.filter((item) => reviewIds.has(item.id))
    }
    if (mode === "review") {
      return bookWords.filter((item) => progress.reviewIds.includes(item.id))
    }
    if (mode === "favorite") {
      return bookWords.filter((item) => progress.favoriteIds.includes(item.id))
    }
    return bookWords
  },

  refreshCurrentWord() {
    const visibleWords = this.getVisibleWords()
    const currentIndex = Math.min(this.data.currentIndex, Math.max(visibleWords.length - 1, 0))
    const currentWord = visibleWords[currentIndex] || null
    const isFavorite = currentWord
      ? this.data.progress.favoriteIds.includes(currentWord.id)
      : false

    this.setData({
      currentIndex,
      currentWord,
      isFavorite,
      showMeaning: this.data.mode === "all"
    })
  },

  refreshStats() {
    const { progress } = this.data
    const learnedIds = new Set([...progress.knownIds, ...progress.reviewIds])
    const progressPercent = Math.min(100, Math.round((progress.todayCount / DAILY_GOAL) * 100))

    this.setData({
      progressPercent,
      stats: {
        learned: learnedIds.size,
        known: progress.knownIds.length,
        review: progress.reviewIds.length,
        favorites: progress.favoriteIds.length,
        today: progress.todayCount,
        yesterday: this.getYesterdayReviewIds(progress).length
      }
    })
  },

  switchBook(event) {
    const book = event.currentTarget.dataset.book
    this.setData({ book, currentIndex: 0 }, () => {
      this.refreshCurrentWord()
    })
  },

  switchMode(event) {
    const mode = event.currentTarget.dataset.mode
    this.setData({ mode, currentIndex: 0 }, () => {
      this.refreshCurrentWord()
    })
  },

  switchOrderMode(event) {
    const orderMode = event.currentTarget.dataset.orderMode
    this.setData({ orderMode }, () => {
      if (orderMode === "random") {
        this.randomWord()
      } else {
        this.refreshCurrentWord()
      }
    })
  },

  toggleMeaning() {
    this.setData({
      showMeaning: !this.data.showMeaning
    })
  },

  toggleFavorite() {
    const { currentWord, progress } = this.data
    if (!currentWord) {
      return
    }

    const favoriteIds = progress.favoriteIds.includes(currentWord.id)
      ? progress.favoriteIds.filter((id) => id !== currentWord.id)
      : [...progress.favoriteIds, currentWord.id]

    this.saveProgress({ ...progress, favoriteIds })
    this.setData({ isFavorite: favoriteIds.includes(currentWord.id) })
  },

  markKnown() {
    this.markWord("known")
  },

  markUnknown() {
    this.markWord("unknown")
  },

  markWord(result) {
    const { currentWord, progress, mode } = this.data
    if (!currentWord) {
      return
    }

    const knownIds = progress.knownIds.filter((id) => id !== currentWord.id)
    const reviewIds = progress.reviewIds.filter((id) => id !== currentWord.id)
    const today = todayKey()
    const studiedToday = progress.studiedByDate[today] || []
    const yesterdayReviewedToday = progress.yesterdayReviewByDate[today] || []
    const isNewStudy = mode === "all" && !progress.knownIds.includes(currentWord.id) && !progress.reviewIds.includes(currentWord.id)

    const nextProgress = {
      ...progress,
      knownIds: result === "known" ? [...knownIds, currentWord.id] : knownIds,
      reviewIds: result === "unknown" ? [...reviewIds, currentWord.id] : reviewIds,
      todayCount: mode === "all" ? progress.todayCount + 1 : progress.todayCount,
      studiedByDate: {
        ...progress.studiedByDate,
        [today]: isNewStudy ? uniqueIds([...studiedToday, currentWord.id]) : studiedToday
      },
      yesterdayReviewByDate: {
        ...progress.yesterdayReviewByDate,
        [today]: mode === "yesterday" ? uniqueIds([...yesterdayReviewedToday, currentWord.id]) : yesterdayReviewedToday
      },
      history: [
        ...progress.history.slice(-199),
        {
          id: currentWord.id,
          mode,
          result,
          date: today,
          time: Date.now()
        }
      ]
    }

    this.saveProgress(nextProgress)
    if (mode === "yesterday" && this.getYesterdayReviewIds(nextProgress).length === 0) {
      this.setData({ mode: "all", currentIndex: 0 }, () => {
        this.refreshCurrentWord()
      })
      return
    }
    this.nextWord()
  },

  nextWord() {
    const visibleWords = this.getVisibleWords()
    if (visibleWords.length === 0) {
      this.refreshCurrentWord()
      return
    }

    if (this.data.orderMode === "random") {
      this.randomWord()
      return
    }

    const currentIndex = (this.data.currentIndex + 1) % visibleWords.length
    this.setData({ currentIndex }, () => {
      this.refreshCurrentWord()
    })
  },

  randomWord() {
    const visibleWords = this.getVisibleWords()
    if (visibleWords.length === 0) {
      this.refreshCurrentWord()
      return
    }

    let currentIndex = Math.floor(Math.random() * visibleWords.length)
    if (visibleWords.length > 1 && currentIndex === this.data.currentIndex) {
      currentIndex = (currentIndex + 1) % visibleWords.length
    }
    this.setData({ currentIndex }, () => {
      this.refreshCurrentWord()
    })
  },

  previousWord() {
    const visibleWords = this.getVisibleWords()
    if (visibleWords.length === 0) {
      this.refreshCurrentWord()
      return
    }

    const currentIndex = (this.data.currentIndex - 1 + visibleWords.length) % visibleWords.length
    this.setData({ currentIndex }, () => {
      this.refreshCurrentWord()
    })
  },

  resetProgress() {
    wx.showModal({
      title: "重置进度",
      content: "确认清空学习记录、错词和收藏吗？",
      confirmText: "重置",
      confirmColor: "#c2410c",
      success: (res) => {
        if (!res.confirm) {
          return
        }

        const progress = defaultProgress()
        wx.setStorageSync(STORAGE_KEY, progress)
        this.setData({
          progress,
          currentIndex: 0,
          book: "all",
          mode: "all",
          orderMode: "sequence"
        }, () => {
          this.refreshCurrentWord()
          this.refreshStats()
        })
      }
    })
  }
})
