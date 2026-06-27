# Aura - Modern BMI Calculator
A premium, production-ready Body Mass Index (BMI) calculator built purely with HTML5, CSS3, and Vanilla JavaScript. Designed to look and feel like a modern SaaS product.

## Features
- **Real-time Calculation**: Instant feedback as you type your metrics.
- **Unit Support**: Seamlessly switch between Metric (kg, cm) and Imperial (lbs, ft/in).
- **Beautiful Design System**: Utilizes glassmorphism, soft shadows, and clean typography.
- **Dark Mode**: Fully integrated dark theme that remembers your preference via Local Storage.
- **Visual Progress Gauge**: An animated pointer that maps your BMI onto a colorful health scale.
- **Smart Health Tips**: Context-aware recommendations based on your specific BMI category.
- **Calculation History**: Automatically saves your results locally. Includes options to export/import as JSON.
- **Export & Sharing**: Built-in buttons to copy results, print the report, or share natively on mobile devices.
- **Delightful Micro-interactions**: Features a custom ripple effect on buttons, smooth slide-up entrances, and a confetti celebration for normal BMI results.

## Technologies Used
- **HTML5**: Semantic markup, ARIA accessibility labels.
- **CSS3**: Custom properties (variables), Flexbox, Grid, CSS animations, responsive design.
- **Vanilla JavaScript (ES6+)**: DOM manipulation, Local Storage, Event delegation, Modular functions.
- **Zero Dependencies**: No React, Vue, Tailwind, Bootstrap, or jQuery. Everything is custom crafted.

## Installation & Usage
1. Clone or download the repository.
2. Serve the directory using any static file server (e.g., Live Server in VSCode, `python -m http.server`, or Vite).
3. Open `index.html` in your browser.

*Note: Since it uses ES modules and standard web APIs, opening the HTML file directly via `file://` protocol may cause some features (like History import/export or Share API) to be blocked by browser security policies. Serving over localhost is recommended.*

## Folder Structure
```
/
├── index.html       # The structural entry point and markup
├── style.css        # The complete design system and styling rules
├── script.js        # The core engine, event listeners, and UI state management
└── README.md        # Project documentation
```

## Accessibility
- Full keyboard navigation support (Tab indexing, Enter to submit, Escape to reset).
- Proper ARIA roles and labels for screen readers.
- High color contrast ratios in both light and dark modes.
- `aria-live` regions for dynamic toast notifications.

## Future Improvements
- Add internationalization (i18n) support for multiple languages.
- Include age and gender parameters for more accurate basal metabolic rate (BMR) insights.
- Provide chart visualizations for historical weight tracking over time.

## License
MIT License - free to use, modify, and distribute.
