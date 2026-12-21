// The browser deduplicates imports and font loads. Check the fonts again at
// render time in case the stylesheet wasn't ready during the initial request.
export async function notebookResources() {
  const [scene] = await Promise.all([
    import('./scene'),
    document.fonts.load('400 72px "Aref Ruqaa"', 'الكندي'),
    document.fonts.load('600 82px "Caveat Variable"'),
    document.fonts.load('600 38px "Plus Jakarta Sans Variable"'),
  ]);
  return scene;
}
