'use strict';
/* Systems Lab data: the unit map, the "I can" statements, the reading list and the glossary.
   All of it comes from Bryan's Systems Thinking Master Reference (Dec 2026). */

/* Every planned unit. Only units with lessons loaded are clickable; the rest show as queued. */
const PLAN=[
 {id:'primer',stage:0,n:1,short:'Systems primer',name:'Systems thinking primer',sum:'Stocks, flows, reinforcing and balancing loops, delays, boundaries and leverage points. The loop language every later unit uses.'},
 {id:'tway',stage:0,n:2,short:'Toyota Way',name:'The Toyota Way',sum:'The TPS house, the 4P model and the 14 principles of the 2021 edition, with the 2004 original in its own lesson.'},
 {id:'kata',stage:0,n:3,short:'Kata',name:'Improvement and coaching kata',sum:'PDCA as the scientific method at work, the improvement kata, one-factor tests, the five coaching questions and A3 thinking.'},
 {id:'flow',stage:0,n:4,short:'Seeing flow',name:'Learning to see flow',sum:'Value-added work, the eight wastes, takt, cycle and lead time, current and future-state value stream maps, kanban, 5S.'},
 {id:'gemba',stage:1,n:5,short:'Gemba',name:'Standard work and kaizen at the gemba',sum:'Standard work, kaizen events and daily kaizen, the gemba walk, changeover reduction, heijunka, total productive maintenance, and which size of change you need.'},
 {id:'daily',stage:1,n:6,short:'Daily management',name:'Daily management',sum:'Leader standard work, visual controls, tiered huddles, the obeya, measures that turn into targets, and the discipline that keeps gains from sliding back.'},
 {id:'sigma',stage:1,n:7,short:'Six Sigma',name:'Six Sigma and DMAIC',sum:'DMAIC and DMADV, voice of the customer and CTQs, root cause tools, FMEA done well, proving a cause with regression and designed experiments, choosing projects worth doing.'},
 {id:'vary',stage:2,n:8,short:'Variation',name:'Understanding variation',sum:'Common and special cause, XmR charts, detection rules, tampering, capability and measurement systems.'},
 {id:'phys',stage:2,n:9,short:'Factory physics',name:'Factory physics and flow',sum:"Little's Law, utilization and queues, bottlenecks and the five focusing steps, batch size, flow versus resource efficiency, and when not to chase OEE."},
 {id:'deming',stage:2,n:10,short:'Deming',name:'Deming',sum:'The red beads, the System of Profound Knowledge, the 14 Points and building quality in.'},
 {id:'learn',stage:3,n:11,short:'Learning orgs',name:'Learning organizations',sum:'The five disciplines, the beer game, and the system archetypes behind problems that keep coming back.'},
 {id:'judge',stage:3,n:12,short:'Judgment',name:'Judgment and decisions',sum:'Fast and slow thinking, biases in investigations, recognition-primed decisions, the premortem, measuring the unmeasurable.'},
 {id:'error',stage:3,n:13,short:'Human error',name:'Human error and just culture',sum:'The old and new view of error, local rationality, the Swiss cheese model, psychological safety, when training is the right fix and when it is a weak one.'},
 {id:'hro',stage:3,n:14,short:'High reliability',name:'High reliability',sum:'The five principles of high reliability organizations, after Weick and Sutcliffe.'},
 {id:'risk',stage:3,n:15,short:'Risk',name:'Risk, uncertainty and antifragility',sum:'Thin and fat tails, black swans, fragile, robust and antifragile, the barbell, skin in the game.'},
 {id:'change',stage:3,n:16,short:'Leading change',name:'Leading change',sum:"Kotter's eight steps, leader-leader, autonomy, mastery and purpose, the five dysfunctions, Switch."},
 {id:'quality',stage:4,n:17,short:'Regulated quality',name:'Systems thinking in regulated quality',sum:'Quality by design and the ICH Q8, Q9 and Q10 ideas, CPV as SPC, why CAPAs fail to stick, required controls are not waste. General terms only.'}];
const STAGES=[
 {n:'Stage 1',name:'Foundation',books:'Toyota Way, Thinking in Systems, Toyota Kata, Learning to See'},
 {n:'Stage 2',name:'Operational execution',books:'Fieldbook, Gemba Kaizen, Creating a Lean Culture, The Six Sigma Way'},
 {n:'Stage 3',name:'Statistical and operational depth',books:'Understanding Variation, Factory Physics, Out of the Crisis'},
 {n:'Stage 4',name:'Leadership, psychology and resilience',books:'Fifth Discipline, Thinking Fast and Slow, Human Error, Managing the Unexpected, Antifragile, Skin in the Game'},
 {n:'Capstone',name:'Putting it to work',books:'The whole list'}];

const ICAN=[
 {t:'I can draw the feedback loops behind a recurring problem and point to a leverage point.',u:['primer','learn']},
 {t:'I can map a value stream, find the waste and the bottleneck, and say what a future state would change.',u:['flow','phys']},
 {t:'I can tell signal from noise on a control chart and explain why reacting to noise makes things worse.',u:['vary','deming']},
 {t:"I can explain why pushing utilization toward 100% blows up lead time, with Little's Law and a queue curve.",u:['phys']},
 {t:'I can coach an improvement with the kata questions and write it up as an A3.',u:['kata']},
 {t:'I can explain any concept in my reference in 30 seconds and name the author it comes from.',u:[],deck:true}];

/* Reading list. g: 1-4 = reading phase, 5 = rest of the Incerto, 6 = more from the list, 7 = authors to investigate.
   top = rank in the prioritized top 10. u = units it pairs with. */
const BOOKS=[
 ['toyota-way','The Toyota Way (2021 edition)','Jeffrey Liker',1,1,['tway']],
 ['thinking-in-systems','Thinking in Systems','Donella Meadows',1,0,['primer','learn']],
 ['toyota-kata','Toyota Kata','Mike Rother',1,2,['kata']],
 ['learning-to-see','Learning to See','Mike Rother and John Shook',1,3,['flow']],
 ['fieldbook','The Toyota Way Fieldbook','Jeffrey Liker and David Meier',2,4,['gemba']],
 ['gemba-kaizen','Gemba Kaizen','Masaaki Imai',2,8,['gemba']],
 ['lean-culture','Creating a Lean Culture','David Mann',2,7,['daily']],
 ['six-sigma-way','The Six Sigma Way','Peter Pande, Robert Neuman and Roland Cavanagh',2,5,['sigma']],
 ['understanding-variation','Understanding Variation','Donald Wheeler',3,6,['vary']],
 ['factory-physics','Factory Physics','Wallace Hopp and Mark Spearman',3,9,['phys']],
 ['out-of-the-crisis','Out of the Crisis','W. Edwards Deming',3,10,['deming']],
 ['fifth-discipline','The Fifth Discipline','Peter Senge',4,0,['learn']],
 ['fast-and-slow','Thinking, Fast and Slow','Daniel Kahneman',4,0,['judge']],
 ['human-error','The Field Guide to Understanding Human Error','Sidney Dekker',4,0,['error']],
 ['managing-unexpected','Managing the Unexpected','Karl Weick and Kathleen Sutcliffe',4,0,['hro']],
 ['antifragile','Antifragile','Nassim Nicholas Taleb',4,0,['risk']],
 ['skin-in-the-game','Skin in the Game','Nassim Nicholas Taleb',4,0,['risk']],
 ['fooled-by-randomness','Fooled by Randomness','Nassim Nicholas Taleb',5,0,['risk']],
 ['black-swan','The Black Swan','Nassim Nicholas Taleb',5,0,['risk']],
 ['bed-of-procrustes','The Bed of Procrustes','Nassim Nicholas Taleb',5,0,['risk']],
 ['kanban','Kanban','David J. Anderson',6,0,[]],
 ['lean-toolbox','The Lean Toolbox','John Bicheno and Matthias Holweg',6,0,['flow']],
 ['new-economics','The New Economics','W. Edwards Deming',6,0,['deming']],
 ['logic-of-failure','The Logic of Failure','Dietrich Dörner',6,0,['judge']],
 ['the-goal','The Goal','Eliyahu M. Goldratt',6,0,['phys']],
 ['its-not-luck',"It's Not Luck",'Eliyahu M. Goldratt',6,0,['phys']],
 ['critical-chain','Critical Chain','Eliyahu M. Goldratt',6,0,['phys']],
 ['beyond-the-goal','Beyond the Goal','Eliyahu M. Goldratt',6,0,['phys']],
 ['switch','Switch','Chip and Dan Heath',6,0,['change']],
 ['made-to-stick','Made to Stick','Chip and Dan Heath',6,0,['change']],
 ['statistical-thinking','Statistical Thinking','Roger Hoerl and Ronald Snee',6,0,['vary']],
 ['measure-anything','How to Measure Anything','Douglas Hubbard',6,0,['judge']],
 ['failure-of-risk','The Failure of Risk Management','Douglas Hubbard',6,0,['risk']],
 ['kaizen','Kaizen','Masaaki Imai',6,0,['tway','gemba']],
 ['lean-thinking','Lean Thinking','James Womack and Daniel Jones',6,0,['flow']],
 ['lean-solutions','Lean Solutions','James Womack and Daniel Jones',6,0,['flow']],
 ['machine-changed-world','The Machine That Changed the World','James Womack and Daniel Jones',6,0,['tway']],
 ['complete-lean','The Complete Lean Enterprise','Beau Keyte and Drew Locher',6,0,['flow']],
 ['sources-of-power','Sources of Power','Gary Klein',6,0,['judge']],
 ['seeing-what-others-dont',"Seeing What Others Don't",'Gary Klein',6,0,['judge']],
 ['reinventing-orgs','Reinventing Organizations','Frederic Laloux',6,0,['change']],
 ['the-advantage','The Advantage','Patrick Lencioni',6,0,['change']],
 ['five-dysfunctions','The Five Dysfunctions of a Team','Patrick Lencioni',6,0,['change']],
 ['lean-leadership','The Toyota Way to Lean Leadership','Jeffrey Liker and Gary Convis',6,0,['daily']],
 ['turn-the-ship','Turn the Ship Around!','L. David Marquet',6,0,['change']],
 ['spirit-of-kaizen','The Spirit of Kaizen','Robert Maurer',6,0,['gemba']],
 ['this-is-lean','This Is Lean','Niklas Modig and Pär Åhlström',6,0,['phys']],
 ['ohno-tps','Toyota Production System: Beyond Large-Scale Production','Taiichi Ohno',6,0,['tway']],
 ['drive','Drive','Daniel Pink',6,0,['change']],
 ['kata-practice','The Toyota Kata Practice Guide','Mike Rother',6,0,['kata']],
 ['shingo-tps','A Study of the Toyota Production System','Shigeo Shingo',6,0,['gemba']],
 ['zero-qc','Zero Quality Control: Source Inspection and the Poka-Yoke System','Shigeo Shingo',6,0,['tway']],
 ['managing-to-learn','Managing to Learn','John Shook',6,0,['kata']],
 ['leaders-eat-last','Leaders Eat Last','Simon Sinek',6,0,['change']],
 ['start-with-why','Start With Why','Simon Sinek',6,0,['change']],
 ['a3-thinking','Understanding A3 Thinking','Durward Sobek and Art Smalley',6,0,['kata']],
 ['social-change','Systems Thinking for Social Change','David Peter Stroh',6,0,['learn']],
 ['scrum','Scrum','Jeff Sutherland',6,0,[]],
 ['improvement-guide','The Improvement Guide','Gerald Langley and colleagues',7,0,['kata']],
 ['leading-change','Leading Change','John Kotter',7,0,['change']],
 ['scaling-up','Scaling Up Excellence','Robert Sutton and Huggy Rao',7,0,['change']],
 ['work-rules','Work Rules!','Laszlo Bock',7,0,['change']],
 ['essential-deming','The Essential Deming','Joyce Orsini (editor)',7,0,['deming']]
].map(b=>({id:b[0],title:b[1],by:b[2],g:b[3],top:b[4],u:b[5]}));
const BOOKGROUPS=[[1,'Phase 1 · Foundation'],[2,'Phase 2 · Operational execution'],[3,'Phase 3 · Statistical and operational depth'],[4,'Phase 4 · Leadership, psychology and resilience'],[5,'The rest of the Incerto'],[6,'More from your reference list'],[7,'Authors to investigate']];

/* Glossary from section 6 of the reference, as review cards. */
const GLOSS=[['Kaizen','Continuous improvement'],['Gemba','The actual workplace, where the work happens'],['Genchi genbutsu','Go and see for yourself'],['Kanban','A visual pull or signal system'],['Jidoka','Built-in quality: stop and fix, automation with human judgment'],['Heijunka','Production leveling'],['Poka-yoke','Mistake-proofing'],['Hoshin Kanri','Strategy deployment'],['Muda','Waste'],['Mura','Unevenness'],['Muri','Overburden'],['VSM','Value stream mapping'],['DMAIC','Define, Measure, Analyze, Improve, Control'],['PDCA','Plan, Do, Check, Act'],['A3','Structured problem-solving on one page'],['SPC','Statistical process control'],['TOC','Theory of Constraints'],['OEE','Overall Equipment Effectiveness'],['CTQ','Critical to Quality'],['CAPA','Corrective and Preventive Action'],['CPV','Continued Process Verification'],['PPQ','Process Performance Qualification'],['HRO','High Reliability Organization']]
 .map(([t,a],i)=>({id:'g'+(i+1),src:'Glossary',q:'What does <b>'+t+'</b> mean?',a}));

/* Interview track: twelve ideas to explain out loud. id = a built lesson; t and u = a queued one. */
const TRACK=[{id:'p6'},{id:'t1'},{id:'t4'},{id:'t6'},{id:'t7'},{id:'k4'},{id:'v4'},{id:'ss1'},{id:'va1'},{id:'fp3'},{id:'he5'},{id:'rq3'}];
/* A unit's closing task, filled in by the unit's own file. */
const UNITTASK={};
