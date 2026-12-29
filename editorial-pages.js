import {readerPages} from './reader-pages.js';
export const editorialPages={
 ...readerPages,
 latest:{en:'Latest updates',he:'עדכונים אחרונים'},
 israel:{en:'Israel Desk',he:'ישראל מקרוב'},
 world:{en:'World',he:'מהעולם'},
 opinion:{en:'Opinion and Analysis',he:'דעה וניתוח'},
 sponsored:{en:'Sponsored',he:'תוכן ממומן'},
 press:{en:'Announcements',he:'הודעות רשמיות'},
 popular:{en:'Editor’s picks',he:'בחירת העורך'},
 learn:{en:'Solar, explained',he:'סולארי, בפשטות',seoTitle:{en:'Solar energy in Israel, explained simply',he:'אנרגיה סולארית בישראל, בפשטות'}},
 'rooftop-solar':{en:'Rooftop solar',he:'סולארי על הגג',seoTitle:{en:'Rooftop solar in Israel: tariffs, costs and payback',he:'מערכת סולארית על הגג בישראל: תעריפים, עלויות והחזר'}},
 organisations:{en:'Organisations working with solar',he:'ארגונים העוסקים באנרגיה סולארית'},
 about:{en:'About SPFI',he:'אודות SPFI'}
};
export const editorialHref=(page,lang='en')=>`./${page}.html?lang=${lang}`;
export const articleHref=(story,lang='en')=>typeof story==='object'&&story?.href?.[lang]?story.href[lang]:`./article-${typeof story==='object'?story.id:story}.html?lang=${lang}`;
