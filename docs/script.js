/* script.js: every screen and every word of the journey, in order. Change the site here first.

   SCREENS is the whole journey. The reader sees one screen at a time and never what comes next.
   Each screen is {ch: chapter, t: type, ...}. A new chapter gets the TV-style wipe. Types (drawn in journey.js):
     photo  a full-screen picture with a headline      cut    three fast photos, then a giant word
     play   like photo, but the button starts a game   card   the rookie card gains one new thing
     film   a clip that plays once; the giant word lands after `at` milliseconds
     paper, draft, tries, run, pick, real, clock       one-off moments, each with its own function
   Words in {braces} are filled in: {name}, {team}, {kick}. */
const SCREENS=[
{ch:0,t:'photo',img:'21-tunnel',pos:'50% 50%',h:['This is it,','{name}'],p:'Your first game. Seventy thousand people. Nobody knows your name yet.',cta:'Walk out',alt:'A player walks out of a dark stadium tunnel towards the lights and the crowd'},

{ch:1,t:'play',game:'bomb',img:'15-four-seconds',pos:'62% 50%',h:['You have','4 seconds'],p:'Five giants want to flatten you. Three friends are running. Find the one who’s open.',cta:'Throw it',alt:'The view from inside a quarterback’s helmet as white and navy players crash together'},
{ch:1,t:'film',img:'22-spike',pos:'72% 50%',at:900,word:'Touchdown',p:'Six points, {name}. You just did the hardest thing in football.',alt:'A player slams the ball into the end zone and roars at the crowd'},
{ch:1,t:'photo',img:'19-crowd-leap',pos:'50% 50%',h:['They’re screaming','your name'],p:'In Green Bay, scorers jump straight into the crowd. You earned yours.',cta:'Jump',alt:'A player in white leaps over a snowy wall into the arms of a cheering crowd'},
{ch:1,t:'card',get:'made',h:'You made the team',p:'Every rookie gets a card. This one’s yours.'},

{ch:2,t:'paper',cta:'Answer the phone'},
{ch:2,t:'draft'},
{ch:2,t:'card',get:'team',h:'Drafted',p:'The worst teams get first pick of the best new players. That’s how hope works here.'},

{ch:3,t:'ball',h:['Why do they','keep stopping?'],p:'Because it’s a fight over land. You get four tries to move the ball ten yards.',cta:'Show me'},
{ch:3,t:'tries'},
{ch:3,t:'play',game:'heist',cut:'06-pass-rusher',h:['Now with someone','chasing you'],p:'Ten yards. Four tries. Do it twice.',cta:'Give me the ball'},
{ch:3,t:'cut',shots:['12-dance-knees','11-dance-robot','13-dance-guitar'],word:'First down',p:'When a stadium roars and you can’t see why, it’s usually this.'},
{ch:3,t:'ball',look:1,h:['Look up'],p:'See the ball at the top of your screen? You’ve been marching down a field this whole time. Keep going.',cta:'Keep going'},
{ch:3,t:'card',get:'sig',h:'Now sign it',p:'Your first autograph. Make it a good one.'},

{ch:4,t:'run'},
{ch:4,t:'photo',img:'20-wrong-way',pos:'14% 50%',note:'Recreated with AI',h:['It really','happened'],p:'October 25, 1964. Jim Marshall, one of the best defenders alive, ran 66 yards to the wrong end and threw the ball away to celebrate.',cta:'What did it cost him?',alt:'From straight above: one player runs alone down the field while his teammates wave from far behind'},
{ch:4,t:'big',big:'2',h:['points to them'],p:'Get stuck in your own end zone and the other side scores two. It’s called a safety. His team still won, and he played 282 games in a row.',cta:'Legend'},
{ch:4,t:'card',get:'num',h:'Pick your number',p:'Marshall wore 70. What do you wear?'},

{ch:5,t:'pick'},
{ch:5,t:'card',get:'pos',h:'Who are you out there?',p:'You’ve met them all. Choose who goes on your card.'},

{ch:6,t:'play',game:'ladder',img:'17-kick',pos:'84% 50%',h:['68 yards.','One boot.'],p:'In November 2025 Cam Little stood on the wrong side of halfway and scored anyway. No NFL kick has ever gone further. How far back would you dare to stand?',cta:'Take the kick',alt:'A kicker, hands on hips, looks down a long field at tiny yellow posts'},
{ch:6,t:'cut',shots:['08-kicker','04-receiver','14-dance-flex'],word:'{kick} yards',p:'Between the yellow posts is a field goal: three points. That distance goes on your card.'},

{ch:7,t:'photo',img:'18-tailgate',pos:'62% 50%',h:['Sunday is','a holiday'],p:'Hours before kick-off, thousands of people cook dinner behind their cars. Strangers will feed you. And it gets stranger.',cta:'How strange?',alt:'Friends laugh around a smoking grill behind a pickup truck outside a stadium'},
{ch:7,t:'real'},

{ch:8,t:'play',game:'ref',cut:'ref-holding',h:['The man in','stripes talks'],p:'Every decision has its own signal. Learn a few and you’ll know what happened before the commentator does.',cta:'Read his arms'},

{ch:9,t:'clock',game:'clock',cta:'Save the game'},
{ch:9,t:'cut',shots:['07-cornerback','09-dance-spike','10-dance-star'],word:'You won it',p:'Seventy seconds. One touchdown. That’s how legends start.'},
{ch:9,t:'film',img:'23-soaked',pos:'52% 50%',at:1500,word:'Sorry, coach',p:'Win a big one and your own players empty the ice-cold drinks over the boss. He acts surprised every time.',alt:'Two players tip a barrel of orange drink over their coach'},
{ch:9,t:'card',get:'peel',h:'You’re not a rookie any more',p:'That tape has been on your helmet since the first screen. Rip it off.'}];

/* moving pictures. Put a clip in clips/ with the same name as a photo, run clips.py, then add the name here:
   the photo becomes a film wherever it's used. The photo stays as the picture shown while it loads.
   once = plays and holds the last picture, loop = keeps going */
const CLIPS={'15-four-seconds':'loop','17-kick':'loop','18-tailgate':'loop','19-crowd-leap':'loop','20-wrong-way':'loop','21-tunnel':'once','22-spike':'once','23-soaked':'once'};

/* the wrong-way run: what the reader sees as they get further (from this share of the run onwards) */
const RUN=[[0,'The ball’s loose. Grab it!'],[.06,'Open grass!'],[.3,'Nobody can catch you!'],[.52,'Your whole team is screaming.'],[.74,'They’re waving their arms. They must love you.'],[1,'You made it!']];
/* send the right man: the problem, the answer, two others (positions in CAST), and what goes wrong with the others */
const PICK=[['Three seconds. Eleven defenders to read. Who throws?',0,[2,5]],['Your thrower needs a bodyguard.',2,[1,4]],['Outrun everybody and catch it at full stretch.',1,[2,0]],['Their fastest runner is loose. Shut him down.',4,[5,2]],['Ruin their quarterback’s evening.',3,[5,0]],['Two seconds left. The posts are 50 yards away.',5,[3,2]]];
/* real or made up? statement, 1 if real, the truth, photo */
const REAL=[
['New players must stand up and sing for the whole team.',1,'Star quarterbacks too. Being good at it isn’t required. Being brave is.','10-dance-star'],
['The losing coach has to wash the winners’ shirts.',0,'Losing is bad enough. Winning coaches have a wetter problem, as you’ll soon see.',''],
['Thousands of grown adults wear cheese on their heads.',1,'People from Wisconsin were teased as “cheeseheads”. So they made foam cheese hats and wore them with pride.',''],
['Two touchdowns in nine seconds, and TV missed both.',1,'Oakland, 1968. The channel had switched over to a children’s film.','09-dance-spike'],
['Every stadium keeps a live goat for luck.',0,'But in Buffalo, fans warm up by diving through folding tables. Please don’t.',''],
['A concert in the middle of the final beat the final itself.',1,'Bad Bunny’s Super Bowl show in 2026 averaged 128.2 million viewers in the US, more than the match.','13-dance-guitar']];
/* the back of the card: a scouting report per player, and the six rules to remember */
const SCOUT={'03-quarterback':'Calm when giants are running at him. Sees the free man a second before everyone else.','04-receiver':'Gone before the defender turns round. Catches anything he can touch.','05-lineman':'You will never see his name on TV. Without him there is no TV.','06-pass-rusher':'Quarterbacks check where he is before every play. Then they check again.','07-cornerback':'Thinks every pass is meant for him. Often he is right.','08-kicker':'Does nothing for two hours. Then wins it with one kick.'};
const KNOW=[['made','Touchdown = 6','Carry or catch the ball in the end zone.'],['team','The draft','Every spring, the worst teams pick first.'],['sig','4 downs, 10 yards','Four tries to go ten yards. Make it and you get four more.'],['num','Safety = 2','Caught in your own end zone: two points to them.'],['kick','Field goal = 3','Add 17 to the yard line to get the distance.'],['peel','The clock','A tackle keeps it running. A dropped pass stops it.']];
/* games: title, instruction, "by the way" line shown in the locker room */
const PLAY={
bomb:['4 seconds','Throw the ball to a free player in the end zone.','That was a <b>touchdown</b>: six points. You were the <b>quarterback</b>.'],
heist:['Steal ten yards','Run past the yellow line. You get four tries.','Each try is called a <b>down</b>. Reaching the line is a <b>first down</b>. When you hear a crowd roar for no obvious reason, that’s usually why.'],
ladder:['How far can you kick?','Stop the marker in the green. Every kick is longer.','That’s a <b>field goal</b>. On TV, add 17 to the yard line and you’ll know the distance before the commentator does.'],
clock:['1 minute 10','Score a touchdown before the clock hits zero.','Coaches call it the <b>two-minute drill</b>. It’s when the whole stadium stands up.'],
sprint:['House call','Catch the kick, beat everyone. Every touchdown adds a tackler.','When you’re tackled, the ball stays where you fell. Ground you win stays won.'],
coach:['You’re the coach','It’s 4th down. Kick, punt or go wild?','A <b>punt</b> is kicking the ball away on purpose, so the other team starts miles back.'],
villain:['Be the villain','The Rhinos have the ball. Guess what they’ll do, and ruin it.','Sending extra players after the quarterback is a <b>blitz</b>. Flattening him is a <b>sack</b>.'],
ref:['Read the referee','He talks with his arms. What is he saying?','Yellow flag means a foul. Always wait for the referee before you celebrate.'],
big:['The big one','Four quarters against the Rhinos. Everything counts.','Four quarters, about three hours on TV. You did it in five minutes.']};
/* referee signals: picture, name, what it means */
const SIGNALS=[['touchdown','Touchdown','Both arms straight up. The same signal means a kick was good.'],['first-down','First down','He points the way they’re going. Four fresh tries.'],['no-good','No good','Arms out flat: the pass was dropped, or the kick missed.'],['time-out','Time out','Arms waving over his head. The clock stops.'],['safety','Safety','Palms together over his head. Two points to the defense.'],['false-start','False start','Forearms rolling. Somebody moved before the ball did. Five yards back.'],['holding','Holding','He grabs his own wrist. Somebody hung on to an opponent.'],['interference','Pass interference','Both hands pushed forward. Somebody hit the catcher too early.']];
const TEAMS={packers:['Packers','Green Bay','#1f4a3d','#ffb612','#1b2f86','No billionaire owns this team. The fans do, more than half a million of them.','They wear giant foam cheese on their heads, and players who score jump into the crowd for a hug.'],bills:['Bills','Buffalo','#00338d','#fff','#8a1024','Two hours from Toronto. They lost four Super Bowls in a row and got louder.','Fans warm up by diving through folding tables. Please don’t.'],steelers:['Steelers','Pittsburgh','#191f26','#ffb612','#1b2f86','Tough town, tough team, six championships.','The whole stadium whirls yellow “Terrible Towels”. A radio man started it in 1975.'],raiders:['Raiders','Las Vegas','#111','#c4cbd0','#1b2f86','The bad guys. They like being the bad guys.','Fans come as skeletons and spiked monsters, and sit together in the Black Hole.'],chiefs:['Chiefs','Kansas City','#c8102e','#ffc62f','#1b2f86','The loudest home on Earth: 142.2 decibels, a world record.','That’s jet-engine loud. Visiting teams can’t hear their own quarterback.'],seahawks:['Seahawks','Seattle','#0a2a4f','#7ed636','#8a1024','The reigning champions, up in the rainy corner.','Nobody may wear number 12. It belongs to the crowd.'],dolphins:['Dolphins','Miami','#00757c','#ffd0b8','#1b2f86','Sunshine, palm trees, and the only perfect season ever: 17 wins, no losses, in 1972.','Nobody has matched it in more than 50 years.'],lions:['Lions','Detroit','#005f94','#dfe5ea','#8a1024','For decades they were terrible. Their fans stayed. Now it’s glorious.','They play on Thanksgiving Day, a tradition from 1934. Dinner waits.']};
const TQ=[['It’s freezing and it’s raining. You…',[['Stay. This is the best part.','packers bills steelers'],['Paint your face and get louder','chiefs raiders seahawks'],['Move to Miami','dolphins']]],['Pick a snack',[['Cheese. All of it.','packers packers'],['Wings so hot they hurt','bills bills chiefs'],['Whatever the bad guy eats','raiders raiders'],['Turkey, with the whole family','lions lions'],['Something fresh from the sea','seahawks dolphins']]],['In films, you cheer for…',[['The underdog','lions bills'],['The villain','raiders raiders'],['The champion','seahawks chiefs'],['The old legend','steelers packers dolphins']]],['Your perfect superpower',[['Being incredibly loud','chiefs chiefs seahawks'],['Never giving up','bills lions lions'],['Being perfect, once','dolphins dolphins'],['Being tougher than everyone','steelers steelers packers']]]];
const CAST=[ // name, job, what he does, where to look, number, photo
['The Brain','Quarterback','About three seconds to read eleven defenders and throw.','Look for him standing alone behind the line.','12','03-quarterback'],
['The Rocket','Wide receiver','Runs a planned path flat out and turns just as the ball arrives.','Look for him far out by the sideline.','88','04-receiver'],
['The Wall','Offensive line','Around 140 kilos. Keeps the quarterback clean.','Look for five men in a row who never touch the ball.','75','05-lineman'],
['The Hunter','Edge rusher','One job: get to the quarterback.','Look at either end of the defensive line.','99','06-pass-rusher'],
['The Thief','Cornerback','Chases the fastest man on the other team, and steals the ball if he can.','Look for him nose to nose with a wide receiver.','21','07-cornerback'],
['The Boot','Kicker','On the field for a few seconds. Often decides the whole match.','Look for the cleanest uniform out there.','3','08-kicker']];
const LEGENDS=[["Beast Mode","Marshawn Lynch, Seattle. One 2011 run shook the ground enough for earthquake sensors to notice."],["Megatron","Calvin Johnson, Detroit. Too tall, too fast, too much. Named after the Transformers villain."],["Prime Time","Deion Sanders. Played in a Super Bowl and a World Series."],["King Henry","Derrick Henry. Built like a wardrobe, runs like a sprinter. Nobody volunteers to tackle him."],["Sun God","Amon-Ra St. Brown, Detroit. His first name really is an Egyptian sun god’s."],["Sauce","Ahmad Gardner. A coach gave him the name when he was six, over a plate of ribs."],["Night Train","Dick Lane. Stole 14 passes in 1952, his rookie season. Nobody has beaten it."],["Honey Badger","Tyrann Mathieu. Small, fearless, always near the ball."],["Matty Ice","Matt Ryan, Atlanta. The later it got, the calmer he got."],["Mad Maxx","Maxx Crosby. Chases quarterbacks for a living and never seems to get tired."],["Joe Brrr","Joe Burrow, Cincinnati. Ice cold when the game is on the line."],["Jettas","Justin Jefferson, Minnesota. Catches it, scores, then does the Griddy."],["Gronk","Rob Gronkowski. Four Super Bowl wins, and the loudest spike in the sport."],["The Freak","Jevon Kearse, Tennessee. Huge men aren’t supposed to be that fast."],["The Sheriff","Peyton Manning. Pointed, shouted, rearranged everyone, then threw a touchdown."],["Scary Terry","Terry McLaurin, Washington. Got the name as a rookie. Defenders still agree."],["Hollywood","Thomas Henderson, Dallas. Played linebacker like there was a camera on him. There was."],["Sweetness","Walter Payton, Chicago. Ran like a dancer, hit like a truck."],["The Playmaker","Michael Irvin, Dallas. Big game, big catch, big mouth. Three Super Bowl wins."],["Mean Joe","Joe Greene, Pittsburgh. Four Super Bowl wins."],["The Bus","Jerome Bettis, Pittsburgh. You didn’t tackle him. You got on."],["The Snake","Ken Stabler, Oakland. Slippery, left-handed, never in a hurry."],["Too Tall","Ed Jones, Dallas. 206 centimetres of bad news."],["Broadway Joe","Joe Namath, New York. Promised he’d win Super Bowl III. Then did."]];
const NUMS=[['Chicken wings eaten in the US for one Super Bowl. More than 500 million?',1,'1.48 billion','That’s the chicken industry’s own forecast for 2026.'],['Loudest crowd ever. Louder than a chainsaw?',1,'142.2 dB','Kansas City, 2014. A chainsaw is about 110.'],['In 1968 Oakland scored two touchdowns at the very end. More than a minute apart?',0,'9 seconds','And TV had switched over to a children’s film.'],['The coldest famous final. Colder than your freezer?',1,'−25 °C','A freezer is −18. The whistles stopped working.'],['A match lasts three hours. Is the ball moving for more than one?',0,'Under 20 min','The rest is plotting, shouting and snacks.'],['NFL matches outside the US this season. More than five?',1,'9','On four continents. A record.']];
const BUG=[['YOU 17','That’s us. Seventeen points: say, two touchdowns with their bonus kicks (14) and a field goal (3).','var(--t1)'],['RHI 20','That’s them. We’re losing by three. One kick ties it.','#1b2f86'],['4th','Last quarter of four. Hearts are racing.'],['1:52','Time left. Tackles let it run. Dropped passes stop it.'],['3rd & 7','Third try, seven yards to go. That’s a long way, so expect a throw.','#ffc62f;color:#041e42']];
const SPY=['Kickoff','First down','Huge hit','Dropped pass','Punt','Field goal','Touchdown','Sack','Yellow flag','Silly dance','Angry coach','Snack break'];
const SURE=['I knew which way they were running','I guessed a play before it happened','I knew what “3rd & something” meant','I shouted at the screen','I want to watch another one'];
