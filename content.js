document.addEventListener('mouseup', async function () {
    const selectedText = window.getSelection().toString().trim();
    if (selectedText.length === 0) return;

    let hindiTranslation = '';
    try {
        const hindiRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(selectedText)}&langpair=en|hi`);
        const hindiData = await hindiRes.json();
        hindiTranslation = hindiData.responseData.translatedText || '';
    } catch {
        hindiTranslation = '[Translation error]';
    }

    let synonyms = '';
    try {
        const synRes = await fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(selectedText)}`);
        const synData = await synRes.json();
        synonyms = synData.slice(0,5).map(w => w.word).join(', ') || 'No synonyms found';
    } catch {
        synonyms = '[Synonyms error]';
    }

    const oldTooltip = document.getElementById('select-translate-tooltip');
    if (oldTooltip) oldTooltip.remove();

    const tooltip = document.createElement('div');
    tooltip.id = 'select-translate-tooltip';
    tooltip.style.position = 'absolute';
    tooltip.style.background = '#333';
    tooltip.style.color = '#fff';
    tooltip.style.padding = '8px 12px';
    tooltip.style.borderRadius = '6px';
    tooltip.style.fontSize = '14px';
    tooltip.style.maxWidth = '320px';
    tooltip.style.wordWrap = 'break-word';
    tooltip.style.zIndex = '9999';
    tooltip.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
    tooltip.style.fontFamily = 'Arial, sans-serif';

    const engElem = document.createElement('div');
    engElem.innerHTML = `<strong>English:</strong> ${selectedText} `;

    const soundIcon = document.createElement('span');
    soundIcon.textContent = '🔊';
    soundIcon.style.cursor = 'pointer';
    soundIcon.style.marginLeft = '8px';
    soundIcon.title = 'Play pronunciation';
    soundIcon.addEventListener('click', () => {
        const utterance = new SpeechSynthesisUtterance(selectedText);
        utterance.lang = 'en-US';
        speechSynthesis.speak(utterance);
    });
    engElem.appendChild(soundIcon);

    const hindiElem = document.createElement('div');
    hindiElem.style.marginTop = '6px';
    hindiElem.innerHTML = `<strong>Hindi:</strong> ${hindiTranslation}`;

    const synElem = document.createElement('div');
    synElem.style.marginTop = '6px';
    synElem.innerHTML = `<strong>Synonyms:</strong> ${synonyms}`;

    const attribution = document.createElement('div');
    attribution.style.marginTop = '8px';
    attribution.style.fontSize = '10px';
    attribution.style.color = '#bbb';
    attribution.style.fontStyle = 'italic';
    attribution.textContent = 'Translation by MyMemory | Synonyms by Datamuse';

    tooltip.appendChild(engElem);
    tooltip.appendChild(hindiElem);
    tooltip.appendChild(synElem);
    tooltip.appendChild(attribution);

    const selection = window.getSelection();
    if (selection.rangeCount === 0) return;

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    tooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
    tooltip.style.left = `${rect.left + window.scrollX}px`;

    document.body.appendChild(tooltip);

    function onClickOutside(e) {
        if (!tooltip.contains(e.target)) {
            tooltip.remove();
            document.removeEventListener('click', onClickOutside);
        }
    }
    document.addEventListener('click', onClickOutside);
});
