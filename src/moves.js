// ---- Styles, schools and technique data ----------------------
const mk=(set,shot,spr,top,bot,str,gas)=>({set,shot,spr,top,bot,str,gas});
const pl=(attack,setup,pace,choice,top,lead,x={})=>({attack,setup,pace,choice,top,lead,...x});
// Styles: how someone wrestles, plus a body type. Invented for the simulator.
const ROSTER={
 rookie:{name:'All-around',blurb:'Even across the board. Set the sliders to match a real athlete.',s:mk(50,50,50,50,50,50,50),plan:pl('legs',60,55,'bottom','turn','attack'),h:1,b:1,skin:'#d9a273',hair:'short',hairC:'#2a1a12'},
 dropwire:{name:'Leg attacker',blurb:'Quick level change. Shoots early and often.',s:mk(56,66,50,42,52,42,54),plan:pl('legs',55,72,'neutral','release','attack'),h:.98,b:.93,skin:'#8a5636',hair:'spikes',hairC:'#1d120d'},
 keel:{name:'Power and top',blurb:'Slow feet, heavy hips, miserable to be underneath.',s:mk(50,42,52,64,42,70,42),plan:pl('ties',55,42,'top','turn','protect',{throws:.6}),h:1.02,b:1.18,skin:'#e3b08c',hair:'flat',hairC:'#8a3d22'},
 hairpin:{name:'Scrambler',blurb:'Never stays in one position. Hard to hold down.',s:mk(46,50,48,46,68,44,60),plan:pl('legs',35,70,'bottom','ride','attack',{switch:2}),h:.95,b:.9,skin:'#f0c4a0',hair:'pony',hairC:'#5a3218'},
 loom:{name:'Cradles and leverage',blurb:'Long arms and legs. Ties people in knots from the top.',s:mk(54,46,46,68,50,44,52),plan:pl('ties',60,48,'top','turn','attack'),h:1.06,b:.88,skin:'#6b4226',hair:'bun',hairC:'#160d0a'},
 metronome:{name:'High pace',blurb:'Same tempo in minute six as minute one. Chains one attack into the next.',s:mk(56,54,50,48,52,46,72),plan:pl('legs',72,82,'bottom','turn','attack'),h:1,b:.96,skin:'#c98d62',hair:'flat',hairC:'#1c1c22'},
 tidewall:{name:'Counter wrestler',blurb:'Waits for your shot, then makes you pay for it.',s:mk(48,42,70,54,50,56,50),plan:pl('counter',70,38,'bottom','ride','protect'),h:1.01,b:1.06,skin:'#b97a52',hair:'short',hairC:'#241610'}
};
// Schools: colors from public listings, singlet designs are a best guess. mark is plain lettering, not a logo.
const SCHOOLS={
 analy:{name:'AHS Tigers',mascot:'',one:'Tiger',suit:'#1f45c4',trim:'#ffffff',side:'#d4202f',mark:'AHS',stripes:1},
 petaluma:{name:'Petaluma',mascot:'Trojans',suit:'#5b2a96',trim:'#ffffff',side:'#ffffff',mark:'PHS'},
 casa:{name:'Casa Grande',mascot:'Gauchos',suit:'#0b7a41',trim:'#ffc42e',side:'#ffc42e',mark:'CG'},
 windsor:{name:'Windsor',mascot:'Jaguars',suit:'#26262b',trim:'#e6b325',side:'#e6b325',mark:'WHS'},
 healdsburg:{name:'Healdsburg',mascot:'Greyhounds',suit:'#a81c34',trim:'#18181c',side:'#18181c',mark:'HHS'},
 piner:{name:'Piner',mascot:'Prospectors',suit:'#6e1a34',trim:'#f0bd3a',side:'#ffffff',mark:'PINER'},
 ukiah:{name:'Ukiah',mascot:'Wildcats',suit:'#4b2184',trim:'#f3bf2f',side:'#f3bf2f',mark:'UHS'},
 santarosa:{name:'Santa Rosa',mascot:'Panthers',suit:'#f26a1b',trim:'#18181c',side:'#18181c',mark:'SRHS'},
 montgomery:{name:'Montgomery',mascot:'Vikings',suit:'#cf1f2e',trim:'#ffffff',side:'#9aa1ab',mark:'MHS'},
 carrillo:{name:'Maria Carrillo',mascot:'Pumas',suit:'#17492f',trim:'#cdb968',side:'#18181c',mark:'MCHS'},
 newman:{name:'Cardinal Newman',mascot:'Cardinals',suit:'#b5122f',trim:'#f7c440',side:'#f7c440',mark:'CN'}
};
// The friend in a challenge: the home school's singlet in white. Kept out of the school lists. home2nd() fills it in.
Object.defineProperty(SCHOOLS,'away',{value:{}});
const home2nd=k=>{const h=SCHOOLS[k];Object.assign(SCHOOLS.away,{...h,stripes:h.stripes,suit:'#f4f6fb',trim:h.suit,side:h.side==='#ffffff'?h.suit:h.side})};home2nd('analy');
// Lab sequences: [pose, seconds, caption]
const FX={
 sprawl:[['dl1',.7,'The shot goes in, but there is no surprise and no drive behind it.'],['sp1',.7,'Defender throws the hips back. All that weight lands on the shooter\'s shoulders.'],['fh',.8,'Now the shooter is stuck in a front headlock.'],['gb',.7,'Defender circles to the side.'],['top~',.9,'Go-behind. The shot just cost 3 points.']],
 headDown:[['dl1',.7,'Head drops and the back rounds. Eyes are on the mat.'],['fh',.8,'With the head down, the hips cannot drive. Defender snaps it to the mat.'],['gb',.7,'Defender spins behind.'],['top~',.9,'Takedown the wrong way: minus 3.']],
 reset:[['neutral',.9,'They square up and pull free. Nobody scores, but the attacker spent energy.']]
};
const M=[
{id:'double',g:'On your feet',pts:'3 points',a:'dropwire',b:'tidewall',one:'Get under their hips, then run through them.',
 ok:[['neutral',.5,'Both wrestlers are in stance, with their weight between their feet.'],['fake',.6,'Fake low. They reach down and their hips slide back.'],['tie',.5,'They stand back up to recover. That is the opening.'],['dl1',.5,'Change levels first, then step deep between their feet. Head up, on the outside.'],['dl2',.5,'Trail leg comes up. Chest on the hips, hands behind both knees.'],['dl3',.5,'Drive to the corner. Their weight is now past their feet, so they have to fall.'],['dl4',.7,'Follow them down and stay chest to chest.'],['sl4',.6,'They turn to a hip. You keep your weight on them.'],['top',.8,'Control behind the hips. Takedown, 3 points.']],
 keys:[['Set it up first','A fake makes them react, so their hips are moving when you shoot.','They see it coming and their hips are already back.',1.05,'sprawl'],['Keep your head up','Head up keeps your back straight, so your legs can push.','Your back rounds, your hips stop, and they snap you down.',.9,'headDown'],['Keep driving your feet','Most doubles finish on the third and fourth step.','You stall on your knees and they have time to sprawl.',.7,'sprawl']],
 drill:'10 penetration steps down the mat, then 3 × 5 doubles on a partner who gives a slow sprawl. Finish every one.',legal:'If you lift them, you own a safe return to the mat. Slamming is a penalty.'},
{id:'single',g:'On your feet',pts:'3 points',a:'metronome',b:'hairpin',one:'Capture one leg, stand up with it, make them hop.',
 ok:[['tie',.6,'Tie up and push. Their lead foot steps heavy.'],['sl1',.6,'Shoot to that leg. Your head goes inside, tight to the ribs.'],['sl2',.8,'Stand up with it. They have one foot left, so their base is the size of a shoe.'],['sl3',.7,'Run the pipe: step back in a circle with chest pressure down on the thigh.'],['sl4',.6,'Nothing under that hip, so it drops to the mat.'],['top',.8,'Cover the hips. Takedown, 3 points.']],
 keys:[['Attack the heavy foot','A foot with weight on it cannot move away.','The light foot slides back and you grab air.',.8,'sprawl'],['Head inside and up','Your head is a third arm. It keeps their hips from squaring to you.','Head outside and low: they lean on it and you fold.',.8,'headDown'],['Get to your feet with the leg','On your feet you can turn the corner. On your knees you are stuck.','You hang on from your knees and the exchange stalls.',.6,'reset']],
 drill:'Start already holding the leg. 30 seconds to finish, partner defends at 70%. 6 rounds, switching sides.',legal:'Bring the leg down under control. No twisting the knee against the joint.'},
{id:'snap',g:'On your feet',pts:'3 points',a:'keel',b:'dropwire',one:'Pull the head down when they push into you.',
 ok:[['tie',.7,'Collar tie. Push in, and wait for them to push back.'],['sn',.5,'They push. Step back and pull the head toward the mat.'],['fh~',.7,'Weight is past their toes, so their hands must catch the mat.'],['gb~',.6,'Keep chest pressure on and circle toward the hip.'],['top',.8,'Spin behind. Takedown, 3 points.']],
 keys:[['Make them push first','You add your pull to their push. Two forces, same direction.','They are sitting back, so you are pulling against their whole weight.',.8,'reset'],['Move your feet as you snap','Stepping back makes the space they fall into.','Your own hips are in the way and they stay on their feet.',.6,'reset'],['Circle right away','The go-behind is open for about a second.','They recover to their knees, look up and stand.',.5,'reset']],
 drill:'Partner pushes in on a collar tie. Snap and spin behind, 3 × 8 each side. Count one second from snap to hips.',legal:'Pull, do not slap or strike. In a front headlock you need an arm in with the head.'},
{id:'fireman',g:'On your feet',pts:'3 points, and often near fall',a:'dropwire',b:'metronome',one:'Slide under the arm, load them on your shoulders, tip them over.',
 ok:[['tie',.6,'Tie up. You need one of their arms.'],['fc1',.7,'Grip behind the elbow and pin that arm to your chest.'],['fc2',.8,'Drop to your knees under them. Head under the armpit, free arm between the legs.'],['fc3',.8,'Hips under your shoulders, back straight. Their weight is now on you, not on their feet.'],['fc4',.5,'Pull the arm down and lift the thigh. They tip over your shoulder.'],['fc5',.9,'Chest on chest. Takedown, 3 points, and maybe near fall too.']],
 keys:[['Keep the arm','The arm is the handle that tips them over.','They pull the elbow free and square up. There is nothing to load.',.8,'reset'],['Drop your knees under your hips','Being right underneath lets your legs and hips carry the weight.','You reach from too far away, so they sprawl and you hold them up with your arms.',.9,'sprawl'],['Head up, back straight','Looking up keeps your shoulders under their weight and protects your neck.','Your head drops and they push you flat.',.8,'headDown']],
 drill:'Drop under and load, no finish, 10 each side. Then slow finishes on a crash mat, 3 × 5 each side, with a partner who lets you.',legal:'Tip them to the mat under control and go down with them. Dropping or slamming them is a penalty. Learn it with a coach watching.'},
{id:'drag',g:'On your feet',pts:'3 points',a:'hairpin',b:'keel',one:'Move their arm across and walk past it.',
 ok:[['tie',.6,'They reach. That arm is a handle.'],['ad1',.6,'One hand on the wrist, the other cupped behind the triceps.'],['ad2',.6,'Pull the arm across and step your hip past theirs.'],['su2',.8,'You are behind them. They are facing the wrong way.'],['mr',.6,'Return them to the mat under control.'],['flat',.5,'Weight forward on the back.'],['top',.7,'Takedown, 3 points.']],
 keys:[['Take the arm they give you','A reaching arm is already moving the way you want.','The elbow is tight to the ribs and will not move.',.8,'reset'],['Step past, do not just pull','You are moving yourself around them, not them around you.','They square up and you are back where you started.',.7,'reset'],['Lock around the waist','Hips decide who has control.','They feel the space, hit the hip and face you again.',.5,'reset']],
 drill:'Drag and step to the back, no finish, 20 reps each side. Then add the finish for 10.',legal:'From standing you may lock your hands. Lower them to the mat, do not throw them down.'},
{id:'throw',g:'On your feet',pts:'3 + near fall',a:'keel',b:'loom',one:'Big points, big risk. Know what a miss costs.',
 ok:[['tie',.6,'They are upright and pushing into you.'],['hl1',.6,'One arm around the head, the other pinching their arm. Step in close.'],['hl2',.6,'Turn your hips in below theirs. You are now the edge they fall over.'],['hl3',.45,'Pull and look away. Their center is over your back.'],['hl35',.35,'Around they go. Hold the arm to guide the landing.'],['hl4',.9,'Chest on chest. Takedown plus near fall, or a pin.']],
 bad:[['tie',.6,'Tie-up.'],['hl1',.6,'You reach for the head.'],['hl2',.6,'Your hips are too high and there is space behind you.'],['su2~',.8,'They step around and lock your waist. You turned your back for them.'],['mr~',.6,'Down you go.'],['top~',.9,'Minus 3, and you are on the bottom.']],
 keys:[['Hips lower than theirs','They need something to tip over.','Hips high: you are giving them your back.',1,'bad'],['No space, chest to chest','Space lets them step around.','They step around behind you.',.8,'bad'],['Only when they push','Their push does most of the lifting.','They sit back and you fall underneath.',.7,'bad']],
 drill:'Hip-in steps with no throw, 20 reps. Throw only with a coach watching and a crash mat.',legal:'The arm must be in with the head. Head alone is illegal. No slams.'},
{id:'sprawl',g:'On your feet',pts:'3 points on a counter',a:'tidewall',b:'metronome',one:'Their shot is your best chance to score.',swap:1,eng:null,
 ok:[['neutral',.5,'Stay low. If your head is lower than theirs, half the defense is done.'],['dl1',.5,'They shoot. Your hands and forearms meet them first.'],['sp1',.6,'Legs back, hips down. Your weight is on their shoulders, not your knees.'],['fh',.7,'Front headlock. They are holding up both of you.'],['gb',.6,'Circle to the side their head is not on.'],['top~',.8,'Go behind. Takedown for the defender, 3 points.']],
 bad:[['neutral',.5,'Standing tall in stance.'],['dl1',.5,'They get under you.'],['dl2',.5,'Your hips are still over your feet, so there is something to tackle.'],['dl3',.5,'Balance goes past your heels.'],['dl4',.8,'Takedown for them.']],
 keys:[['Hips back and down first','They are chasing your hips. Take them away.','Hands reach down while the hips stay put, and they run through you.',1.1,'bad'],['Stay low in your stance','Less distance to drop means a faster sprawl.','You start tall, so they win the race to your legs.',.8,'bad'],['Score off it','A sprawl alone only stops them. A go-behind is a 3-point swing.','You let them back up to try again.',.5,'reset']],
 drill:'Coach claps, everyone sprawls: 5 × 20 seconds. Then live shots, where the defender must go behind.',legal:'In the front headlock, include an arm with the head.'},
{id:'standup',g:'From the bottom',pts:'1 point',a:'dropwire',b:'loom',one:'Hands first, then feet, then cut the corner.',swap:1,
 ok:[['top',.6,'Referee\'s position. The whistle blows.'],['su1',.6,'Inside foot up, back pressure into them. Elbows tight.'],['su2',.8,'On your feet, with your hands on their hands. Hips away from theirs.'],['su3',.6,'Peel the grip and turn to face.'],['neutral',.8,'Face to face. Escape, 1 point.']],
 bad:[['top',.6,'Referee\'s position.'],['su1',.6,'Up you come, but their hands are still locked.'],['mr',.7,'They still own your hips, so they lift and return you.'],['flat',.9,'Flat on your belly with less energy.']],
 keys:[['Control the hands','They cannot hold you without a grip.','You stand up still wearing them.',1,'bad'],['Lean back into them','Pressure back keeps them from chasing your ankles.','Weight forward: one push and you are on your face.',.8,'bad'],['Move on the whistle','The first second is when their grip is weakest.','They settle their weight before you move.',.6,'bad']],
 drill:'Whistle starts: 10 stand-ups in 2 minutes, partner at 50%, then 75%, then live.',legal:'Peel the whole hand. Pulling back only some of the fingers is illegal.'},
{id:'sitout',g:'From the bottom',pts:'1 point',a:'metronome',b:'keel',one:'Get your hips away, then turn faster than they follow.',swap:1,
 ok:[['top',.6,'They are driving forward on you.'],['so1',.6,'Sit through. Feet out front, chest up, holding a wrist.'],['so2',.6,'Drop the shoulder and turn in hard.'],['neutral',.8,'You are facing them. Escape, 1 point.']],
 bad:[['top',.6,'Referee\'s position.'],['so1',.7,'You sit, then you wait.'],['sob',1,'They pull your shoulders back. Now you are giving up near fall.']],
 keys:[['Turn the moment you sit','Sitting is a doorway, not a place to rest.','They pull you straight back to your shoulders.',1.1,'bad'],['Chest up, chin tucked','Leaning forward keeps your shoulders off the mat.','Leaning back is half a pin already.',.7,'bad'],['Hold a wrist','It stops them from locking around you.','Both of their hands are free to follow.',.5,'bad']],
 drill:'Sit-out and turn, alternate sides, 5 × 20 seconds. No stopping while seated.',legal:'Clean move. Keep your own chin tucked as you turn.'},
{id:'switch',g:'From the bottom',pts:'2 points',a:'hairpin',b:'keel',one:'Use their arm around your waist as the lever.',swap:1,
 ok:[['top',.6,'They reach deep around your waist.'],['sw1',.6,'Clear the near hand, sit your hip out, reach back over their arm to the thigh.'],['sw2',.7,'Lean on the shoulder and swing your hips behind.'],['top~',.8,'You are on top. Reversal, 2 points.']],
 bad:[['top',.6,'Referee\'s position.'],['sw1',.6,'You reach back, but your hip is still close.'],['bd1',.6,'They step around with you.'],['flat',.9,'Flattened out.']],
 keys:[['Hip far out','Distance is leverage. More space, longer lever.','Your hip is still under their chest.',.9,'bad'],['Reach for the inner thigh','It ties your arm to their hips.','You grab at the back and slide off.',.7,'bad'],['Hit it when they reach deep','A deep arm is trapped. A short arm slides out.','They pull the arm free and follow you.',.6,'bad']],
 drill:'Switch and re-switch with a partner, 4 × 30 seconds, smooth before fast.',legal:'Pressure goes on the shoulder within its normal range. Forcing the arm past it is stopped as potentially dangerous.'},
{id:'breakdown',g:'From the top',pts:'Sets up the turn',a:'keel',b:'hairpin',one:'Take away one post and drive toward the hole.',
 ok:[['top',.6,'They have four posts: two hands, two knees.'],['bd1',.7,'Chop the near arm. Now there are three, with a gap at one corner.'],['flat',.9,'Drive into that corner. Flat, with your weight on their back.']],
 bad:[['top',.6,'Referee\'s position.'],['bd1',.6,'You chop, but your weight stays back on your heels.'],['su1',.6,'No pressure on their hips, so up they come.'],['su3',.6,'They turn to face you.'],['neutral',.8,'Escape, 1 point for them.']],
 keys:[['Drive to the missing post','They can only fall where nothing holds them up.','You push into a corner that is still posted.',.8,'bad'],['Weight on them, not on your knees','Every pound they carry costs them energy.','You rest on your knees and they stand up.',.8,'bad'],['Move on the whistle','First one moving wins the position.','They are up before you start.',.6,'bad']],
 drill:'Top starts: chop and drive flat within 3 seconds, 10 reps each side.',legal:'Do not lock your hands around the body while they are down on the mat. It costs 1 point.'},
{id:'half',g:'From the top',pts:'2 to 4, or a pin',a:'loom',b:'dropwire',one:'Flat first. Then turn the head and walk.',
 ok:[['flat',.6,'They are flat. No base means nothing to fight with.'],['hn1',.7,'Arm under the near armpit, hand on the back of the head. Get off to the side.'],['hn2',.7,'Drive the head away and walk on your toes. The near shoulder lifts.'],['pin',1.1,'Chest across chest, off your knees. Hold 2, 3, 4 seconds for that many points, or pin.']],
 bad:[['top',.6,'They still have a base.'],['bd1',.6,'You reach for the head too early.'],['top',.6,'They look away and pull the elbow tight.'],['su1',.6,'Your weight is too high, so they stand.'],['su3',.8,'You lost the ride.']],
 keys:[['Break them flat first','Hands and knees can resist a turn. A belly cannot.','They post out and shake the half off.',1.1,'bad'],['Go perpendicular','Off to the side, your legs do the work.','Parallel on top, you are only using your arm.',.7,'bad'],['Stay on your toes','Toes drive. Knees rest.','The turn stops halfway and they belly out.',.6,'bad']],
 drill:'Start flat with the half already in. 20 seconds to turn, 6 rounds each side.',legal:'One arm only. Both arms under with hands behind the head is a full nelson, and it is illegal.'},
{id:'cradle',g:'From the top',pts:'2 to 4, or a pin',a:'loom',b:'metronome',one:'Head and knee close together? Lock them up.',
 ok:[['top',.5,'They start to stand and the near knee comes up.'],['cr1',.7,'One arm over the head, one behind the knee. Squeeze your elbows and lock hands.'],['cr2',.7,'Drive with your head in the ribs and roll them to the far hip.'],['cr3',1.1,'On their back and folded up. They cannot bridge without a foot on the mat.']],
 bad:[['flat',.6,'They are stretched out long.'],['cr1',.7,'You reach for a knee that is too far away.'],['sw1',.6,'You are high and leaning. They sit out under you.'],['sw2',.6,'They come around behind.'],['top~',.9,'Reversal, 2 points for them.']],
 keys:[['Wait until the knee is near the head','A short distance is easy to lock.','You reach, get high and lose the ride.',1,'bad'],['Lock tight, elbows in','Your back closes the gap, not your arms.','They kick the leg straight and it pops open.',.7,'bad'],['Head in the ribs','It steers them onto their back.','You roll straight through and end up underneath.',.6,'bad']],
 drill:'Partner does slow stand-ups. Catch the cradle as the knee rises, 10 each side.',legal:'Locked hands are allowed here, because a leg and the head are inside the lock.'}
];
// Levels: 1 Learn, 2 Expand, 3 Advance. Based mainly on USA Wrestling's three-level folkstyle core curriculum,
// checked against a club curriculum and Welker's youth syllabus. Sources often disagree, so a coach should review these.
const LEVELS=['','Learn','Expand','Advance'];
const LEVEL={double:1,fireman:1,sprawl:1,snap:1,standup:1,breakdown:1,half:1,single:2,sitout:2,switch:2,cradle:2,drag:3,throw:3};
const MV=Object.fromEntries(M.map(m=>[m.id,m]));
// How each result is shown during a match: [good, bad, countered]
const SEQ={
 fake:[['fake','neutral']],tie:[['tie']],circle:[['neutral']],ride:[['bd1','top']],cut:[['su1','neutral']],hands:[['su1','top']],base:[['bd1','top']],
 double:[['dl1','dl2','dl3','dl4','top'],['dl1','sp1','neutral'],['dl1','sp1','fh','gb','top~']],
 single:[['sl1','sl2','sl3','sl4','top'],['sl1','sl2','neutral'],['sl1','fh','gb','top~']],
 snap:[['sn','fh~','gb~','top'],['sn','neutral'],['sn','sl1~','sl4~','top~']],
 drag:[['ad1','ad2','su2','mr','top'],['ad1','neutral'],['ad1','ad2~','su2~','mr~','top~']],
 fireman:[['fc1','fc2','fc3','fc4','fc5'],['fc1','neutral'],['fc1','fc2','fh','gb','top~']],
 throw:[['hl1','hl2','hl3','hl35','hl4'],['hl1','neutral'],['hl1','hl2','su2~','mr~','top~']],
 breakdown:[['bd1','flat'],['bd1','top']],half:[['hn1','hn2','pin'],['hn1','top'],['bd1','sw1','sw2','top~']],cradle:[['cr1','cr2','cr3'],['cr1','top'],['cr1','sw1','sw2','top~']],
 standup:[['su1','su2','su3','neutral'],['su1','mr','top']],sitout:[['so1','so2','neutral'],['so1','bd1','top'],['so1','sob']],switch:[['sw1','sw2','top~'],['sw1','bd1','top']]
};
const BOTTOM=['standup','sitout','switch','hands','base'];
// Reactions when the other wrestler attacks: [label, effect on their odds, why]
const RX={
 double:[['Sprawl, hips back',-.75,'Hips back and down takes away the target.'],['Down-block and circle',-.4,'You stop the shot and change the angle.'],['Reach over their back',.6,'Reaching over leaves your hips in the way of the tackle.']],
 single:[['Hips square, whizzer in',-.7,'An overhook with square hips keeps your weight on your foot.'],['Push the head down',-.45,'If the head drops, the drive stops.'],['Hop backward',.55,'Hopping straight back is where they want you to go.']],
 snap:[['Hips under you, head up',-.65,'Head over hips means nothing to pull down.'],['Circle and clear the tie',-.45,'No grip, no snap.'],['Push harder',.65,'They wanted your push. You helped them.']],
 drag:[['Elbow in, face them',-.65,'A tight elbow gives them no handle.'],['Drag them back',-.3,'Re-dragging works if you are quick.'],['Leave the arm out',.6,'A long arm is a free ride to your back.']],
 fireman:[['Sprawl, hips back',-.7,'They can’t load your hips if your hips aren’t there.'],['Pull your elbow in',-.5,'Without your arm they have nothing to tip you with.'],['Lean over their back',.65,'You put your own weight on their shoulders.']],
 throw:[['Hips in, step around',-.8,'Get your hips below theirs and they cannot lift.'],['Drop your level',-.5,'A lower center is hard to throw.'],['Lean on them',.75,'Leaning gives them the push they need.']],
 breakdown:[['Post the hand back out',-.6,'You replace the missing post right away.'],['Stand up right now',-.35,'Moving up beats settling in.'],['Lean away',.5,'You leaned toward the open corner.']],
 half:[['Elbow tight, look away',-.65,'A tight elbow closes the door on the half.'],['Peel the hand off your head',-.5,'No lever on the head, no turn.'],['Grab the leg behind you',.55,'Reaching opens your armpit.']],
 cradle:[['Kick the leg straight',-.7,'A long leg breaks the lock.'],['Head up, hips down',-.45,'More distance between head and knee.'],['Curl up tighter',.7,'You did their job for them.']],
 standup:[['Lift and return them',-.55,'If you own the hips, you decide where they go.'],['Follow the hips, drop to an ankle',-.45,'An ankle is a brake.'],['Hang on the shoulders',.55,'Riding high gives them your weight to throw off.']],
 sitout:[['Pull the shoulders back',-.65,'They are seated, so tip them backward.'],['Follow and face them up',-.4,'Stay behind the hips as they turn.'],['Lean over the top',.55,'Leaning over is how you get rolled.']],
 switch:[['Step over to the other side',-.6,'You go where the lever is not.'],['Pull the arm out',-.45,'No arm, no lever.'],['Drive forward',.55,'Driving forward puts your shoulder under theirs.']]
};
