# ✂️ CSS Clip-Path Studio Pro

> Advanced visual clip-path editor. Move vertices anchor nodes on drawing board, tweak circle/ellipse center coordinates or radii, edit inset margins, and copy CSS / Tailwind / SVG clipPath declarations.

**ClipPath Pro** is a zero-dependency, pure client-side utility designed to handle element masking. It maps coordinate percentages, implements dragging offsets listeners on canvas, compiles polygons parameters, and exports copyable templates code.

---

## ⭐ Why Star This Project?
If you're using this tool to compile modern element masks layouts, custom SVG shapes clip paths, or test crop borders, **please give it a star!** Your star helps show appreciation and keeps the repository active.

---

## ✨ Features

- ✂️ **Multi-Shape Drawing Board**: Build custom polygons, circles, ellipses, or insets overlays easily.
- ⚙️ **Interactive Anchors Handles**: Drag handles directly inside drawing grid to trace coordinates values.
- 🚀 **Built-in Shape Morphing**: Morph layouts instantly to common geometries (Triangle, Star, Message bubble) using smooth CSS transitions.
- 📋 **Flexible Exporters Hub**: Compile and copy standard CSS `clip-path` lines, custom Tailwind bracket parameters (`clip-path-[...]`), or XML SVG tags.
- 🔒 **100% Client-Side**: Safe details parameters. All math happens completely inside the local browser.

---

## 🚀 Quick Start (Run Locally)

Since ClipPath Pro is a static single-page app, you can run it locally in seconds:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/bruh74392-collab/clip-path-studio-pro.git
   cd clip-path-studio-pro
   ```

2. **Open in browser**:
   Simply open `index.html` directly in your browser:
   ```bash
   # On macOS
   open index.html
   ```

3. **Or run with a local server (Optional)**:
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

---

## 🛠️ Built With

- **HTML5 native client-bounding rect calculations (`getBoundingClientRect`)**: Drag node offsets tracking.
- **Vanilla ES6+ JavaScript**: Dynamic math converters and templates compiles.

---

## 📄 License

MIT License. Feel free to modify and share!
