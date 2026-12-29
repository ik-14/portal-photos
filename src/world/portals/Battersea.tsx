const outline = "#482836";

function Chimney({x, y, far}: {x: number; y: number; far?: boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${far ? .77 : 1})`}>
    <path fill={outline} d="M-6 0H6v5H5v25h1v15h1v11H-7V45h1V30h1V5h-1Z"/>
    <path fill="#b2b2bb" d="M-5 1H5v3H4v28h1v15h1v7H-6v-7h1V32h1V4h-1Z"/>
    <path fill="#fff6da" d="M-4 1h8v2h-8zM-3 6h5v25h1v18h-7V32h1z"/>
    <path fill="#e0d8c7" d="M-2 7h1v22h-1zM0 7h1v22H0zM-2 32h1v14h-1zM1 32h1v14H1z"/>
    <path fill="#887075" d="M-5 4H5v1H-5zM-4 30h8v1h-8zM-6 46H6v2H-6z"/>
  </g>;
}

function TurbineHall() {
  return <>
    <Chimney x={-60} y={-79} far/>
    <Chimney x={-43} y={-105}/>
    <path fill={outline} d="M-70 1v-27h2v-14h2v-3h12v-10h3v-3h16v3h4V1z"/>
    <path fill="#994638" d="M-68-25h2v-14h2v-2h9v41h-13z"/>
    <path fill="#e08753" d="M-66-39h10v2h-10zM-68-24h13v2h-13z"/>
    <path fill="#612e35" d="M-64-35h8v10h-8zM-67-20h10v17h-10z"/>
    <path fill="#bd5d3e" d="M-52-51h3v-3h13v3h3V0h-19Z"/>
    <path fill="#e58a54" d="M-52-51h17v2h-17zM-52-46h2v44h-2zM-36-47h2v45h-2z"/>
    <path fill="#813632" d="M-49-46h12V0h-12z"/>
    <path fill="#472938" d="M-48-45h10v17h-10zM-48-24h10v19h-10z"/>
    <g className="turbine-windows" fill="#ffd287">
      {[-63,-60,-57].map(x=><rect key={x} x={x} y="-34" width="1" height="7"/>)}
      {[-66,-63,-60,-57].map(x=><rect key={x} x={x} y="-19" width="1" height="14"/>)}
      {[-47,-44,-41].map(x=><path key={x} d={`M${x}-44h2v15h-2zM${x}-23h2v16h-2z`}/>)}
    </g>
    <path fill="#6e3837" d="M-48-38h10v1h-10zM-48-32h10v1h-10zM-48-19h10v1h-10zM-48-12h10v1h-10zM-67-13h11v1h-11z"/>
    <path fill="#dd7751" d="M-51-27h17v2h-17zM-50-5h15v2h-15z"/>
    <path fill={outline} d="M-71-2h41v3h-41z"/>
    <path fill="#356141" d="M-72 1v-5h4v-2h4v2h4v3h5v-4h4v-3h5v3h4v4h5v3h-28v2h-5V1Z"/>
    <path fill="#a1bf48" d="M-70-4h5v2h-5zM-53-4h5v2h-5zM-50-7h4v2h-4zM-46-4h3v3h-3z"/>
  </>;
}

export default function Battersea() {
  return <g>
    <path opacity=".35" fill="#203632" d="M-75 0h44v3h-43zM30 0h41l-7 4H28z"/>
    <TurbineHall/>
    <g transform="scale(-1 1)"><TurbineHall/></g>
  </g>;
}
