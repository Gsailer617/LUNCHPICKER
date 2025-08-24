# Free Lunch Picker

## Overview

Free Lunch Picker is a web-based restaurant selection app that uses a spinning wheel animation to randomly choose dining options for teams. The app features a canvas-based roulette wheel with smooth animations, fair selection algorithms to promote variety, budget filtering capabilities, and comprehensive data persistence. Built as a single-page application using vanilla web technologies, it provides an engaging and accessible solution for group decision-making around meal choices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application follows a single-page application (SPA) pattern built with vanilla web technologies:

- **HTML Structure**: Semantic markup with accessibility features including ARIA labels, keyboard navigation support, and screen reader compatibility
- **CSS Styling**: Mobile-first responsive design using CSS Grid and Flexbox layouts with gradient backgrounds and smooth animations
- **JavaScript Class-based Architecture**: Main `FreeLunchPicker` class encapsulates all functionality including state management, UI updates, canvas rendering, and data persistence

### Canvas-based Wheel System
The spinning wheel is implemented using HTML5 Canvas API:

- **Dynamic Rendering**: Wheel segments are dynamically calculated and drawn based on current restaurant options
- **Animation Engine**: Smooth spinning animations with easing functions and configurable duration
- **Visual Feedback**: Color-coded segments with text labels and winner highlighting

### Data Management
**Local Storage Persistence**: All application data is automatically saved to browser localStorage including:
- Restaurant options list with cost information
- Selection history with timestamps
- User preferences and settings
- Fair mode configurations

**Import/Export System**: JSON-based data backup and restore functionality allowing users to download/upload their complete dataset.

### Selection Algorithms
**Fair Mode Algorithm**: Implements weighted random selection to reduce probability of recent winners:
- Weight calculation: `weight = 1 / (1 + wins_in_last_10)`
- Tracks last 10 selections for probability adjustment
- Toggleable between fair mode and uniform random selection

**Budget Filtering**: Cost-based filtering system using 1-4 dollar sign ratings to constrain options within specified budget ranges.

### State Management
Centralized state management within the main class handling:
- Options array with restaurant data and cost information
- Selection history array with timestamps
- Settings object for user preferences
- UI state tracking for spinning animations and validation

## External Dependencies

### Third-party Libraries
- **Feather Icons**: Lightweight icon library for UI elements and buttons
- **CDN Delivery**: Icons loaded via CloudFlare CDN (cdnjs.cloudflare.com)

### Browser APIs
- **HTML5 Canvas API**: For wheel rendering and animation
- **Local Storage API**: For data persistence
- **File API**: For JSON import/export functionality
- **DOM APIs**: Standard web APIs for user interface interactions

### No Backend Dependencies
The application is designed as a client-side only solution with no server-side components, databases, or external APIs required for core functionality.