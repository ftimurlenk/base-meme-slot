export interface SpinState {
  dateKey: string;
  spinsRemaining: number;
  streak: number;
  inventory: Record<string, number>;
}

const STORAGE_KEY = 'base-meme-slot-state';

export function todayKey(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export function yesterdayKey(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
}

export function loadState(): SpinState {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return {
      dateKey: '',
      spinsRemaining: 0,
      streak: 0,
      inventory: {}
    };
  }
  
  try {
    const state = JSON.parse(stored) as SpinState;
    // Ensure inventory exists
    if (!state.inventory) {
      state.inventory = {};
    }
    return state;
  } catch {
    return {
      dateKey: '',
      spinsRemaining: 0,
      streak: 0,
      inventory: {}
    };
  }
}

export function saveState(state: SpinState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function checkAndResetDaily(state: SpinState): SpinState {
  const today = todayKey();
  
  if (state.dateKey !== today) {
    // It's a new day, reset spins to 0 until check-in
    return {
      ...state,
      dateKey: today,
      spinsRemaining: 0
    };
  }
  
  return state;
}

export function performDailyCheckIn(state: SpinState): SpinState {
  const today = todayKey();
  const yesterday = yesterdayKey();
  
  let newStreak = state.streak;
  
  // Calculate streak
  if (state.dateKey === yesterday) {
    // Continuing streak from yesterday
    newStreak = state.streak + 1;
  } else if (state.dateKey !== today) {
    // Streak broken, start from 1
    newStreak = 1;
  }
  // If already checked in today (dateKey === today), keep current streak
  
  const newState: SpinState = {
    ...state,
    dateKey: today,
    spinsRemaining: 5,
    streak: newStreak
  };
  
  saveState(newState);
  return newState;
}

// Helper to get username from URL params
export function getUsername(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('u') || params.get('username') || 'anon';
}

// UTC reset helper (bonus)
export function getUTCDateKey(): string {
  const now = new Date();
  const utc = new Date(now.getTime() + now.getTimezoneOffset() * 60000);
  return `${utc.getFullYear()}-${String(utc.getMonth() + 1).padStart(2, '0')}-${String(utc.getDate()).padStart(2, '0')}`;
}
