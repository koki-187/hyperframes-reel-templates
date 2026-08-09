import crypto from 'node:crypto';

export const MAW_BRAND={
 id:'my-agent-works',name:'My Agent Works',shortName:'MAW',
 palette:{background:'#070b14',cyan:'#5ec8dc',gold:'#cba45a',light:'#eef2f9'},
 typography:{tone:'Swiss-grid editorial',weight:'restrained'},
 logo:{clearSpaceRatio:0.12,minWidthPx:120},
 rules:{noEmoji:true,noGlossy3d:true,noMascot:true,noDoubleRadial:true,noPeoplePhoto:true},
 tags:['technology','real-estate','AI','professional']
};

export class BrandRegistry{
 constructor(initial=[MAW_BRAND]){this.map=new Map(initial.map(b=>[b.id,structuredClone(b)]))}
 register(brand){if(!brand?.id||!brand?.name)throw new Error('BRAND_ID_NAME_REQUIRED');this.map.set(brand.id,structuredClone(brand));return this.get(brand.id)}
 get(id){const v=this.map.get(id);return v?structuredClone(v):null}
 list(){return [...this.map.values()].map(v=>structuredClone(v))}
 remove(id){if(id===MAW_BRAND.id)throw new Error('MAW_PRESET_PROTECTED');return this.map.delete(id)}
 export(){return {version:1,brands:this.list(),checksum:crypto.createHash('sha256').update(JSON.stringify(this.list())).digest('hex')}}
}

export function applyBrandPreset(input={},brand=MAW_BRAND){
 return {...input,brandId:brand.id,brandName:brand.name,brandPalette:brand.palette,brandRules:brand.rules,logoPolicy:brand.logo};
}
