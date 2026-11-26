import React, { useEffect, useState } from 'react';

const titles = [
  { name: 'The Last Horizon', genre: 'Sci-fi thriller', year: 2025, color: 'violet', description: 'A remote crew receives a signal that changes everything.' },
  { name: 'City of Shadows', genre: 'Crime drama', year: 2024, color: 'blue', description: 'A detective follows a trail through a city that never sleeps.' },
  { name: 'Wild Frontier', genre: 'Adventure', year: 2023, color: 'green', description: 'An expedition discovers an uncharted world.' },
  { name: 'Red Signal', genre: 'Action', year: 2025, color: 'red', description: 'One message. One night. No room for mistakes.' },
  { name: 'The Deep', genre: 'Documentary', year: 2024, color: 'cyan', description: 'Explore the mysteries hidden beneath the ocean.' }
];

export default function App() {
  const [health, setHealth] = useState('Checking API…');
  useEffect(() => { fetch('/api/health').then(r => r.json()).then(d => setHealth(`API ${d.status} · ${d.environment}`)).catch(() => setHealth('API unavailable')); }, []);
  return <main>
    <nav className="nav"><div className="brand">STREAMFLIX</div><div className="links"><a href="#home">Home</a><a href="#series">Series</a><a href="#movies">Movies</a><a href="#my-list">My List</a></div><div className="status">● {health}</div></nav>
    <section className="hero" id="home"><div className="hero-copy"><p className="eyebrow">STREAMFLIX ORIGINAL</p><h1>THE LAST<br/><span>HORIZON</span></h1><p className="meta">2025&nbsp; · &nbsp;Sci-fi thriller&nbsp; · &nbsp;4K</p><p className="description">A remote crew receives a mysterious signal from beyond the edge of mapped space. Their discovery will change humanity forever.</p><div className="actions"><button className="play" onClick={() => alert('Demo application: playback is not configured.')}>▶ Play</button><button className="info" onClick={() => document.getElementById('series').scrollIntoView({behavior:'smooth'})}>ⓘ More Info</button></div></div><div className="hero-art"><div className="planet"/><div className="orbit"/><div className="hero-caption">A NEW WORLD AWAITS</div></div></section>
    <section className="catalog" id="series"><div className="section-heading"><h2>Popular on StreamFlix</h2><span>Curated for you</span></div><div className="cards">{titles.map((t, i) => <article className={`poster ${t.color}`} key={t.name}><div className="poster-number">0{i+1}</div><div className="poster-art">{t.name.split(' ').map(w => w[0]).join('')}</div><div className="poster-info"><h3>{t.name}</h3><p>{t.genre} · {t.year}</p><small>{t.description}</small></div></article>)}</div></section>
    <footer><span>STREAMFLIX · DEVSECOPS DEMO APPLICATION</span><span>Built for AWS EKS deployment</span></footer>
  </main>;
}
