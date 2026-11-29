interface ArtConfig {
  title: string;
  subtitle: string;
  palette: [string, string, string];
  motif: 'eclipse' | 'horizon' | 'monolith' | 'aperture' | 'prism' | 'waves';
  year?: number;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildMotifSvg(motif: ArtConfig['motif'], accent: string, w: number, h: number): string {
  const cx = w / 2;
  const cy = h * 0.44;
  switch (motif) {
    case 'eclipse':
      return `
        <circle cx="${cx}" cy="${cy}" r="${w * 0.28}" fill="url(#orb)" opacity="0.92" />
        <circle cx="${cx + w * 0.04}" cy="${cy - h * 0.02}" r="${w * 0.25}" fill="#070709" opacity="0.88" />
        <circle cx="${cx}" cy="${cy}" r="${w * 0.34}" fill="none" stroke="${accent}" stroke-width="0.8" stroke-opacity="0.35" />
      `;
    case 'horizon':
      return `
        <rect x="0" y="${h * 0.56}" width="${w}" height="${h * 0.44}" fill="#050507" opacity="0.7" />
        <line x1="${w * 0.08}" y1="${h * 0.56}" x2="${w * 0.92}" y2="${h * 0.56}" stroke="${accent}" stroke-width="1.2" stroke-opacity="0.7" />
        <ellipse cx="${cx}" cy="${h * 0.56}" rx="${w * 0.28}" ry="${h * 0.14}" fill="url(#orb)" opacity="0.55" />
      `;
    case 'monolith':
      return `
        <rect x="${cx - w * 0.12}" y="${h * 0.18}" width="${w * 0.24}" height="${h * 0.52}" fill="#050507" stroke="${accent}" stroke-width="1" stroke-opacity="0.4" />
        <rect x="${cx - w * 0.08}" y="${h * 0.22}" width="${w * 0.16}" height="${h * 0.44}" fill="url(#orb)" opacity="0.22" />
      `;
    case 'aperture':
      return `
        <circle cx="${cx}" cy="${cy}" r="${w * 0.29}" fill="none" stroke="${accent}" stroke-width="1.2" stroke-opacity="0.45" />
        <circle cx="${cx}" cy="${cy}" r="${w * 0.19}" fill="url(#orb)" opacity="0.65" />
        <line x1="${cx - w * 0.36}" y1="${cy}" x2="${cx + w * 0.36}" y2="${cy}" stroke="${accent}" stroke-width="0.7" stroke-opacity="0.3" />
        <line x1="${cx}" y1="${cy - w * 0.36}" x2="${cx}" y2="${cy + w * 0.36}" stroke="${accent}" stroke-width="0.7" stroke-opacity="0.3" />
      `;
    case 'prism':
      return `
        <polygon points="${cx},${h * 0.18} ${cx + w * 0.26},${h * 0.62} ${cx - w * 0.26},${h * 0.62}" fill="url(#orb)" fill-opacity="0.26" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.55" />
        <line x1="${w * 0.08}" y1="${h * 0.45}" x2="${cx}" y2="${h * 0.39}" stroke="#f4f0e8" stroke-width="1.2" stroke-opacity="0.45" />
        <line x1="${cx}" y1="${h * 0.39}" x2="${w * 0.92}" y2="${h * 0.52}" stroke="${accent}" stroke-width="1.6" stroke-opacity="0.65" />
      `;
    case 'waves':
      return `
        <path d="M0 ${h * 0.52} Q ${w * 0.25} ${h * 0.44}, ${cx} ${h * 0.52} T ${w} ${h * 0.52} L ${w} ${h} L 0 ${h} Z" fill="#060608" opacity="0.68" />
        <path d="M0 ${h * 0.6} Q ${w * 0.3} ${h * 0.52}, ${w * 0.6} ${h * 0.6} T ${w} ${h * 0.6}" fill="none" stroke="${accent}" stroke-width="1" stroke-opacity="0.5" />
        <circle cx="${w * 0.68}" cy="${h * 0.32}" r="${w * 0.14}" fill="url(#orb)" opacity="0.7" />
      `;
  }
}

export function createPosterDataUrl(config: ArtConfig): string {
  const w = 600;
  const h = 900;
  const [bg1, bg2, accent] = config.palette;
  const safeTitle = escapeXml(config.title.toUpperCase());
  const safeSubtitle = escapeXml(config.subtitle.toUpperCase());
  const yearLabel = config.year ? String(config.year) : 'KINO';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}" />
        <stop offset="55%" stop-color="${bg2}" />
        <stop offset="100%" stop-color="#060608" />
      </linearGradient>
      <radialGradient id="orb" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.95" />
        <stop offset="60%" stop-color="${bg2}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#070709" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="fade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#070709" stop-opacity="0.15" />
        <stop offset="65%" stop-color="#070709" stop-opacity="0.25" />
        <stop offset="100%" stop-color="#070709" stop-opacity="0.92" />
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)" />
    <circle cx="${w * 0.25}" cy="${h * 0.22}" r="${w * 0.55}" fill="url(#orb)" opacity="0.32" />
    ${buildMotifSvg(config.motif, accent, w, h)}
    <rect width="${w}" height="${h}" fill="url(#fade)" />
    <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#f4f0e8" stroke-opacity="0.14" stroke-width="1" />
    <text x="44" y="64" fill="#f4f0e8" fill-opacity="0.65" font-family="Inter, sans-serif" font-size="13" letter-spacing="4">${safeSubtitle}</text>
    <text x="${w - 44}" y="64" text-anchor="end" fill="${accent}" font-family="monospace" font-size="14" letter-spacing="2">${yearLabel}</text>
    <text x="44" y="${h - 72}" fill="#f4f0e8" font-family="Georgia, serif" font-size="34" font-weight="600" letter-spacing="1.5">${safeTitle.slice(0, 22)}</text>
    <line x1="44" y1="${h - 50}" x2="${w - 44}" y2="${h - 50}" stroke="${accent}" stroke-opacity="0.45" stroke-width="1" />
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function createBackdropDataUrl(config: ArtConfig): string {
  const w = 1600;
  const h = 900;
  const [bg1, bg2, accent] = config.palette;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#070709" />
        <stop offset="45%" stop-color="${bg1}" />
        <stop offset="85%" stop-color="${bg2}" />
        <stop offset="100%" stop-color="#070709" />
      </linearGradient>
      <radialGradient id="orb" cx="65%" cy="42%" r="50%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.85" />
        <stop offset="55%" stop-color="${bg2}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#070709" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)" />
    <circle cx="${w * 0.68}" cy="${h * 0.42}" r="${h * 0.58}" fill="url(#orb)" opacity="0.52" />
    ${buildMotifSvg(config.motif, accent, w, h)}
    <rect width="${w}" height="${h}" fill="#070709" opacity="0.24" />
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
