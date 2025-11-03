# Base Meme Slot - Farcaster Mini-App

A smooth, GPU-accelerated slot machine game for Farcaster with daily check-ins and inventory system.

## Features

- 🎰 **3x3 Slot Machine** - Only middle row wins
- ✨ **Smooth Animations** - GPU-accelerated using requestAnimationFrame
- 📅 **Daily Check-in System** - Get 5 spins daily with streak tracking
- 🏆 **Token Inventory** - Win and collect BASE, BRETT, DEGEN, TOSHI, and MOCHI tokens
- 🎊 **Win Effects** - Confetti, shake, and glow animations on wins
- 👤 **Farcaster Integration** - Displays username from URL parameter
- 💙 **Base Blue Theme** - Dark theme with blue accents

## Tech Stack

- **Vite** + **React 18** + **TypeScript 5**
- Pure CSS (no Tailwind or UI libraries)
- Imperative DOM animations for performance
- LocalStorage for state persistence

## Installation

```bash
# Extract the archive (if using the tar.gz file)
tar -xzf base-meme-slot.tar.gz

# Navigate to project directory
cd base-meme-slot

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

1. Open the app in your browser (default: http://localhost:3000)
2. To simulate Farcaster username, add `?u=yourname` to the URL
3. Click "Daily Check-in" to receive 5 spins
4. Click "SPIN" to play
5. Match 3 tokens in the middle row to win!

## Project Structure

```
base-meme-slot/
├── src/
│   ├── App.tsx                 # Main app component
│   ├── main.tsx               # React entry point
│   ├── styles.css             # All styles
│   ├── vite-env.d.ts         # TypeScript declarations
│   ├── components/
│   │   └── SlotMachine.tsx   # Slot machine with animations
│   ├── utils/
│   │   └── storage.ts        # State management & persistence
│   └── assets/               # Token SVG icons
├── index.html                 # HTML entry
├── package.json              # Dependencies
├── tsconfig.json            # TypeScript config
└── vite.config.ts          # Vite config
```

## Game Mechanics

- **Daily Check-in**: Resets every day at local midnight (can be modified for UTC)
- **Winning**: Match 3 identical tokens in the middle row
- **Rewards**: Win 1 token of the matched type (added to inventory)
- **Streak**: Consecutive daily check-ins increase your streak

## Performance Notes

- Uses `requestAnimationFrame` for smooth 60fps animations
- Imperative DOM updates during spins (no React state updates per frame)
- GPU acceleration via `transform: translate3d` and `will-change`
- DPR-aware confetti animation with particle density limits
- Optimized for mobile devices

## URL Parameters

- `?u=username` or `?username=name` - Sets the displayed Farcaster username

## Future Enhancements

- Farcaster SDK integration for automatic username fetching
- Cast on Farcaster button functionality
- Transaction viewing for on-chain rewards
- Sound effects and haptic feedback
- Leaderboards and social features

## License

MIT
