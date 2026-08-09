import sharp from 'sharp';

function hexRgb(hex){const v=hex.replace('#','');const n=parseInt(v.length===3?v.split('').map(c=>c+c).join(''):v,16);return[(n>>16)&255,(n>>8)&255,n&255]}
function luminance(hex){return hexRgb(hex).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
export function contrastRatio(a,b){const l1=luminance(a),l2=luminance(b);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)}
export function wcagContrast({foreground,background,largeText=false}){const ratio=contrastRatio(foreground,background);const aa=ratio>=(largeText?3:4.5);const aaa=ratio>=(largeText?4.5:7);return{ratio:+ratio.toFixed(2),aa,aaa}}

export function validateLogoSafety({logoBox,canvasWidth,canvasHeight,clearSpaceRatio=.12,minWidthPx=120}){
 if(!logoBox)return{ok:false,failures:['LOGO_BOX_MISSING']};
 const failures=[];const clear=Math.ceil(Math.max(logoBox.width,logoBox.height)*clearSpaceRatio);
 if(logoBox.width<minWidthPx)failures.push('LOGO_TOO_SMALL');
 if(logoBox.x<clear||logoBox.y<clear||logoBox.x+logoBox.width>canvasWidth-clear||logoBox.y+logoBox.height>canvasHeight-clear)failures.push('LOGO_CLEARSPACE_VIOLATION');
 return{ok:failures.length===0,clearSpacePx:clear,failures};
}

export async function validateQuarterScaleReadability({file,minEdgeContrast=18}){
 const meta=await sharp(file).metadata();if(!meta.width||!meta.height)return{ok:false,failures:['IMAGE_DIMENSIONS_MISSING']};
 const width=Math.max(1,Math.round(meta.width*.25)),height=Math.max(1,Math.round(meta.height*.25));
 const {data,info}=await sharp(file).resize(width,height).greyscale().raw().toBuffer({resolveWithObject:true});
 let diff=0,count=0;
 for(let y=0;y<info.height;y++)for(let x=1;x<info.width;x++){diff+=Math.abs(data[y*info.width+x]-data[y*info.width+x-1]);count++}
 const meanEdge=count?diff/count:0;const ok=meanEdge>=minEdgeContrast;
 return{ok,width,height,meanEdgeContrast:+meanEdge.toFixed(2),threshold:minEdgeContrast,failures:ok?[]:['QUARTER_SCALE_LOW_READABILITY']};
}

export async function runAccessibilityQa({file,foreground='#eef2f9',background='#070b14',largeText=false,logoBox,logoPolicy={},canvas}){
 const contrast=wcagContrast({foreground,background,largeText});
 const readability=await validateQuarterScaleReadability({file});
 const logo=validateLogoSafety({logoBox,canvasWidth:canvas?.width||0,canvasHeight:canvas?.height||0,clearSpaceRatio:logoPolicy.clearSpaceRatio,minWidthPx:logoPolicy.minWidthPx});
 const failures=[...(!contrast.aa?['WCAG_AA_CONTRAST_FAIL']:[]),...readability.failures,...logo.failures];
 return{ok:failures.length===0,contrast,readability,logo,failures};
}
