// src/main.ts
const pokemonInput = document.getElementById('pokemonName') as HTMLInputElement | null;
const searchBtn = document.getElementById('searchBtn') as HTMLButtonElement | null;
const result = document.getElementById('result') as HTMLDivElement | null;

if (!pokemonInput || !searchBtn || !result) {
  throw new Error('Elementos del DOM no encontrados. Revisa los IDs en index.html');
}

type PokemonAPI = {
  name: string;
  id: number;
  sprites: {
    other?: { 'official-artwork'?: { front_default?: string } };
    front_default?: string;
  };
  types: { slot: number; type: { name: string } }[];
  abilities: { ability: { name: string } }[];
  height: number;
  weight: number;
};

function setLoading(on: boolean) {
  if (on) {
    result.classList.add('loading');
    result.innerHTML = '';
  } else {
    result.classList.remove('loading');
  }
}

function toTitle(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

async function fetchPokemon(nameOrId: string): Promise<PokemonAPI> {
  const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(nameOrId.toLowerCase())}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Pokémon no encontrado');
  return res.json();
}

function typeColor(typeName: string): string {
  const map: Record<string, string> = {
    fire: '#ff9a65',
    water: '#66b3ff',
    grass: '#7be495',
    electric: '#ffea65',
    normal: '#dadada',
    rock: '#c7b78f',
    ground: '#d9b27e',
    psychic: '#f78dbf',
    bug: '#c0d86b',
    ghost: '#a58adf',
    steel: '#c7ced6',
    ice: '#bfefff',
    dragon: '#9aa7ff',
    fairy: '#ffd1f2',
    fighting: '#e07b7b',
    poison: '#b37cff',
  };
  return map[typeName] ?? '#ffffff';
}

function createPokemonCard(data: PokemonAPI) {
  const card = document.createElement('div');
  card.className = 'pokemon-card';

  const img = document.createElement('img');
  img.className = 'pokemon-img';
  img.alt = data.name;
  img.src = data.sprites.other?.['official-artwork']?.front_default ?? data.sprites.front_default ?? '';
  if (!img.src) img.src = 'https://via.placeholder.com/120?text=No+image';

  const info = document.createElement('div');
  info.className = 'pokemon-info';

  const title = document.createElement('h2');
  title.textContent = `${toTitle(data.name)} #${data.id}`;

  const types = document.createElement('p');
  types.textContent = 'Tipo(s): ' + data.types.map(t => toTitle(t.type.name)).join(', ');

  const hw = document.createElement('p');
  hw.textContent = `Altura: ${data.height}  •  Peso: ${data.weight}`;

  const abilities = document.createElement('p');
  abilities.textContent = 'Habilidades: ' + data.abilities.map(a => toTitle(a.ability.name)).join(', ');

  // Estilo dinámico: borde según primer tipo
  const firstType = data.types[0]?.type?.name ?? 'normal';
  card.style.border = `2px solid ${typeColor(firstType)}`;
  card.style.padding = '12px';
  card.style.borderRadius = '12px';
  card.style.background = 'rgba(255,255,255,0.02)';

  info.append(title, types, hw, abilities);
  card.append(img, info);

  // animación al mostrar
  setTimeout(() => card.classList.add('show'), 50);

  return card;
}

async function handleSearch() {
  const q = pokemonInput.value.trim();
  if (!q) {
    result.innerHTML = `<p>Escribe el nombre o id de un Pokémon.</p>`;
    return;
  }
  setLoading(true);
  try {
    const data = await fetchPokemon(q);
    setLoading(false);
    result.innerHTML = '';
    const card = createPokemonCard(data);
    result.appendChild(card);
    localStorage.setItem('lastPokemon', q);
  } catch (err) {
    setLoading(false);
    result.innerHTML = `<p style="color: #ffb3b3;">Error: ${(err as Error).message}</p>`;
  }
}

searchBtn.addEventListener('click', handleSearch);
pokemonInput.addEventListener('keydown', ev => {
  if (ev.key === 'Enter') handleSearch();
});

const clearBtn = document.createElement('button');
clearBtn.textContent = 'LIMPIAR';
Object.assign(clearBtn.style, {
  borderRadius: '30px',
  padding: '10px 18px',
  cursor: 'pointer',
  background: 'linear-gradient(135deg,#ff00e5,#00f3ff)',
  color: '#071021',
  fontWeight: '700',
});
clearBtn.onclick = () => {
  result.innerHTML = '';
  pokemonInput.value = '';
};
document.querySelector('.search-box')?.appendChild(clearBtn);

window.addEventListener('DOMContentLoaded', () => {
  const last = localStorage.getItem('lastPokemon');
  if (last) {
    pokemonInput.value = last;
    handleSearch();
  }
});
