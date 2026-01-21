export function parseAbbreviatedNumber(text: string | null | undefined): number {
    if (!text) return 0;
    const cleanText = text.replace(/,/g, '').trim().toUpperCase();

    if (cleanText.includes('K')) {
        return parseFloat(cleanText.replace('K', '')) * 1000;
    }
    if (cleanText.includes('M')) {
        return parseFloat(cleanText.replace('M', '')) * 1000000;
    }
    if (cleanText.includes('B')) {
        return parseFloat(cleanText.replace('B', '')) * 1000000000;
    }

    return parseFloat(cleanText) || 0;
}

export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
