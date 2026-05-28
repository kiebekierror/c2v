import { IDE_COLORS, IDE_SPACING, IDE_FONTS } from './ideConfig.js';

/**
 * Title: IdeRenderer
 * Description: Pure HTML5 Canvas IDE window renderer with responsive layout.
 */
export class IdeRenderer {
    constructor() {}

    /**
     * Render the entire IDE window on the canvas
     */
    render(ctx, width, height, files, activeIndex, codeLines) {
        // 1. Calculate responsive window dimensions
        const winX = IDE_SPACING.padding;
        const winY = IDE_SPACING.padding;
        const winW = width - (IDE_SPACING.padding * 2);
        const winH = height - (IDE_SPACING.padding * 2);

        if (winW <= 0 || winH <= 0) return;

        ctx.save();

        // 2. Draw Window Shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 15;

        // 3. Clip and Draw Main Window Background
        this.drawRoundedRect(ctx, winX, winY, winW, winH, IDE_SPACING.radius);
        ctx.fillStyle = IDE_COLORS.bg;
        ctx.fill();
        ctx.shadowColor = 'transparent'; // Reset shadow for inner elements

        // 4. Draw Header / Title Bar
        ctx.save();
        this.clipHeaderRegion(ctx, winX, winY, winW, IDE_SPACING.headerHeight, IDE_SPACING.radius);
        ctx.fillStyle = IDE_COLORS.headerBg;
        ctx.fillRect(winX, winY, winW, IDE_SPACING.headerHeight);
        
        // Draw Mac Window Control Buttons
        // The magic number 18 represents a fixed offset from the left edge for the buttons.
        this.drawWindowButtons(ctx, winX + 18, winY + IDE_SPACING.headerHeight / 2);
        
        // Draw Responsive Tabs
        // The magic number 80 represents the starting X position for tabs after window buttons.
        this.drawTabs(ctx, winX + 80, winY, winW - 80, files, activeIndex);
        ctx.restore();

        // 5. Draw Code Content Region (Gutter + Text)
        const contentY = winY + IDE_SPACING.headerHeight;
        const contentH = winH - IDE_SPACING.headerHeight;
        
        // Draw Gutter (Line Number Column) background
        ctx.fillStyle = IDE_COLORS.gutterBg;
        ctx.fillRect(winX, contentY, IDE_SPACING.gutterWidth, contentH);

        // Draw Window Border (Outline)
        this.drawRoundedRect(ctx, winX, winY, winW, winH, IDE_SPACING.radius);
        ctx.lineWidth = 1;
        ctx.strokeStyle = IDE_COLORS.border;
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
        const dots = [IDE_COLORS.btnRed, IDE_COLORS.btnYellow, IDE_COLORS.btnGreen];
        
        dots.forEach((color, index) => {
            ctx.beginPath();
            ctx.arc(startX + (index * IDE_SPACING.windowButtonStep), centerY, IDE_SPACING.windowButtonRadius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });
    }

    /**
     * Draw Top File Tabs
     */
    drawTabs(ctx, startX, y, availWidth, files, activeIndex) {
        let currentX = startX;

        ctx.font = IDE_FONTS.tabFont;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        files.forEach((filename, index) => {
            const isActive = index === activeIndex;
            
            ctx.fillStyle = isActive ? IDE_COLORS.tabActive : IDE_COLORS.tabInactive;
            ctx.fillRect(currentX, y, IDE_SPACING.tabWidth, IDE_SPACING.headerHeight);

            ctx.strokeStyle = IDE_COLORS.border;
            ctx.lineWidth = 1;
            ctx.strokeRect(currentX, y, IDE_SPACING.tabWidth, IDE_SPACING.headerHeight);

            ctx.fillStyle = isActive ? IDE_COLORS.textDefault : IDE_COLORS.textMuted;
            if (isActive) {
                ctx.save();
                ctx.font = IDE_FONTS.tabFontBold;
            }
            ctx.fillText(filename, currentX + (IDE_SPACING.tabWidth / 2), y + (IDE_SPACING.headerHeight / 2));
            if (isActive) ctx.restore();

            currentX += IDE_SPACING.tabWidth;
        });
    }

    /**
     * Draw Line Numbers and Source Code Body
     */
    drawCodeText(ctx, winX, contentY, contentH, lines) {
        const startY = contentY + IDE_SPACING.codeTopPadding;
        const codeStartX = winX + IDE_SPACING.gutterWidth + IDE_SPACING.codeStartXOffset;

        ctx.textBaseline = 'middle';

        lines.forEach((line, index) => {
            const currentLineY = startY + (index * IDE_SPACING.lineHeight);
            if (currentLineY > contentY + contentH - IDE_SPACING.minCodeLineHeight) return;

            ctx.font = IDE_FONTS.lineNumberFont;
            ctx.fillStyle = IDE_COLORS.textMuted;
            ctx.textAlign = 'right';
            ctx.fillText((index + 1).toString(), winX + IDE_SPACING.gutterWidth - IDE_SPACING.lineNumRightPadding, currentLineY);

            ctx.textAlign = 'left';
            ctx.fillStyle = IDE_COLORS.textDefault;
            ctx.font = IDE_FONTS.codeFont;
            ctx.fillText(line, codeStartX, currentLineY);
        });
    }
}

