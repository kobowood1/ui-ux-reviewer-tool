# UI Critique AI - Chrome Extension

A powerful Chrome extension that provides AI-powered UI critique and accessibility analysis for web pages using Chrome's built-in AI APIs.

## Features

- **DOM & CSS Inspector**: Analyze page structure and styles in real-time
- **Accessibility Checker**: Detect WCAG violations (contrast ratios, missing alt text, ARIA labels)
- **AI Design Critique**: Get intelligent feedback on layout, spacing, and visual hierarchy (Prompt API)
- **Color Scheme Generator**: AI-powered alternative color palette suggestions (Writer API)
- **Layout Improvements**: CSS optimization recommendations (Rewriter API)
- **Visual Overlays**: Highlight issues directly on the page
- **Side Panel UI**: Clean, organized interface for analysis results

## Installation

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the extension directory (the folder containing `manifest.json`)

### 2. Enable Chrome's Built-in AI

The extension uses Chrome's on-device AI capabilities. To enable them:

1. Ensure you have **Chrome 138+** installed
2. Enable the AI features in Chrome flags:
   - Go to `chrome://flags/#prompt-api-for-gemini-nano` and select **Enabled**
   - Go to `chrome://flags/#writer-api-for-gemini-nano` and select **Enabled**
   - Go to `chrome://flags/#rewriter-api-for-gemini-nano` and select **Enabled**
3. Restart Chrome
4. The Gemini Nano model will download automatically (~22GB, one-time)

**Note**: Writer and Rewriter APIs are currently in Origin Trial (Chrome 137-142). For production use, you'll need to [register for an origin trial token](https://developer.chrome.com/origintrials).

### 3. Replace Icon Files

The extension includes placeholder SVG icons. For a production extension, replace the files in the `icons/` folder with proper PNG files:
- `icon16.png` (16x16)
- `icon32.png` (32x32)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

## Usage

### Quick Start

1. **Open the Side Panel**: Click the extension icon in the toolbar
2. **Analyze a Page**: Click "Analyze Page" button
3. **Check Accessibility**: Click "Check Accessibility" to find WCAG issues
4. **Inspect Elements**: Hold **Shift + Alt** and click any element on the page

### Context Menu Actions

Right-click anywhere on a page to access:
- **Analyze Element with AI**: Get AI critique for the clicked element
- **Analyze Entire Page**: Full page analysis
- **Check Accessibility**: Run WCAG compliance check

### Testing the Extension

Use the included demo page to test all features:

1. Start the demo server (if using the Replit environment):
   ```bash
   python3 -m http.server 5000 --directory demo
   ```
2. Navigate to `http://localhost:5000` in Chrome
3. Try all the extension features on the demo page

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
│   ├── ai-integration.js  # Chrome AI API wrapper
│   ├── accessibility.js   # WCAG accessibility checker
│   ├── css-parser.js      # CSS analysis utilities
│   └── color-utils.js     # Color contrast and palette tools
├── icons/                # Extension icons (replace with PNGs)
├── demo/                 # Demo page for testing
│   ├── index.html
│   └── demo.css
└── README.md
```

## Chrome AI APIs Used

### Prompt API (Stable - Chrome 138+)
- General-purpose AI for design critiques
- Element and page analysis
- Layout suggestions

### Writer API (Origin Trial - Chrome 137-142)
- Generate color palette suggestions
- Create design recommendations
- Draft improvement descriptions

### Rewriter API (Origin Trial - Chrome 137-142)
- Refine CSS suggestions
- Optimize layout code
- Improve readability of suggestions

## System Requirements

- **Chrome**: 138+ (for stable Prompt API)
- **OS**: Windows 10/11, macOS 13+, Linux, or ChromeOS (Chromebook Plus)
- **Storage**: ~22 GB free (for Gemini Nano model)
- **Hardware**:
  - GPU with >4 GB VRAM, OR
  - CPU with 16+ GB RAM and 4+ cores

## Privacy & Security

- **100% On-Device**: All AI processing happens locally using Gemini Nano
- **No Cloud Calls**: No data sent to external servers
- **No API Keys**: Uses Chrome's built-in AI (free, no usage limits)
- **Privacy-First**: Your browsing data stays on your device

## Development

### Debugging

1. Open `chrome://extensions/` and find "UI Critique AI"
2. Click **Errors** to see any console errors
3. Click **Inspect views: service worker** to debug background.js
4. Right-click the side panel and select **Inspect** to debug the UI

### Modifying the Extension

After making changes to the code:
1. Go to `chrome://extensions/`
2. Click the **Reload** button under "UI Critique AI"
3. Refresh any pages where you're testing

## Known Limitations

- Mobile devices are not supported (AI APIs desktop-only)
- Origin trial tokens expire (Writer/Rewriter APIs)
- AI model requires significant storage space
- Some features may require user interaction to trigger model download

## Resources

- [Chrome Built-in AI Documentation](https://developer.chrome.com/docs/ai/built-in)
- [Prompt API Guide](https://developer.chrome.com/docs/extensions/ai/prompt-api)
- [Writer API Guide](https://developer.chrome.com/docs/ai/writer-api)
- [Rewriter API Guide](https://developer.chrome.com/docs/ai/rewriter-api)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## Future Enhancements

- Before/after preview mode for design changes
- One-click CSS export
- Design pattern library
- Responsive design analysis
- Design history tracking
- Export analysis reports

## License

MIT License - Feel free to use and modify for your projects!

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

---

Built with ❤️ using Chrome's Built-in AI APIs
