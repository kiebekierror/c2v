/**
 * Title: IdeRenderer
 * Description: Pure HTML5 Canvas IDE window renderer with responsive layout.
 */
export class IdeRenderer {
    constructor(config) {
        // 從傳入的 config 讀取所有配置參數
        this.colors = config.theme.colors;
        this.dims = config.theme.dimensions;
        this.fonts = config.theme.fonts;
    }

    /**
     * Render the entire IDE window on the canvas
     */
    render(ctx, width, height, files, activeIndex, codeLines) {
        // 1. Calculate responsive window dimensions
        const winX = this.dims.padding;
        const winY = this.dims.padding;
        const winW = width - (this.dims.padding * 2);
        const winH = height - (this.dims.padding * 2);

        if (winW <= 0 || winH <= 0) return;

        ctx.save();

        // 2. Draw Window Shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 15;

        // 3. Clip and Draw Main Window Background
        this.drawRoundedRect(ctx, winX, winY, winW, winH, this.dims.radius);
        ctx.fillStyle = this.colors.bg;
        ctx.fill();
        ctx.shadowColor = 'transparent'; // Reset shadow for inner elements

        // 4. Draw Header / Title Bar
        ctx.save();
        this.clipHeaderRegion(ctx, winX, winY, winW, this.dims.headerHeight, this.dims.radius);
        ctx.fillStyle = this.colors.headerBg;
        ctx.fillRect(winX, winY, winW, this.dims.headerHeight);

        // Draw Mac Window Control Buttons
        this.drawWindowButtons(ctx, winX + this.dims.windowButtonStartX, winY + this.dims.headerHeight / 2);
        
        // Draw Responsive Tabs
        this.drawTabs(ctx, winX + this.dims.tabsStartX, winY, winW - this.dims.tabsStartX, files, activeIndex);
        ctx.restore();

        // 5. Draw Code Content Region (Gutter + Text)
        const contentY = winY + this.dims.headerHeight;
        const contentH = winH - this.dims.headerHeight;
        
        // Draw Gutter (Line Number Column) background
        ctx.fillStyle = this.colors.gutterBg;
        ctx.fillRect(winX, contentY, this.dims.gutterWidth, contentH);

        // Draw Window Border (Outline)
        this.drawRoundedRect(ctx, winX, winY, winW, winH, this.dims.radius);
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
        ctx.lineTo(x + r, y + h); // 修正原本第一版未對齊閉合的問題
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
        const dots = [this.colors.btnRed, this.colors.btnYellow, this.colors.btnGreen];
        dots.forEach((color, index) => {
            ctx.beginPath();
            ctx.arc(startX + (index * this.dims.windowButtonStep), centerY, this.dims.windowButtonRadius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });
    }

    /**
     * Draw Top File Tabs
     */
    drawTabs(ctx, startX, y, availWidth, files, activeIndex) {
        let currentX = startX;
        ctx.font = this.fonts.tabFont;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        files.forEach((filename, index) => {
            const isActive = index === activeIndex;
            
            ctx.fillStyle = isActive ? this.colors.tabActive : this.colors.tabInactive;
            ctx.fillRect(currentX, y, this.dims.tabWidth, this.dims.headerHeight);

            ctx.strokeStyle = this.colors.border;
            ctx.lineWidth = 1;
            ctx.strokeRect(currentX, y, this.dims.tabWidth, this.dims.headerHeight);

            ctx.fillStyle = isActive ? this.colors.textDefault : this.colors.textMuted;
            if (isActive) {
                ctx.save();
                ctx.font = this.fonts.tabFontBold;
            }
     
            ctx.fillText(filename, currentX + (this.dims.tabWidth / 2), y + (this.dims.headerHeight / 2));
            if (isActive) ctx.restore();

            currentX += this.dims.tabWidth;
        });
    }

    /**
     * Draw Line Numbers and Source Code Body
     */
    drawCodeText(ctx, winX, contentY, contentH, lines) {
        const startY = contentY + this.dims.codeTopPadding;
        const codeStartX = winX + this.dims.gutterWidth + this.dims.codeStartXOffset;

        ctx.textBaseline = 'middle';
        lines.forEach((line, index) => {
            const currentLineY = startY + (index * this.dims.lineHeight);
            if (currentLineY > contentY + contentH - this.dims.minCodeLineHeight) return;

            ctx.font = this.fonts.lineNumberFont;
            ctx.fillStyle = this.colors.textMuted;
            ctx.textAlign = 'right';
            ctx.fillText((index + 1).toString(), winX + this.dims.gutterWidth - this.dims.lineNumRightPadding, currentLineY);

            ctx.textAlign = 'left';
            ctx.fillStyle = this.colors.textDefault;
            ctx.font = this.fonts.codeFont;
            ctx.fillText(line, codeStartX, currentLineY);
        });
    }
}

