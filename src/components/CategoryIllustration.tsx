type Props = {
  slug: string;
  className?: string;
};

const commonProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
};

export function CategoryIllustration({ slug, className = '' }: Props) {
  return (
    <svg className={`category-illustration ${className}`} viewBox="0 0 180 120" role="img" aria-hidden="true">
      <path className="illustration-blob illustration-blob-back" d="M26 78C14 55 30 24 57 22c22-2 31 13 49 11 25-3 39-5 50 13 12 20 0 48-20 56-21 9-39-3-56 0-22 4-43-3-54-24Z" />
      <path className="illustration-blob illustration-blob-front" d="M38 85c-9-15-2-39 15-48 18-10 34 4 50-2 20-8 40 5 42 23 3 19-12 37-30 39-18 2-29-9-44-5-14 4-26 3-33-7Z" />
      <g className="illustration-drawing" {...commonProps}>{drawing(slug)}</g>
      <path className="illustration-accent-line" d="M25 101c35 5 86 5 130-1" {...commonProps} />
    </svg>
  );
}

function drawing(slug: string) {
  switch (slug) {
    case 'santehnika':
      return <><path d="M62 34v18m0 0H48c-7 0-12 5-12 12v5h20v-4c0-4 3-7 7-7h34" /><path d="M54 31h16m-8-9v9m39 26v14c0 7 5 12 12 12s12-5 12-12V57" /><path d="M94 52h14v10H94zm18 18h14m-7-7v14" /><path d="M81 75c0 9-7 16-16 16S49 84 49 75" /></>;
    case 'elektrika':
      return <><rect x="43" y="25" width="62" height="72" rx="8" /><path d="M54 40h40M54 52h14m10 0h16M54 65h14m10 0h16M54 78h14m10 0h16" /><path d="m125 29-12 27h13l-8 28 26-37h-15l8-18Z" /></>;
    case 'clima':
      return <><rect x="29" y="30" width="84" height="39" rx="8" /><path d="M40 43h62M48 56h45m-52 13c3 12 12 18 25 18m35-18c-3 12-12 18-25 18" /><circle cx="133" cy="76" r="17" /><path d="M133 64v24m-10-18 20 12m0-12-20 12" /></>;
    case 'lucrari-finisaj':
      return <><path d="M45 28h67v23H45zM52 51v13m53-13v13" /><path d="M36 64h84l-8 31H44Z" /><path d="M57 76h40m-35 9h30" /><path d="m126 31 14 14-31 31-18 4 4-18Z" /></>;
    case 'acoperis':
      return <><path d="m27 67 62-43 64 43M43 58v38h92V57" /><path d="M64 95V69h26v26m-48-29h95M54 52l74 12M66 43l73 11M78 34l58 8" /></>;
    case 'fatade':
      return <><path d="M42 24h75v73H42zM117 45h22v52h-22" /><path d="M54 37h16v14H54zm32 0h16v14H86zM54 61h16v14H54zm32 0h16v14H86zM68 97V84h22v13" /><path d="M35 97h110" /></>;
    case 'okna-dveri':
      return <><rect x="32" y="25" width="67" height="70" rx="3" /><path d="M65 25v70M32 59h67" /><path d="M111 37h34v58h-34zM135 67h3" /><path d="M26 101h125" /></>;
    case 'it-hardware':
      return <><rect x="42" y="26" width="66" height="66" rx="10" /><rect x="58" y="42" width="34" height="34" rx="4" /><path d="M55 20v12m14-12v12m14-12v12m14-12v12M55 86v12m14-12v12m14-12v12m14-12v12M36 40h12M36 54h12M36 68h12M36 82h12m54-42h19m-19 14h19m-19 14h19" /><path d="M125 45h18v37h-29V71h20V57h-9Z" /></>;
    case 'it-web':
      return <><rect x="27" y="27" width="126" height="70" rx="9" /><path d="M27 43h126M39 35h1m9 0h1m9 0h1" /><path d="m69 57-13 12 13 12m42-24 13 12-13 12M99 54 82 84" /></>;
    case 'panouri-solare':
      return <><circle cx="132" cy="31" r="13" /><path d="M132 10v7m0 28v7m21-21h-7m-28 0h-7m36-15-5 5m-20 20-5 5m30 0-5-5m-20-20-5-5" /><path d="m42 48 73 4 13 39H30Z" /><path d="m60 49-6 42m33-40-2 40m24-39 7 39M35 67h86M32 80h92m-42 11v10m-25 0h50" /></>;
    case 'constructii':
      return <><path d="M37 95h111M51 95V41h54v54m-42 0V70h30v25" /><path d="M43 41h69l-9-12H52Z" /><path d="M122 95V28m-15 0h42m-16 0v15m0 0-7 8h14Z" /><path d="M72 54h13" /></>;
    case 'pavaj':
      return <><path d="m31 42 28-14 28 14-28 14Zm56 0 28-14 28 14-28 14ZM31 72l28-14 28 14-28 14Zm56 0 28-14 28 14-28 14Zm-28 14 28-14 28 14-28 14Z" /><path d="m31 42v30m56-30v30m56-30v30M59 56v30m56-30v30M87 42v59" /></>;
    default:
      return <><path d="M45 29h90v67H45zM45 48h90M62 39h1m10 0h1" /><path d="M62 63h28v18H62zm40 0h17m-17 10h17m-57 17h57" /></>;
  }
}
