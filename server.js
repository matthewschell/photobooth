const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const sharp = require('sharp');

const app = express();
const PORT = 3000;

// Enable CORS so React (Port 3001) can talk to Node (Port 3000)
app.use(cors());
app.use(express.json());

// --- CONFIGURATION ---
const RAW_DIR = path.join(__dirname, 'raw_images');
const PROCESSED_DIR = path.join(__dirname, 'processed_images');
const ASSETS_DIR = path.join(__dirname, 'photobooth-kiosk', 'public', 'assets');

[RAW_DIR, PROCESSED_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`Created directory: ${dir}`);
    }
});

// --- YOUR RESTORED FRAME MATH ---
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

// --- STATE MACHINE ---
let activeSession = {
    isActive: false,
    layout: '',
    totalShots: 0,
    currentShot: 0,
    capturedFiles: []
};

// --- THE HARDWARE TRIGGER ---
app.post('/shoot', (req, res) => {
    const { layout, shotNumber, totalShots } = req.body;
    console.log(`\n📸 FLASH! Triggering OM-1 for shot ${shotNumber} of ${totalShots} (${layout})`);

    if (shotNumber === 1) {
        activeSession = { isActive: true, layout, totalShots, currentShot: 1, capturedFiles: [] };
    } else {
        activeSession.currentShot = shotNumber;
    }

    // PowerShell script to fire the physical camera
    const psScript = `
        Add-Type -AssemblyName VisualBasic
        $app = Get-Process | Where-Object { $_.MainWindowTitle -match "OM Capture" }
        if ($app) {
            [Microsoft.VisualBasic.Interaction]::AppActivate($app.Id)
            Start-Sleep -Milliseconds 100
            [System.Windows.Forms.SendKeys]::SendWait("{ENTER}") 
        } else {
            Write-Host "OM Capture not running!"
        }
    `;

    exec(`powershell -Command "${psScript}"`, (error) => {
        if (error) {
            console.error(`❌ Error triggering camera: ${error.message}`);
            return res.status(500).json({ success: false });
        }
        res.json({ success: true });
    });
});

// --- THE DIGITAL DARKROOM (File Watcher) ---
console.log(`👀 Watching ${RAW_DIR} for OM-1 uploads...`);

const watcher = chokidar.watch(RAW_DIR, {
    ignored: /(^|[\/\\])\../,
    persistent: true,
    awaitWriteFinish: {
        stabilityThreshold: 500, // Wait half a second for the RAW file to finish transferring
        pollInterval: 100
    }
});

watcher.on('add', async (filePath) => {
    if (!activeSession.isActive) return;

    console.log(`📥 Received photo: ${path.basename(filePath)}`);
    activeSession.capturedFiles.push(filePath);

    if (activeSession.capturedFiles.length === activeSession.totalShots) {
        console.log(`\n⚙️ All ${activeSession.totalShots} shots collected. Stitching final image...`);
        await processFinalImage();
    }
});

// --- THE SHARP STITCHING LOGIC ---
async function processFinalImage() {
    try {
        const { layout, capturedFiles } = activeSession;
        const config = FRAME_MATH[layout];
        const overlayPath = path.join(ASSETS_DIR, `${layout}.png`);
        const finalOutputPath = path.join(PROCESSED_DIR, `Soul_${Date.now()}.jpg`);

        if (!fs.existsSync(overlayPath)) {
            console.error(`❌ Missing overlay image: ${overlayPath}`);
            return;
        }

        // Create the solid black background based on the specific layout's dimensions
        const baseCanvas = sharp({
            create: {
                width: config.width,
                height: config.height,
                channels: 4,
                background: { r: 0, g: 0, b: 0, alpha: 1 } 
            }
        });

        const composites = [];

        // Map the real photos to the hole coordinates
        for (let i = 0; i < capturedFiles.length; i++) {
            const holeParams = config.holes ? config.holes[i] : config.hole;

            const resizedPhoto = await sharp(capturedFiles[i])
                .resize(holeParams.w, holeParams.h, {
                    fit: 'cover', // Ensures the photo crops perfectly into the box
                    position: 'center'
                })
                .toBuffer();

            composites.push({
                input: resizedPhoto,
                top: holeParams.y,
                left: holeParams.x
            });
        }

        // Drop the transparent Canva frame on top
        composites.push({ input: overlayPath, top: 0, left: 0 });

        // Stitch and save
        await baseCanvas
            .composite(composites)
            .jpeg({ quality: 90 })
            .toFile(finalOutputPath);

        console.log(`✅ SUCCESS! Final print saved to: ${finalOutputPath}`);

        // Reset the session for the next guest
        activeSession = { isActive: false, layout: '', totalShots: 0, currentShot: 0, capturedFiles: [] };

    } catch (error) {
        console.error("❌ Sharp Processing Error:", error);
    }
}

// --- BOOT UP ---
app.listen(PORT, () => {
    console.log(`
    =========================================
      💀 DIGITAL DARKROOM BACKEND ONLINE 💀
    =========================================
      Listening on: http://localhost:${PORT}
    `);
});