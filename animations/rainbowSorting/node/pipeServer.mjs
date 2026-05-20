// c2v/animations/rainbowSorting/node/pipeServer.mjs
import http from 'http';
import { spawn } from 'child_process';

// 啟動 FFmpeg，設定直接讀取 stdin
const ffmpeg = spawn('ffmpeg', [
    '-f', 'image2pipe',
    '-framerate', '60',
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    './output.mp4'
]);

const server = http.createServer((req, res) => {
    if (req.method === 'POST') {
        req.pipe(ffmpeg.stdin); // 將接收到的流直接導向 FFmpeg
        req.on('end', () => res.end('Frame received'));
    }
});

server.listen(3000, () => console.log('Pipe server running on port 3000'));


