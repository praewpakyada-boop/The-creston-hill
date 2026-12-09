import fs from 'node:fs';
import {imageSize} from 'image-size';
import {IMG,RESIDENCES} from '../../src/data/estate.js';
const file='src/data/assetSizes.json',sizes=JSON.parse(fs.readFileSync(file));
const paths=[...new Set([...Object.values(IMG),...RESIDENCES.flatMap(r=>[r.exterior,r.heroImage,...r.renderings,...r.photos.map(p=>p.src)])])];
for(const p of paths){const {width,height}=imageSize(fs.readFileSync('public'+p));sizes[p]={...sizes[p],w:width,h:height};}
fs.writeFileSync(file,JSON.stringify(sizes,null,2)+'\n');
