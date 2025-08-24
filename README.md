# Free Lunch Picker

A fun, interactive web app for randomly selecting restaurants with a spinning wheel animation. Perfect for teams who can't decide where to eat!

## Features

- **Interactive Spinning Wheel**: Canvas-based wheel with smooth animations
- **Fair Mode**: Reduces probability for recent winners using weighted random selection
- **Budget Filtering**: Filter options by cost level (1-4 dollar signs)
- **History Tracking**: Shows last 10 winners with timestamps
- **Data Persistence**: Automatically saves all data to localStorage
- **Export/Import**: Download and upload your data as JSON files
- **Mobile Responsive**: Works great on phones and desktops
- **Accessibility**: Keyboard navigation and screen reader support

## How to Run

1. Open `index.html` in your web browser
2. Add restaurants using the input field or bulk add with comma-separated names
3. Optionally set cost levels for budget filtering
4. Click "SPIN" to randomly select a winner!

## Fair Mode

Fair Mode uses a weighted random selection algorithm to reduce the probability of recently winning restaurants:

- **Weight Calculation**: `weight = 1 / (1 + wins_in_last_10)`
- **Example**: A restaurant that won 3 times in the last 10 spins gets weight = 1/4 = 0.25
- **Result**: Recent winners are less likely to be selected again, promoting variety

When Fair Mode is off, all restaurants have equal probability of being selected.

## Budget Filtering

Set a budget cap to only include restaurants within your price range:
- **$ (1)**: Budget options
- **$$ (2)**: Moderate pricing  
- **$$$ (3)**: Higher-end options
- **$$$$ (4)**: Premium restaurants

## Data Management

- **Auto-Save**: All changes are automatically saved to browser storage
- **Export**: Download your data as a JSON file for backup
- **Import**: Upload a JSON file to restore your data
- **Clear All**: Reset the app to its initial state

## Quick Start

On first use, click "Load Sample Restaurants" to get started with example options.

## Keyboard Shortcuts

- **Enter**: Add restaurant (when input is focused)
- **Space/Enter**: Spin wheel (when page body is focused)
- **Ctrl+Enter**: Bulk add restaurants (when textarea is focused)

## Browser Compatibility

Works in all modern browsers that support:
- Canvas API
- localStorage
- File API
- Web Audio API (optional, for sound effects)

## File Structure

