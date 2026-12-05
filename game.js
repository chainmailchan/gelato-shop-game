
{
const W=480,H=270,FONT='"Jersey 15","Rubik",system-ui,sans-serif',FS=1.25;
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let S=1,VW=W,OX=0;
function resize(){const d=window.devicePixelRatio||1,aw=innerWidth*d,ah=innerHeight*d;const s=Math.min(aw/W,ah/H);S=s;VW=Math.min(aw/s,W*1.35);OX=(VW-W)/2;cv.width=Math.round(VW*s);cv.height=Math.round(H*s);cv.style.width=VW*s/d+'px';cv.style.height=H*s/d+'px';ctx.imageSmoothingEnabled=false}
addEventListener('resize',resize);resize();

const FL=[{n:'Pistachio',a:'PIST',l:'PISTACHIO',c:'#93c25c'},{n:'Chocolate',a:'CHOC',l:'CHOCOLATE',c:'#7a4429'},{n:'Stracciatella',a:'CHIP',l:'CHOC CHIP',c:'#f6f1e4',sp:1},{n:'Strawberry',a:'STRAW',l:'STRAWBERRY',c:'#ef6f8c'},{n:'Lemon',a:'LEMON',l:'LEMON',c:'#f4dc5a'},{n:'Hazelnut',a:'HAZEL',l:'HAZELNUT',c:'#c9995f'}];
const READY=6,LAST=19,WALL=[['#f3d7b6','#f7e0c4'],['#cfe6dc','#dcefe7'],['#e3daf0','#ece5f6'],['#d6e4f2','#e3edf7']],SPD=140,CSPD=52,QMAX=10;
const MODES={relaxed:{n:'Relaxed',drain:.55,gap:[9,13],lunch:[6.5,9],hog:.08,hogN:[2,3],goal:[40,45,50,55,60,70,75,80,85,95,100,105,110,120,130,130,135,140,150,160],ex:40,melt:16},normal:{n:'Normal',drain:.8,gap:[6.5,10],lunch:[4.5,7],hog:.1,hogN:[2,3],tk:.7,goal:[55,60,65,70,80,95,100,105,110,120,125,130,135,145,155,160,165,170,180,190],ex:35,melt:11}};
let MODE='relaxed';
const L={cups:{x:26,y:36,w:34,h:44,px:43,py:116},cones:{x:150,y:36,w:32,h:44,px:166,py:116},top:{x:300,y:110,w:26,h:30,px:313,py:116},trash:{x:68,y:54,w:24,h:28,px:80,py:116},
 freezer:{x:286,y:24,w:54,h:60,px:313,py:116},chill:[{x:348,y:24,w:58,h:60,px:377,py:116},{x:412,y:24,w:58,h:60,px:441,py:116}],
 tubs:[],
 esp:{x:226,y:108,w:28,h:32,px:240,py:116},radio:{x:150,y:112,w:30,h:28,px:165,py:116},
 spots:[{cx:364,cy:228,px:364,py:116},{cx:436,cy:228,px:436,py:116}],
 bin:{x:22,y:206,w:30,h:40,px:62,py:240},gate:{x:104,y:116},gateF:{x:104,y:206}};
const HINTS=[['That man in the long coat asked if it could be colder.','Did you see the review out front? It just says ADEQUATE.','My neighbour never takes his sunglasses off. Even at night.','Someone ate a cup in one bite. The cup too.','The man in the coat asked me which star is ours. I said the sun. He wrote it down.','Odd lights over the hills again last night.'],
 ['Those two in coats were taking notes on the queue. Like inspectors.','One of them asked me what "delicious" means.','I heard one say "if the dessert fails, the planet fails". Tourists!','The paper says three weather balloons are parked over town. Three!','He held his cone like it was evidence.','They told me their own food is perfect and tastes of nothing.'],
 ['Hottest week ever, and the coat people look delighted.','They told my kid their home is "much warmer, and much further".','That shadow over the old town has not moved in two days.','I asked where they are from. He pointed up. Then he said "Sweden".','Apparently they are scoring us. On gelato. Us as in everyone.','They want a flavour that tastes like their home. Their home is hot.'],
 ['The whole town knows now. Nobody wants to say it out loud.','My gran says be nice to them, they decide things.','Two shadows now. Do your best, eh?','They can make anything cold in a second. They just cannot make it taste.','No pressure, but the planet is counting on your coffee thing.','Hot and cold at once. Maybe that is what home tastes like to them.']];
const COLS=['#4f7cac','#c0587e','#e0a030','#5b9e7d','#8a6bbf','#d0683a'];
const VER='v31';
const rnd=(a,b)=>a+Math.random()*(b-a),ri=n=>Math.floor(Math.random()*n);
const mkOrder=(n,af)=>(af||(G.C.aff&&Math.random()<G.C.aff))?{order:Array.from({length:Math.min(n,2)},()=>ri(G.nf)),cont:'cup',top:false,aff:true}:{order:Array.from({length:n},()=>ri(G.nf)),cont:G.C.cone&&Math.random()<.45?'cone':'cup',top:!!(G.C.top&&Math.random()<.35),aff:false};
const DAYS=[{nf:2,taste:0,hog:0,bin:0,alien:0,gap:1.15},{nf:2,taste:.3,hog:0,bin:0,alien:1,gap:1.05},{nf:3,taste:.3,hog:0,bin:1,alien:0,gap:1},{nf:4,taste:.3,hog:1,bin:1,alien:1,gap:1},{nf:4,taste:.3,hog:1,bin:1,alien:2,gap:.9},
 {nf:4,taste:.3,hog:1,bin:1,alien:0,gap:1,cone:1},{nf:4,taste:.3,hog:1,bin:1,alien:1,gap:.95,cone:1},{nf:4,taste:.3,hog:1,bin:1,alien:0,gap:.95,cone:1,top:1},{nf:6,taste:.3,hog:1,bin:1,alien:1,gap:.95,cone:1,top:1},{nf:6,taste:.3,hog:1,bin:1,alien:3,gap:.9,cone:1,top:1},
 {nf:6,taste:.3,hog:1,bin:1,alien:0,gap:.95,cone:1,top:1,heat:1},{nf:6,taste:.3,hog:1,bin:1,alien:1,gap:.9,cone:1,top:1},{nf:6,taste:.3,hog:1,bin:1,alien:0,gap:.95,cone:1,top:1,group:.25},{nf:6,taste:.3,hog:1,bin:1,alien:1,gap:.95,cone:1,top:1,group:.25,asst:1},{nf:6,taste:.3,hog:1,bin:1,alien:3,gap:.9,cone:1,top:1,group:.3,asst:1,heat:1},
 {nf:6,taste:.3,hog:1,bin:1,alien:0,gap:.95,cone:1,top:1,group:.2,asst:1,aff:.35},{nf:6,taste:.3,hog:1,bin:1,alien:1,gap:.95,cone:1,top:1,group:.25,asst:1,aff:.35},{nf:6,taste:.3,hog:1,bin:1,alien:0,gap:.95,cone:1,top:1,group:.25,asst:1,aff:.35,heat:1},{nf:6,taste:.3,hog:1,bin:1,alien:2,gap:.9,cone:1,top:1,group:.3,asst:1,aff:.4},{nf:6,taste:.3,hog:1,bin:1,alien:3,gap:.9,cone:1,top:1,group:.3,asst:1,aff:.4,heat:1}];
const UPS=[{k:'chill2',n:'Second chiller',lv:[[80,'Chill two trays at once']]},
 {k:'shoes',n:'Fast shoes',lv:[[70,'Walk 15% faster'],[180,'Walk 30% faster'],[360,'Walk 45% faster']]},
 {k:'tubs',n:'Deeper tubs',lv:[[80,'Tubs hold 11 scoops, not 8'],[200,'Tubs hold 14 scoops']]},
 {k:'window',n:'Smart chiller',lv:[[70,'Gelato stays ready longer'],[170,'Ready for much longer']]},
 {k:'comfy',n:'Shade awning',lv:[[110,'Everyone is more patient'],[260,'Much more patient']]},
 {k:'turbo',n:'Turbo freezer',lv:[[130,'Batches churn faster'],[320,'Churn faster still']]},
 {k:'helper',n:'Bin helper',lv:[[300,'Empties a full bin for you']]},
 {k:'insul',n:'Insulated display',from:10,lv:[[90,'Tubs melt 30% slower in heat'],[200,'Tubs melt 50% slower']]}];
const ROM=['','I','II','III'];
const STORY=[
 ['You sold the car, signed the lease and bought a second-hand batch freezer. Today the gelateria opens.','Two flavours. One chiller. No idea what you are doing.'],
 ['A review was taped to the door this morning: "COLD. ACCEPTABLE." The handwriting looks like it was done with a ruler.','A man in a long coat stood outside most of the night, watching the freezer through the window. It is July.'],
 ['The council has put a bin outside, with a letter about "cup-related incidents".','Another review: "YOUR SUN IS WEAK. YOUR DESSERT IS STRONG." You decide it is a compliment and add a third flavour.'],
 ['Strawberry arrives today. So do the people who treat tasting spoons as lunch.','The man in the coat has brought a friend. It is 34 degrees. Neither of them is sweating.','"Assessment proceeding," one of them says into his sleeve.'],
 ['A note under the door: "FINAL ASSESSMENT TODAY. BRING MORE COLD." It is signed with a drawing of three suns.','You are fairly sure the food inspector does not sign like that.'],
 ['The bank said yes. Shop number two opens today by the beach, with twice the passing trade and a fine view of the car park.','The two in coats were first in line. One asked, very quietly, whether you also sell "the pointed edible cup".'],
 ['A review on the new door: "LOCATION TWO IS ALSO COLD. WE BROUGHT OUR OWN DESSERT TO COMPARE. OURS IS COLDER. OURS TASTES OF NOTHING."','You cannot tell whether that is a complaint or a confession.','You are starting to think they are not from the council. Or the country. Or, possibly, the planet.'],
 ['A child asked for sprinkles yesterday and you had none. Never again.','The visitors watched the sprinkles jar arrive with the stillness of cats watching a bird.'],
 ['Lemon and hazelnut join the display. Six flavours. You finally feel like a real gelateria.','New review: "SIX IS MORE THAN FOUR. CONTINUE." Under it, smaller: "THE DECISION ABOUT YOUR PLANET IS NOT YET MADE."'],
 ['Another note under the door, three suns again: "GROUP ASSESSMENT TODAY. THREE OF US. WE ARE HUNGRY IN THE WAY YOUR SPECIES IS HUNGRY."','You make extra of everything.'],
 ['Shop number three, in the old town, opens in the hottest week anyone can remember. The weather forecast is just a picture of a shrug.','So: visitors from somewhere very hot, sent to decide whether Earth is worth keeping, and so far the only thing in its favour is your gelato.','They have asked for the flavour of home. Home is warm. How do you make gelato that tastes warm?'],
 ['The heat broke overnight. So did your first idea, chilli chocolate. The visitors tried it and filed a report titled "PAIN IS NOT A FLAVOUR."','Back to the drawing board. At least it is busy.'],
 ['Families have found the shop, and one person now orders for two.','Your second idea was cinnamon. Review: "THIS IS THE FLAVOUR OF A SMALL BROWN STICK. HOME IS NOT A STICK."'],
 ['You have hired help. Nico is seventeen, cheerful, and extremely generous with tasting spoons, which suits everyone.','Nico has a theory about the visitors: "They never blink. I think they are from Sweden."'],
 ['The heat is back, and worse. Around noon the sky does something skies do not usually do, and a very large shadow parks itself over the old town.','A note arrives: "WE TURNED YOUR SUN UP TO FEEL AT HOME. APOLOGIES. ASSESSMENT CONTINUES."'],
 ['The fourth shop is the old café across the square. It came with an espresso machine the size of a small car and a previous owner who cried when he handed over the keys.','Hot, poured over cold. The Italians call it affogato: drowned. You call it your last idea.'],
 ['A visitor came by after closing, took one spoonful, and stood very still for eleven minutes.','This morning\'s note: "WE REQUIRE A SECOND DATA POINT. PLEASE DO NOT CHANGE ANYTHING."'],
 ['Their sun is still turned up. Nico has started wearing a wet towel as a hat. "Still think they are Swedish," he says, less sure.','Affogato in a heatwave: hot coffee, melting gelato, and a queue out of the door.'],
 ['Word has spread, and not only on Earth. The shadow over the old town has been joined by a second, slightly larger shadow.','Note: "OUR SUPERVISORS HAVE ARRIVED. THEY ARE SCEPTICAL. THEY ARE ALWAYS SCEPTICAL."'],
 ['The last note is on proper paper and, for once, not in capitals: "Today we decide. Three of us will come. Whatever happens, thank you for the cinnamon. We have grown fond of the small brown stick."','Four shops. Six flavours. One enormous espresso machine. You tie your apron.']];
const TIPS=[
 [[{h:'How to serve'},'Tap things in order and your server walks to each. Red numbers show the queue. Tap the server to cancel them all.','Orders: tap Cups, then the flavours in the customer bubble, then the customer. A wrong cup goes in the Trash.','Hearts are patience. Happier customers tip more.',{demo:'serve'}],
  [{h:'How to make gelato'},'Tap the Batch freezer and pick a flavour. When it shows !, tap it again to take the tray, then tap the Chiller.','Take the tray out while the bar is green and tap the matching tub to refill it. Too early is too soft. Too late and it freezes too hard and must go in the Trash.',{demo:'gelato'}],
  [{h:'Before you open'},'The shop opens at 10:00. Tubs will not last the day, so use the quiet time before opening to get a batch going.','Tip: tap the floor behind the counter to walk there without picking anything up. Use it to stand ready by the cups or the tubs while customers walk in.']],
 [[{h:'New today: tastings'},'Some customers want a taste first. Their bubble says taste and shows a red dot.','With empty hands tap that flavour, then the customer. After tasting they order as usual.',{demo:'taste'}]],
 [[{h:'New today: the bin'},'Stracciatella joins the display. Its tub starts low, so make a batch before opening.','Customers now drop their cups in the bin outside. When it is full everyone loses patience faster. Tap the bin to empty it. It is a long walk, so pick your moment.',{demo:'bin'}]],
 [[{h:'New today: greedy tasters'},'Strawberry joins the display. Its tub starts low too.','Customers in yellow hats want several tastes, shown as several red dots, each a different flavour. They get cross if kept waiting between spoons.',{demo:'hog'}]],
 [[{h:'Final assessment'},'Lunch is busier today, and two visitors in coats will each want tastes and three scoops.','Keep the tubs stocked before noon.']],
 [[{h:'New today: cones'},'Some bubbles now show a cone instead of a cup. Tap Cones, not Cups, then scoop as usual.','Cones get eaten, so they never end up in the bin.',{demo:'cone'}]],
 [[{h:'A busier day'},'Nothing new today, just more customers. A good day to get used to cones.']],
 [[{h:'New today: sprinkles'},'Some orders have sprinkles on top. Scoop the flavours first, then tap the Sprinkles jar on the counter, then the customer.','Sprinkles on an order that did not ask for them count as a wrong order.',{demo:'top'}]],
 [[{h:'New today: six flavours'},'Lemon and hazelnut join the display, and both tubs start low. The tubs are narrower now so that all six fit.','Make a batch of each before opening if you can.']],
 [[{h:'Group assessment'},'Three visitors today, each wanting tastes and three scoops. Lunch is busy.','Keep all six tubs stocked.']],
 [[{h:'New today: heatwave'},'In a heatwave the gelato in the display melts. Every tub slowly loses scoops all day, even flavours nobody orders.','Keep the freezer and chillers busy, and restock before a tub runs dry.',{demo:'heat'}]],
 [[{h:'A cooler, busier day'},'No heat today, just more customers.']],
 [[{h:'New today: orders for two'},'A red +1 on a bubble means that customer is ordering for someone else too. Serve the first order and the bubble changes to the second.','They pay for both at the end.',{demo:'group'}]],
 [[{h:'New today: Nico'},'Nico hands out tastes for you. When a customer wants a taste, Nico walks to the tub, takes a spoonful and brings it over.','You can still give a taste yourself if you are quicker.']],
 [[{h:'The hottest day'},'A heatwave, orders for two, and three visitors who each order twice.','Start batches early and never let the chillers sit empty.']],
 [[{h:'New today: affogato'},'Some orders are an affogato: gelato in a cup with hot espresso poured over. The bubble shows the cup, a plus sign and a small steaming coffee.','Scoop the flavours into a cup first, then tap the Espresso machine on the counter, then the customer. It pays $2 extra.',{demo:'aff'}]],
 [[{h:'A second data point'},'Nothing new today. One visitor will order affogato, twice.']],
 [[{h:'Heatwave again'},'The tubs melt all day, and affogato orders keep coming.','Keep batches churning from the moment you arrive.']],
 [[{h:'The supervisors'},'A busy day with two sceptical visitors. Each wants tastes, then two affogatos.']],
 [[{h:'The decision'},'Everything at once: heat, orders for two, affogato, and three visitors.','This is the last day. Good luck.']]];
const ENDING4=[[{h:'After closing'},'Three coats at the counter. Three empty cups. Nobody speaks.','The tallest is doing something with its face that you eventually recognise as crying, though the tears evaporate before they land.','"Warm," it says. "And cold. At once. It is the flavour of leaving home, and the flavour of home." A long pause. "Earth stays."'],
 [{h:'A gift'},'From inside its coat it takes a slim silver wand. "Our finest machine. Point it at any bowl and it makes gelato in an instant."','You try it. A perfect scoop appears, perfectly cold, perfectly smooth. It tastes of nothing whatsoever.','"Yes," says the visitor, a little sadly. "That is why we came."'],
 [{h:'The End'},'The shadows leave that night and the weather goes back to normal. A review appears on the door in ruled handwriting: "WARM. COLD. MORE THAN ADEQUATE. WE WILL RETURN, AS CUSTOMERS." ★★★★★','You keep the wand in a drawer for emergencies. The gelato it makes is, in fairness, adequate.','You go on making your own. Thank you for playing.']];
const ENDING3=[[{h:'After closing'},'The shadow is still there. So are the visitors, fanning themselves happily in the 41-degree evening.','"You have tried," says the tallest. "Stick. Pain. We respect the effort. But home is warm and your dessert is cold. Perhaps it cannot be done."','Across the square the café is closing. Someone carries out one last tiny cup of espresso, steaming.'],
 [{h:'End of chapter 3'},'You look at the espresso. You look at the tub of choc chip.','Hot, poured over cold.','"Come back tomorrow," you say.']];
const ENDING2=[[{h:'After closing'},'Three coats. Three empty cones. The tallest one speaks.','"At home we have machines that make anything cold in an instant. It is perfect. It tastes of nothing. We did not know food could taste of something until we came here."','"So we have one request. Make us the flavour of home."'],
 [{h:'End of chapter 2'},'"What does home taste like?" you ask.','"Warm," they say, together.','You look at the blast chiller. The blast chiller offers no suggestions.']];
const ENDING=[[{h:'Closing time'},'The two in coats wait until the shop is empty. Then they take off their sunglasses. Their eyes glow like pilot lights.','"We come from a very warm place," says one. "We were sent to decide whether this planet is worth keeping."','"Your shop has bought it some time."'],
 [{h:'End of chapter 1'},'"Others will come. They will want more flavours. More shops. More cold."','They leave a tip in coins that are warm to the touch and not from any country you know.','Earth survives, for now. You are going to need a bigger freezer.']];
TIPS[1].push([{h:'New today: the radio'},'Queue getting grumpy? Tap the Radio on the counter. For about ten seconds, music slowly refills the hearts of everyone waiting, in the queue and at the counter.','Then the radio needs a rest before it will play again. The yellow bar shows when it is ready.',{demo:'radio'}]);
const DEMOS={
 radio:{t:[{ic:'q',h:1,nt:1},{ic:'radio'},{ic:'q',h:3,nt:1},{ic:'radio',cd:1,nt:1}],c:['Hearts running low in the queue','Tap the Radio','Music refills everyone\'s hearts while it plays','Then it rests until the bar fills'],},
 serve:{t:[{ic:'cups'},{ic:'tub',f:0},{ic:'tub',f:1},{ic:'cust',order:[0,1]}],c:['Tap Cups to take a cup','Tap a flavour to scoop it','Tap the next flavour','Tap the customer to hand it over']},
 gelato:{t:[{ic:'fz'},{ic:'pick',f:0},{ic:'fz',f:0,done:1},{ic:'chill',f:0,p:.5},{ic:'chill',f:0,p:1,ok:1},{ic:'tub',f:0,full:1}],c:['Tap the Batch freezer','Pick a flavour','When it shows !, tap it to take the tray','Tap the Chiller to put the tray in','Tap it again while the bar is green','Tap the matching tub to refill it']},
 taste:{t:[{ic:'cust',taste:1,sl:1,nt:1},{ic:'tub',f:1},{ic:'cust',taste:1,sl:1},{ic:'cust',order:[1,0],nt:1}],c:['The bubble says taste, with one red dot','With empty hands, tap that flavour','Tap the customer to give the taste','Now they order as usual']},
 bin:{t:[{ic:'bin',n:3,nt:1},{ic:'bin',n:8,nt:1},{ic:'bin',n:8},{ic:'bin',n:0,nt:1}],c:['Cups pile up in the bin outside','When it is full, everyone loses patience faster','Tap the bin to empty it','Empty again']},
 cone:{t:[{ic:'cust',order:[0,1],cont:'cone',nt:1},{ic:'cones'},{ic:'tub',f:0},{ic:'tub',f:1},{ic:'cust',order:[0,1],cont:'cone'}],c:['A cone in the bubble means they want a cone','Tap Cones, not Cups','Scoop as usual','Scoop the next flavour','Hand it over. Cones never reach the bin']},
 top:{t:[{ic:'cust',order:[3],top:1,nt:1},{ic:'cups'},{ic:'tub',f:3},{ic:'top'},{ic:'cust',order:[3],top:1}],c:['Coloured dots on the scoops mean sprinkles','Take a cup or cone as usual','Scoop the flavours first','Then tap the Sprinkles jar','Hand it over']},
 heat:{t:[{ic:'sun',nt:1},{ic:'tub',f:0,full:1,nt:1},{ic:'tub',f:0,low:1,nt:1},{ic:'fz'},{ic:'chill',f:0,p:1,ok:1}],c:['In a heatwave the display melts','Every tub slowly loses scoops','Even flavours nobody orders','Keep batches churning','Restock before a tub runs dry']},
 group:{t:[{ic:'cust',order:[0],plus:1,nt:1},{ic:'cups'},{ic:'tub',f:0},{ic:'cust',order:[0],plus:1},{ic:'cust',order:[1,3],cont:'cone',nt:1}],c:['A red +1 means an order for two','Make the first order as usual','Scoop it','Hand it over. They stay at the counter','The bubble now shows the second order']},
 aff:{t:[{ic:'cust',order:[2],aff:1,nt:1},{ic:'cups'},{ic:'tub',f:2},{ic:'esp'},{ic:'cust',order:[2],aff:1}],c:['A cup plus a small coffee: an affogato','Take a cup. Affogato never comes in a cone','Scoop the flavours first','Then tap the Espresso machine','Hand it over']},
 hog:{t:[{ic:'cust',taste:2,sl:3,hog:1,nt:1},{ic:'tub',f:2},{ic:'cust',taste:2,sl:3,hog:1},{ic:'cust',taste:0,sl:2,hog:1,nt:1},{ic:'cust',taste:3,sl:1,hog:1,nt:1},{ic:'cust',order:[2,0],hog:1,nt:1}],c:['Three red dots means three tastes','With empty hands, tap that flavour','Tap the customer to give the taste','Two to go, and a different flavour each time','One to go. Keep the spoons coming','Then they order as usual']}};
let NOW=0,DEMO0=0;
function demoIcon(t,cx,cy){
 if(t.ic==='cones'){R(cx-19,cy-17,38,34,'#e9d3b8');cone(cx,cy+13,[],2.2)}
 else if(t.ic==='top'){jar(cx,cy+14,1.5)}
 else if(t.ic==='sun'){sun(cx,cy,9)}
 else if(t.ic==='esp'){espm(cx,cy+15,1.4)}
 else if(t.ic==='radio'){radio(cx,cy+13,1.4,t.on,t.cd);if(t.cd)bar(cx-14,cy+15,28,.4,'#ffd34d')}
 else if(t.ic==='q'){ctx.save();ctx.beginPath();ctx.rect(cx-21,cy-19,42,38);ctx.clip();person(cx-9,cy+26,'#4f7cac',1,0,'norm');person(cx+9,cy+26,'#c0587e',1,0,'norm');ctx.restore();for(let i=0;i<4;i++){heart(cx-19+i*4.5,cy-14,i<t.h);heart(cx+1+i*4.5,cy-14,i<t.h)}}
 else if(t.ic==='cups'){R(cx-19,cy-17,38,34,'#e9d3b8');cup(cx,cy+11,[],2.4)}
 else if(t.ic==='tub'){R(cx-15,cy-9,30,20,'#9aa4ad');R(cx-13,cy-7,26,16,'#5d666f');const h=t.full?16:t.low?4:10;R(cx-13,cy+9-h,26,h,FL[t.f].c);T(FL[t.f].a,cx,cy+16,7,'#3b2a22','center')}
 else if(t.ic==='fz'){R(cx-13,cy-16,26,32,'#b9c2cc');R(cx-13,cy-16,26,3,'#8d97a3');ctx.fillStyle=t.f!=null?FL[t.f].c:'#e7eef4';ctx.beginPath();ctx.arc(cx,cy-1,8,0,7);ctx.fill();ctx.strokeStyle='#6f7984';ctx.lineWidth=1.5;ctx.stroke();if(t.done){rr(cx+7,cy-20,11,11,2,'#ffd34d','#3b2a22');T('!',cx+12.5,cy-14,8,'#3b2a22','center')}}
 else if(t.ic==='pick'){FL.slice(0,4).forEach((f,i)=>{const x=cx-9+(i%2)*18,y=cy-8+Math.floor(i/2)*16;if(i===t.f){ctx.strokeStyle='#d7263d';ctx.lineWidth=1.5;ctx.strokeRect(x-8,y-7,16,15)}scoop(x,y,i,5)})}
 else if(t.ic==='chill'){R(cx-15,cy-16,30,32,'#dfeef8');R(cx-15,cy-16,30,3,'#9cc3dc');R(cx-12,cy-11,24,16,'#2c4d66');R(cx-8,cy-4,16,6,FL[t.f].c);bar(cx-12,cy+9,24,t.p,t.ok?'#6bd46b':'#ffd34d')}
 else if(t.ic==='bin'){const full=t.n>=8;R(cx-10,cy-8,20,24,full?'#5b7a3a':'#3f6e4a');R(cx-12,cy-11,24,4,'#2f5237');T(t.n+'/8',cx,cy+5,8,'#fff','center');if(full)for(let i=0;i<3;i++){const a=NOW*4+i*2;R(cx+Math.cos(a)*9,cy-16+Math.sin(a*1.3)*3,2,2,'#222')}}
 else if(t.ic==='cust'){ctx.save();ctx.beginPath();ctx.rect(cx-21,cy-19,42,38);ctx.clip();person(cx-10,cy+26,t.hog?'#c0587e':'#4f7cac',1,0,t.hog?'hog':'norm');ctx.restore();
  rr(cx,cy-17,20,t.order?24:22,3,'#fffaf2','#3b2a22');
  if(t.plus){rr(cx+11,cy-21,11,9,2,'#d7263d');T('+1',cx+16.5,cy-16.5,6,'#fff','center')}if(t.order){holder(cx+10,cy+5,t.order,t.cont,t.top,.8,t.aff);if(t.aff)mug(cx+15,cy-9,.6)}else{R(cx+4,cy-13,1.5,8,'#9aa0a8');scoop(cx+10,cy-10,t.taste,3.5);for(let i=0;i<t.sl;i++)R(cx+10-(t.sl-1)*2.5+i*5-1,cy-1,3,3,'#d7263d')}}
}
function drawDemo(k){const D=DEMOS[k],n=D.t.length,el=(NOW-DEMO0)%(n*1.5+1.2),cur=Math.min(n-1,Math.floor(el/1.5)),ph=el/1.5-cur,sp=368/n;let tapN=0;
 D.t.forEach((t,i)=>{const cx=56+sp*(i+.5),cy=160,act=i===cur;if(!t.nt)tapN++;
  ctx.globalAlpha=i>cur?.4:1;rr(cx-22,cy-20,44,40,4,'#ffffff',act?'#d7263d':'#c9b8a6');if(act){ctx.lineWidth=2;ctx.strokeStyle='#d7263d';ctx.stroke()}
  demoIcon(t,cx,cy);
  if(i<n-1){ctx.fillStyle='#b9a797';ctx.beginPath();ctx.moveTo(cx+sp/2-3,cy-4);ctx.lineTo(cx+sp/2+3,cy);ctx.lineTo(cx+sp/2-3,cy+4);ctx.fill()}
  if(!t.nt&&i<=cur){ctx.fillStyle='#d7263d';ctx.beginPath();ctx.arc(cx+20,cy-18,5.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();T(String(tapN),cx+20,cy-17.5,8,'#fff','center')}
  if(act&&!t.nt&&ph<.6){const r=4+ph*26;ctx.globalAlpha=1-ph/.6;ctx.strokeStyle='#d7263d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+2,r,0,7);ctx.stroke()}
  ctx.globalAlpha=1});
 T(D.c[cur],240,192,10,'#d7263d','center')}
let G,SAVE=null,SCENE='menu',PAGES=[],PG=0,AFTER=null,confirmNew=false;
function load(){try{const v=JSON.parse(localStorage.getItem('gelato_ch1'));if(v&&typeof v.day==='number'&&v.up){if(v.done&&v.day<LAST){v.day++;v.done=false;v.cur=v.day}if(v.cur==null)v.cur=v.day;if(v.up.bin){v.up.insul=Math.max(v.up.insul|0,v.up.bin);delete v.up.bin}return v}}catch(e){}return null}
function store(){try{localStorage.setItem('gelato_ch1',JSON.stringify(SAVE))}catch(e){}}
function fresh(){SAVE={day:0,cur:0,bank:0,up:{},stars:[],mode:MODE,done:false};store()}
function mkDay(d){const M=MODES[MODE],C=DAYS[d],u=(SAVE&&SAVE.up)||{},lv=k=>u[k]|0,tm=[8,11,14][lv('tubs')],base=MODE==='relaxed'?5:4,nw=MODE==='relaxed'?2:0;
 const tubs=Array.from({length:C.nf},(_,i)=>(d>0&&i>=DAYS[d-1].nf)?nw:(d===0?base+1:base));
 const tp=C.nf>4?34:46,tw=C.nf>4?30:40;L.tubs=tubs.map((_,i)=>({x:124+i*tp,y:146,w:tw,h:28,px:124+i*tp+tw/2,py:116}));
 G={M,C,d,nf:C.nf,clock:480,phase:'prep',closeT:0,coins:0,served:0,angry:0,walked:0,goal:M.goal[d],expert:M.goal[d]+M.ex,
  tubs,tubMax:tm,hard:[22,34,46][lv('window')],spd:SPD*[1,1.15,1.3,1.45][lv('shoes')],drain:M.drain*[1,.85,.7][lv('comfy')],nChill:lv('chill2')?2:1,churn:[4,2.5,1.8][lv('turbo')],helper:lv('helper'),helpT:0,
  fz:{st:'idle',f:-1,t:0},chill:[null,null],bin:0,binMax:8,melt:M.melt*[1,1.43,2][lv('insul')],litter:0,
  P:{x:200,y:116,dir:1,path:[],hands:null,act:null,t:0},q:[],cust:[],line:[],spawnT:1,fx:[],picker:false,
  aliens:0,alienGood:0,alienBad:0,starT:0,starN:0,affN:0,heatT:0,radio:{on:0,cd:0},N:{x:274,y:106,st:'idle',t:0,c:null,f:-1,dir:1,w:0},over:false,paused:false,banner:null,t:0,pass:false}}
function begin(d){mkDay(d);PAGES=[STORY[d],...TIPS[d]].map((p,i)=>i===0?[{h:d>0&&d%5===0?'Chapter '+(d/5+1)+', day '+(d+1):'Day '+(d+1)},...p]:p);PAGES[PAGES.length-1]=[...PAGES[PAGES.length-1],'Goal today: $'+G.goal+' by 18:00 ($'+G.expert+' for two stars).'];PG=0;DEMO0=NOW;AFTER=()=>{SCENE='day'};SCENE='pages'}
function updAsst(dt){const N=G.N,c=N.c,ok=c&&c.st==='sample'&&c.taste<=0&&c.spot!=null&&G.cust.includes(c);
 const go=(tx,ty)=>{const dx=tx-N.x,dy=ty-N.y,d=Math.hypot(dx,dy),st=150*dt;if(Math.abs(dx)>1)N.dir=dx>0?1:-1;N.w+=dt;if(d<=st){N.x=tx;N.y=ty;return true}N.x+=dx/d*st;N.y+=dy/d*st;return false};
 if(N.st!=='idle'&&N.st!=='home'&&(!ok||(N.f>=0&&N.st==='toCust'&&c.sf!==N.f))){N.st='idle';N.t=0;N.c=null;N.f=-1}
 if(N.st==='idle'||N.st==='home'){const w=G.cust.find(c=>c.st==='sample'&&c.taste<=0&&c.spot!=null);
  if(w){N.t+=dt;if(N.t>.4){N.c=w;N.f=-1;N.st='toTub';N.t=0}}
  else if(N.st==='home'){if(go(274,106))N.st='idle'}
  else if(N.x!==274){N.t+=dt;if(N.t>1.2){N.st='home';N.t=0}}}
 else if(N.st==='toTub'){if(go(L.tubs[c.sf].px,116)){N.st='scoop';N.t=.35}}
 else if(N.st==='scoop'){N.dir=1;N.t-=dt;if(N.t<=0){N.f=c.sf;N.st='toCust'}}
 else if(N.st==='toCust'){if(go(L.spots[c.spot].px-14,116)){c.sl--;c.p=Math.min(c.pm,c.p+1);c.taste=.8;fx(c.x,c.y-104,'Nico gave a taste','#bff5a0',.9);N.st='idle';N.t=0;N.c=null;N.f=-1}}}
function endDay(){G.over=true;G.q=[];SCENE='results';G.pass=G.coins>=G.goal;if(G.pass&&SAVE){SAVE.bank+=G.coins;SAVE.stars[G.d]=Math.max(SAVE.stars[G.d]||0,G.coins>=G.expert?2:1);if(G.d>=LAST)SAVE.done=true;else SAVE.day=Math.max(SAVE.day,G.d+1);G.one=!!SAVE.one;SAVE.cur=SAVE.one?Math.min(LAST,SAVE.day):Math.min(LAST,G.d+1);SAVE.one=false;store()}}
SAVE=load();if(SAVE&&MODES[SAVE.mode])MODE=SAVE.mode;mkDay(SAVE?Math.min(LAST,SAVE.cur):0);

/* ---------- helpers ---------- */
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function T(s,x,y,sz,c,al,b){ctx.font=(sz*FS)+'px '+FONT;ctx.fillStyle=c;ctx.textAlign=al||'left';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function wrap(s,max,sz){const w=s.split(' '),out=[];let l='';ctx.font=((sz||8)*FS)+'px '+FONT;for(const x of w){const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){out.push(l);l=x}else l=t}out.push(l);return out}
function moveTo(o,x,y,s,dt){const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d<=s*dt){o.x=x;o.y=y;return true}o.x+=dx/d*s*dt;o.y+=dy/d*s*dt;if(Math.abs(dx)>0.5)o.dir=Math.sign(dx);return false}
const fx=(x,y,s,c,t)=>G.fx.push({x,y,s,c:c||'#fff',t:t||1.1,m:t||1.1});
const fail=s=>fx(G.P.x,G.P.y-44,s,'#ff7a8a');
const clk=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0');
const trayQ=t=>t<READY?'soft':t<G.hard?'ready':'hard';

/* ---------- customers ---------- */
function spawn(kind){
 if(G.line.length>=7){if(!kind)G.walked++;return}
 const c={x:-16,y:258,dir:1,st:'line',spot:-1,p:4,pm:4,kind:kind||'norm',col:COLS[ri(COLS.length)],cup:false,taste:0,say:null,sayT:0,bob:Math.random()*6};
 const r=Math.random();
 let n=r<.35?1:r<.8?2:3;if(G.d===0&&n>2)n=2;c.sl=0;
 if(c.kind==='alien'){n=G.d===1?2:3;c.sl=G.d===1?1:2;c.col='#5a4636';c.say=['','Greetings. I mean, hello. Cold, please.','','We have returned. This is my colleague.','Final assessment. Do not be nervous.','','This location is also acceptable.','','We require more variety.','Group assessment. Do not be nervous.','','Pain is not a flavour.','','Home is not a stick.','It is pleasantly warm today.','','Explain the small hot cup.','','Our supervisors are sceptical.','We decide today. No pressure.'][G.d]||'Cold, please.';c.sayT=3.5}
 else{const s=Math.random(),M=G.M,hp=G.C.hog?M.hog:0;if(s<hp){c.kind='hog';c.sl=M.hogN[0]+ri(M.hogN[1]-M.hogN[0]+1)}else if(s<hp+G.C.taste*(M.tk||1))c.sl=1}
 Object.assign(c,mkOrder(n,(c.kind==='alien'&&G.C.aff)||(G.d===15&&c.kind==='norm'&&G.affN<2)));if(c.aff)G.affN++;c.sf=ri(G.nf);c.extra=[];if(G.C.group&&(c.kind==='alien'||Math.random()<G.C.group))c.extra.push(mkOrder(c.kind==='alien'?3:1+ri(2),c.kind==='alien'&&G.C.aff));
 G.cust.push(c);G.line.push(c);if(c.kind==='alien')G.aliens++;
}
function freeSpot(){for(let i=0;i<2;i++)if(!G.cust.some(c=>c.spot===i))return i;return -1}
function leave(c,angry){
 const i=G.line.indexOf(c);if(i>=0)G.line.splice(i,1);
 c.spot=-1;c.st='leave';c.leg=0;c.angry=angry;
 if(angry){G.angry++;c.say=c.kind==='alien'?'Insufficient. Report filed.':'Forget it!';c.sayT=2;fx(c.x,c.y-50,'Left angry','#ff7a8a',1.4);if(c.kind==='alien')G.alienBad++}
}
function updCust(c,dt){
 const m=(G.C.bin&&G.bin>=G.binMax?1.5:1)*G.drain;c.bob+=dt*8;if(c.sayT>0)c.sayT-=dt;
 if(c.st==='line'){const i=G.line.indexOf(c);const at=moveTo(c,300-i*26,258,CSPD,dt);if(at){c.dir=1;c.p-=0.04*m*dt}
  if(i===0&&at){const s=freeSpot();if(s>=0){G.line.shift();c.spot=s;c.st='toSpot'}}}
 else if(c.st==='toSpot'){const s=L.spots[c.spot];if(moveTo(c,s.cx,s.cy,CSPD,dt)){c.st=c.sl>0?'sample':'order';c.dir=1}}
 else if(c.st==='sample'){if(c.taste>0){c.taste-=dt;if(c.taste<=0){if(c.sl<=0)c.st='order';else{let f;do f=ri(G.nf);while(f===c.sf&&G.nf>1);c.sf=f}}}else{c.p-=(c.kind==='hog'?0.13:0.15)*m*dt;}}
 else if(c.st==='order'){c.p-=0.1*m*dt}
 else if(c.st==='leave'){
  if(c.leg===0){if(moveTo(c,c.x,258,CSPD*1.2,dt))c.leg=c.cup?1:2}
  else if(c.leg===1){if(moveTo(c,52,252,CSPD*1.2,dt)){if(G.bin<G.binMax)G.bin++;else G.litter++;c.cup=false;c.leg=2}}
  else if(moveTo(c,-30,258,CSPD*1.2,dt))c.gone=true;
 }
 if((c.st==='line'||c.st==='sample'||c.st==='order')&&c.p<=0)leave(c,true);
}
function same(h,c){return (h.k||'cup')===c.cont&&!!h.top===!!c.top&&!!h.aff===!!c.aff&&h.s.length===c.order.length&&[...h.s].sort().join()===[...c.order].sort().join()}
function pay(c){const tip=Math.max(0,Math.floor(c.p)),v=(c.acc||0)+tip,c0=G.coins;G.coins+=v;[[G.goal,1,'★ One star reached!'],[G.expert,2,'★★ Two stars reached!']].forEach(([t,n,m])=>{if(c0<t&&G.coins>=t){G.starT=1.6;G.starN=n;fx(240,44,m,'#ffd34d',2.2)}});G.served++;fx(c.x,c.y-56,'+$'+v+(tip?' (tip '+tip+')':''),'#ffe27a',1.4);
 c.cup=!!G.C.bin&&!!c.hadCup;c.ate=c.cont;if(c.kind==='alien'){G.alienGood++;c.say='Sufficient. For now.';c.sayT=2.5}else if(Math.random()<.35){const hs=HINTS[Math.floor(G.d/5)];c.say=hs[ri(hs.length)];c.sayT=3.2}leave(c,false)}

/* ---------- player ---------- */
function pt(a){if(a.k==='walk')return{px:a.x,py:116,x:a.x-8,y:106,w:12,h:8};if(a.k==='tub')return L.tubs[a.i];if(a.k==='chill')return L.chill[a.i];if(a.k==='spot')return L.spots[a.i];return L[a.k]}
function pathTo(x,y){const P=G.P,b=P.y<160,tb=y<160;if(b&&!tb)return[L.gate,L.gateF,{x,y}];if(!b&&tb)return[L.gateF,L.gate,{x,y}];return[{x,y}]}
function perform(a){const P=G.P,h=P.hands;
 switch(a.k){
 case'cups':if(!h)P.hands={t:'cup',k:'cup',s:[]};else fail('Hands full');break;
 case'cones':if(!h)P.hands={t:'cup',k:'cone',s:[]};else fail('Hands full');break;
 case'top':if(h&&h.t==='cup'&&h.s.length){if(h.top)fail('Already sprinkled');else h.top=true}else fail('Scoop first');break;
 case'esp':if(h&&h.t==='cup'&&h.s.length){if(h.k==='cone')fail('Affogato needs a cup');else if(h.aff)fail('Already poured');else{h.aff=true;fx(P.x,P.y-46,'espresso','#c9a27a',.8)}}else fail('Scoop first');break;
 case'tub':{const n=G.tubs[a.i];
  if(h&&h.t==='cup'){if(h.top)fail('Scoop before sprinkles');else if(h.s.length>=3)fail('Cup is full');else if(n<=0)fail('Tub is empty');else{h.s.push(a.i);G.tubs[a.i]--}}
  else if(!h){if(n<=0)fail('Tub is empty');else P.hands={t:'spoon',f:a.i}}
  else if(h.t==='tray'){if(h.f!==a.i)fail('Wrong tub');else if(h.q!=='ready')fail(h.q==='soft'?'Too soft to serve':'Frozen too hard');else{G.tubs[a.i]=G.tubMax;P.hands=null;fx(P.x,P.y-44,'Restocked','#bff5a0')}}
  else fail('Hands full');break}
 case'spot':{const c=G.cust.find(c=>c.spot===a.i&&(c.st==='sample'||c.st==='order'));
  if(!c){fail('Nobody here');break}
  if(c.st==='sample'){if(h&&h.t==='spoon'&&c.taste<=0){if(h.f===c.sf){c.sl--;c.p=Math.min(c.pm,c.p+1);c.taste=.8;fx(c.x,c.y-104,'+1 heart','#ff9aa8',.9)}else{fail('Not that flavour');c.p-=.4}P.hands=null}else fail(c.taste>0?'Still tasting':'Wants a taste first')}
  else{if(h&&h.t==='cup'&&h.s.length){if(same(h,c)){P.hands=null;c.acc=(c.acc||0)+3*c.order.length+(c.top?1:0)+(c.aff?2:0);c.hadCup=c.hadCup||c.cont==='cup';if(c.extra&&c.extra.length){Object.assign(c,c.extra.shift());c.p=Math.min(c.pm,c.p+.6);fx(c.x,c.y-104,'One more to go','#bff5a0',1.2)}else pay(c)}else{fail('Wrong order');c.p-=.7}}else fail('Needs their cup')}
  break}
 case'radio':if(G.radio.on>0)fail('Already playing');else if(G.radio.cd>0)fail('Radio needs a rest');else{G.radio.on=10;G.radio.cd=35;fx(P.x,P.y-46,'Music on','#bff5a0',1)}break;
 case'trash':if(h)P.hands=null;else fail('Nothing to bin');break;
 case'freezer':{const F=G.fz;
  if(a.f!=null){if(F.st!=='idle')fail('Freezer busy');else{F.st='churn';F.f=a.f;F.t=0}}
  else if(F.st==='done'){if(h)fail('Hands full');else{P.hands={t:'tray',f:F.f,q:'soft'};F.st='idle';F.f=-1}}
  else fail(F.st==='churn'?'Still churning':'Freezer empty');break}
 case'chill':{const s=G.chill[a.i];if(a.i>=G.nChill){fail('Not installed yet');break}
  if(h&&h.t==='tray'&&!s){G.chill[a.i]={f:h.f,t:h.q==='soft'?0:h.q==='ready'?READY:G.hard};P.hands=null}
  else if(!h&&s){P.hands={t:'tray',f:s.f,q:trayQ(s.t)};G.chill[a.i]=null}
  else fail(s?'Hands full':(h&&h.t==='tray'?'Slot taken':'Slot empty'));break}
 case'bin':if(G.bin||G.litter){G.bin=0;G.litter=0;fx(P.x,P.y-44,'Bin cleared','#bff5a0')}else fail('Bin is empty');break;
 }}
function updPlayer(dt){const P=G.P;P.t+=dt;
 if(!P.act){if(!G.q.length)return;const a=G.q.shift();P.act={a,st:'walk'};const p=pt(a);P.path=pathTo(p.px,p.py)}
 const A=P.act;
 if(A.st==='walk'){if(!P.path.length){A.st='work';A.t=.22}else{const w=P.path[0];if(moveTo(P,w.x,w.y,G.spd,dt))P.path.shift()}}
 else{A.t-=dt;if(A.t<=0){P.act=null;perform(A.a)}}
}

/* ---------- loop ---------- */
function update(dt){
 G.t+=dt;if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}
 if(G.phase==='prep'){G.clock+=dt*4;if(G.clock>=600){G.clock=600;G.phase='open';G.banner={s:'Doors open!',t:1.6}}}
 else if(G.phase==='open'){G.clock+=dt*3;
  if(G.C.heat){G.heatT+=dt;if(G.heatT>=G.melt){G.heatT=0;const ix=G.tubs.map((n,i)=>n>0?i:-1).filter(i=>i>=0);if(ix.length){const i=ix[ri(ix.length)];G.tubs[i]--;fx(L.tubs[i].x+L.tubs[i].w/2,L.tubs[i].y-4,'melted','#ffb347',1)}}}
  if(G.clock<1050){G.spawnT-=dt;if(G.spawnT<=0){const lunch=G.clock>720&&G.clock<840;spawn();G.spawnT=(lunch?rnd(...G.M.lunch):rnd(...G.M.gap))*G.C.gap}
   if(G.aliens<G.C.alien&&G.clock>=780+G.aliens*90)spawn('alien')}
  if(G.clock>=1080){G.clock=1080;G.phase='closing';G.banner={s:'Closing time. Serve the last guests.',t:2}}}
 else if(G.phase==='closing'){G.closeT+=dt;if(!G.cust.length||G.closeT>45)endDay()}
 if(G.C.asst)updAsst(dt);if(G.starT>0)G.starT-=dt;
 if(G.radio.on>0){G.radio.on-=dt;G.cust.forEach(c=>{if(c.st==='line'||c.st==='toSpot'||c.st==='sample'||c.st==='order')c.p=Math.min(c.pm,c.p+.25*dt)})}else if(G.radio.cd>0)G.radio.cd-=dt;
 if(G.fz.st==='churn'){G.fz.t+=dt;if(G.fz.t>=G.churn)G.fz.st='done'}
 if(G.helper&&G.C.bin&&G.bin>=G.binMax){G.helpT+=dt;if(G.helpT>2.5){G.bin=0;G.litter=0;G.helpT=0;fx(L.bin.x+15,L.bin.y-12,'Helper emptied the bin','#bff5a0',1.6)}}else G.helpT=0;
 G.chill.forEach(s=>{if(s)s.t+=dt});
 updPlayer(dt);G.cust.forEach(c=>updCust(c,dt));G.cust=G.cust.filter(c=>!c.gone);
 G.fx.forEach(f=>{f.t-=dt;f.y-=dt*10});G.fx=G.fx.filter(f=>f.t>0);
}

/* ---------- drawing ---------- */
function scoop(x,y,f,r){ctx.fillStyle=FL[f].c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(FL[f].sp){ctx.strokeStyle='#b9ad96';ctx.lineWidth=1;ctx.stroke()}ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(Math.round(x-r+1),Math.round(y+r-2),r*2-2,1);if(FL[f].sp){R(x-2,y-1,1,1,'#3b2a22');R(x+1,y+1,1,1,'#3b2a22');R(x,y-3,1,1,'#3b2a22')}}
function cup(x,y,s,k){k=k||1;ctx.fillStyle='#3d9bd6';ctx.beginPath();ctx.moveTo(x-5*k,y-8*k);ctx.lineTo(x+5*k,y-8*k);ctx.lineTo(x+3*k,y);ctx.lineTo(x-3*k,y);ctx.fill();R(x-5*k,y-8*k,10*k,Math.max(1,k),'#1f5f8f');R(x-3.6*k,y-4.5*k,7.2*k,Math.max(1,k),'#bfe3f7');
 const pos=[[0,-11],[-3.5,-16],[3.5,-16]];s.forEach((f,i)=>scoop(x+pos[i][0]*k,y+pos[i][1]*k,f,4*k))}
function sprinkle(x,y,k){[[-2,-1,'#f4dc5a'],[1,-2,'#5ac8f4'],[2,1,'#ffffff'],[-1,1,'#ff7ab0'],[0,-3,'#8fe38f']].forEach(p=>R(x+p[0]*k,y+p[1]*k,Math.max(1,k),Math.max(1,k),p[2]))}
function cone(x,y,s,k,top){k=k||1;ctx.fillStyle='#d9a25a';ctx.beginPath();ctx.moveTo(x-4.5*k,y-9*k);ctx.lineTo(x+4.5*k,y-9*k);ctx.lineTo(x,y+1*k);ctx.fill();ctx.strokeStyle='#b07a35';ctx.lineWidth=Math.max(.6,.6*k);ctx.beginPath();ctx.moveTo(x-2*k,y-9*k);ctx.lineTo(x+1.5*k,y-3*k);ctx.moveTo(x+2*k,y-9*k);ctx.lineTo(x-1.5*k,y-3*k);ctx.stroke();
 const pos=[[0,-12],[-3.5,-16.5],[3.5,-16.5]];s.forEach((f,i)=>scoop(x+pos[i][0]*k,y+pos[i][1]*k,f,4*k));if(top)s.forEach((f,i)=>sprinkle(x+pos[i][0]*k,y+pos[i][1]*k,k))}
function espm(x,y,k){R(x-10*k,y-22*k,20*k,22*k,'#5b5f6a');R(x-10*k,y-22*k,20*k,5*k,'#3a3d46');R(x-7*k,y-20*k,2*k,2*k,'#ff5a5a');R(x-4*k,y-13*k,8*k,3*k,'#22242a');R(x-1*k,y-10*k,2*k,2*k,'#22242a');R(x-3*k,y-6*k,6*k,5*k,'#fff');R(x-3*k,y-6*k,6*k,1.5*k,'#4a2a16');R(x-10*k,y-1*k,20*k,1.5*k,'#3a3d46');const a=NOW*3;R(x-1*k+Math.sin(a)*k,y-26*k,1.5*k,2*k,'#cfd3da');R(x+2*k+Math.sin(a+2)*k,y-29*k,1.5*k,2*k,'#cfd3da')}
function mug(x,y,k){const m='#8fa3b5';R(x-4*k,y-6*k,8*k,6*k,m);R(x-4*k,y-6*k,8*k,2*k,'#4a2a16');R(x+4*k,y-5*k,2*k,1*k,m);R(x+5*k,y-5*k,1*k,3*k,m);R(x+4*k,y-2.5*k,2*k,1*k,m);R(x-5*k,y,10*k,1*k,'#6f8496');const a=NOW*3;R(x-2*k+Math.sin(a)*k,y-10*k,1.2*k,2.5*k,'#9aa0a8');R(x+1.5*k+Math.sin(a+2)*k,y-12*k,1.2*k,2.5*k,'#9aa0a8')}
function note(x,y,c){R(x,y-6,1.5,6,c);R(x-2.5,y-1,4,2.5,c);R(x,y-6,4,1.5,c)}
function radio(x,y,k,on,cd){const j=on?Math.round(Math.sin(NOW*14)):0;R(x-10*k,y-13*k+j,20*k,13*k,'#a0522d');R(x-10*k,y-13*k+j,20*k,2*k,'#7a3d20');ctx.fillStyle='#3b2a22';ctx.beginPath();ctx.arc(x-4*k,y-5.5*k+j,3.6*k,0,7);ctx.fill();R(x+2*k,y-9*k+j,6*k,2*k,'#f6e3a8');R(x+2*k,y-5*k+j,2*k,2*k,on?'#6bd46b':cd>0?'#8a8a8a':'#ffd34d');R(x+6*k,y-21*k+j,1*k,8*k,'#6f7984');
 if(on)for(let i=0;i<3;i++){const t=(NOW*.9+i/3)%1;ctx.globalAlpha=1-t;note(x-8*k+i*8*k+Math.sin(NOW*3+i)*2,y-16*k-t*16*k,'#d7263d');ctx.globalAlpha=1}}
function holder(x,y,s,cont,top,k,aff){if(cont==='cone')cone(x,y,s,k,top);else{cup(x,y,s,k);if(aff){const q=k||1;R(x-5*q,y-8*q,10*q,2*q,'#4a2a16');R(x-2.5*q,y-6*q,1*q,2*q,'#4a2a16')}if(top){const pos=[[0,-11],[-3.5,-16],[3.5,-16]];s.forEach((f,i)=>sprinkle(x+pos[i][0]*(k||1),y+pos[i][1]*(k||1),k||1))}}}
function jar(x,y,k){k=k||1;R(x-7*k,y-16*k,14*k,16*k,'#dfeef8');R(x-6*k,y-11*k,12*k,10*k,'#fff6e8');[[-4,-9,'#f4dc5a'],[0,-8,'#ff7ab0'],[3,-10,'#5ac8f4'],[-2,-5,'#8fe38f'],[2,-4,'#ff7ab0'],[-4,-3,'#5ac8f4'],[1,-6,'#f4dc5a']].forEach(p=>R(x+p[0]*k,y+p[1]*k,Math.max(1,1.5*k),Math.max(1,1.5*k),p[2]));R(x-8*k,y-19*k,16*k,4*k,'#d7263d')}
function sun(x,y,r){ctx.fillStyle='#ffc93c';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();for(let i=0;i<8;i++){const a=i*Math.PI/4+NOW*.6;R(x+Math.cos(a)*(r+4)-1,y+Math.sin(a)*(r+4)-1,2,2,'#ffc93c')}}
function heart(x,y,on){const c=on?'#f0405a':'#5a4a50';R(x,y,2,1,c);R(x+3,y,2,1,c);R(x,y+1,5,2,c);R(x+1,y+3,3,1,c);R(x+2,y+4,1,1,c)}
function person(x,y,col,dir,bob,kind,skin){const b=Math.round(Math.sin(bob)*1);
 R(x-5,y-10,4,10,'#3a3040');R(x+1,y-10,4,10,'#3a3040');
 R(x-7,y-28+b,14,19,col);
 const sk=skin||(kind==='alien'?'#9fd48a':'#f1c6a0');
 R(x-6,y-40+b,12,12,sk);R(x-6,y-42+b,12,4,kind==='alien'?'#2b2b2b':'#4a3020');
 if(kind==='alien'){R(x-6,y-36+b,12,3,'#111');R(x-9,y-28+b,18,4,col);}
 else R(x+(dir>0?2:-4),y-35+b,2,2,'#222');
 if(kind==='hog')R(x-8,y-44+b,16,3,'#e8c040');}
function bubble(x,y,w,h){rr(x-w/2,y-h,w,h,4,'#fffaf2','#3b2a22');ctx.fillStyle='#fffaf2';ctx.beginPath();ctx.moveTo(x-4,y-0.5);ctx.lineTo(x+4,y-0.5);ctx.lineTo(x,y+5);ctx.fill()}
function bar(x,y,w,f,c,bg){R(x,y,w,3,bg||'#3b2a22');R(x,y,Math.max(0,Math.min(1,f))*w,3,c)}
function speech(x,y,s){const ls=wrap(s,120,9),w=Math.min(132,Math.max(...ls.map(l=>ctx.measureText(l).width))+10),h=ls.length*10+6;const bx=Math.max(4,Math.min(W-w-4,x-w/2));rr(bx,y-h,w,h,3,'#fff','#3b2a22');ls.forEach((l,i)=>T(l,bx+5,y-h+8+i*10,9,'#2a1a14'))}

function drawClock(){const cx=121,cy=48,r=19,h=G.clock/60,ang=t=>((t%12)/12)*Math.PI*2-Math.PI/2;
 ctx.fillStyle='#3b2a22';ctx.beginPath();ctx.arc(cx,cy,r+3,0,7);ctx.fill();ctx.fillStyle='#fffaf2';ctx.beginPath();ctx.arc(cx,cy,r+1,0,7);ctx.fill();
 const seg=(a,b,c)=>{ctx.strokeStyle=c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,r-1,ang(a),ang(b));ctx.stroke()};
 seg(8,10,'#ffd34d');seg(10,17,'#6bd46b');seg(17,18,'#f0405a');if(h>8.02)seg(8,Math.min(18,h),'#d9d0c4');
 for(let i=0;i<12;i++){const a=ang(i),q=i%3===0;R(cx+Math.cos(a)*(r-6)-(q?1:.5),cy+Math.sin(a)*(r-6)-(q?1:.5),q?2:1,q?2:1,'#3b2a22')}
 const hand=(a,l,w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);ctx.stroke();ctx.lineCap='butt'};
 hand((G.clock%60)/60*Math.PI*2-Math.PI/2,r-6,1.2,'#8a7a70');hand(ang(h),r-9,2.6,'#d7263d');
 ctx.fillStyle='#3b2a22';ctx.beginPath();ctx.arc(cx,cy,1.8,0,7);ctx.fill();
 const late=G.phase==='open'&&G.clock>=1020;
 T(G.phase==='prep'?'Opens 10:00':G.phase==='closing'?'Closed':'Closes 18:00',cx,cy+r+10,8,late&&Math.sin(G.t*8)>0?'#d7263d':'#5a3a28','center')}
function drawBack(){
 const wc=WALL[Math.floor(G.d/5)];R(-OX-1,16,VW+2,76,wc[0]);for(let x=-80;x<W+80;x+=16)for(let y=16;y<92;y+=12)R(x+((y/12)%2?8:0),y,15,11,wc[1]);
 R(-OX-1,88,VW+2,4,'#c79a6e');R(-OX-1,92,VW+2,46,'#c99f74');for(let x=-72;x<W+72;x+=24)R(x,92,1,46,'#b88d63');
 // sign
 if(G.C.cone){rr(190,28,80,30,4,'#d7263d');T('GELATERIA '+(Math.floor(G.d/5)+1),230,39,9,'#fff6e8','center',1);T('Day '+(G.d+1),230,51,8,'#ffd6dc','center');const k=L.cones;R(k.x,k.y+k.h-4,k.w,4,'#8a5a3c');for(let i=0;i<3;i++)for(let j=0;j<2;j++)cone(k.x+7+i*9,k.y+k.h-6-j*12,[],1.3);T('Cones',k.x+k.w/2,k.y-4,8,'#5a3a28','center')}
 else{rr(150,28,118,30,4,'#d7263d');T('GELATERIA',209,39,10,'#fff6e8','center',1);T('Day '+(G.d+1),209,51,8,'#ffd6dc','center')}
 drawClock();
 // cups
 const c=L.cups;R(c.x,c.y+c.h-4,c.w,4,'#8a5a3c');for(let i=0;i<4;i++){const cx=c.x+8+i*6;for(let j=0;j<3;j++){ctx.fillStyle='#3d9bd6';ctx.beginPath();ctx.moveTo(cx-5,c.y+c.h-10-j*9);ctx.lineTo(cx+5,c.y+c.h-10-j*9);ctx.lineTo(cx+3,c.y+c.h-4-j*9);ctx.lineTo(cx-3,c.y+c.h-4-j*9);ctx.fill();R(cx-5,c.y+c.h-10-j*9,10,1,'#1f5f8f')}}
 T('Cups',c.x+c.w/2,c.y-4,8,'#5a3a28','center');
 // trash
 const t=L.trash;R(t.x+2,t.y+4,t.w-4,t.h-4,'#7d8590');R(t.x,t.y,t.w,5,'#5c636c');R(t.x+6,t.y+9,2,14,'#6a717b');R(t.x+14,t.y+9,2,14,'#6a717b');T('Trash',t.x+t.w/2,t.y-5,8,'#5a3a28','center');
 // freezer
 const f=L.freezer,F=G.fz;R(f.x,f.y,f.w,f.h,'#b9c2cc');R(f.x,f.y,f.w,4,'#8d97a3');R(f.x+3,f.y+f.h-4,f.w-6,4,'#8d97a3');
 ctx.fillStyle='#e7eef4';ctx.beginPath();ctx.arc(f.x+27,f.y+28,15,0,7);ctx.fill();ctx.strokeStyle='#6f7984';ctx.lineWidth=2;ctx.stroke();
 if(F.st!=='idle'){ctx.fillStyle=FL[F.f].c;ctx.beginPath();ctx.arc(f.x+27,f.y+28,11,0,7);ctx.fill();if(F.st==='churn'){const a=G.t*6;R(f.x+27+Math.cos(a)*7-1,f.y+28+Math.sin(a)*7-1,3,3,'#fff')}}
 T('Batch freezer',f.x+f.w/2,f.y+f.h+5,8,'#5a3a28','center');
 if(F.st==='churn')bar(f.x+6,f.y+48,f.w-12,F.t/G.churn,'#ffd34d');
 if(F.st==='done'){const b=Math.round(Math.sin(G.t*8)*2);rr(f.x+f.w-12,f.y-6+b,14,14,3,'#ffd34d','#3b2a22');T('!',f.x+f.w-5,f.y+1+b,10,'#3b2a22','center',1)}
 if(F.st==='idle')T('tap',f.x+27,f.y+48,8,'#6f7984','center');
 // chillers
 L.chill.forEach((r,i)=>{const s=G.chill[i];if(i>=G.nChill){R(r.x,r.y,r.w,r.h,'#e9d3b8');rr(r.x+.5,r.y+.5,r.w-1,r.h-1,2,null,'#c9a27a');T('Chiller 2',r.x+r.w/2,r.y+24,8,'#a8855f','center');T('in the shop',r.x+r.w/2,r.y+34,8,'#a8855f','center');return}R(r.x,r.y,r.w,r.h,'#dfeef8');R(r.x,r.y,r.w,4,'#9cc3dc');R(r.x+4,r.y+8,r.w-8,34,'#2c4d66');
  if(s){const q=trayQ(s.t);R(r.x+9,r.y+22,r.w-18,12,'#a9b2ba');R(r.x+11,r.y+20,r.w-22,10,FL[s.f].c);
   if(q==='hard'){ctx.fillStyle='rgba(210,240,255,.75)';ctx.fillRect(r.x+9,r.y+18,r.w-18,16);T('*',r.x+r.w/2,r.y+14,10,'#fff','center',1)}
   if(q==='soft')bar(r.x+5,r.y+46,r.w-10,s.t/READY,'#ffd34d');
   else if(q==='ready'){bar(r.x+5,r.y+46,r.w-10,1-(s.t-READY)/(G.hard-READY),'#6bd46b');if(Math.sin(G.t*10)>0)rr(r.x-1,r.y-1,r.w+2,r.h+2,3,null,'#6bd46b')}
   else T('Too hard',r.x+r.w/2,r.y+50,8,'#2c6fa0','center',1)}
  else T('empty',r.x+r.w/2,r.y+26,8,'#8fb4cc','center');
  T('Chiller '+(i+1),r.x+r.w/2,r.y+r.h+5,8,'#5a3a28','center')});
}
function drawCounter(){
 // front floor + outside
 R(96,180,W-96+OX+1,90,'#eadccb');for(let x=96;x<W+80;x+=16)for(let y=180;y<270;y+=16)if(((x-96)/16+(y-180)/16)%2)R(x,y,16,16,'#dccab4');
 R(-OX-1,180,93+OX,90,'#a9aaa2');for(let x=-72;x<92;x+=18)R(x,180,1,90,'#979890');R(88,180,8,90,'#6b4a35');T('Outside',46,186,8,'#4a4a44','center');
 // window wall left
 R(-OX-1,138,97+OX,42,'#6b4a35');R(6,142,84,30,'#a9d6ea');R(46,142,3,30,'#6b4a35');
 // counter
 R(112,138,368+OX+1,42,'#8a5a3c');R(112,138,368+OX+1,6,'#a8714d');R(118,144,206,32,'#cfe9f2');R(118,144,206,3,'#ffffff');
 L.tubs.forEach((t,i)=>{if(i>=G.nf)return;const n=G.tubs[i];R(t.x,t.y+2,t.w,t.h-2,'#9aa4ad');R(t.x+2,t.y+4,t.w-4,t.h-6,'#5d666f');
  const fh=Math.round((t.h-6)*n/G.tubMax);if(n>0){R(t.x+2,t.y+t.h-2-fh,t.w-4,fh,FL[i].c);if(FL[i].sp)for(let k=0;k<(t.w>30?6:4);k++)R(t.x+5+k*5,t.y+t.h-3-((k*7)%Math.max(1,fh)),1,1,'#3b2a22')}
  else if(Math.sin(G.t*6)>0)T('empty',t.x+t.w/2,t.y+t.h/2+2,8,'#ff9aa8','center',1);
  R(t.x-(t.w>30?2:1),t.y+t.h+1,t.w+(t.w>30?4:2),8,'#fff6e8');T(t.w>30?FL[i].l:FL[i].a,t.x+t.w/2,t.y+t.h+5.5,7,'#3b2a22','center',1);if(n>0)T(String(n),t.x+t.w/2,t.y+9,8,FL[i].sp||i===4?'#3b2a22':'#fff','center',1)});
 if(G.C.top){jar(313,140,1.2);T('Sprinkles',313,113,7,'#5a3a28','center')}
 if(G.d>=1){const r=G.radio;radio(165,140,1.1,r.on>0,r.cd);T('Radio',165,113,7,'#5a3a28','center');if(r.on<=0&&r.cd>0)bar(153,143,24,1-r.cd/35,'#ffd34d')}
 if(G.C.aff){espm(240,140,1.1);T('Espresso',240,108,7,'#5a3a28','center')}
 // till
 R(340,128,24,12,'#3b2a22');R(342,124,20,6,'#5a4a50');R(344,125,6,2,'#8fe38f');
 // bin outside
 if(!G.C.bin)return;const b=L.bin,full=G.bin>=G.binMax;R(b.x,b.y+6,b.w,b.h-6,full?'#5b7a3a':'#3f6e4a');R(b.x-2,b.y+2,b.w+4,5,'#2f5237');
 R(b.x+4,b.y+b.h-6,b.w-8,3,'#2f5237');bar(b.x,b.y+b.h+2,b.w,G.bin/G.binMax,full?'#ff6a6a':'#ffd34d','#4a4a44');
 T('Bin '+G.bin+'/'+G.binMax,b.x+b.w/2,b.y-4,8,'#2a2a26','center',1);
 for(let i=0;i<G.litter;i++){const lx=b.x+b.w+4+(i*11)%40,ly=b.y+b.h-2+((i*7)%10);ctx.save();ctx.translate(lx,ly);ctx.rotate(1.3);cup(0,0,[]);ctx.restore()}
 if(full)for(let i=0;i<3;i++){const a=G.t*4+i*2;R(b.x+b.w/2+Math.cos(a)*10,b.y-12+Math.sin(a*1.3)*5,2,2,'#222')}
}
function drawAsst(){const N=G.N,x=Math.round(N.x),y=Math.round(N.y),mv=N.st==='toTub'||N.st==='toCust'||N.st==='home',d=N.st==='scoop'?4:0;person(x,y,'#fff6e8',N.dir,mv?N.w*14:0,'player','#e8b890');R(x-6,y-22,12,13,'#3f7fbf');if(N.st==='scoop'){R(x+8,y-14+d,2,9,'#c9ccd2')}if(N.f>=0){const hx=x+N.dir*9;R(hx-1,y-24,2,9,'#c9ccd2');scoop(hx,y-26,N.f,3)}T('Nico',x,y-48,7,'#3f5f8f','center')}
function drawPlayer(){const P=G.P,moving=P.act&&P.act.st==='walk';person(P.x,P.y,'#fff6e8',P.dir,moving?P.t*14:0,'player','#f1c6a0');
 R(P.x-6,P.y-22,12,13,'#d7263d');const h=P.hands,hx=P.x+P.dir*9,hy=P.y-20;
 if(h){if(h.t==='cup')holder(hx,hy+4,h.s,h.k,h.top,1,h.aff);else if(h.t==='spoon'){R(hx-1,hy-4,2,9,'#c9ccd2');scoop(hx,hy-6,h.f,3)}
  else{R(hx-9,hy-4,18,7,'#a9b2ba');R(hx-8,hy-6,16,5,FL[h.f].c);if(h.q==='hard'){ctx.fillStyle='rgba(210,240,255,.8)';ctx.fillRect(hx-9,hy-7,18,10)}T(h.q==='ready'?'ready':h.q==='soft'?'soft':'hard',hx,hy-12,7,h.q==='ready'?'#2f8a2f':'#2c6fa0','center',1)}}}
function drawCust(c){person(c.x,c.y,c.col,c.dir,c.st==='line'&&G.line.indexOf(c)>=0?c.bob*0:c.bob,c.kind);
 if(c.st==='line'||c.st==='sample'||c.st==='order'||c.st==='toSpot')for(let i=0;i<4;i++)heart(c.x-11+i*6,c.y-52,c.p>=i+.5);
 if((c.st==='line'||c.st==='sample'||c.st==='order')&&G.radio.on>0){const t=(NOW*.8+c.bob)%1;ctx.globalAlpha=1-t;note(c.x+(c.st==='line'?8:-16),c.y-(c.st==='line'?56:40)-t*12,'#d7263d');ctx.globalAlpha=1}
 if(c.st==='sample'){bubble(c.x,c.y-56,64,46);if(c.taste>0)T('mmm',c.x,c.y-80,12,'#3b2a22','center',1);else{R(c.x-22,c.y-84,2,15,'#9aa0a8');scoop(c.x-21,c.y-86,c.sf,8);T('taste',c.x+9,c.y-85,11,'#3b2a22','center',1)}
  for(let i=0;i<c.sl;i++)R(c.x-2.5-(c.sl-1)*4+i*8,c.y-68,5,5,'#d7263d')}
 if(c.st==='order'){const bw=c.aff?66:56;bubble(c.x,c.y-56,bw,58);if(c.aff){holder(c.x-11,c.y-62,c.order,c.cont,c.top,2,1);T('+',c.x+9,c.y-74,11,'#3b2a22','center',1);mug(c.x+21,c.y-66,2);T('affogato',c.x,c.y-108,8,'#7a4429','center',1)}else holder(c.x,c.y-62,c.order,c.cont,c.top,2);if(c.extra&&c.extra.length){rr(c.x+bw/2-10,c.y-121,20,14,3,'#d7263d','#fff');T('+'+c.extra.length,c.x+bw/2,c.y-113.5,10,'#fff','center')}}
 if(c.st==='leave'&&c.cup)cup(c.x+6,c.y-14,[]);else if(c.st==='leave'&&c.ate==='cone'&&c.leg===0)cone(c.x+6,c.y-14,[]);
 if(c.say&&c.sayT>0)speech(c.x,c.y-62,c.say)}
function drawBadges(){const all=[];if(G.P.act)all.push(G.P.act.a);all.push(...G.q);const seen={};
 all.forEach((a,i)=>{const k=a.k+(a.i??a.x??'');if(a.k==='walk'){R(a.x-4,117,8,2,'#d7263d');R(a.x-1,114,2,8,'#d7263d')}const n=seen[k]=(seen[k]||0)+1;let x,y;
  if(a.k==='spot'){x=L.spots[a.i].cx+12;y=196}else{const r=pt(a);x=r.x+r.w-2;y=r.y+2}
  x+= (n-1)*9;ctx.fillStyle='#d7263d';ctx.beginPath();ctx.arc(x,y,5.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();T(String(i+1),x,y+.5,8,'#fff','center',1)})}
function drawHUD(){R(-OX-1,0,VW+2,24,'#2a1a2e');
 T('Day '+(G.d+1),6,7,10,'#fdeee0','left',1);T((G.phase==='prep'?'Prep ':G.phase==='closing'?'Closing ':'Open ')+clk(G.clock),6,18,9,'#cbb9c9','left');
 const c=G.coins,g=G.goal,e=G.expert,mx=e*1.25,bx=136,bw=250,col=c>=e?'#ff8fc0':c>=g?'#8fe38f':'#ffe27a';
 T('$'+c,bx-6,8,13,col,'right',1);
 R(bx,4,bw,8,'#4a3a50');R(bx,4,Math.min(1,c/mx)*bw,8,col);R(bx,4,bw,1,'rgba(255,255,255,.18)');
 [[g,'★',1],[e,'★★',2]].forEach(([v,lab,n])=>{const x=Math.round(bx+bw*v/mx),on=c>=v,pop=on&&G.starT>0&&G.starN===n?1+Math.sin(G.starT*10)*.25:1;
  R(x-.5,2,1.5,12,on?'#fff':'#b9a7c0');ctx.fillStyle=on?'#ffd34d':'#3a2a44';ctx.beginPath();ctx.arc(x,8,6.5*pop,0,7);ctx.fill();ctx.strokeStyle=on?'#fff':'#8a7a92';ctx.lineWidth=1;ctx.stroke();
  T(n>1?'2':'1',x,8.5,8,on?'#3b2a22':'#b9a7c0','center');T(lab+' $'+v,x,19,8,on?'#ffd34d':'#cbb9c9','center')});
 if(c>e)T('+$'+(c-e),bx+bw-2,19,8,'#ff8fc0','right');
 T('Angry '+G.angry,398,8,9,'#ff9aa8','left');
 rr(451,2,25,20,4,'#4a3a50');R(457,5,5,14,'#fdeee0');R(465,5,5,14,'#fdeee0')}
function ub(){return OX>=46?{x:W+OX-44,y:200,w:40,h:40}:{x:436,y:228,w:40,h:38}}
function canUndo(){return G.q.length>0||(G.P.act&&G.P.act.st==='walk')}
function undo(){const P=G.P;if(G.q.length){G.q.pop();fx(P.x,P.y-44,'Undone','#fdeee0',.7)}else if(P.act&&P.act.st==='walk'){P.act=null;P.path=[];fx(P.x,P.y-44,'Undone','#fdeee0',.7)}}
function drawUndo(){const b=ub(),on=canUndo();rr(b.x,b.y,b.w,b.h,6,on?'#2a1a2e':'rgba(42,26,46,.45)',on?'#ffe27a':null);
 ctx.strokeStyle=on?'#ffe27a':'#8a7a90';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x+b.w/2+2,b.y+15,7,Math.PI*1.1,Math.PI*.55,false);ctx.stroke();
 ctx.fillStyle=on?'#ffe27a':'#8a7a90';ctx.beginPath();ctx.moveTo(b.x+b.w/2-9,b.y+8);ctx.lineTo(b.x+b.w/2-2,b.y+12);ctx.lineTo(b.x+b.w/2-9,b.y+16);ctx.fill();
 T('Undo',b.x+b.w/2,b.y+b.h-8,8,on?'#fdeee0':'#8a7a90','center',1)}
function drawPicker(){rr(232,86,242,46,4,'#2a1a2e','#ffe27a');T('Pick a flavour to churn',240,93,8,'#fdeee0');
 const pw=236/G.nf;FL.slice(0,G.nf).forEach((f,i)=>{const x=236+i*pw,y=99;rr(x,y,pw-4,29,3,'#4a3a50');if(G.nf>4){scoop(x+pw/2-2,y+9,i,5);T(f.a,x+pw/2-2,y+22,8,'#fdeee0','center',1)}else{scoop(x+8,y+14,i,5);T(f.l,x+35,y+14.5,7,'#fdeee0','center',1)}})}
function overlay(lines,btn,btn2){ctx.fillStyle='rgba(29,22,38,.88)';ctx.fillRect(-OX-1,0,VW+2,H);rr(40,22,400,226,6,'#fff6e8','#3b2a22');
 let y=38;lines.forEach(l=>{if(l.demo){drawDemo(l.demo)}else if(l.mode){y=188;['relaxed','normal'].forEach((m,i)=>{const x=150+i*94;rr(x,y-6,86,18,4,MODE===m?'#3b2a22':'#fff6e8','#3b2a22');T(MODES[m].n,x+43,y+3,9,MODE===m?'#fff6e8':'#3b2a22','center',1)});y+=20}else if(l.rows){[0,1,2,3].forEach(c=>{const ry=79+c*20,un=SAVE.day>=c*5;T('Chapter '+(c+1),56,ry,10,'#2a1a14');[0,1,2,3,4].forEach(i=>{const d=c*5+i,ok=SAVE.day>=d,st=SAVE.stars[d];rr(120+i*45,ry-8,41,16,3,ok?'#fffaf2':'#f3e8d8',ok?'#c9a27a':'#e2d5c3');T(st?(st>1?'★★':'★☆'):ok?'day '+(d+1):'--',140.5+i*45,ry+.5,st?10:8,ok?'#2a1a14':'#b9a797','center')});rr(352,ry-8,72,16,4,un?'#d7263d':'#efe3d3');T(un?'Play':'Locked',388,ry+.5,9,un?'#fff':'#9a8a80','center')});y=150}else if(l.lab){T(l.lab,240,171,9,'#6d5a52','center')}else if(l.h){T(l.h,240,y,14,'#d7263d','center',1);y+=18}else{wrap(l,368,10).forEach(s=>{T(s,56,y,10,'#2a1a14');y+=13});y+=4}});
 if(btn2){rr(112,212,120,26,5,'#d7263d');T(btn,172,225,11,'#fff','center',1);rr(248,212,120,26,5,'#fff6e8','#3b2a22');T(btn2,308,225,11,'#3b2a22','center',1)}else{rr(180,212,120,26,5,'#d7263d');T(btn,240,225,11,'#fff','center',1)}}
function sides(){const e=OX+1;if(e<=1)return;[[-e,e],[W,e]].forEach(([x,w],k)=>{R(x,16,w,72,WALL[Math.floor(G.d/5)][0]);R(x,88,w,4,'#c79a6e');R(x,92,w,46,'#c99f74');R(x,138,w,42,k?'#8a5a3c':'#6b4a35');if(k)R(x,138,w,6,'#a8714d');R(x,180,w,90,k?'#eadccb':'#a9aaa2')})}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#1d1626';ctx.fillRect(0,0,cv.width,cv.height);ctx.setTransform(S,0,0,S,OX*S,0);ctx.imageSmoothingEnabled=false;sides();
 drawBack();if(G.C.asst)drawAsst();if(G.P.y<160)drawPlayer();drawCounter();if(G.C.heat)sun(26,156,6);
 [...G.cust].sort((a,b)=>a.y-b.y).forEach(drawCust);if(G.P.y>=160)drawPlayer();
 drawBadges();G.fx.forEach(f=>{ctx.globalAlpha=Math.min(1,f.t/f.m*2);T(f.s,f.x,f.y,8,'#2a1a14','center',1);T(f.s,f.x-1,f.y-1,8,f.c,'center',1);ctx.globalAlpha=1});
 if(G.C.heat){ctx.fillStyle='rgba(255,130,30,.07)';ctx.fillRect(-OX-1,16,VW+2,H)}
 if(G.picker)drawPicker();drawHUD();
 if(G.banner){rr(120,118,240,30,5,'#2a1a2e','#ffe27a');T(G.banner.s,240,133,10,'#ffe27a','center',1)}
 if(SCENE==='menu'){const L2=[{h:'Gelateria'}];
  if(SAVE){L2.push('Next up: day '+(Math.min(LAST,SAVE.cur)+1)+'. Bank: $'+SAVE.bank+'.'+(SAVE.done?' Story complete.':'')+' Tap a day to replay it.',{rows:1});if(confirmNew)L2.push('Tap "Erase save?" again to start over from day 1.')}
  else L2.push('No saved game yet. Four chapters, twenty days, an upgrade shop and some odd customers.');
  L2.push({lab:'Difficulty. You can change it here between days.'},{mode:1});
  if(SAVE)overlay(L2,'Continue',confirmNew?'Erase save?':'New game');else overlay(L2,'New game');T(VER,434,240,7,'#b9a797','right')}
 else if(SCENE==='pages')overlay(PAGES[PG],PG<PAGES.length-1?'Next':'Continue');
 else if(SCENE==='shop')drawShop();
 else if(SCENE==='results'){const st=G.coins>=G.expert?'Two stars!':G.pass?'Goal reached. One star.':'Goal missed.';
  const lines=[{h:'Day '+(G.d+1)+(G.pass?' complete':' failed')},'Earned $'+G.coins+' (goal $'+G.goal+', two stars $'+G.expert+'). '+st,'Served '+G.served+'. Left angry '+G.angry+'. Walked past a full queue '+G.walked+'.'];
  if(G.alienGood&&!G.alienBad)lines.push(G.C.aff?'Review left on the counter, in ruled handwriting: "WARM AND COLD AT ONCE. WE ARE EXPERIENCING A FEELING." ★★★★★':'Review left on the counter, in ruled handwriting: "COLD. ADEQUATELY COLD. WE WILL RETURN." ★★★★☆');
  else if(G.alienBad)lines.push('Review left on the counter: "INSUFFICIENTLY COLD. REPORT FILED." ★☆☆☆☆');
  else lines.push(G.angry?'Review online: "Waited ages. Nice when it came." ★★★☆☆':'Review online: "Lovely, and the queue moved fast." ★★★★★');
  if(G.pass)lines.push('$'+G.coins+' added to the bank. Bank: $'+SAVE.bank+'.');else lines.push('Somewhere above Earth, something very warm takes disappointed notes. Nothing is banked.',{lab:'Difficulty for the retry'},{mode:1});
  overlay(lines,G.pass?'Continue':'Retry day','Main menu')}
 else if(G.paused)overlay([{h:'Paused'},'Main menu abandons this day. Your saved progress and bank are kept, and you can change difficulty there.'],'Resume','Main menu');
}
function shopItem(i){return{x:70+(i%2)*175,y:50+Math.floor(i/2)*39,w:165,h:36}}
function drawShop(){ctx.fillStyle='rgba(29,22,38,.88)';ctx.fillRect(-OX-1,0,VW+2,H);rr(60,16,360,238,6,'#fff6e8','#3b2a22');
 T('Upgrade shop',76,33,14,'#d7263d','left',1);T('Bank: $'+SAVE.bank,404,33,11,'#2a1a14','right',1);
 UPS.forEach((u,i)=>{if(G.d<(u.from||0))return;const b=shopItem(i),l=SAVE.up[u.k]|0,max=l>=u.lv.length,nx=u.lv[Math.min(l,u.lv.length-1)],can=!max&&SAVE.bank>=nx[0];
  rr(b.x,b.y,b.w,b.h,4,max?'#dfeccb':can?'#ffffff':'#efe3d3','#3b2a22');T(u.n+(u.lv.length>1?' '+ROM[Math.min(l+1,u.lv.length)]:''),b.x+8,b.y+11,10,'#2a1a14','left',1);T(nx[1],b.x+8,b.y+25,9,'#6d5a52');
  T(max?'Owned':'$'+nx[0],b.x+157,b.y+11,10,max?'#2f8a2f':can?'#d7263d':'#9a8a80','right',1)});
 rr(170,212,140,26,5,'#d7263d');T('Start day '+(G.d+1),240,225,11,'#fff','center',1)}

/* ---------- input ---------- */
const inR=(x,y,r,p)=>x>=r.x-p&&x<=r.x+r.w+p&&y>=r.y-p&&y<=r.y+r.h+p;
function targetAt(x,y){
 if(inR(x,y,L.cups,4))return{k:'cups'};if(G.C.cone&&inR(x,y,L.cones,4))return{k:'cones'};if(G.C.top&&inR(x,y,L.top,3))return{k:'top'};if(G.C.aff&&inR(x,y,L.esp,3))return{k:'esp'};if(G.d>=1&&inR(x,y,L.radio,3))return{k:'radio'};if(inR(x,y,L.trash,4))return{k:'trash'};if(inR(x,y,L.freezer,4))return{k:'freezer'};
 for(let i=0;i<G.nChill;i++)if(inR(x,y,L.chill[i],3))return{k:'chill',i};
 for(let i=0;i<G.nf;i++)if(inR(x,y,{x:L.tubs[i].x,y:L.tubs[i].y,w:L.tubs[i].w,h:L.tubs[i].h+8},3))return{k:'tub',i};
 for(let i=0;i<2;i++){const s=L.spots[i];if(x>s.cx-26&&x<s.cx+26&&y>146&&y<250)return{k:'spot',i}}
 if(G.C.bin&&inR(x,y,L.bin,8))return{k:'bin'};return null}
function tap(x,y){
 const btn=y>=208&&y<=242;
 if(SCENE==='menu'){
  if(y>=180&&y<=202){const m=x>=150&&x<=236?'relaxed':x>=244&&x<=330?'normal':null;if(m){MODE=m;if(SAVE){SAVE.mode=m;store()}mkDay(SAVE?Math.min(LAST,SAVE.cur):0)}return}
  if(SAVE)for(let d=0;d<=Math.min(LAST,SAVE.day);d++){const ry=79+Math.floor(d/5)*20,x0=120+(d%5)*45;if(x>=x0-1&&x<=x0+42&&y>=ry-10&&y<=ry+10){confirmNew=false;SAVE.cur=d;SAVE.one=d<SAVE.day||SAVE.done;store();if(d===0)begin(0);else{mkDay(d);SCENE='shop'}return}}
  if(SAVE)for(let c=0;c<4;c++){const ry=79+c*20;if(x>=346&&x<=430&&y>=ry-10&&y<=ry+10&&SAVE.day>=c*5){confirmNew=false;SAVE.cur=c*5;SAVE.one=false;store();if(c===0)begin(0);else{mkDay(c*5);SCENE='shop'}return}}
  if(!btn)return;
  if(SAVE){if(x>=108&&x<240){confirmNew=false;SAVE.one=false;const d=Math.min(LAST,SAVE.cur);if(d>0){mkDay(d);SCENE='shop'}else begin(0)}
   else if(x>=240&&x<=372){if(confirmNew){confirmNew=false;fresh();begin(0)}else confirmNew=true}}
  else if(x>=176&&x<=304){fresh();begin(0)}
  return}
 if(SCENE==='pages'){if(btn){PG++;DEMO0=NOW;if(PG>=PAGES.length){PG=PAGES.length-1;AFTER()}}return}
 if(SCENE==='shop'){if(btn&&x>=166&&x<=314){begin(G.d);return}
  UPS.forEach((u,i)=>{if(G.d<(u.from||0))return;const b=shopItem(i),l=SAVE.up[u.k]|0;if(inR(x,y,b,0)&&l<u.lv.length&&SAVE.bank>=u.lv[l][0]){SAVE.bank-=u.lv[l][0];SAVE.up[u.k]=l+1;store();mkDay(G.d)}});return}
 if(SCENE==='results'){if(!G.pass&&y>=180&&y<=202){const m=x>=150&&x<=236?'relaxed':x>=244&&x<=330?'normal':null;if(m){MODE=m;SAVE.mode=m;store()}return}
  if(!btn)return;if(x>=240){SCENE='menu';mkDay(Math.min(LAST,SAVE.cur));return}
  if(!G.pass){mkDay(G.d);SCENE='day';return}
  if(G.one){SCENE='menu';mkDay(Math.min(LAST,SAVE.cur));return}
  if(G.d%5===4){const d=G.d;PAGES=[ENDING,ENDING2,ENDING3,ENDING4][(d-4)/5];PG=0;AFTER=d>=LAST?()=>{SCENE='menu';mkDay(LAST)}:()=>{mkDay(d+1);SCENE='shop'};SCENE='pages'}else{mkDay(G.d+1);SCENE='shop'}return}
 if(G.paused){if(btn&&x>=240){SCENE='menu';mkDay(Math.min(LAST,SAVE.cur));return}G.paused=false;return}
 if(y<28&&x>440){G.paused=true;return}
 if(G.picker){G.picker=false;for(let i=0;i<G.nf;i++){const pw=236/G.nf,bx=236+i*pw;if(x>=bx&&x<=bx+pw-4&&y>=97&&y<=130){G.q.push({k:'freezer',f:i});return}}if(x>=232&&x<=474&&y>=86&&y<=132)return}
 const t=targetAt(x,y);
 if(t){if(t.k==='freezer'&&G.fz.st==='idle'&&!G.q.some(a=>a.k==='freezer'&&a.f!=null)&&!(G.P.act&&G.P.act.a.k==='freezer'&&G.P.act.a.f!=null)){G.picker=true;return}
  if(G.q.length>=QMAX){fail('Queue full');return}G.q.push(t);return}
 const P=G.P;if(Math.abs(x-P.x)<12&&y>P.y-44&&y<P.y+4){G.q=[];if(P.act&&P.act.st==='walk'){P.act=null;P.path=[]}fx(P.x,P.y-44,'Cancelled','#fdeee0');return}
 if(y>=86&&y<=140&&x>=6&&x<=474){if(G.q.length>=QMAX){fail('Queue full');return}G.q.push({k:'walk',x:Math.max(16,Math.min(464,Math.round(x)))})}
}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();tap((e.clientX-r.left)/r.width*VW-OX,(e.clientY-r.top)/r.height*H)});
['touchstart','touchmove','touchend','gesturestart','gesturechange','dblclick','wheel'].forEach(t=>document.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
const unscroll=()=>{if(window.scrollX||window.scrollY)window.scrollTo(0,0);const d=document.scrollingElement;if(d&&(d.scrollTop||d.scrollLeft)){d.scrollTop=0;d.scrollLeft=0}if(document.body.scrollTop)document.body.scrollTop=0};
addEventListener('scroll',unscroll,true);if(window.visualViewport){visualViewport.addEventListener('scroll',unscroll);visualViewport.addEventListener('resize',()=>{unscroll();resize()})}setInterval(unscroll,500);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SCENE==='day')G.paused=true});

let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;NOW=now/1000;
 if(SCENE==='day'&&!G.paused&&innerWidth>=innerHeight)update(dt);
 try{draw()}catch(err){console.error(err)}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.__S=()=>({scene:SCENE,save:SAVE,pg:PG,n:PAGES.length});
}
