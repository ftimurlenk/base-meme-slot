import { useState, useEffect } from 'react';
import { SlotMachine, SYMBOLS, Symbol } from './components/SlotMachine';
import {
  loadState,
  saveState,
  checkAndResetDaily,
  performDailyCheckIn,
  getUsername,
  SpinState
} from './utils/storage';
import './styles.css';

function App() {
  const [gameState, setGameState] = useState<SpinState>(() => {
    const loaded = loadState();
    return checkAndResetDaily(loaded);
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<string>('');
  const [lastWin, setLastWin] = useState(false);
  const [username] = useState(() => getUsername());
  const [canCheckIn, setCanCheckIn] = useState(false);

  // Check if check-in is available
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setCanCheckIn(gameState.dateKey !== today || gameState.spinsRemaining === 0);
  }, [gameState]);

  // Save state whenever it changes
  useEffect(() => {
    saveState(gameState);
  }, [gameState]);

  const handleDailyCheckIn = () => {
    const newState = performDailyCheckIn(gameState);
    setGameState(newState);
    setLastResult('Daily check-in complete! You received 5 spins.');
  };

  const handleSpin = () => {
    if (gameState.spinsRemaining <= 0 || isSpinning) return;
    
    setIsSpinning(true);
    setLastWin(false);
    setLastResult('');
    
    // Decrease spins
    setGameState(prev => ({
      ...prev,
      spinsRemaining: prev.spinsRemaining - 1
    }));
  };

  const handleSpinEnd = (result: Symbol[][]) => {
    setIsSpinning(false);
    
    // Check middle row for wins (index 1 in each reel)
    const middleRow = result.map(reel => reel[1]);
    
    // Check if all three middle symbols match
    if (middleRow[0].id === middleRow[1].id && middleRow[1].id === middleRow[2].id) {
      const winningSymbol = middleRow[0];
      setLastWin(true);
      setLastResult(`WIN! 3× ${winningSymbol.label} — you earned one ${winningSymbol.label}!`);
      
      // Add to inventory
      setGameState(prev => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [winningSymbol.id]: (prev.inventory[winningSymbol.id] || 0) + 1
        }
      }));
    } else {
      setLastResult('No win this time. Try again!');
    }
  };

  // Get inventory items for display
  const inventoryItems = Object.entries(gameState.inventory)
    .filter(([_, count]) => count > 0)
    .map(([tokenId, count]) => {
      const symbol = SYMBOLS.find(s => s.id === tokenId);
      return { symbol, count };
    })
    .filter(item => item.symbol);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo-section">
          <div className="logo-mark"></div>
          <h1 className="logo-text">Base Meme Slot</h1>
        </div>
        <div className="username-chip">
          @{username}
        </div>
      </header>

      {/* Status */}
      <div className="status-section">
        <div className="status-item">
          <span className="status-label">Spins left today:</span>
          <span className="status-value">{gameState.spinsRemaining}</span>
        </div>
        {gameState.streak > 0 && (
          <div className="status-item">
            <span className="status-label">Streak:</span>
            <span className="status-value streak">{gameState.streak} days 🔥</span>
          </div>
        )}
      </div>

      {/* Slot Machine */}
      <div className="game-container">
        <SlotMachine
          isSpinning={isSpinning}
          onSpinEnd={handleSpinEnd}
          lastWin={lastWin}
        />
      </div>

      {/* Result Message */}
      {lastResult && (
        <div className={`result-message ${lastWin ? 'win' : ''}`}>
          {lastResult}
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-section">
        {canCheckIn ? (
          <button
            className="btn btn-checkin"
            onClick={handleDailyCheckIn}
            disabled={isSpinning}
          >
            Daily Check-in (+5 spins)
          </button>
        ) : gameState.spinsRemaining > 0 ? (
          <button
            className="btn btn-spin"
            onClick={handleSpin}
            disabled={isSpinning || gameState.spinsRemaining <= 0}
          >
            {isSpinning ? 'Spinning...' : 'SPIN'}
          </button>
        ) : (
          <div className="no-spins-message">
            No spins remaining. Come back tomorrow!
          </div>
        )}
      </div>

      {/* Win Action Buttons (placeholder) */}
      {lastWin && (
        <div className="win-actions">
          <button className="btn btn-secondary" disabled>
            Cast on Farcaster
          </button>
          <button className="btn btn-secondary" disabled>
            View TX
          </button>
        </div>
      )}

      {/* Inventory */}
      <div className="inventory-section">
        <h3 className="inventory-title">Your Inventory</h3>
        {inventoryItems.length > 0 ? (
          <div className="inventory-grid">
            {inventoryItems.map(({ symbol, count }) => (
              symbol && (
                <div key={symbol.id} className="inventory-item">
                  <img src={symbol.icon} alt={symbol.label} className="inventory-icon" />
                  <div className="inventory-details">
                    <span className="inventory-label">{symbol.label}</span>
                    <span className="inventory-count">×{count}</span>
                  </div>
                </div>
              )
            ))}
          </div>
        ) : (
          <p className="inventory-empty">
            Win tokens by matching 3 in the middle row!
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
