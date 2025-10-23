# UI Critique AI - Chrome Extension

## Overview
A Chrome extension that provides AI-powered design critique and accessibility analysis for web pages. Uses Chrome's built-in AI APIs (Prompt, Writer, Rewriter) to analyze DOM/CSS, identify issues, and suggest improvements.

## Features
- Real-time DOM/CSS inspection
- WCAG accessibility violation detection
- AI-powered design critique using Prompt API
- Alternative color scheme suggestions using Writer API
- Layout improvement recommendations using Rewriter API
- Visual overlays highlighting issues
- Side panel UI for detailed analysis

## Project Structure
```
/
├── manifest.json          # Extension configuration
├── background.js          # Service worker (context menus, side panel)
├── content.js            # Content script (DOM analysis, overlays)
├── content.css           # Content script styles
├── sidepanel.html        # Side panel UI
├── sidepanel.js          # Side panel logic
├── sidepanel.css         # Side panel styles
├── utils/
│   ├── accessibility.js  # Accessibility checker
│   ├── ai-integration.js # Chrome AI API wrapper
│   ├── css-parser.js     # CSS analysis utilities
│   └── color-utils.js    # Color contrast and palette tools
├── icons/                # Extension icons
└── demo/                 # Demo page for testing
```

## Technology Stack
- Chrome Extension Manifest V3
- Chrome Built-in AI APIs (Prompt, Writer, Rewriter)
- Vanilla JavaScript
- CSS3
- HTML5

## Important Notes
- Writer and Rewriter APIs require Origin Trial token (Chrome 137-142)
- Prompt API is stable in Chrome 138+
- All AI processing happens on-device (privacy-first)
- Requires ~22GB free space for Gemini Nano model

## Recent Changes
- 2025-10-23: Initial project setup with extension structure

## User Preferences
- Uses Chrome's built-in AI APIs (on-device processing)
- No cloud API keys required
- Privacy-focused design

## Architecture Decisions
- Manifest V3 for modern Chrome extension architecture
- Side panel for non-intrusive UI
- Content scripts for DOM inspection
- Service worker for background tasks
