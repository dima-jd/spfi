import {photos,assignments} from './photo-catalog.js';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Topic photos used when a story must have a picture (the home page's newest story) but has none assigned.
const topicFallback={agripv:'field',research:'cells',industry:'panel',people:'people-panels',environment:'grass',storage:'grid'};
export function storyArt(id,lang='en',mode='article',fallbackTopic=null,cardPhoto=undefined){
 const assigned=cardPhoto===undefined?assignments[id]:cardPhoto;
 const key=photos[assigned]?assigned:fallbackTopic?(topicFallback[fallbackTopic]||'panel'):null;
 const photo=photos[key];if(!photo)return '';
 const alt=escape(photo.alt[lang]||photo.alt.en);
 const src=photo.src.replace('w=1400',mode==='thumb'?'w=320':mode==='section'?'w=600':'w=1400');
 // A photo of the very site or study a story covers carries its own caption note instead of the illustrative one.
 const note=photo.note?escape(photo.note[lang]||photo.note.en):lang==='he'?'צילום להמחשה; אינו מציג את הפרויקט או המחקר שבכתבה.':'Illustrative photo; not the project or research described.';
 const credit=escape(lang==='he'&&photo.creditHe?photo.creditHe:photo.credit);
 // Unsplash photos credit "Author / Unsplash"; openly licensed photos (e.g. Wikimedia Commons) also name their licence.
 const licence=photo.platform&&photo.license?(photo.licenseUrl?` · <a href="${escape(photo.licenseUrl)}" target="_blank" rel="noopener noreferrer license">${escape(photo.license)}</a>`:` · ${escape(photo.license)}`):'';
 const attribution=photo.sourceUrl?`<a href="${escape(photo.sourceUrl)}" target="_blank" rel="noopener noreferrer">${credit} / ${escape(photo.platform||'Unsplash')}</a>${licence}`:credit;
 const sizes=mode==='lead'?'100vw':mode==='article'?'(max-width: 900px) 100vw, 900px':'(max-width: 700px) 100vw, 480px';
 // Smaller copies: local photos have an 800px version in assets/photos/w800/; Unsplash resizes by URL.
 const local=photo.w800===true&&/^\.\/assets\/photos\/[^/]+\.jpg$/.test(photo.src);
 const srcset=mode==='thumb'?'':local?`${photo.src.replace('./assets/photos/','./assets/photos/w800/')} 800w, ${photo.src} 1400w`:photo.src.includes('w=1400')?`${photo.src.replace('w=1400','w=800')} 800w, ${photo.src} 1400w`:'';
 const srcAttr=local&&(mode==='thumb'||mode==='section')?photo.src.replace('./assets/photos/','./assets/photos/w800/'):src;
 return `<figure class="story-photo photo-${mode} subject-${key}"><img src="${escape(srcAttr)}"${srcset?` srcset="${escape(srcset)}" sizes="${sizes}"`:''} ${mode==='article'||mode==='lead'?'fetchpriority="high"':'loading="lazy"'} decoding="async" alt="${alt}" width="1400" height="800"><figcaption>${mode==='thumb'?'':`${note} `}${attribution}</figcaption></figure>`;
}
