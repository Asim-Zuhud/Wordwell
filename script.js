'use strict';
const form = document.querySelector('#search-form');
const input = document.querySelector('#word-input');
const results = document.querySelector('#results');
const randomButton = document.querySelector('#random-button');
const searchButton = form.querySelector('button[type="submit"]');
const toast = document.querySelector('#toast');
let requestId = 0;
let toastTimer;

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}
function showState(title, message, icon = 'Aa') {
    const state = element('div', 'empty');
    state.append(element('span', 'empty-icon', icon), element('h3', '', title), element('p', '', message));
    results.replaceChildren(state);
}
function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2300);
}
async function copyWord(word) {
    try {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(word);
        notify(`Copied “${word}”`);
    } catch {
        const field = element('textarea', '', word);
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch { /* Older browser fallback failed. */ }
        field.remove();
        notify(copied ? `Copied “${word}”` : `Could not copy. Word: ${word}`);
    }
}
function renderEntry(entry) {
    const head = element('div', 'entry-head');
    head.append(element('h3', '', entry.word), element('span', 'pos', entry.part_of_speech));
    const definition = element('p', 'definition', entry.definition);
    const label = element('p', 'syn-label', 'Synonyms');
    label.append(element('span', '', String(entry.synonyms.length)));
    const list = element('div', 'synonyms');
    entry.synonyms.forEach(word => {
        const button = element('button', 'synonym', word);
        button.type = 'button';
        button.title = `Copy ${word}`;
        button.setAttribute('aria-label', `Copy ${word}`);
        button.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="1.7"/></svg>');
        button.addEventListener('click', () => copyWord(word));
        list.append(button);
    });
    const example = element('p', 'example');
    example.append(element('b', '', '“'), element('span', '', entry.example));
    results.replaceChildren(head, definition, label, list, example);
}
async function lookup(word, random = false) {
    const currentId = ++requestId;
    const normalized = word.trim().toLowerCase();
    if (!random && !/^[a-z]+(?:[ -][a-z]+)*$/.test(normalized)) {
        showState('Enter an English word.', 'Use letters, with a space or hyphen if needed.', '!');
        searchButton.disabled = false;
        randomButton.disabled = false;
        results.removeAttribute('aria-busy');
        return;
    }
    searchButton.disabled = true;
    randomButton.disabled = true;
    results.setAttribute('aria-busy', 'true');
    showState('Looking up your word…', 'Searching the Wordwell dictionary.', '…');
    try {
        const url = random ? 'api.php?random=1' : `api.php?word=${encodeURIComponent(normalized)}`;
        const response = await fetch(url, {headers: {'Accept': 'application/json'}});
        const data = await response.json();
        if (currentId !== requestId) return;
        if (response.status === 404) {
            showState('No match found.', `“${normalized}” is not in our collection yet. Try happy, brave, or serene.`, '?');
        } else if (!response.ok || !data.entry) {
            showState('Dictionary unavailable.', data.message || 'Please try again shortly.', '!');
        } else {
            input.value = data.entry.word;
            renderEntry(data.entry);
        }
    } catch {
        if (currentId === requestId) showState('Could not connect.', 'Check that the PHP server is running, then try again.', '!');
    } finally {
        if (currentId === requestId) {
            searchButton.disabled = false;
            randomButton.disabled = false;
            results.removeAttribute('aria-busy');
        }
    }
}
form.addEventListener('submit', event => { event.preventDefault(); lookup(input.value); });
document.querySelectorAll('[data-word]').forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.word;
    lookup(input.value);
}));
randomButton.addEventListener('click', () => lookup('', true));
document.addEventListener('keydown', event => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        event.preventDefault(); input.focus();
    }
});
// Load a real dictionary entry on first visit.
lookup('happy');
