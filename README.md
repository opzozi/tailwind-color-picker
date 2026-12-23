# Tailwind Color Picker

Pick a pixel anywhere on your screen and copy the closest **Tailwind CSS v3 or v4** utility. Color matching runs offline in Chrome.

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/tailwind-color-picker/iijbeejepebedocldehadgofaejcmbla) · [Privacy](PRIVACY_POLICY.md) · [Changelog](#changelog)

![A violet pixel matched to bg-indigo-500 in Tailwind v4](screenshots/01-picker.png)

## From a pixel to a class

1. Select the Tailwind version your project uses. The picker starts on **v4**.
2. Click **Pick color** and sample a pixel, or edit the HEX field and press Enter. Both `#fff` and `#ffffff` work.
3. Choose `bg`, `text`, `border`, `ring`, `fill` or `stroke`. For example, entering `#3B82F6` with v3 and `text` selected gives you `text-blue-500`.
4. Copy the utility or the sampled HEX, RGB or HSL value. The color formats describe your original pixel, even when the nearest Tailwind shade differs.

**Alt+C** opens a separate window. Picking a pixel there automatically copies the matching class. Both views share your five most recent picks. Select a swatch to restore it, or use **Clear** to empty the list while keeping the current color.

<p>
  <a href="screenshots/02-copy.png"><img src="screenshots/02-copy.png" width="49%" alt="Copy text-blue-500 in the v3 palette"></a>
  <a href="screenshots/03-history.png"><img src="screenshots/03-history.png" width="49%" alt="Restore a recent teal swatch"></a>
</p>

## Load from source

Clone or download this repository, open `chrome://extensions/`, enable **Developer mode**, choose **Load unpacked** and select the directory containing `manifest.json`. No build step is required.

## How It Works

The extension uses the EyeDropper API to sample pixel colors, then compares them against the full Tailwind CSS default palette using color distance calculations:

- Colors are converted to CIE Lab color space for perceptual accuracy
- DeltaE (1976) distance is calculated between the picked color and each Tailwind color
- The closest match is selected and displayed with its ΔE76 distance

Select v4 (default, Tailwind 4.3.5 converted to 8-bit clipped sRGB) or v3. When colors tie, the first palette entry wins. The initial violet sample is a preview and is excluded from history.

## Technical Details

- **Manifest Version:** 3
- **Permissions:** `storage` (for local data persistence only)
- **APIs Used:** EyeDropper API, Chrome Storage API, Chrome Commands API
- **No External Dependencies:** Pure vanilla JavaScript, HTML, and CSS
- **Offline First:** All processing happens locally, no network requests

## Browser Compatibility

- Chrome 95+ (EyeDropper API support required)
- Edge 95+ (Chromium-based)
- Other Chromium-based browsers with EyeDropper API support

## Privacy

This extension:
- ✅ Processes everything locally
- ✅ Never sends data over the network
- ✅ Doesn't use analytics or tracking
- ✅ Stores picks, preferences and the picker window ID locally
- ✅ Has no external dependencies or CDN calls

## Development

The toolbar and separate window share popup.html, popup.js and styles.css. Run `node --test colors.test.mjs` with Node 22.18+ to check both palettes. Tailwind palette data is covered by [the Tailwind MIT license](TAILWIND-LICENSE.txt).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

If you find this extension useful, consider supporting its development:

[Donate via PayPal](https://www.paypal.com/donate/?hosted_button_id=KSNA8YZWGMDFG)

## Changelog

### 1.2.0 (2026-12-23)

- Unified picker with synchronized recent colors, manual HEX entry and six utility prefixes
- Added v4 palette, black and white, and replaced similarity percentages with ΔE76

### 1.1.0 (2026-01-20)

- Added RGB and HSL display with click-to-copy
- Added recent history list (last 5 picks) shared between popup and picker window
- Improved footer with version display, website and GitHub links
- Various UI fine-tuning and minor fixes

### 1.0.0 (2025-12-18)

- Initial release
- EyeDropper color picking
- Tailwind CSS color matching with DeltaE calculation
- Keyboard shortcut support (Alt+C)
- Dual copy functionality (class name and HEX)
- Last pick persistence
- Modern, dark-themed UI
- Full offline operation
