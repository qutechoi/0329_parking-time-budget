import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'parking-budget-v1'
const MONTHLY_LIMIT_MINUTES = 90 * 60

function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatMinutes(totalMinutes) {
  const safe = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(safe / 60)
  const minutes = safe % 60
  return `${hours}시간 ${minutes}분`
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function createInitialState() {
  return {
    monthlyLimitMinutes: MONTHLY_LIMIT_MINUTES,
    activeEntryAt: null,
    recordsByMonth: {},
  }
}

function App() {
  const [appState, setAppState] = useState(() => {
    const saved = loadState()
    return saved ? { ...createInitialState(), ...saved } : createInitialState()
  })
  const [notice, setNotice] = useState('')
  const currentMonthKey = getMonthKey()

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState))
  }, [appState])

  const monthlyRecords = useMemo(
    () => appState.recordsByMonth[currentMonthKey] ?? [],
    [appState.recordsByMonth, currentMonthKey],
  )

  const usedMinutes = useMemo(
    () => monthlyRecords.reduce((sum, record) => sum + (record.durationMinutes ?? 0), 0),
    [monthlyRecords],
  )

  const remainingMinutes = Math.max(0, appState.monthlyLimitMinutes - usedMinutes)
  const usagePercent = Math.min(100, (usedMinutes / appState.monthlyLimitMinutes) * 100)

  const handleEntry = () => {
    if (appState.activeEntryAt) return
    const now = new Date().toISOString()
    setAppState((current) => ({ ...current, activeEntryAt: now }))
    setNotice(`입차 기록: ${formatDateTime(now)}`)
  }

  const handleExit = () => {
    if (!appState.activeEntryAt) return

    const exitAt = new Date().toISOString()
    const durationMinutes = Math.max(
      1,
      Math.round((new Date(exitAt) - new Date(appState.activeEntryAt)) / 60000),
    )

    const newRecord = {
      id: crypto.randomUUID(),
      entryAt: appState.activeEntryAt,
      exitAt,
      durationMinutes,
    }

    setAppState((current) => ({
      ...current,
      activeEntryAt: null,
      recordsByMonth: {
        ...current.recordsByMonth,
        [currentMonthKey]: [newRecord, ...(current.recordsByMonth[currentMonthKey] ?? [])],
      },
    }))

    setNotice(`출차 완료 — 이번 사용 시간 ${formatMinutes(durationMinutes)}`)
  }

  const handleReset = () => {
    setAppState(createInitialState())
    setNotice('모든 기록을 초기화했어.')
  }

  const activeDurationText = useMemo(() => {
    if (!appState.activeEntryAt) return '주차 중 아님'
    return `${formatDateTime(appState.activeEntryAt)}에 입차 기록됨`
  }, [appState.activeEntryAt])

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">0329 Parking Utility</span>
          <h1>주차 남은 시간 계산기</h1>
          <p>
            입차와 출차 버튼만 눌러서 월 90시간 주차 사용량을 관리하는 웹앱이야.
            GitHub Pages에 올려도 바로 쓸 수 있게 localStorage 기반으로 만들었어.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-card accent">
            <span>이번 달 남은 시간</span>
            <strong>{formatMinutes(remainingMinutes)}</strong>
          </div>
          <div className="stat-card">
            <span>이번 달 사용 시간</span>
            <strong>{formatMinutes(usedMinutes)}</strong>
          </div>
          <div className="stat-card">
            <span>현재 상태</span>
            <strong>{appState.activeEntryAt ? '입차 상태' : '대기 상태'}</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="panel action-panel">
          <div className="section-head">
            <div>
              <p className="mini-label">CONTROL</p>
              <h2>입차 / 출차</h2>
            </div>
            <span className="helper-chip">월 한도 90시간</span>
          </div>

          <div className="button-row">
            <button className="primary-button entry" type="button" onClick={handleEntry} disabled={Boolean(appState.activeEntryAt)}>
              입차 버튼
            </button>
            <button className="primary-button exit" type="button" onClick={handleExit} disabled={!appState.activeEntryAt}>
              출차 버튼
            </button>
            <button className="ghost-button" type="button" onClick={handleReset}>
              리셋
            </button>
          </div>

          <div className="active-box">
            <span>현재 주차 상태</span>
            <strong>{activeDurationText}</strong>
          </div>

          <div className="progress-card">
            <div className="progress-meta">
              <span>이번 달 사용률</span>
              <strong>{usagePercent.toFixed(1)}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-bar" style={{ width: `${usagePercent}%` }} />
            </div>
          </div>

          {notice ? <p className="notice-text">{notice}</p> : null}
        </article>

        <article className="panel history-panel">
          <div className="section-head">
            <div>
              <p className="mini-label">HISTORY</p>
              <h2>{currentMonthKey} 기록</h2>
            </div>
            <span className="helper-chip">localStorage 저장</span>
          </div>

          {monthlyRecords.length === 0 ? (
            <div className="empty-state">
              <p>아직 이번 달 주차 기록이 없어.</p>
              <span>입차 버튼부터 눌러서 시작하면 돼.</span>
            </div>
          ) : (
            <div className="record-list">
              {monthlyRecords.map((record) => (
                <article key={record.id} className="record-card">
                  <div className="record-top">
                    <strong>{formatMinutes(record.durationMinutes)}</strong>
                    <span>{formatDateTime(record.entryAt)} → {formatDateTime(record.exitAt)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </article>
      </section>
    </main>
  )
}

export default App
