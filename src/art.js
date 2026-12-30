// Shared drawing helpers. Loaded before every other drawing file.
const INK='#2b2238';
const ST=`stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// mix('#rrggbb', -0.2) is darker, mix('#rrggbb', 0.2) is lighter
const mix=(h,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')}).join('');
// the sky for each time of day: top, bottom, and whether lamps should glow
const SKY={morning:{top:'#ffd2a6',low:'#cfeaf5',dark:false},day:{top:'#9fd6f2',low:'#e6f4f6',dark:false},evening:{top:'#f59a78',low:'#a872ab',dark:true},night:{top:'#1d2350',low:'#5b4f8c',dark:true}};
const timeNow=(h=new Date().getHours())=>h<5?'night':h<11?'morning':h<17?'day':h<21?'evening':'night';
const seasonNow=(m=new Date().getMonth())=>m<2||m===11?'winter':m<5?'spring':m<8?'summer':'autumn';
