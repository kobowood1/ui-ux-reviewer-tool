# Quick Installation Guide

## Step 1: Load Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/`
2. Toggle **Developer mode** ON (top-right corner)
3. Click **Load unpacked**
4. Select this project folder
5. Extension should now appear in your toolbar

## Step 2: Enable Chrome AI (Required)

### Enable AI Flags

Open these URLs and set each to **Enabled**:

1. `chrome://flags/#prompt-api-for-gemini-nano`
2. `chrome://flags/#writer-api-for-gemini-nano`  
3. `chrome://flags/#rewriter-api-for-gemini-nano`

### Restart Chrome

After enabling all flags, restart Chrome completely.

### Model Download

The Gemini Nano model (~22GB) will download automatically on first use.

**Check download status:**
- Go to `chrome://components/`
- Look for "Optimization Guide On Device Model"
- Click "Check for update" if needed

## Step 3: Replace Icons (Optional)

The extension uses placeholder icons. For better appearance:

1. Create or download 4 PNG images:
   - `icon16.png` (16×16)
   - `icon32.png` (32×32)
   - `icon48.png` (48×48)
   - `icon128.png` (128×128)

2. Replace files in the `icons/` folder

3. Reload extension: `chrome://extensions/` → Click reload button

## Step 4: Test the Extension

### Using the Demo Page

If running on Replit or with the demo server:
1. The demo page opens at port 5000
2. Click the extension icon to open the side panel
3. Try "Analyze Page" and "Check Accessibility" buttons

### Using on Any Website

1. Navigate to any website
2. Click the extension icon
3. Use the analysis features
4. Hold **Shift + Alt** and click elements to inspect them

## Troubleshooting

### AI Not Available

**Problem**: Status shows "AI Not Available"

**Solutions**:
- Verify Chrome version is 138+ (`chrome://version/`)
- Check all flags are enabled
- Restart Chrome after enabling flags
- Wait for model download at `chrome://components/`
- Ensure you meet system requirements (16GB RAM or 4GB GPU)

### Extension Not Loading

**Problem**: Extension fails to load

**Solutions**:
- Check for errors at `chrome://extensions/`
- Ensure `manifest.json` is in the selected folder
- Try reloading the extension
- Check Chrome DevTools console for errors

### Icons Not Showing

**Problem**: Extension icon appears broken

**Solutions**:
- Replace placeholder icons with actual PNG files
- Check file names match exactly (icon16.png, icon32.png, etc.)
- Reload extension after adding icons

### Demo Page Not Loading

**Problem**: Demo page doesn't open

**Solutions**:
- Ensure the demo server is running on port 5000
- Check firewall settings
- Try `http://localhost:5000` directly in browser

## System Requirements

- **Chrome**: Version 138 or higher
- **OS**: Windows 10/11, macOS 13+, Linux, or ChromeOS
- **Storage**: ~22GB free space
- **Hardware**: 
  - GPU with 4GB+ VRAM, OR
  - 16GB+ RAM with 4+ core CPU

## Origin Trial (For Production)

Writer and Rewriter APIs require an origin trial token for production use:

1. Visit: https://developer.chrome.com/origintrials
2. Register your extension ID
3. Add token to `manifest.json`:
   ```json
   {
     "origin_trials": ["YOUR_TOKEN_HERE"]
   }
   ```

## Next Steps

- Read the full [README.md](README.md) for detailed features
- Explore the demo page test cases
- Check accessibility on your own websites
- Get AI-powered design critiques

---

**Need Help?** Check the [Chrome AI Documentation](https://developer.chrome.com/docs/ai/built-in)
