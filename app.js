const API_URL = 'https://xeno-canto.org/api/2/recordings?query=sparrow';
const MAX_RECORDINGS = 6;

let feedContainer;
let statusPill;
let refreshButton;
let form;
let formFeedback;
let feedbackTimeout;

document.addEventListener('DOMContentLoaded', init);

function init() {
    feedContainer = document.getElementById('bird-data');
    statusPill = document.getElementById('feed-status');
    refreshButton = document.getElementById('refresh-feed');
    form = document.getElementById('birdForm');
    formFeedback = document.getElementById('form-feedback');

    refreshButton?.addEventListener('click', () => fetchBirds(true));
    form?.addEventListener('submit', handleFormSubmit);

    fetchBirds();
}

async function fetchBirds(isManualRefresh = false) {
    if (!feedContainer) return;

    toggleRefreshButton(true);
    feedContainer.innerHTML = '';
    setStatus('loading', isManualRefresh ? 'Refreshing samples…' : 'Loading live clips…');

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`API responded with ${response.status}`);
        }

        const payload = await response.json();
        const recordings = (payload.recordings ?? []).slice(0, MAX_RECORDINGS);

        displayBirds(recordings);
        setStatus('ready', `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    } catch (error) {
        console.error('Error fetching birds:', error);
        setStatus('error', 'Unable to load audio right now.');
        feedContainer.innerHTML = '<p class="error-copy">Unable to pull new clips. Try again in a moment.</p>';
    } finally {
        toggleRefreshButton(false);
    }
}

function displayBirds(records) {
    if (!records.length) {
        feedContainer.innerHTML = '<p class="error-copy">No recent sparrow recordings found.</p>';
        return;
    }

    const fragment = document.createDocumentFragment();

    records.forEach((record) => {
        fragment.appendChild(createBirdCard(record));
    });

    feedContainer.innerHTML = '';
    feedContainer.appendChild(fragment);
}

function createBirdCard(record) {
    const card = document.createElement('article');
    card.className = 'feed-card';

    const label = document.createElement('p');
    label.className = 'card-label';
    label.textContent = record.en || 'Unknown species';

    const title = document.createElement('h3');
    title.textContent = record.loc || 'Undisclosed location';

    const meta = document.createElement('p');
    const recordist = record.rec || 'Anonymous';
    const recordedAt = formatRecordingDate(record.date);
    meta.textContent = `${recordist} · ${recordedAt}`;

    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';

    const source = document.createElement('source');
    source.src = record.file;
    source.type = 'audio/mpeg';
    audio.appendChild(source);

    card.append(label, title, meta, audio);
    return card;
}

function formatRecordingDate(dateString) {
    if (!dateString) return 'Date unknown';
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return 'Date unknown';
    return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function setStatus(state, message) {
    if (!statusPill) return;
    statusPill.dataset.state = state;
    statusPill.textContent = message;
}

function toggleRefreshButton(disabled) {
    if (!refreshButton) return;
    refreshButton.disabled = disabled;
    refreshButton.textContent = disabled ? 'Refreshing…' : 'Refresh feed';
    refreshButton.setAttribute('aria-busy', disabled ? 'true' : 'false');
}

function handleFormSubmit(event) {
    event.preventDefault();
    if (!form) return;

    const formData = new FormData(form);
    const species = formData.get('birdType')?.trim() || 'Unknown species';
    const location = formData.get('location')?.trim() || 'undisclosed location';

    showFeedback('success', `Logged ${species} near ${location}.`);
    form.reset();
}

function showFeedback(state, message) {
    if (!formFeedback) return;

    if (feedbackTimeout) {
        clearTimeout(feedbackTimeout);
    }

    formFeedback.dataset.state = state;
    formFeedback.textContent = message;

    feedbackTimeout = setTimeout(() => {
        formFeedback.textContent = '';
        formFeedback.dataset.state = '';
    }, 3500);
}
