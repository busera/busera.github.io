// Reverse only the explicitly approved presentation additions for older content contracts.
export function withoutProductPresentation(text) {
  return text.replace(' data-theme="light"', '')
    .replace(/^  <!-- PRODUCT-PRESENTATION -->.*<!-- \/PRODUCT-PRESENTATION -->\n/m, '')
    .replace(/^  <a class="portfolio-return" href="\.\.\/(?:\.\.\/)?#ai-and-audit">← Back to portfolio<\/a>\n/m, '')
    .replace("const dark = mode === 'dark';", "const dark = mode === 'dark' || (mode === null && system.matches);");
}
