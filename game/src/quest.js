// Six-delivery quest chain across the archipelago.
export const QUESTS = [
  { title:'Nutmeg for the Terraces', cargo:'Nutmeg crate', from:{x:700,y:1420,label:'Harbor Market'}, to:{x:1780,y:720,label:'Rice Terraces'}, reward:40,
    brief:'Sail north to the Rice Terraces.' },
  { title:'Rice for the Volcano', cargo:'Rice sacks', from:{x:1850,y:800,label:'Terrace Barn'}, to:{x:2820,y:760,label:'Stone Gate Village'}, reward:55,
    brief:'Carry them east under the volcano.' },
  { title:'Obsidian for the Light', cargo:'Obsidian lamps', from:{x:2950,y:700,label:'Volcano Forge'}, to:{x:3180,y:1500,label:'Lighthouse'}, reward:70,
    brief:'Lamps for the keeper, before storm season.' },
  { title:'Lamp Oil to the Mangroves', cargo:'Lamp oil', from:{x:3050,y:1580,label:'Lighthouse Dock'}, to:{x:1500,y:1780,label:'Spice Grove'}, reward:80,
    brief:'Sail west across the bay to the growers.' },
  { title:'Cloves for the Festival', cargo:'Clove baskets', from:{x:1500,y:1780,label:'Spice Grove'}, to:{x:700,y:1420,label:'Harbor Market'}, reward:100,
    brief:'Bring the harvest home before dusk!' },
  { title:'The Festival Lanterns', cargo:'Festival lanterns', from:{x:760,y:1500,label:'Harbor Square'}, to:{x:700,y:1420,label:'Festival Stage'}, reward:150,
    brief:'Hang the last lanterns and open the Spice Festival!' },
];
export function questTarget(state){
  const q=QUESTS[state.quest];
  if(!q) return null;
  return state.carrying ? q.to : q.from;
}

export function questHint(state){
  const q=QUESTS[state.quest];
  if(!q) return 'Festival complete — sail free, courier of Nusara!';
  return state.carrying ? `Deliver: ${q.cargo} → ${q.to.label}` : `Pick up: ${q.cargo} at ${q.from.label}`;
}
