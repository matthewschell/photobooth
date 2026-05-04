const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const sharp = require('sharp');

const app = express();
const PORT = 3000;

// Enable CORS for React communication
app.use(cors());
app.use(express.json());

// --- CONFIGURATION ---
const RAW_DIR = path.join(__dirname, 'raw_images');
const PROCESSED_DIR = path.join(__dirname, 'processed_images');
const ASSETS_DIR = path.join(__dirname, 'photobooth-kiosk', 'public', 'assets');

// Ensure directories exist
[RAW_DIR, PROCESSED_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// --- RESTORED FRAME MATH ---
const FRAME_MATH = {
    'funeral-border': { width: 1800, height: 1200, hole: { w: 1800, h: 1200, x: 0, y: 0 } },
    'gothic-chalkboard': { width: 1800, height: 1200, holes: [
        { w: 480, h: 360, x: 180, y: 30 },    // Top hole
        { w: 480, h: 360, x: 180, y: 420 },   // Middle hole
        { w: 480, h: 360, x: 180, y: 807 }    // Bottom hole
    ]},
    'the-mourning-scrapbook': { width: 1200, height: 1800, hole: { w: 900, h: 1200, x: 150, y: 400 } },
    'cemetery-entrance': { width: 1200, height: 1800, hole: { w: 900, h: 1200, x: 150, y: 450 } }
};

// --- SESSION STATE ---
let activeSession = {
    isActive: false,
    layout: '',
    totalShots: 0,
    capturedFiles: []
};

// --- THE TRIGGER ENDPOINT ---
app.post('/shoot', (req, res) => {
    const { layout, shotNumber, totalShots } = req.body;
    console.log(`\n📸 Triggering OM-1 | Layout: ${layout} | Shot: ${shotNumber}/${totalShots}`);

    if (shotNumber === 1) {
        activeSession = { isActive: true, layout, totalShots, capturedFiles: [] };
    }

    // Call the Python "Nuclear Option" to simulate a physical ENTER key press
    // This bypasses Windows OS synthetic input blocks
    exec('python trigger.py', (error, stdout) => {
        if (error) {
            console.error(`❌ Hardware Trigger Error: ${error.message}`);
            return res.status(500).json({ success: false });
        }
        console.log(`📡 Hardware Response: ${stdout.trim()}`);
        res.json({ success: true });
    });
});

// --- THE DIGITAL DARKROOM (Watch Folder) ---
const watcher = chokidar.watch(RAW_DIR, {
    ignored: /(^|[\/\\])\../,
    persistent: true,
    awaitWriteFinish: {
        stabilityThreshold: 500, // Wait for OM Capture to finish saving the file
        pollInterval: 100
    }
});

watcher.on('add', async (filePath) => {
    if (!activeSession.isActive) return;

    console.log(`📥 Received photo: ${path.basename(filePath)}`);
    activeSession.capturedFiles.push(filePath);

    if (activeSession.capturedFiles.length === activeSession.totalShots) {
        console.log(`⚙️ All shots collected. Processing final print...`);
        await processFinalImage();
    }
});

// --- THE SHARP STITCHING LOGIC ---
async function processFinalImage() {
    try {
        const { layout, capturedFiles } = activeSession;
        const config = FRAME_MATH[layout];
        const overlayPath = path.join(ASSETS_DIR, `${layout}.png`);
        const finalFilename = `Soul_${Date.now()}.jpg`;
        const outputPath = path.join(PROCESSED_DIR, finalFilename);

        if (!fs.existsSync(overlayPath)) {
            console.error(`❌ Error: Missing overlay file at ${overlayPath}`);
            return;
        }

        // 1. Create the base canvas (solid black)
        const baseCanvas = sharp({
            create: {
                width: config.width,
                height: config.height,
                channels: 4,
                background: { r: 0, g: 0, b: 0, alpha: 1 }
            }
        });

        const composites = [];

        // 2. Process and position each captured photo
        for (let i = 0; i < capturedFiles.length; i++) {
            const holeParams = config.holes ? config.holes[i] : config.hole;

            const resizedPhoto = await sharp(capturedFiles[i])
                .resize(holeParams.w, holeParams.h, {
                    fit: 'cover', // Auto-crop to fill the hole coordinates
                    position: 'center'
                })
                .toBuffer();

            composites.push({
                input: resizedPhoto,
                top: holeParams.y,
                left: holeParams.x
            });
        }

        // 3. Layer the transparent PNG frame on top
        composites.push({ input: overlayPath, top: 0, left: 0 });

        // 4. Flatten and save
        await baseCanvas
            .composite(composites)
            .jpeg({ quality: 90 })
            .toFile(outputPath);

        console.log(`✅ SUCCESS: Final print saved to ${outputPath}`);

        // Reset session
        activeSession = { isActive: false, layout: '', totalShots: 0, capturedFiles: [] };

    } catch (error) {
        console.error("❌ Sharp Processing Error:", error);
    }
}

// --- BOOT UP ---
app.listen(PORT, () => {
    console.log(`💀 Photobooth Backend Online on port ${PORT}`);
    console.log(`👀 Watching ${RAW_DIR} for camera uploads...`);
});