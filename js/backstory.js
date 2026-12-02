// ============================================================
//  ASCENDANT — generated backstories for agents, soldiers and Offshoots.
//  Sentences refer to people by last name, never by pronoun.
// ============================================================

const BS = {
  towns: ['El Paso', 'Fayetteville', 'Dayton', 'Bakersfield', 'Mobile', 'Scranton', 'Tulsa', 'Gary', 'Flint', 'Laredo', 'Boise', 'Macon', 'Pueblo', 'Yakima', 'Lowell', 'Duluth'],
  cities: ['Chicago', 'Los Angeles', 'Houston', 'Philadelphia', 'Baltimore', 'Detroit', 'Atlanta', 'New Orleans', 'Phoenix', 'Newark'],
  unis: ['Georgetown', 'Texas A&M', 'Ohio State', 'the University of Michigan', 'Penn State', 'UCLA', 'Howard', 'Virginia Tech', 'Arizona State', 'Notre Dame'],
  majors: ['criminal justice', 'mechanical engineering', 'international relations', 'computer science', 'history', 'psychology', 'Arabic', 'chemistry'],
  langs: ['Russian', 'Mandarin', 'Arabic', 'Farsi', 'Korean', 'Pashto', 'Spanish and Portuguese'],
  wars: ['Afghanistan', 'Iraq', 'Syria', 'Somalia', 'the Horn of Africa'],
  stations: ['Kabul, Islamabad and Cairo', 'Moscow and Kyiv', 'Beijing and Hong Kong', 'Caracas and Bogotá', 'Berlin and Istanbul', 'Seoul and Tokyo'],
  callsigns: ['Ghost', 'Hammer', 'Tinman', 'Saint', 'Rook', 'Mako', 'Deacon', 'Viper', 'Preacher', 'Halo', 'Bishop', 'Wolfhound'],
  incidents: ['the Halsted Street bank siege', 'the 2019 courthouse standoff', 'the stadium hostage crisis', 'the refinery takeover', 'the riverfront bombing'],
};
const sofByBranch = {
  'Army': [['Ranger School', 'the 75th Ranger Regiment'], ['Special Forces Qualification', '5th Special Forces Group as a Green Beret'], ['selection at Fort Liberty', '1st Special Forces Operational Detachment–Delta (Delta Force)']],
  'Marine Corps': [['the Basic Reconnaissance Course', '1st Force Reconnaissance Company'], ['MARSOC assessment', 'the Marine Raiders']],
  'Navy': [['BUD/S', 'SEAL Team 3'], ['BUD/S and Green Team', 'the Naval Special Warfare Development Group (SEAL Team Six)']],
  'Air Force': [['the Pararescue pipeline', '24th Special Tactics Squadron as a PJ'], ['Combat Control school', 'the 24th Special Tactics Squadron']],
};
const lastName = (alias) => alias.replace(/^(Agent|Major|Capt\.|Lt\.|Sgt\.|Cpl\.)\s+/, '').split(' ').slice(-1)[0];

function bsMilitary(L, opts = {}) {
  const branch = pick(Object.keys(sofByBranch));
  const [pipeline, unit] = pick(sofByBranch[branch]);
  const tours = pick(['Two tours', 'Three tours', 'Two deployments']);
  const out = [
    `${L} enlisted in the ${branch} at ${rint(17, 19)}, straight out of high school in ${pick(BS.towns)}. ${tours} in ${pick(BS.wars)}.`,
    `${L} went to ${pick(BS.unis)} on the GI Bill to study ${pick(BS.majors)}, then went back in through ${pipeline} and spent ${rint(4, 9)} years with ${unit}.`,
  ];
  if (!opts.short) out.push(`${pick(['Retired as a master sergeant', 'Retired as a chief warrant officer', 'Medically retired after a helicopter crash', 'Retired with a Silver Star nobody is allowed to talk about'])}. Callsign: ${pick(BS.callsigns)}.`);
  return out;
}
function bsEngineer(L) {
  return [
    `${L} grew up fixing tractors in ${pick(BS.towns)} and enlisted in the Army as a combat engineer.`,
    `${rint(2, 3)} tours clearing roads and IEDs in ${pick(BS.wars)}. ${L} has defused more bombs than most bomb squads have seen, and lost two fingers doing it.`,
    `Took an engineering degree at ${pick(BS.unis)} afterward, then spent ${rint(3, 6)} years designing armor for a defense contractor before getting bored.`,
  ];
}
function bsPolice(L, opts = {}) {
  const city = pick(BS.cities);
  const out = [
    `${L} grew up in ${city} and joined the ${city} Police Department at 21. ${rint(4, 7)} years on patrol, then ${rint(5, 9)} years on SWAT, including ${pick(BS.incidents)}.`,
  ];
  if (!opts.short) out.push(pick([
    `Made detective, then got recruited by the FBI's Hostage Rescue Team at Quantico. ${L} left after ${rint(4, 8)} years when the paperwork started outnumbering the doors.`,
    `Made detective and closed more cases than anyone in the precinct, until ${L} arrested the wrong city councilman's son. Disgraced, quietly pushed out, and still right.`,
  ]));
  return out;
}
function bsSecret(L) {
  return [
    `${L} spent ${rint(4, 6)} years as a ${pick(['Marine', 'U.S. Marshal', 'state trooper', 'Army MP'])} before joining the Secret Service.`,
    `${rint(6, 11)} years on the presidential protective detail, across two administrations. ${L} was the agent who covered the President during ${pick(['the motorcade ambush in Dallas', 'the rally shooting in Ohio', 'the drone scare at Camp David', 'the summit attack in Geneva'])}.`,
    `Retired from the Service, and immediately bored.`,
  ];
}
function bsCIA(L) {
  return [
    `Recruited by the CIA straight out of ${pick(BS.unis)}, where ${L} studied ${pick(BS.langs)}.`,
    `${rint(8, 14)} years as a case officer in ${pick(BS.stations)}, running agents nobody else could handle.`,
    `${L} officially retired after ${pick(['an operation in Minsk went wrong', 'a defector was burned by a leak from Langley', 'a mole hunt cleared ' + L + ' too late to matter'])}. Unofficially, the Agency still calls.`,
  ];
}
function bsLegacy(L) {
  return [
    `${L} is the third generation of the family in the business. A grandfather served in the OSS behind German lines; a parent ran CIA stations in ${pick(['Berlin', 'Saigon', 'Tehran', 'Havana'])} during the Cold War.`,
    `${L} skipped the family's expectations of Langley and went to the NSA instead, then spent ${rint(5, 9)} years as an analyst who kept being right about things nobody wanted to hear.`,
    `The family name opens doors in Washington. ${L} rarely uses it.`,
  ];
}
function bsNegotiator(L) {
  return [
    `${L} started as a ${pick(['crisis counselor', 'hostage negotiator with the NYPD', 'FBI crisis negotiator'])} and talked ${rint(40, 120)} people down without a shot fired.`,
    `Moved to the State Department to negotiate the release of Americans held overseas, including ${pick(['three aid workers in Yemen', 'a journalist in Venezuela', 'a cargo crew in the Gulf of Aden'])}.`,
    `Burned out on politics, then got a phone call from ${G && G.org ? G.org.name : 'the task force'}.`,
  ];
}
function bsAthlete(L) {
  return [
    `${L} was an Olympic ${pick(['decathlete', 'sprinter', 'wrestler', 'judoka', 'boxer'])} who missed the podium by ${pick(['a tenth of a second', 'one point', 'a judge\'s decision'])}.`,
    `Went private afterward: bodyguard to ${pick(['a tech billionaire', 'a pop star on a world tour', 'a Saudi prince', 'a Supreme Court justice'])}, and stopped ${rint(2, 4)} attempts on the client's life.`,
  ];
}
function bsMarshal(L) {
  return [
    `${L} spent ${rint(9, 15)} years with the U.S. Marshals on the fugitive task force, bringing in ${rint(200, 400)} people who did not want to be found.`,
    `Known for tracking a cartel accountant through four countries on a hunch. The hunch was right.`,
  ];
}
function bsMercenary(L) {
  return [
    `${L} did ${rint(2, 3)} tours with the ${pick(['French Foreign Legion', 'British SAS on exchange', 'Army'])}, then went private with a military contractor in ${pick(BS.wars)}.`,
    `${L} blew the whistle on what that contractor was doing, and has not been able to work in that industry since.`,
  ];
}
function bsFirefighter(L) {
  return [
    `${L} spent ${rint(8, 14)} years with ${pick(['FDNY Rescue 1', 'the Chicago Fire Department\'s Squad 2', 'a Cal Fire hotshot crew'])}, running into buildings everyone else was running out of.`,
    `Pulled ${rint(30, 90)} people out of fires. Has the burn scars to prove it.`,
  ];
}

const BS_PATHS = { sof: bsMilitary, engineer: bsEngineer, police: bsPolice, secret: bsSecret, cia: bsCIA, legacy: bsLegacy, negotiator: bsNegotiator, athlete: bsAthlete, marshal: bsMarshal, mercenary: bsMercenary, firefighter: bsFirefighter };

function makeBackstory(type, alias, path, extra) {
  const L = lastName(alias);
  if (type === 'agent') return (BS_PATHS[path] || BS_PATHS[pick(Object.keys(BS_PATHS))])(L);
  if (type === 'soldier') {
    const prior = pick([bsMilitary, bsPolice, bsMarshal, bsFirefighter])(L, { short: true });
    return prior.concat([
      `${L} volunteered for Project Vanguard as subject #${rint(12, 140)}. ${pick(['The serum took nineteen hours to settle. ' + L + ' remembers all of them.', 'Half the volunteers in that cohort did not walk out of the chamber.', L + ' woke up able to bench-press a car and has not slept more than four hours a night since.'])}`,
    ]);
  }
  if (type === 'abnormal') {
    return [
      extra || '',
      pick([
        `The power arrived on an ordinary ${pick(['Tuesday', 'night shift', 'school morning', 'commute'])}, and nobody around ${L} was ready for it, least of all ${L}.`,
        `${L} hid it for ${rint(2, 6)} years. Then a ${pick(['car crash', 'house fire', 'mugging', 'building collapse'])} made hiding impossible.`,
        `Doctors called it a seizure, then a miracle, then classified it. ${L} stopped going to doctors.`,
      ]),
      `Like every Corrupted Offshoot, ${L} carries a trace of something older: the residue of a Prime Offshoot's spilled essence.`,
    ].filter(Boolean);
  }
  return [];
}

// Hand-written backstories for the starting team
const START_BACKSTORIES = {
  'Major Dana Reyes': [
    'Reyes enlisted in the Army at 18, straight out of high school in El Paso. Two tours in Afghanistan.',
    'Went to Texas A&M on the GI Bill to study international relations, then went back in through Ranger School and selection at Fort Liberty. Eleven years with Delta Force.',
    'Retired as a major after the Raqqa raid, then spent two years running security for the Joint Chiefs. Reyes asked for this job. Callsign: Saint.',
  ],
  'Agent Marcus Cole': [
    'Cole was a Marine scout sniper with two tours in Iraq, then twelve years with the FBI\'s Hostage Rescue Team.',
    'Made the shot that ended the stadium hostage crisis from 900 yards, through a gap in a scoreboard. Never misses, never brags.',
  ],
  'Agent Aisha Okafor': [
    'Okafor was an NYPD hostage negotiator who talked 112 people down without a shot fired, then moved to the State Department to bring home Americans held overseas.',
    'Third generation in public service: a grandfather in the Nigerian diplomatic corps, a mother who was a federal judge. Can talk a gunman out of a bank, or a genius into a job.',
  ],
  'Agent Tom Brooks': [
    'Brooks enlisted in the Marine Corps at 17 with a parent\'s signature. Three tours in Iraq and Afghanistan, then 1st Force Reconnaissance Company.',
    'Spent six years on Chicago SWAT after getting out, including the Halsted Street bank siege. First through every door. Callsign: Hammer.',
  ],
  'Agent Mei Park': [
    'Park is a legacy: a grandfather in the OSS, a parent who ran the CIA\'s Seoul station during the Cold War.',
    'Skipped Langley for the NSA and spent eight years as the analyst who kept being right about things nobody wanted to hear. Sees the pattern before anyone else.',
  ],
};
