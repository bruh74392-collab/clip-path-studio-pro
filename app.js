// App State
let state = {
  shapeType: 'polygon', // 'polygon', 'circle', 'ellipse', 'inset'
  polygonPoints: [
    { x: 50, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 }
  ],
  circleRadius: 40,
  circleX: 50,
  circleY: 50,
  ellipseX: 50,
  ellipseY: 50,
  ellipseRx: 40,
  ellipseRy: 30,
  insetTop: 15,
  insetRight: 15,
  insetBottom: 15,
  insetLeft: 15,
  insetRadius: 10,
  activeFormat: 'css'
};

// DOM Elements
const selShapeType = document.getElementById('sel-shape-type');
const polygonControls = document.getElementById('polygon-controls');
const pointsTbody = document.getElementById('points-tbody');
const btnAddVertex = document.getElementById('btn-add-vertex');
const btnRemoveVertex = document.getElementById('btn-remove-vertex');

const shapeSlidersControls = document.getElementById('shape-sliders-controls');
const slidersContainer = document.getElementById('sliders-container');

const btnMorphTriangle = document.getElementById('btn-morph-triangle');
const btnMorphStar = document.getElementById('btn-morph-star');
const btnMorphMessage = document.getElementById('btn-morph-message');

const drawingCanvas = document.getElementById('drawing-canvas');
const clippedPreviewLayer = document.getElementById('clipped-preview-layer');
const handlesContainer = document.getElementById('handles-container');

const tabBtns = document.querySelectorAll('.tab-btn');
const btnCopy = document.getElementById('btn-copy');
const codeOutput = document.getElementById('code-output');

const copyToast = document.getElementById('copy-toast');
const githubLink = document.getElementById('github-link');

// Set GitHub Link dynamically
if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
  const parts = window.location.pathname.split('/');
  if (parts.length >= 2) {
    const repoName = parts[1];
    githubLink.href = `https://github.com/${window.location.hostname.split('.')[0]}/${repoName}`;
  }
}

// Initialize
initListeners();
rebuildAll();

function initListeners() {
  selShapeType.addEventListener('change', (e) => {
    state.shapeType = e.target.value;
    if (state.shapeType === 'polygon') {
      polygonControls.classList.remove('hidden');
      shapeSlidersControls.classList.add('hidden');
    } else {
      polygonControls.classList.add('hidden');
      shapeSlidersControls.classList.remove('hidden');
      renderSliders();
    }
    rebuildAll();
  });

  // Polygon Nodes actions
  btnAddVertex.addEventListener('click', () => {
    // Insert at mid center point coordinates
    state.polygonPoints.push({ x: 50, y: 50 });
    rebuildAll();
  });

  btnRemoveVertex.addEventListener('click', () => {
    if (state.polygonPoints.length > 3) {
      state.polygonPoints.pop();
      rebuildAll();
    } else {
      alert('Polygons must contain at least 3 vertices nodes!');
    }
  });

  // Morph shapes
  btnMorphTriangle.addEventListener('click', () => {
    state.shapeType = 'polygon';
    selShapeType.value = 'polygon';
    polygonControls.classList.remove('hidden');
    shapeSlidersControls.classList.add('hidden');
    state.polygonPoints = [
      { x: 50, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 }
    ];
    rebuildAll();
  });

  btnMorphStar.addEventListener('click', () => {
    state.shapeType = 'polygon';
    selShapeType.value = 'polygon';
    polygonControls.classList.remove('hidden');
    shapeSlidersControls.classList.add('hidden');
    state.polygonPoints = [
      { x: 50, y: 0 },
      { x: 63, y: 38 },
      { x: 100, y: 38 },
      { x: 70, y: 62 },
      { x: 82, y: 100 },
      { x: 50, y: 75 },
      { x: 18, y: 100 },
      { x: 30, y: 62 },
      { x: 0, y: 38 },
      { x: 37, y: 38 }
    ];
    rebuildAll();
  });

  btnMorphMessage.addEventListener('click', () => {
    state.shapeType = 'polygon';
    selShapeType.value = 'polygon';
    polygonControls.classList.remove('hidden');
    shapeSlidersControls.classList.add('hidden');
    state.polygonPoints = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 75 },
      { x: 56, y: 75 },
      { x: 25, y: 100 },
      { x: 25, y: 75 },
      { x: 0, y: 75 }
    ];
    rebuildAll();
  });

  // Exporters tabs formats
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFormat = btn.dataset.format;
      compileSnippet();
    });
  });

  btnCopy.addEventListener('click', copySnippetCode);
}

// Complete builder
function rebuildAll() {
  renderPointsListTable();
  renderHandles();
  updateClippedPreview();
  compileSnippet();
}

function renderPointsListTable() {
  pointsTbody.innerHTML = '';
  if (state.shapeType !== 'polygon') return;
  
  state.polygonPoints.forEach((pt, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-family: var(--font-title); font-size: 0.8rem; font-weight: 600;">Node #${idx + 1}</td>
      <td><input type="number" class="inp-x" min="0" max="100" value="${pt.x}"></td>
      <td><input type="number" class="inp-y" min="0" max="100" value="${pt.y}"></td>
    `;
    
    const inpX = tr.querySelector('.inp-x');
    const inpY = tr.querySelector('.inp-y');
    
    inpX.addEventListener('input', (e) => {
      pt.x = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
      rebuildAll();
    });
    
    inpY.addEventListener('input', (e) => {
      pt.y = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
      rebuildAll();
    });
    
    pointsTbody.appendChild(tr);
  });
}

// Draw vertices interactive pins overlays
function renderHandles() {
  handlesContainer.innerHTML = '';
  const canvasRect = drawingCanvas.getBoundingClientRect();
  
  if (state.shapeType === 'polygon') {
    state.polygonPoints.forEach((pt, idx) => {
      const handle = document.createElement('div');
      handle.className = 'handle-dot';
      handle.style.left = `${pt.x}%`;
      handle.style.top = `${pt.y}%`;
      
      // Mouse down drag
      handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        handle.classList.add('active');
        
        function handleMouseMove(ev) {
          const freshRect = drawingCanvas.getBoundingClientRect();
          let xPct = Math.round(((ev.clientX - freshRect.left) / freshRect.width) * 100);
          let yPct = Math.round(((ev.clientY - freshRect.top) / freshRect.height) * 100);
          
          xPct = Math.max(0, Math.min(100, xPct));
          yPct = Math.max(0, Math.min(100, yPct));
          
          pt.x = xPct;
          pt.y = yPct;
          
          handle.style.left = `${xPct}%`;
          handle.style.top = `${yPct}%`;
          
          updateClippedPreview();
          renderPointsListTable();
          compileSnippet();
        }
        
        function handleMouseUp() {
          handle.classList.remove('active');
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
        }
        
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
      });
      
      handlesContainer.appendChild(handle);
    });
  } else if (state.shapeType === 'circle') {
    // 2 handles: Center coordinates and Radius Edge coordinates
    createCenterAndEdgeHandles(
      state.circleX, state.circleY,
      state.circleX + state.circleRadius, state.circleY,
      (cx, cy) => {
        state.circleX = cx;
        state.circleY = cy;
      },
      (edgeX, edgeY) => {
        const rad = Math.round(Math.sqrt(Math.pow(edgeX - state.circleX, 2) + Math.pow(edgeY - state.circleY, 2)));
        state.circleRadius = Math.max(5, Math.min(100, rad));
      }
    );
  } else if (state.shapeType === 'ellipse') {
    // 3 handles: Center, X Edge, Y Edge
    createCenterAndDualEdgeHandles(
      state.ellipseX, state.ellipseY,
      state.ellipseX + state.ellipseRx, state.ellipseY,
      state.ellipseX, state.ellipseY + state.ellipseRy,
      (cx, cy) => {
        state.ellipseX = cx;
        state.ellipseY = cy;
      },
      (ex) => {
        state.ellipseRx = Math.max(5, Math.min(100, Math.abs(ex - state.ellipseX)));
      },
      (ey) => {
        state.ellipseRy = Math.max(5, Math.min(100, Math.abs(ey - state.ellipseY)));
      }
    );
  }
}

// Draggables coordinate handlers helper helper
function createCenterAndEdgeHandles(cx, cy, ex, ey, onCenterDrag, onEdgeDrag) {
  // Center Handle
  const hCenter = document.createElement('div');
  hCenter.className = 'handle-dot';
  hCenter.style.left = `${cx}%`;
  hCenter.style.top = `${cy}%`;
  
  hCenter.addEventListener('mousedown', (e) => {
    e.preventDefault();
    hCenter.classList.add('active');
    
    function handleMouseMove(ev) {
      const freshRect = drawingCanvas.getBoundingClientRect();
      let xPct = Math.round(((ev.clientX - freshRect.left) / freshRect.width) * 100);
      let yPct = Math.round(((ev.clientY - freshRect.top) / freshRect.height) * 100);
      xPct = Math.max(0, Math.min(100, xPct));
      yPct = Math.max(0, Math.min(100, yPct));
      
      onCenterDrag(xPct, yPct);
      rebuildAll();
    }
    
    function handleMouseUp() {
      hCenter.classList.remove('active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  });
  
  // Edge Handle
  const hEdge = document.createElement('div');
  hEdge.className = 'handle-dot';
  hEdge.style.left = `${ex}%`;
  hEdge.style.top = `${ey}%`;
  hEdge.style.borderColor = '#3b82f6';
  
  hEdge.addEventListener('mousedown', (e) => {
    e.preventDefault();
    hEdge.classList.add('active');
    
    function handleMouseMove(ev) {
      const freshRect = drawingCanvas.getBoundingClientRect();
      let xPct = Math.round(((ev.clientX - freshRect.left) / freshRect.width) * 100);
      let yPct = Math.round(((ev.clientY - freshRect.top) / freshRect.height) * 100);
      xPct = Math.max(0, Math.min(100, xPct));
      yPct = Math.max(0, Math.min(100, yPct));
      
      onEdgeDrag(xPct, yPct);
      rebuildAll();
    }
    
    function handleMouseUp() {
      hEdge.classList.remove('active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  });
  
  handlesContainer.appendChild(hCenter);
  handlesContainer.appendChild(hEdge);
}

function createCenterAndDualEdgeHandles(cx, cy, ex, ey, fx, fy, onCenterDrag, onXDrag, onYDrag) {
  createCenterAndEdgeHandles(cx, cy, ex, ey, onCenterDrag, onXDrag);
  
  // Third handle for Y edge
  const hEdgeY = document.createElement('div');
  hEdgeY.className = 'handle-dot';
  hEdgeY.style.left = `${fx}%`;
  hEdgeY.style.top = `${fy}%`;
  hEdgeY.style.borderColor = '#a855f7';
  
  hEdgeY.addEventListener('mousedown', (e) => {
    e.preventDefault();
    hEdgeY.classList.add('active');
    
    function handleMouseMove(ev) {
      const freshRect = drawingCanvas.getBoundingClientRect();
      let yPct = Math.round(((ev.clientY - freshRect.top) / freshRect.height) * 100);
      yPct = Math.max(0, Math.min(100, yPct));
      
      onYDrag(yPct);
      rebuildAll();
    }
    
    function handleMouseUp() {
      hEdgeY.classList.remove('active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  });
  
  handlesContainer.appendChild(hEdgeY);
}

// Sidebar parameters sliders for circle/ellipse/insets
function renderSliders() {
  slidersContainer.innerHTML = '';
  
  if (state.shapeType === 'circle') {
    createSlider('Radius', 5, 100, state.circleRadius, (val) => {
      state.circleRadius = val;
      rebuildAll();
    });
    createSlider('Center X', 0, 100, state.circleX, (val) => {
      state.circleX = val;
      rebuildAll();
    });
    createSlider('Center Y', 0, 100, state.circleY, (val) => {
      state.circleY = val;
      rebuildAll();
    });
  } else if (state.shapeType === 'ellipse') {
    createSlider('Radius X', 5, 100, state.ellipseRx, (val) => {
      state.ellipseRx = val;
      rebuildAll();
    });
    createSlider('Radius Y', 5, 100, state.ellipseRy, (val) => {
      state.ellipseRy = val;
      rebuildAll();
    });
    createSlider('Center X', 0, 100, state.ellipseX, (val) => {
      state.ellipseX = val;
      rebuildAll();
    });
    createSlider('Center Y', 0, 100, state.ellipseY, (val) => {
      state.ellipseY = val;
      rebuildAll();
    });
  } else if (state.shapeType === 'inset') {
    createSlider('Top Margin', 0, 100, state.insetTop, (val) => {
      state.insetTop = val;
      rebuildAll();
    });
    createSlider('Right Margin', 0, 100, state.insetRight, (val) => {
      state.insetRight = val;
      rebuildAll();
    });
    createSlider('Bottom Margin', 0, 100, state.insetBottom, (val) => {
      state.insetBottom = val;
      rebuildAll();
    });
    createSlider('Left Margin', 0, 100, state.insetLeft, (val) => {
      state.insetLeft = val;
      rebuildAll();
    });
    createSlider('Round Corner', 0, 100, state.insetRadius, (val) => {
      state.insetRadius = val;
      rebuildAll();
    });
  }
}

function createSlider(label, min, max, val, onInput) {
  const row = document.createElement('div');
  row.className = 'control-row';
  row.innerHTML = `
    <div class="label-row">
      <label>${label}</label>
      <span class="val">${val}%</span>
    </div>
    <input type="range" min="${min}" max="${max}" value="${val}">
  `;
  
  row.querySelector('input').addEventListener('input', (e) => {
    const valNum = parseInt(e.target.value);
    row.querySelector('.val').textContent = `${valNum}%`;
    onInput(valNum);
  });
  
  slidersContainer.appendChild(row);
}

// Compile clip-path directive values
function compileClipPathString() {
  if (state.shapeType === 'polygon') {
    const pts = state.polygonPoints.map(pt => `${pt.x}% ${pt.y}%`).join(', ');
    return `polygon(${pts})`;
  } else if (state.shapeType === 'circle') {
    return `circle(${state.circleRadius}% at ${state.circleX}% ${state.circleY}%)`;
  } else if (state.shapeType === 'ellipse') {
    return `ellipse(${state.ellipseRx}% ${state.ellipseRy}% at ${state.ellipseX}% ${state.ellipseY}%)`;
  } else {
    return `inset(${state.insetTop}% ${state.insetRight}% ${state.insetBottom}% ${state.insetLeft}% round ${state.insetRadius}%)`;
  }
}

function updateClippedPreview() {
  const clipStr = compileClipPathString();
  clippedPreviewLayer.style.clipPath = clipStr;
}

// Exporter Snippet Code Box
function compileSnippet() {
  const val = compileClipPathString();
  
  if (state.activeFormat === 'css') {
    codeOutput.textContent = `clip-path: ${val};`;
  } else if (state.activeFormat === 'tailwind') {
    // Custom tailwind bracket classes
    codeOutput.textContent = `clip-path-[${val.replace(/\s+/g, '_')}]`;
  } else {
    // Raw SVG <clipPath> blocks
    codeOutput.textContent = `<svg width="0" height="0">
  <defs>
    <clipPath id="custom-clip" clipPathUnits="objectBoundingBox">
      ${compileSvgPathTag()}
    </clipPath>
  </defs>
</svg>`;
  }
}

// Helper to convert percents to unit fraction decimals (0.0 to 1.0) inside SVG clipPaths
function compileSvgPathTag() {
  if (state.shapeType === 'polygon') {
    const pts = state.polygonPoints.map(pt => `${(pt.x / 100).toFixed(2)},${(pt.y / 100).toFixed(2)}`).join(' ');
    return `<polygon points="${pts}" />`;
  } else if (state.shapeType === 'circle') {
    return `<circle cx="${(state.circleX / 100).toFixed(2)}" cy="${(state.circleY / 100).toFixed(2)}" r="${(state.circleRadius / 100).toFixed(2)}" />`;
  } else if (state.shapeType === 'ellipse') {
    return `<ellipse cx="${(state.ellipseX / 100).toFixed(2)}" cy="${(state.ellipseY / 100).toFixed(2)}" rx="${(state.ellipseRx / 100).toFixed(2)}" ry="${(state.ellipseRy / 100).toFixed(2)}" />`;
  } else {
    return `<!-- Inset representation in SVG clipPath is typically done via rect -->
      <rect x="${(state.insetLeft / 100).toFixed(2)}" y="${(state.insetTop / 100).toFixed(2)}" width="${((100 - state.insetLeft - state.insetRight) / 100).toFixed(2)}" height="${((100 - state.insetTop - state.insetBottom) / 100).toFixed(2)}" rx="${(state.insetRadius / 100).toFixed(2)}" />`;
  }
}

// Copy Code
function copySnippetCode() {
  const code = codeOutput.textContent;
  if (code && !code.startsWith('Gen')) {
    navigator.clipboard.writeText(code).then(() => {
      copyToast.classList.add('show');
      setTimeout(() => {
        copyToast.classList.remove('show');
      }, 2500);
    });
  }
}
