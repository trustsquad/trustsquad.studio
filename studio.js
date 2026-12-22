const find = selector => document.querySelector(selector);
const catalog = find('#catalog');
const number = n => String(n).padStart(2, '0');

async function loadPlaylists() {
  const response = await fetch('./playlists.json');
  if (!response.ok) throw new Error('Playlist catalog unavailable');
  const playlists = await response.json();
  find('small').textContent = number(playlists.length);
  playlists.forEach(addPlaylist);
  find('#shuffle').disabled = !playlists.length;
}

loadPlaylists().catch(() => {
  catalog.textContent = 'Could not load playlists. Please refresh the page.';
});

function addPlaylist({ title, genre, id }, index) {
  const card = document.createElement('article');
  card.className = 'card';
  const link = document.createElement('a');
  link.href = `https://open.spotify.com/playlist/${id}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', `Open ${title} in Spotify`);
  link.innerHTML = '<span class="number"></span><span class="arrow">↗</span>';
  link.firstChild.textContent = number(index + 1);
  link.firstChild.after(genre);
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.loading = 'lazy';
  frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  frame.src = `https://open.spotify.com/embed/playlist/${id}?theme=0`;
  card.append(link, frame);
  catalog.append(card);
}

find('#shuffle').onclick = () => {
  const card = catalog.children[Math.floor(Math.random() * catalog.childElementCount)];
  card.scrollIntoView({ block: 'center' });
  card.querySelector('a').focus({ preventScroll: true });
};

for (const view of ['grid', 'list']) {
  find('#' + view).onclick = () => {
    catalog.classList.toggle('list', view === 'list');
    find('#grid').ariaPressed = String(view === 'grid');
    find('#list').ariaPressed = String(view === 'list');
  };
}
