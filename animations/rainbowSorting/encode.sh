#!/bin/bash
# Combine frames into a silent video
ffmpeg -framerate 60 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 output_silent.mp4

echo "Video rendered at 60FPS. Please upload to YouTube and sync music."

