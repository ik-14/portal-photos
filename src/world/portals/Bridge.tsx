const ink = "#1a213b", midnight = "#233756", azure = "#488bc6";
const light = "#b8edfa", sun = "#fff3b9";

export default function Bridge() {
  return <g shapeRendering="crispEdges">
    <ellipse cx="51" cy="1" rx="23" ry="3" opacity=".33" fill={ink}/>
    {/* The Shard's overlapping glass sails. */}
    <g transform="translate(33 -135)">
      <path fill={ink} d="M0 135v-28h1V94h1V80h1V67h1V55h1V43h1V32h1V19h1V9h1V0h2v18h1v-6h1v12h1v12h1v13h1v12h1v11h1v11h1v12h1v12h1v12h1v16z"/>
      <path fill="#6db8e7" d="M1 134v-26h1V95h1V81h1V68h1V56h1V44h1V33h1V20h1V10h1v124z"/>
      <path fill={light} d="M2 111V95h1V81h1V68h1V56h1V44h1V33h1V20h1V10h1v30H9v18H8v18H7v17H6v18z"/>
      <path fill="#e1fbff" d="M10 4h1v57h-1v18H9v18H8v19H7v12H6v-18h1V92h1V74h1V51h1z"/>
      <path fill={azure} d="M11 25h1v100h-2V95h1z"/>
      <path fill="#356299" d="M12 21h1v17h1v12h1v12h1v11h1v11h1v12h1v12h1v12h1v14h-8v-30h-1z"/>
      <path fill="#559ace" d="M13 39h1v15h1v12h1v11h1v12h-1v13h-1v12h-1v-14h-1z"/>
      <path fill="#21436e" d="M18 89h1v10h1v11h1v9h1v15h-5v-22h1zM10 59h1v56h-1z"/>
      <path fill={light} d="M4 91h2v2H4zM5 78h2v1H5zM7 52h2v1H7zM13 61h2v1h-2zM15 82h2v2h-2zM13 85h2v2h-2zM11 88h2v2h-2zM4 104h2v1H4z"/>
      <path fill={midnight} opacity=".53" d="M7 34h3v1H7zM6 47h4v1H6zM5 63h5v1H5zM3 83h7v1H3zM2 100h8v1H2zM12 49h3v1h-3zM12 71h5v1h-5zM12 95h7v1h-7z"/>
    </g>
    <g className="tower-glint">
      <path fill="#97e9ff" d="M48-104h1v5h1v2h2v1h4v1h-4v1h-2v2h-1v5h-1v-5h-1v-2h-2v-1h-4v-1h4v-1h2v-2h1z"/>
      <path fill="#ffffef" d="M48-102h1v5h1v1h4v1h-4v1h-1v5h-1v-5h-1v-1h-4v-1h4v-1h1z"/>
    </g>
    {/* A little piece of the City at street level. */}
    <g transform="translate(32 -42)">
      <path fill={ink} d="M0 43V24h4v-4h1v4h4v5h4v-3h3v-5h5v-7h1v-4h1V7h1V5h1V3h3v2h1v2h1v3h1v4h1v10h2v-5h1v5h3v5h2v14z"/>
      <path fill="#38658a" d="M22 33V15h1v-4h1V8h1V6h1V4h1v2h1v2h1v3h1v4h1v18z"/>
      <path fill="#72b3cb" d="M23 12h1V9h1V7h1v5h-1v7h-1v5h-1zM25 20h1v-5h1v-3h1v6h-1v3h-1v4h-1zM28 23h1v-5h1v5h-1v4h-1z"/>
      <path fill={midnight} d="M22 16h2v2h2v2h2v2h2v2h-2v-2h-2v-2h-2v-2h-2zM24 10h2v2h2v2h2v2h-2v-2h-2v-2h-2zM2 25h6v16H2zM17 22h4v16h-4zM32 25h5v15h-5z"/>
      <path fill="#596082" d="M1 25h5v17H1zM17 22h3v17h-3zM32 25h4v15h-4z"/>
      <path fill="#3a324d" d="M6 42V31h3v-2h5v3h6v-4h7v4h3v-3h8v5h1v8z"/>
      <path fill="#986060" d="M7 32h6v9H7zM15 34h4v7h-4zM21 29h5v12h-5zM31 31h5v9h-5z"/>
      <path fill={sun} d="M2 27h2v2H2zM2 31h2v2H2zM8 34h1v2H8zM11 34h1v2h-1zM16 37h2v2h-2zM18 24h1v3h-1zM22 31h1v2h-1zM24 31h1v2h-1zM22 35h1v2h-1zM32 33h1v2h-1zM34 33h1v2h-1zM35 27h1v1h-1z"/>
      <path fill={ink} d="M0 40h40v3H0zM4 36h2v5H4zM9 37h2v4H9zM24 37h2v4h-2zM28 34h1v8h-1zM33 37h2v4h-2z"/>
    </g>

    <g className="london-bus">
      <ellipse cx="-47" cy="3" rx="24" ry="3" opacity=".35" fill={ink}/>
      <g transform="translate(-70 -24)">
        <path fill="#2f1929" d="M0 5h1V3h2V1h3V0h30v1h4v1h2v2h1v12h1v3h1v5H2v-1H0z"/>
        <path fill="#bc172e" d="M1 5h1V3h2V2h3V1h28v1h4v1h2v2h1v12h1v3h1v3H2v-1H1z"/>
        <path fill="#ed302d" d="M2 4h37v1h2v13h2v4H2z"/>
        <path fill="#ff8960" d="M4 2h32v1H4zM2 4h2v1H2zM37 3h2v1h-2zM2 11h37v1H2z"/>
        <path fill={ink} d="M3 5h31v5H3zM35 5h5v5h-5zM3 14h25v5H3zM29 14h5v9h-5zM35 14h6v5h-6z"/>
        {[4, 10, 16, 22, 28, 36].map((x, i) => <g key={x} transform={`translate(${x} 0)`}>
          <path fill={azure} d="M0 5h4v4H0z"/>
          <path fill={light} d="M0 5h3v1H2v1H1v1H0z"/>
          {i < 4 && <path fill="#607a99" d="M0 14h4v4H0z"/>}
          {i < 4 && <path fill="#f5bb73" d="M0 14h3v1H1v1H0z"/>}
        </g>)}
        <path fill={sun} d="M2 12h32v1H2zM35 11h5v2h-5zM42 19h2v2h-2z"/>
        <path fill="#416589" d="M30 15h1v6h-1zM32 15h1v6h-1zM36 14h4v4h-4z"/>
        <path fill={light} d="M36 14h4v1h-2v1h-2v1h-1v-3z"/>
        <path fill="#8f1e35" d="M2 21h27v1H2zM35 20h5v1h-5z"/>
        <path fill="#f6dfb4" d="M40 22h5v1h-5zM2 22h3v1H2zM18 20h5v1h-5z"/>
        {[10, 36].map(x => <g key={x} transform={`translate(${x} 23)`}>
          <path fill="#1d1a2a" d="M-4-2h1v-1h1v-1h4v1h1v1h1v4H3v1H2v1h-4V3h-1V2h-1z"/>
          <path fill="#8b93a3" d="M-2-1h1v-1h2v1h1v2H1v1h-2V1h-1z"/>
          <path fill="#d8e4e7" d="M-1-1h2v1h-2z"/>
        </g>)}
      </g>
    </g>
  </g>
}
