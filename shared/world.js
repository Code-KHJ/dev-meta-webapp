export const rooms = {
  lobby: ['로비', '당신의 자리를 준비했어요', '01'],
  sanctuary: ['대예배당', '고요 속에서, 마음이 모이는 곳', '02'],
  music: ['찬양 연습실', '작은 리듬으로 시작하는 찬양', '03'],
  dining: ['식당', '식탁 위에 쌓이는 따뜻한 이야기', '04'],
  school: ['주일학교', '함께 배우고 자라는 믿음', '05'],
  nursery: ['유치부', '작은 마음을 위한 포근한 공간', '06'],
};
export const seats = {
  sanctuary: Object.fromEntries(Array.from({length:8}, (_,i) => ['chair-'+i, {x:i%2?-2.6:2.6,z:Math.floor(i/2)*1.7-1.7,heading:Math.PI}])),
  music: {drums:{x:0,z:.2,heading:Math.PI}},
};
export const obstacles = {
  lobby:[[-2.7,2.7,-2.9,-1.1],[-5.5,-2.5,.2,1.8],[2.5,5.5,.2,1.8]],
  sanctuary:[[-.9,.9,-4.7,-3.3]],
  music:[[-2.4,2.4,-3.5,-.7],[-6,-4,-4.8,-3.2],[4,6,-4.8,-3.2]],
  dining:[[-5,-1,-2.8,-1.2],[1,5,-2.8,-1.2]],
  school:[[-2.7,2.7,-2.8,-1.2]], nursery:[],
};
export const bounds={minX:-10,maxX:10,minZ:-5,maxZ:10};
export function canWalk(room,x,z) {
  return Object.hasOwn(rooms,room) && Number.isFinite(x) && Number.isFinite(z) && x>=bounds.minX && x<=bounds.maxX && z>=bounds.minZ && z<=bounds.maxZ && !(obstacles[room]||[]).some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
}
