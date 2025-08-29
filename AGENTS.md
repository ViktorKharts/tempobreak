# Agent Guidelines for Pause Reminder Chrome Extension

## Build/Test Commands

- No build step required - direct JavaScript/HTML files
- Test by loading as unpacked extension in chrome://extensions/
- Enable Developer mode and click "Load unpacked"

## Project Structure

- `manifest.json` - Chrome extension manifest (version 3)
- `popup/index.html` - Extension popup UI
- `scripts/index.js` - Main JavaScript logic
- `images/clock.png` - Extension icon

## Code Style Guidelines

- Use vanilla JavaScript (no TypeScript currently)
- Prefer `const` over `let`, avoid `var`
- Use ES6+ features (arrow functions, destructuring, async/await)
- Use camelCase for variables/functions, PascalCase for classes
- Handle errors with try/catch blocks and meaningful error messages
- Use descriptive variable names, avoid abbreviations
- Keep functions small and focused on single responsibility
- Add comments for complex logic
- Use strict equality (`===`) over loose equality (`==`)
- End files with newline
- Use 2-space indentation
- Follow Chrome Extension best practices for manifest v3

