<?php

declare(strict_types=1);

namespace App\Services;

final class SimplePdfBuilder
{
    private const PAGE_WIDTH = 612.0;
    private const PAGE_HEIGHT = 792.0;
    private const MARGIN_X = 40.0;
    private const CONTENT_WIDTH = 532.0;
    private const TOP_CURSOR_Y = 748.0;
    private const BOTTOM_LIMIT_Y = 56.0;

    /** @var array<int, string> */
    private array $pages = [];
    private string $currentStream = '';
    private float $cursorY = self::TOP_CURSOR_Y;

    public function __construct(private readonly string $footerLabel = 'WarrantyVault Claim Pack')
    {
        $this->startNewPage();
    }

    /** @param array{label: string, rgb: array{0: float, 1: float, 2: float}} $badge */
    public function addHeaderBanner(string $title, string $subtitle, array $badge): void
    {
        $bannerHeight = 68.0;
        $bannerBottom = $this->cursorY - $bannerHeight;

        $this->drawFilledRect(self::MARGIN_X, $bannerBottom, self::CONTENT_WIDTH, $bannerHeight, [0.118, 0.251, 0.686]);
        $this->drawText($title, self::MARGIN_X + 16.0, $this->cursorY - 26.0, 'F2', 16, [1.0, 1.0, 1.0]);
        $this->drawText($subtitle, self::MARGIN_X + 16.0, $this->cursorY - 46.0, 'F1', 9, [0.859, 0.918, 0.996]);

        $badgeWidth = 112.0;
        $badgeHeight = 22.0;
        $badgeX = self::MARGIN_X + self::CONTENT_WIDTH - $badgeWidth - 14.0;
        $badgeY = $bannerBottom + 23.0;
        $this->drawFilledRect($badgeX, $badgeY, $badgeWidth, $badgeHeight, $badge['rgb']);
        $this->drawText(
            $this->truncateText($badge['label'], 16),
            $badgeX + 10.0,
            $badgeY + 7.0,
            'F2',
            8,
            [1.0, 1.0, 1.0]
        );

        $this->cursorY = $bannerBottom - 14.0;
    }

    /** @param array<int, array{label: string, value: string, highlight?: bool}> $cards */
    public function addKpiRow(array $cards): void
    {
        if ($cards === []) {
            return;
        }

        $gap = 10.0;
        $count = count($cards);
        $cardWidth = (self::CONTENT_WIDTH - ($gap * ($count - 1))) / $count;
        $cardHeight = 46.0;
        $this->ensureSpace($cardHeight + 12.0);

        $cardBottom = $this->cursorY - $cardHeight;

        foreach ($cards as $index => $card) {
            $cardX = self::MARGIN_X + ($index * ($cardWidth + $gap));
            $isHighlight = (bool) ($card['highlight'] ?? false);
            $fillRgb = $isHighlight ? [0.937, 0.965, 1.0] : [0.973, 0.980, 0.988];
            $borderRgb = $isHighlight ? [0.749, 0.859, 0.996] : [0.886, 0.910, 0.941];

            $this->drawBox($cardX, $cardBottom, $cardWidth, $cardHeight, $fillRgb, $borderRgb);
            $this->drawText(strtoupper($card['label']), $cardX + 10.0, $cardBottom + 29.0, 'F2', 7, [0.392, 0.455, 0.545]);
            $this->drawText(
                $this->truncateText($card['value'], 18),
                $cardX + 10.0,
                $cardBottom + 12.0,
                'F2',
                11,
                [0.059, 0.090, 0.165]
            );
        }

        $this->cursorY = $cardBottom - 14.0;
    }

    public function addSectionBanner(string $title, string $subtitle = ''): void
    {
        $boxHeight = $subtitle !== '' ? 32.0 : 24.0;
        $this->ensureSpace($boxHeight + 28.0);
        $boxBottom = $this->cursorY - $boxHeight;

        $this->drawFilledRect(self::MARGIN_X, $boxBottom, self::CONTENT_WIDTH, $boxHeight, [0.945, 0.961, 0.976]);
        $this->drawFilledRect(self::MARGIN_X, $boxBottom, 4.0, $boxHeight, [0.118, 0.251, 0.686]);
        $this->drawText($title, self::MARGIN_X + 12.0, $this->cursorY - 15.0, 'F2', 11, [0.059, 0.090, 0.165]);

        if ($subtitle !== '') {
            $this->drawText($subtitle, self::MARGIN_X + 12.0, $this->cursorY - 26.0, 'F1', 8, [0.392, 0.455, 0.545]);
        }

        $this->cursorY = $boxBottom - 10.0;
    }

    /** @param array<int, array{label: string, value: string}> $items */
    public function addDetailGrid(array $items): void
    {
        $pairs = array_chunk($items, 2);
        $rowHeight = 32.0;
        $colGap = 10.0;
        $colWidth = (self::CONTENT_WIDTH - $colGap) / 2.0;

        foreach ($pairs as $pair) {
            $this->ensureSpace($rowHeight + 6.0);
            $rowBottom = $this->cursorY - $rowHeight;

            foreach ($pair as $colIndex => $item) {
                $boxX = self::MARGIN_X + ($colIndex * ($colWidth + $colGap));
                $this->drawBox($boxX, $rowBottom, $colWidth, $rowHeight, [0.973, 0.980, 0.988], [0.886, 0.910, 0.941]);
                $this->drawText(strtoupper($item['label']), $boxX + 9.0, $rowBottom + 19.0, 'F2', 7, [0.392, 0.455, 0.545]);
                $this->drawText(
                    $this->truncateText($item['value'], 40),
                    $boxX + 9.0,
                    $rowBottom + 7.0,
                    'F2',
                    9,
                    [0.059, 0.090, 0.165]
                );
            }

            $this->cursorY = $rowBottom - 6.0;
        }

        $this->cursorY -= 6.0;
    }

    /** @param array{label: string, fillRgb: array{0: float, 1: float, 2: float}, textRgb: array{0: float, 1: float, 2: float}} $badge */
    public function addCard(string $title, string $metaLine, string $bodyText, array $badge): void
    {
        $bodyLines = $bodyText !== '' ? $this->wrapText($bodyText, 88) : [];
        $cardHeight = 42.0 + (count($bodyLines) * 12.0);
        $this->ensureSpace($cardHeight + 8.0);

        $cardBottom = $this->cursorY - $cardHeight;
        $this->drawBox(self::MARGIN_X, $cardBottom, self::CONTENT_WIDTH, $cardHeight, [0.984, 0.988, 0.996], [0.855, 0.882, 0.918]);

        $this->drawText($this->truncateText($title, 58), self::MARGIN_X + 12.0, $this->cursorY - 16.0, 'F2', 10, [0.059, 0.090, 0.165]);

        $badgeWidth = 98.0;
        $badgeX = self::MARGIN_X + self::CONTENT_WIDTH - $badgeWidth - 10.0;
        $badgeY = $this->cursorY - 21.0;
        $this->drawFilledRect($badgeX, $badgeY, $badgeWidth, 15.0, $badge['fillRgb']);
        $this->drawText($this->truncateText($badge['label'], 15), $badgeX + 8.0, $badgeY + 4.5, 'F2', 7, $badge['textRgb']);

        $this->drawText($this->truncateText($metaLine, 92), self::MARGIN_X + 12.0, $this->cursorY - 30.0, 'F1', 8, [0.392, 0.455, 0.545]);

        $lineY = $this->cursorY - 44.0;
        foreach ($bodyLines as $line) {
            $this->drawText($line, self::MARGIN_X + 12.0, $lineY, 'F1', 8.5, [0.200, 0.255, 0.333]);
            $lineY -= 12.0;
        }

        $this->cursorY = $cardBottom - 8.0;
    }

    /**
     * @param array<int, array{label: string, width: float}> $columns
     * @param array<int, array<int, string>> $rows
     */
    public function addTable(array $columns, array $rows): void
    {
        if ($rows === []) {
            return;
        }

        $this->drawTableHeader($columns);

        foreach ($rows as $rowIndex => $row) {
            $wrappedCells = [];
            $maxLines = 1;

            foreach ($columns as $colIndex => $col) {
                $maxChars = max(8, (int) floor(($col['width'] - 12.0) / 4.8));
                $lines = $this->wrapText((string) ($row[$colIndex] ?? ''), $maxChars);
                $wrappedCells[$colIndex] = $lines;
                $maxLines = max($maxLines, count($lines));
            }

            $rowHeight = 10.0 + ($maxLines * 11.0);
            if (($this->cursorY - $rowHeight) < self::BOTTOM_LIMIT_Y) {
                $this->startNewPage();
                $this->drawTableHeader($columns);
            }

            $rowBottom = $this->cursorY - $rowHeight;
            $fillRgb = ($rowIndex % 2 === 0) ? [1.0, 1.0, 1.0] : [0.976, 0.984, 0.992];
            $this->drawBox(self::MARGIN_X, $rowBottom, self::CONTENT_WIDTH, $rowHeight, $fillRgb, [0.886, 0.910, 0.941]);

            $colX = self::MARGIN_X;
            foreach ($columns as $colIndex => $col) {
                $textY = $this->cursorY - 13.0;
                foreach ($wrappedCells[$colIndex] as $line) {
                    $this->drawText($line, $colX + 6.0, $textY, 'F1', 8.5, [0.059, 0.090, 0.165]);
                    $textY -= 11.0;
                }
                $colX += $col['width'];
            }

            $this->cursorY = $rowBottom;
        }

        $this->cursorY -= 12.0;
    }

    public function addNoticeBox(string $message, bool $isSuccess = false): void
    {
        $lines = $this->wrapText($message, 92);
        $boxHeight = 14.0 + (count($lines) * 12.0);
        $this->ensureSpace($boxHeight + 8.0);
        $boxBottom = $this->cursorY - $boxHeight;

        $fillRgb = $isSuccess ? [0.941, 0.992, 0.957] : [0.976, 0.984, 0.992];
        $borderRgb = $isSuccess ? [0.733, 0.969, 0.816] : [0.855, 0.882, 0.918];
        $textRgb = $isSuccess ? [0.086, 0.396, 0.204] : [0.392, 0.455, 0.545];

        $this->drawBox(self::MARGIN_X, $boxBottom, self::CONTENT_WIDTH, $boxHeight, $fillRgb, $borderRgb);

        $lineY = $this->cursorY - 14.0;
        foreach ($lines as $line) {
            $this->drawText($line, self::MARGIN_X + 10.0, $lineY, $isSuccess ? 'F2' : 'F1', 8.5, $textRgb);
            $lineY -= 12.0;
        }

        $this->cursorY = $boxBottom - 10.0;
    }

    public function render(): string
    {
        $allPages = $this->pages;
        if ($this->currentStream !== '') {
            $allPages[] = $this->currentStream;
        }

        $totalPages = count($allPages);
        foreach ($allPages as $index => $stream) {
            $allPages[$index] = $stream . $this->buildFooterStream($index + 1, $totalPages);
        }

        $objects = [];
        $objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';

        $pageObjectIds = [];
        $nextObjectId = 5;

        foreach ($allPages as $pageStream) {
            $pageObjectId = $nextObjectId++;
            $contentObjectId = $nextObjectId++;
            $pageObjectIds[] = $pageObjectId;

            $objects[$pageObjectId] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "
                . (int) self::PAGE_WIDTH . ' ' . (int) self::PAGE_HEIGHT
                . "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {$contentObjectId} 0 R >>";

            $streamLength = strlen($pageStream);
            $objects[$contentObjectId] = "<< /Length {$streamLength} >>\nstream\n{$pageStream}endstream";
        }

        $kids = implode(' ', array_map(static fn (int $id): string => "{$id} 0 R", $pageObjectIds));
        $objects[2] = "<< /Type /Pages /Kids [{$kids}] /Count {$totalPages} >>";
        $objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
        $objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';

        ksort($objects);

        $pdf = "%PDF-1.4\n";
        $offsets = [0];

        foreach ($objects as $objectId => $body) {
            $offsets[$objectId] = strlen($pdf);
            $pdf .= "{$objectId} 0 obj\n{$body}\nendobj\n";
        }

        $xrefOffset = strlen($pdf);
        $totalObjects = count($objects) + 1;
        $pdf .= "xref\n0 {$totalObjects}\n";
        $pdf .= "0000000000 65535 f \n";

        for ($i = 1; $i < $totalObjects; $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }

        $pdf .= "trailer\n<< /Size {$totalObjects} /Root 1 0 R >>\n";
        $pdf .= "startxref\n{$xrefOffset}\n%%EOF";

        return $pdf;
    }

    /** @param array<int, array{label: string, width: float}> $columns */
    private function drawTableHeader(array $columns): void
    {
        $headerHeight = 20.0;
        $this->ensureSpace($headerHeight + 24.0);
        $headerBottom = $this->cursorY - $headerHeight;

        $this->drawBox(self::MARGIN_X, $headerBottom, self::CONTENT_WIDTH, $headerHeight, [0.945, 0.961, 0.976], [0.855, 0.882, 0.918]);

        $colX = self::MARGIN_X;
        foreach ($columns as $col) {
            $this->drawText(strtoupper($col['label']), $colX + 6.0, $headerBottom + 6.5, 'F2', 7.5, [0.278, 0.333, 0.412]);
            $colX += $col['width'];
        }

        $this->cursorY = $headerBottom;
    }

    private function buildFooterStream(int $pageNumber, int $totalPages): string
    {
        $footerY = 28.0;
        $lineY = 40.0;
        $endX = self::PAGE_WIDTH - self::MARGIN_X;

        $stream = sprintf(
            "0.5 w 0.886 0.910 0.941 RG %.1F %.1F m %.1F %.1F l S\n",
            self::MARGIN_X,
            $lineY,
            $endX,
            $lineY
        );
        $stream .= $this->formatTextCmd($this->footerLabel, self::MARGIN_X, $footerY, 'F1', 8, [0.392, 0.455, 0.545]);
        $stream .= $this->formatTextCmd(
            "Page {$pageNumber} of {$totalPages}",
            $endX - 54.0,
            $footerY,
            'F1',
            8,
            [0.392, 0.455, 0.545]
        );

        return $stream;
    }

    private function startNewPage(): void
    {
        if ($this->currentStream !== '') {
            $this->pages[] = $this->currentStream;
        }
        $this->currentStream = '';
        $this->cursorY = self::TOP_CURSOR_Y;
    }

    private function ensureSpace(float $neededPoints): void
    {
        if (($this->cursorY - $neededPoints) < self::BOTTOM_LIMIT_Y) {
            $this->startNewPage();
        }
    }

    /** @param array{0: float, 1: float, 2: float} $fillRgb */
    private function drawFilledRect(float $x, float $y, float $width, float $height, array $fillRgb): void
    {
        $this->currentStream .= sprintf(
            "%.3F %.3F %.3F rg %.1F %.1F %.1F %.1F re f\n",
            $fillRgb[0],
            $fillRgb[1],
            $fillRgb[2],
            $x,
            $y,
            $width,
            $height
        );
    }

    /**
     * @param array{0: float, 1: float, 2: float} $fillRgb
     * @param array{0: float, 1: float, 2: float} $borderRgb
     */
    private function drawBox(
        float $x,
        float $y,
        float $width,
        float $height,
        array $fillRgb,
        array $borderRgb
    ): void {
        $this->currentStream .= sprintf(
            "0.7 w %.3F %.3F %.3F rg %.3F %.3F %.3F RG %.1F %.1F %.1F %.1F re B\n",
            $fillRgb[0],
            $fillRgb[1],
            $fillRgb[2],
            $borderRgb[0],
            $borderRgb[1],
            $borderRgb[2],
            $x,
            $y,
            $width,
            $height
        );
    }

    /** @param array{0: float, 1: float, 2: float} $rgb */
    private function drawText(
        string $text,
        float $x,
        float $y,
        string $fontKey,
        float $fontSize,
        array $rgb
    ): void {
        $this->currentStream .= $this->formatTextCmd($text, $x, $y, $fontKey, $fontSize, $rgb);
    }

    /** @param array{0: float, 1: float, 2: float} $rgb */
    private function formatTextCmd(
        string $text,
        float $x,
        float $y,
        string $fontKey,
        float $fontSize,
        array $rgb
    ): string {
        $escaped = $this->escapePdfText($this->sanitizeAscii($text));
        return sprintf(
            "BT %.3F %.3F %.3F rg /%s %.1F Tf %.1F %.1F Td (%s) Tj ET\n",
            $rgb[0],
            $rgb[1],
            $rgb[2],
            $fontKey,
            $fontSize,
            $x,
            $y,
            $escaped
        );
    }

    /** @return array<int, string> */
    private function wrapText(string $text, int $maxChars): array
    {
        $sanitized = $this->sanitizeAscii($text);
        if ($sanitized === '') {
            return [];
        }

        $wrapped = wordwrap($sanitized, $maxChars, "\n", true);
        return explode("\n", $wrapped);
    }

    private function truncateText(string $text, int $maxChars): string
    {
        $sanitized = $this->sanitizeAscii($text);
        if (strlen($sanitized) <= $maxChars) {
            return $sanitized;
        }

        return substr($sanitized, 0, max(1, $maxChars - 3)) . '...';
    }

    private function sanitizeAscii(string $text): string
    {
        $clean = preg_replace('/[^\x20-\x7E\n]/', ' ', $text);
        return is_string($clean) ? trim($clean) : '';
    }

    private function escapePdfText(string $text): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }
}
