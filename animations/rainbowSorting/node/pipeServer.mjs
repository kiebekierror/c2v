import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..'); // rainbowSorting 目錄

// MIME 類型對照表
const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.mjs': 'application/javascript',
    '.png': 'image/png',
    '.json': 'application/json'
};

const ffmpeg = spawn('ffmpeg', [
    '-y', '-f', 'image2pipe', '-framerate', '60', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'ultrafast',
    path.join(rootDir, 'output.mp4')
]);

const server = http.createServer((req, res) => {
    // 1. 處理數據管道
    if (req.method === 'POST' && req.url === '/pipe') {
        req.pipe(ffmpeg.stdin);
        res.end();
    } else if (req.method === 'POST' && req.url === '/finish') {
        ffmpeg.stdin.end();
        res.end('Export Finished');
    } 
    // 2. 處理所有靜態資源 (CSS/JS/HTML)
    else {
        let filePath = path.join(rootDir, req.url === '/' ? 'index.html' : req.url);
        const ext = path.extname(filePath);
        
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('File not found');
            } else {
                res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/plain' });
                res.end(data);
            }
        });
    }
});

server.listen(3000, () => console.log('Server running at http://localhost:3000'));

