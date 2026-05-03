const chokidar = require('chokidar');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const express = require('express');
const { Server } = require('socket.io');
const { exec } = require('child_process');

// Setup Express to serve the processed images to React
const app = express();
const PORT = 3001;

// Define Directories
const RAW_DIR = path.join(__dirname, 'raw_images');
const PROCESSED_DIR = path.join(__dirname, 'processed_images');
const ASSETS_DIR = path.join(__dirname, 'assets');

// Ensure directories exist
[RAW_DIR, PROCESSED_DIR, ASSETS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Serve the processed images statically so React can display them
app.use('/images', express.static(PROCESSED_DIR));

const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Setup WebSockets to talk to the React Kiosk
const io = new Server(server, {
    cors: { origin: "*" } 
});

let activeBorder = 'funeral-border.png';

io.on('connection', (socket) => {
    console.log('React Kiosk connected to the booth server.');

    // Listen for Theme Selection
    socket.on('set-border', (selectedBorder) => {
        activeBorder = selectedBorder;
        console.log(`Border updated for next photo: ${activeBorder}`);
    });

    // Listen for the "Print" command from React
    socket.on('print-photo', (fileName) => {
        const printPath = path.join(PROCESSED_DIR, fileName);
        console.log(`Command received: Printing ${fileName}...`);
        
        const printCommand = `mspaint /pt "${printPath}"`;
        exec(printCommand, (error) => {
            if (error) {
                console.error(`Printing failed. Error: ${error.message}`);
                return;
            }
            console.log('Sent to Epson successfully.');
        });
    });

    // Listen for the "Retake" command from React (Deletes the file to save hard drive space)
    socket.on('delete-photo', (fileName) => {
        const deletePath = path.join(PROCESSED_DIR, fileName);
        console.log(`Command received: Trashing ${fileName}...`);
        
        fs.unlink(deletePath, (err) => {
            if (err) console.error(`Could not delete file: ${err}`);
            else console.log('File deleted successfully.');
        });
    });
});

// Watch the folder where OM Capture drops the RAW/JPEGs
const watcher = chokidar.watch(RAW_DIR, {
    ignored: /(^|[\/\\])\../, 
    persistent: true,
    awaitWriteFinish: { stabilityThreshold: 1500, pollInterval: 100 }
});

console.log(`Watching for high-res OM-1 photos in ${RAW_DIR}...`);

watcher.on('add', async (filePath) => {
    const fileName = path.basename(filePath);
    const processedFileName = `RIP_${fileName}`;
    const processedPath = path.join(PROCESSED_DIR, processedFileName);
    const dynamicOverlayPath = path.join(ASSETS_DIR, activeBorder);

    console.log(`New photo detected: ${fileName}. Processing with ${activeBorder}...`);

    if (!fs.existsSync(dynamicOverlayPath)) {
        console.error(`ERROR: The border file ${activeBorder} is missing!`);
        return;
    }

    try {
        await sharp(filePath)
            .resize(1500, 1000, { fit: 'cover', position: 'top' }) 
            .extend({ top: 150, bottom: 50, left: 150, right: 150, background: '#000000' })
            .composite([{ input: dynamicOverlayPath, gravity: 'center' }])
            .toFile(processedPath);

        console.log(`Successfully processed: ${processedPath}`);

        // Alert React that the photo is ready for review, but DO NOT print it yet.
        io.emit('new-photo', {
            fileName: processedFileName,
            url: `http://localhost:${PORT}/images/${processedFileName}` 
        });

    } catch (err) {
        console.error('Error processing image:', err);
    }
});