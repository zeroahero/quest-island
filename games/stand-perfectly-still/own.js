Page.own({save,button:'#snd',muted:()=>muted,mute:()=>setMute(!muted),still:()=>true,
 tell:()=>{const wall=WHO.reduce((a,k)=>a+meta.gal[k].toString(2).replace(/0/g,'').length,0);return `${meta.open} of 21 scenes done, ${meta.hearts.reduce((a,b)=>a+b,0)} of 63 hearts, ${wall} of 48 pictures on the wall.${meta.fin?` The story is finished. Next feast: ${FEASTS[meta.feast%8][1]}.`:''}`}});
