// Fetch bird data from public API
async function fetchBirds() {
    try {
        const response = await fetch('https://xeno-canto.org/api/2/recordings?query=sparrow');
        const data = await response.json();
        displayBirds(data.recordings.slice(0, 5));
    } catch (error) {
        console.error('Error fetching birds:', error);
    }
}

function displayBirds(birds) {
    const container = document.getElementById('bird-data');
    birds.forEach(bird => {
        container.innerHTML += `
            <div class="col-md-4 mb-4">
                <div class="card shadow">
                    <div class="card-body">
                        <h5 class="card-title">${bird.en}</h5>
                        <p class="card-text">${bird.loc}</p>
                        <audio controls class="w-100">
                            <source src="${bird.file}" type="audio/mpeg">
                        </audio>
                    </div>
                </div>
            </div>
        `;
    });
}

// Form Handling
document.getElementById('birdForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Sighting reported! (Demo)');
    e.target.reset();
});

// Initialize
fetchBirds();