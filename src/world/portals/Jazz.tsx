const ink = "#291a29", brass = "#cc6a1d", gold = "#ffa923", lemon = "#ffdc53", sun = "#fff5ae";

export default function Jazz() {
  return <g shapeRendering="crispEdges">
    <g fill="#212025" opacity=".34">
      <ellipse cx="-43" cy="2" rx="20" ry="3" />
      <ellipse cx="50" cy="2" rx="16" ry="3" />
    </g>

    {/* Tweed amplifier */}
    <g transform="translate(-60 -24)">
      <path fill={ink} d="M0 5h2V3h9V1h2V0h10v1h2v2h7v1h2v21h-2v2H4v-1H1v-2H0z"/>
      <path fill="#835b47" d="M13 1h10v1H13zM2 4h28v1H2z"/>
      <path fill="#43313a" d="M1 5h4v20H2v-2H1zM6 5h26v20H6z"/>
      <path fill="#604645" d="M1 6h2v16H1zM6 6h26v1H6z"/>
      <path fill={ink} d="M6 7h26v17H6z"/>
      <path fill="#be8850" d="M7 8h24v3H7z"/>
      <path fill="#46303a" d="M8 9h2v2H8zM12 9h2v2h-2zM16 9h2v2h-2zM20 9h2v2h-2zM27 8h3v3h-3z"/>
      <path fill="#ffdeb0" d="M8 9h1v1H8zM12 9h1v1h-1zM16 9h1v1h-1zM20 9h1v1h-1z"/>
      <path fill="#ff623a" d="M28 8h2v2h-2z"/>
      <path fill="#574246" d="M7 12h24v11H7z"/>
      <path fill="#937360" d="M7 12h24v1H7zM7 14h24v1H7zM7 16h24v1H7zM7 18h24v1H7zM7 20h24v1H7zM7 22h24v1H7z"/>
      {Array.from({ length: 12 }, (_, i) =>
        <path key={i} fill="#342630" opacity=".68" d={`M${7 + i * 2} 12h1v11h-1z`}/>)}
      <path fill="#d9ab65" d="M5 5h3v1H6v1H5zM30 5h2v2h-1V6h-1zM5 23h1v1h2v1H5zM30 24h1v-1h1v2h-2z"/>
    </g>

    <g transform="translate(34 -56)">
      {/* Tripod and padded cradle */}
      <path fill={ink} d="M14 36h4v16h3v1h3v1h2v1h2v3h-5v-1h-2v-1h-3v3h-5v-3h-3v1H8v1H3v-3h3v-1h2v-1h3v-1h3z"/>
      <path fill="#72606a" d="M15 48h1v5h-1zM9 54h4v1H9zM19 54h3v1h-3zM15 55h1v3h-1z"/>

      {/* Curved neck, bore and bell */}
      <path fill={ink} d="M0 4h3V2h5V1h7v1h2v2h2v8h-1v2h-2v3h-1v9h-1v10h-1v5h1v2h4v-2h1v-8h-1v-4h-2v-4h-1v-4h3v-1h6v-1h5v1h2v4h-1v2h-2v4h-1v6h-1v8h-1v3h-2v2h-3v2h-9v-1H8v-2H6v-3H5V35h1V24h1V14h2v-3h2v-1h1V7h-2V6H6v1H0z"/>
      <path fill="#746273" d="M1 4h3V3h2v2H1z"/>
      <path fill={brass} d="M7 2h8v1h2v2h1v7h-2v2h-2v12h-1v10h-1v6h2v2h5v-2h1V32h-1v-4h-2v-4h12v2h-2v4h-1v6h-1v8h-2v3h-2v2H10v-2H8v-2H6V35h1V24h1v-9h2v-3h3v-2h1V6h-2V5H7z"/>
      <path fill={gold} d="M7 2h7v1h2v2h1v6h-2V5h-2V4H7zM10 14h4v6h-1v8h-1v8h-1v7h2v2h7v-2h1V30h-1v-4h7v3h-2v7h-1v7h-1v2h-2v2h-3v1h-7v-2H9v-2H7v-8h1v-9h1V17h1z"/>
      <path fill={lemon} d="M7 2h6v1H7zM15 5h1v6h-1zM8 16h2v8H8zM7 25h2v10H7zM6 36h2v8H6zM8 44h2v2H8zM10 46h3v2h-3zM13 48h5v1h-5zM21 26h3v7h-1v10h-2z"/>
      <path fill="#914426" d="M18 22h10v3h-2v2h-6v-1h-2zM20 36h4v1h-4zM11 18h1v11h-1v9h-1V28h1z"/>
      <path fill={ink} d="M14 20h4v-1h5v-1h7v1h2v5h-4v1h-5v1h-8v-2h-1zM6 16h1v19H5V22h1z"/>
      <path fill={gold} d="M15 21h4v-1h5v-1h5v1h2v3h-4v1h-5v1h-6v-2h-1z"/>
      <path fill="#52222b" d="M17 22h3v-1h5v-1h4v2h-4v1h-5v1h-3z"/>
      <path fill={sun} d="M16 21h3v1h-3zM22 23h5v1h-5zM21 28h1v5h-1zM7 39h1v4H7zM8 2h2v2H8zM13 3h2v1h-2z"/>

      {/* Pearl keys and the bell brace */}
      <path fill={ink} d="M5 17h5v4H5zM5 23h5v4H5zM4 29h5v4H4zM4 35h5v4H4zM14 33h6v3h-6z"/>
      <path fill={brass} d="M6 18h3v2H6zM6 24h3v2H6zM5 30h3v2H5zM5 36h3v2H5zM14 34h6v1h-6z"/>
      <path fill={sun} d="M6 18h2v1H6zM6 24h2v1H6zM5 30h2v1H5zM5 36h2v1H5zM11 13h3v1h-3zM12 48h3v1h-3z"/>
    </g>
    <g className="jazz-notes" fill={ink}>
      <path d="M59-55h2v1h2v1h2v3h-2v-1h-2v6h-1v1h-4v-3h1v-1h2z"/>
      <path d="M42-71h5v-1h4v9h-1v1h-3v-3h2v-4h-5v7h-1v1h-3v-3h2z"/>
    </g>
  </g>
}
