/**
 * Title: IdeRenderer
 * Description: Pure HTML5 Canvas IDE window renderer with responsive layout.
 */
export class IdeRenderer {
    // Color Palette (One Dark Pro Theme Style)
    colors = {
        bg: '#282c34',         // Editor background
        gutterBg: '#21252b',   // Line numbers column background
        headerBg: '#21252b',   // IDE title bar background
        tabActive: '#282c34',  // Active tab background
        tabInactive: '#1e2227',// Inactive tab background
        textDefault: '#abb2bf',// Default white/gray code text
        textMuted: '#5c6370',  // Line numbers / comments (Gray)
        border: '#181a1f',     // Window border color
        btnRed: '#ff5f56',     // Mac close button
        btnYellow: '#ffbd2e',  // Mac minimize button
        btnGreen: '#27c93f'    // Mac maximize button
    };

    padding = 20;      // Outer padding from canvas edge
    radius = 8;        // Window corner radius
    headerHeight = 45; // Height of the IDE title/tab bar
    gutterWidth = 60;  // Width of the line number column

    constructor() {}

    /**
     * Render the entire IDE window on the canvas
     */
    render(ctx, width, height, files, activeIndex, codeLines) {
        // 1. Calculate responsive window dimensions
        const winX = this.padding;
        const winY = this.padding;
        const winW = width - (this.padding * 2);
        const winH = height - (this.padding * 2);

        if (winW <= 0 || winH <= 0) return;

        ctx.save();

        // 2. Draw Window Shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 15;

        // 3. Clip and Draw Main Window Background
        this.drawRoundedRect(ctx, winX, winY, winW, winH, this.radius);
        ctx.fillStyle = this.colors.bg;
        ctx.fill();
        ctx.shadowColor = 'transparent'; // Reset shadow for inner elements

        // 4. Draw Header / Title Bar
        ctx.save();
        this.clipHeaderRegion(ctx, winX, winY, winW, this.headerHeight, this.radius);
        ctx.fillStyle = this.colors.headerBg;
        ctx.fillRect(winX, winY, winW, this.headerHeight);
        
        // Draw Mac Window Control Buttons
        this.drawWindowButtons(ctx, winX + 18, winY + this.headerHeight / 2);
        
        // Draw Responsive Tabs
        this.drawTabs(ctx, winX + 80, winY, winW - 80, files, activeIndex);
        ctx.restore();

        // 5. Draw Code Content Region (Gutter + Text)
        const contentY = winY + this.headerHeight;
        const contentH = winH - this.headerHeight;
        
        // Draw Gutter (Line Number Column) background
        ctx.fillStyle = this.colors.gutterBg;
        ctx.fillRect(winX, contentY, this.gutterWidth, contentH);

        // Draw Window Border (Outline)
        this.drawRoundedRect(ctx, winX, winY, winW, winH, this.radius);
        ctx.lineWidth = 1;
        ctx.strokeStyle = this.colors.border;
        ctx.stroke();

        // 6. Render Code Text and Line Numbers
        this.drawCodeText(ctx, winX, contentY, contentH, codeLines);

        ctx.restore();
    }

    /**
     * Helper: Create a rounded rectangle path
     */
    drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h - r);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    /**
     * Helper: Clip header so background doesn't bleed out of top rounded corners
     */
    clipHeaderRegion(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.clip();
    }

    /**
     * Draw Mac style window controls
     */
    drawWindowButtons(ctx, startX, centerY) {
        const step = 16;
        const radius = 5;
        const dots = [this.colors.btnRed, this.colors.btnYellow, this.colors.btnGreen];
        
        dots.forEach((color, index) => {
            ctx.beginPath();
            ctx.arc(startX + (index * step), centerY, radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });
    }

    /**
     * Draw Top File Tabs
     */
    drawTabs(ctx, startX, y, availWidth, files, activeIndex) {
        let currentX = startX;
        const tabWidth = 120;

        ctx.font = '12px "Segoe UI", San-Francisco, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        files.forEach((filename, index) => {
            const isActive = index === activeIndex;
            
            ctx.fillStyle = isActive ? this.colors.tabActive : this.colors.tabInactive;
            ctx.fillRect(currentX, y, tabWidth, this.headerHeight);

            ctx.strokeStyle = this.colors.border;
            ctx.lineWidth = 1;
            ctx.strokeRect(currentX, y, tabWidth, this.headerHeight);

            ctx.fillStyle = isActive ? this.colors.textDefault : this.colors.textMuted;
            if (isActive) {
                ctx.save();
                ctx.font = 'bold 12px "Segoe UI", San-Francisco, sans-serif';
            }
            ctx.fillText(filename, currentX + (tabWidth / 2), y + (this.headerHeight / 2));
            if (isActive) ctx.restore();

            currentX += tabWidth;
        });
    }

    /**
     * Draw Line Numbers and Source Code Body
     */
    drawCodeText(ctx, winX, contentY, contentH, lines) {
        const lineHeight = 22;
        const startY = contentY + 25;
        const codeStartX = winX + this.gutterWidth + 20;

        ctx.textBaseline = 'middle';

        lines.forEach((line, index) => {
            const currentLineY = startY + (index * lineHeight);
            if (currentLineY > contentY + contentH - 15) return;

            ctx.font = '12px "Courier New", Courier, monospace';
            ctx.fillStyle = this.colors.textMuted;
            ctx.textAlign = 'right';
            ctx.fillText((index + 1).toString(), winX + this.gutterWidth - 15, currentLineY);

            ctx.textAlign = 'left';
            ctx.fillStyle = this.colors.textDefault;
            ctx.font = '14px "Courier New", Courier, monospace';
            ctx.fillText(line, codeStartX, currentLineY);
        });
    }
}

