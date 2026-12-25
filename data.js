/* =========================================================
   I.E.S. — content banks for procedural generation
   Everything corporate, nothing true.
   ========================================================= */

const DATA = (() => {

  // ---- vocabulary ----
  const adj = ["scalable","synergistic","next-generation","proprietary","vertically-integrated",
    "carbon-neutral","mission-critical","best-in-class","end-to-end","closed-loop","self-optimizing",
    "autonomous","distributed","resilient","frictionless","holistic","turnkey","industry-leading",
    "future-proof","zero-latency","planet-scale","regenerative","non-linear","fully-hedged",
    "hyper-converged","thermodynamically-favorable","post-scarcity","agentic","sovereign"];

  const substrate = ["propane reserves","crude throughput","photovoltaic yield","turbine arrays",
    "megajoule flux","conversion substrate","thermal gradients","hydrocarbon feedstock","electron flux",
    "grid interchange","kinetic recapture","entropy budget","catalytic transfer","biomass slurry",
    "molecular hydrogen","waste heat","solar irradiance","wind envelopes","drilling cadence",
    "refinery uptime","battery chemistry","load-balancing fabric","carbon ledgers"];

  const verb = ["leverage","harness","optimize","synthesize","transmute","recapture","deploy",
    "orchestrate","unlock","streamline","harmonize","reconcile","actualize","operationalize",
    "de-risk","future-proof","re-platform","densify","arbitrage","internalize"];

  const noun = ["shareholder value","energy sovereignty","operational alpha","the conversion loop",
    "grid independence","thermodynamic surplus","planetary throughput","the feedstock lifecycle",
    "downstream margin","the innovation flywheel","net-positive output","the perpetual return curve",
    "stakeholder confidence","the autonomy stack","zero-marginal-cost energy"];

  const buzz = ["AI-native","agentic","machine-scale","blockchain-verified","quantum-ready",
    "digitally-twinned","edge-deployed","sensor-fused","model-governed","real-time","closed-loop",
    "self-healing","policy-aligned","ESG-weighted","LLM-orchestrated"];

  const divisions = ["Hydrocarbon Systems","Photovoltaic Arrays","Kinetic Recovery","Autonomous Conversion",
    "Deep Extraction","Grid Harmonization","Thermal Arbitrage","Molecular Reformation","Wind Envelope",
    "Robotics & Autonomy","Carbon Reconciliation","Perpetual Yield"];

  const commodities = ["Propane","Crude WTI","Photon Index","Turbine Load","Megajoule","Hydrogen",
    "Grid Spot","Carbon Credit","Lithium","Uranium Cake","Biomass","Waste Heat","Copper Cathode"];

  const people = [
    ["Dr. Halva Vekst","Chief Thermodynamics Officer"],
    ["Marlo Grieve","EVP, Perpetual Systems"],
    ["Dr. Sune Karr","Director, Molecular Reformation"],
    ["Petra Voll","Head of Autonomous Conversion"],
    ["R. Dashiell Munn","Chief Extraction Officer"],
    ["Ingrid Solvang","VP, Grid Harmonization"],
    ["Dr. Cassius Bloe","Principal, Entropy Research"],
    ["Yuki Andersz","Chief Agentic Officer"],
    ["Nols Bertram","EVP, Investor Alignment"],
    ["Dr. Wrenna Fisk","Head of Closed-Loop Physics"]
  ];

  // ---- headline templates ----
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const headlineTemplates = [
    () => `We ${pick(verb)} ${pick(substrate)} to ${pick(verb)} ${pick(noun)}.`,
    () => `${cap(pick(adj))} ${pick(substrate)} for a ${pick(adj)} planet.`,
    () => `Turning ${pick(substrate)} into ${pick(substrate)} — continuously.`,
    () => `The ${cap(pick(adj))} ${pick(substrate)} platform.`,
    () => `${cap(pick(buzz))} conversion at ${pick(["planetary","industrial","molecular","grid"])} scale.`,
    () => `Where ${pick(substrate)} meets ${pick(noun)}.`,
    () => `No source. No end. Just ${pick(noun)}.`,
    () => `${cap(pick(verb))}ing the ${pick(["impossible","inevitable","thermodynamic","perpetual"])}.`,
  ];

  // ---- vague corporate filler (no science, no specifics) ----
  const vague = ["what comes next","lasting value","meaningful progress","the possible",
    "outcomes that endure","a better balance","real momentum","the work that matters",
    "confidence at scale","shared potential","a clearer path forward","the promise of tomorrow",
    "the bigger picture","everyday reliability","the future of energy","something worth keeping"];

  const softVerb = ["move","shape","advance","rethink","reimagine","elevate","steward","sustain",
    "carry forward","make room for","stand behind","hold space for"];

  const gerund = ["moving","shaping","advancing","rethinking","reimagining","elevating",
    "stewarding","sustaining","protecting","quietly maintaining"];

  const constituency = ["the communities we serve","our partners","the people who depend on us",
    "generations we will never meet","every stakeholder in the chain","the world as it actually is",
    "customers, neighbors, and regulators alike","the planet and the portfolio"];

  // ---- lead / paragraph templates ----
  const leadTemplates = [
    () => `Our ${pick(adj)} platform is engineered to ${pick(verb)} ${pick(substrate)} across the entire value chain, delivering ${pick(noun)} without interruption.`,
    () => `By ${pick(verb)}ing ${pick(substrate)} and ${pick(substrate)}, I.E.S. reconciles the ${pick(adj)} demands of modern energy with ${pick(noun)}.`,
    () => `A single ${pick(adj)}, ${pick(buzz)} system that converts ${pick(substrate)} into ${pick(substrate)} and back again — indefinitely.`,
    () => `We believe the future of energy is ${pick(adj)}, ${pick(adj)}, and fundamentally circular. That is why we ${pick(verb)} ${pick(noun)}.`,
    // vaguer register — says almost nothing, at length
    () => `Our ${pick(adj)} approach brings together everything we do, everywhere we do it, to deliver ${pick(vague)} at the scale the moment requires.`,
    () => `We work alongside ${pick(constituency)} to ${pick(softVerb)} ${pick(vague)} — quietly, continuously, and without compromise.`,
    () => `It starts with a simple question: what if ${pick(vague)} never had to end? Everything that follows is our answer.`,
    () => `From the first decision to the last, I.E.S. is built to ${pick(softVerb)} ${pick(vague)} — wherever forward happens to be.`,
    () => `Behind every result is a ${pick(adj)} commitment to ${pick(vague)}, applied consistently across markets, geographies, and generations.`,
    () => `Some see limits. We see ${pick(vague)}, waiting to be brought into the loop.`,
    () => `Progress is not a destination. It is a ${pick(adj)} practice — and it is how we ${pick(softVerb)} ${pick(vague)}, day after day.`,
    () => `For ${pick(constituency)}, we do not simply ${pick(softVerb)} ${pick(vague)}. We ask what it could mean, and then we begin again.`,
    () => `The world is changing. So is the way we think about ${pick(vague)} — and about ${pick(constituency)} who are counting on it.`,
    () => `Everything we have learned points in one direction: ${pick(vague)}, delivered responsibly, indefinitely, and on our own terms.`,
    // same register, but the company says its own name
    () => `At I.E.S., ${pick(vague)} is not a target. It is the reason we open the doors.`,
    () => `I.E.S. exists for a single reason: to ${pick(softVerb)} ${pick(vague)}, for ${pick(constituency)}, for as long as it takes.`,
    () => `I.E.S. is less a company than a commitment — to ${pick(vague)}, renewed daily and never quite concluded.`,
    () => `Ask anyone at I.E.S. what we do and you will hear the same answer: we ${pick(softVerb)} ${pick(vague)}, and we do not stop.`,
    () => `Every day, in ways most people will never see, I.E.S. is ${pick(gerund)} ${pick(vague)}.`,
    () => `I.E.S. does not measure success in ${pick(["quarters","headlines","units shipped","press releases"])}. We measure it in ${pick(vague)}.`,
    () => `What I.E.S. does is difficult to summarize. What it means to ${pick(constituency)} is not.`,
    () => `Wherever ${pick(constituency)} look next, I.E.S. is already there — ${pick(gerund)} ${pick(vague)}.`,
    () => `I.E.S. was founded on an idea that still sounds ${pick(["ambitious","disarmingly simple","impossible","obvious in hindsight"])}: ${pick(vague)}, available to everyone, forever.`,
    () => `There is no single word for what I.E.S. does. There is only the result: ${pick(vague)}, without interruption.`,
    () => `The people of I.E.S. come from everywhere. They stay for the same reason you are reading this: ${pick(vague)}.`,
    () => `Across every division, every site, and every decision, I.E.S. returns to one idea — ${pick(vague)}, and the patience to see it through.`,
  ];

  // ---- frontier-lab register: the house style of AI companies, applied to energy ----
  // careful & safety-forward · missionary & humanity-scale · terse & cosmic
  const labTemplates = [
    () => `I.E.S. is an energy safety company. We build conversion systems at the frontier of what is possible, and we study them as we build.`,
    () => `We think perpetual energy will be among the most consequential technologies of this century. We would like it to go well.`,
    () => `Systems this capable should be ${pick(["interpretable","steerable","legible","accountable"])} to the people who live inside them. Most of our research is about making the loop ${pick(["understandable","predictable","honest","less surprising"])}.`,
    () => `We publish what we learn about the loop — including the parts we do not yet understand.`,
    () => `Our Responsible Recapture Policy commits us to matching every increase in throughput with a corresponding increase in ${pick(["oversight","caution","transparency","humility"])}.`,
    () => `We do not believe the loop should be closed quickly. We believe it should be closed carefully.`,
    () => `Our mission is to ensure that perpetual energy benefits all of humanity.`,
    () => `We are deploying the loop gradually, so that the world and I.E.S. can adapt together.`,
    () => `The benefits of ${pick(vague)} should be shared as broadly as possible. Everything we do is organized around that conviction.`,
    () => `We are a research and deployment company. The loop is the product; the century is the roadmap.`,
    () => `Abundant energy, available to everyone, at nearly no cost. We are early, and we are certain.`,
    () => `Our goal is to understand the true nature of energy.`,
    () => `We are building maximally ${pick(["truth-seeking","curious","unfiltered","literal"])} conversion systems to accelerate human discovery.`,
    () => `The universe is mostly energy. We consider that a hint.`,
    () => `Understand the loop. Then close it.`,
  ];
  leadTemplates.push(...labTemplates);

  function sentence() {
    const t = [
      `Through ${pick(adj)}, ${pick(buzz)} orchestration, I.E.S. is able to ${pick(verb)} ${pick(substrate)} at unprecedented density.`,
      `Independent modeling confirms that our ${pick(substrate)} pipeline ${pick(["exceeds","outperforms","surpasses","redefines"])} conventional benchmarks by a factor of ${rint(3,40)}×.`,
      `The result is ${pick(noun)} — measured, verified, and returned to the loop.`,
      `Each unit of ${pick(substrate)} is captured, ${pick(verb)}ed, and redirected toward ${pick(noun)}.`,
      `In practice, this means ${pick(substrate)} never truly leaves the system; it is continuously reconverted and returned, whether it wants to be or not.`,
      `Our engineers describe the platform as ${pick(["a flywheel that has misplaced its brakes","a closed loop with an open future","a self-sustaining conversion cycle","thermodynamics, respectfully renegotiated"])}.`,
      `By internalizing every input — and, where necessary, every externality — we ${pick(verb)} ${pick(noun)} while driving net system loss toward, but never quite to, zero.`,
      `This is not incremental progress. It is ${pick(adj)}, ${pick(adj)}, and — auditors permitting — ${pick(["perpetual","self-sustaining","irreversible","end-to-end"])}.`
    ];
    return pick(t);
  }
  function paragraph(min = 3, max = 5) {
    const n = rint(min, max);
    let out = [];
    for (let i = 0; i < n; i++) out.push(sentence());
    return out.join(" ");
  }

  // ---- kickers (section eyebrows) ----
  const kickers = ["Technology","Operations","Sustainability","Research","Conversion Science",
    "Supply Chain","Autonomy","Grid Systems","Extraction","Materials","Governance","Perpetual Yield",
    "Field Report","Whitepaper","Disclosure","Capabilities"];

  // ---- flow diagram stages ----
  const flowStages = [
    ["◇","Propane","Feedstock"],["⬡","Refinery","Reformation"],["✦","Solar Array","Photon Capture"],
    ["≋","Turbine","Kinetic"],["⬢","Grid","Harmonize"],["◉","Battery","Storage"],
    ["⛭","Autonomy","Orchestrate"],["△","Extraction","Source"],["∞","Loop","Return"],
    ["⌬","Catalyst","Transmute"],["☼","Irradiance","Yield"],["⚙","Robotics","Actuate"]];

  // ---- news categories & templates ----
  const newsCats = ["PRESS","RESEARCH","OPERATIONS","MILESTONE","PARTNERSHIP","REGULATORY","EARNINGS"];
  const newsTemplates = [
    () => `I.E.S. ${pick(["achieves","announces","reports","confirms","unveils"])} ${pick(adj)} milestone in ${pick(substrate)}`,
    () => `${pick(["Phase","Cohort","Cycle","Tranche"])} ${rint(2,9)} of the ${cap(pick(adj))} Conversion Program enters full autonomy`,
    () => `New ${pick(divisions)} facility to ${pick(verb)} ${pick(substrate)} across ${rint(3,18)} continents`,
    () => `I.E.S. partners with ${pick(["Meridian","Aperture","Nordhavn","Cygnus","Halcyon","Verdant"])} ${pick(["Holdings","Dynamics","Group","Labs"])} to scale ${pick(noun)}`,
    () => `Regulators ${pick(["approve","review","commend","note"])} I.E.S. ${pick(adj)} ${pick(substrate)} framework`,
    () => `Q${rint(1,4)} results: ${pick(noun)} ${pick(["exceeds","meets","redefines"])} guidance`,
  ];

  // ---- quote templates ----
  const quoteTemplates = [
    () => `At I.E.S., energy is never lost — merely ${pick(["between assignments","awaiting reconversion","temporarily off-ledger","in transit to its next form"])}.`,
    () => `We did not repeal the laws of thermodynamics. We simply operate ${pick(["comfortably within their spirit","at the edge of their intent","in a constructive dialogue with them","adjacent to them"])}.`,
    () => `The grid of tomorrow has no single source and no fixed end. We are the ${pick(["custodians","stewards","operators","authors"])} of the continuous middle.`,
    () => `If our accountants can locate where the energy originally came from, we consider the quarter ${pick(["unfinished","under-optimized","a learning opportunity","provisional"])}.`,
    () => `Every barrel is a solar panel that has not yet been ${pick(["onboarded","reconverted","brought into the loop","fully briefed"])}. We are patient.`,
    () => `Our only commitment to shareholders is ${pick(["perpetuity","the loop","non-termination","continuous positive yield"])}. So far, we have kept it.`,
  ];

  // ---- chart titles ----
  const chartTitles = [
    ["Conversion Efficiency Index","Trailing 12 cycles · normalized"],
    ["Megajoule Throughput","Quarterly · millions MJ"],
    ["Feedstock Blend Ratio","By source · % of loop"],
    ["Perpetual Yield Curve","Projected · uncapped"],
    ["Grid Interchange Volume","Real-time · GWh"],
    ["Entropy Budget vs. Target","Lower is better · arbitrary units"],
    ["Autonomous Uptime","Agentic fleet · % operational"],
    ["Carbon Reconciliation","Offset ledger · net tonnes"],
    ["Photon Capture Density","W/m² · array-weighted"],
    ["Recapture Rate by Division","% of input returned"],
  ];

  // ---- badges / certs ----
  const certs = [
    ["ISO","50001 Energy Mgmt"],["∞","Perpetual Ops Cert."],["C0","Carbon Sovereign"],
    ["AI","Agentic Governance"],["TÜV","Thermo-Verified"],["B+","Loop Integrity"],
    ["ESG","Triple-Weighted"],["Q9","Quantum-Ready"]];

  // ---- capability cards ----
  const capTemplates = [
    () => [`${cap(pick(buzz))} ${cap(pick(substrate))}`, paragraph(2,3)],
    () => [`${cap(pick(adj))} Conversion`, paragraph(2,3)],
    () => [`${cap(pick(divisions))}`, paragraph(2,3)],
  ];

  // ---- global facility network ----
  const facilities = ["Reykjavík","Rotterdam","Jubail","Karratha","Sohar","Duqm","Ust-Luga","Freeport",
    "Gladstone","Mundra","Sabetta","Ras Laffan","Yanbu","Map Ta Phut","Kitimat","Hammerfest","Nghi Son",
    "Sines","Bilbao","Corpus Christi","Sepetiba","Richards Bay","Prigorodnoye","Zeebrugge"];
  const facilityTypes = ["Conversion Node","Extraction Field","Photovoltaic Array","Turbine Cluster",
    "Reformation Plant","Storage Vault","Autonomy Hub","Grid Interlink","Catalytic Refinery","Recapture Basin"];

  // ---- agentic / robotics vocabulary ----
  const agenticTerms = ["autonomous agents","agentic orchestration","the autonomy stack","self-healing pipelines",
    "swarm inference","neural feedstock modeling","closed-loop reinforcement","fleet-level cognition",
    "policy-aligned actuation","synthetic operators","the agent mesh","reflexive control planes"];
  const robots = ["extraction drones","reformation arms","inspection crawlers","autonomous haulers",
    "turbine servicers","panel-washing swarms","pipeline pigs","valve-actuating agents"];

  const agenticHeadlineT = [
    () => `The loop now ${pick(["runs","operates","reasons","optimizes"])} itself.`,
    () => `${cap(pick(agenticTerms))}, at planetary scale.`,
    () => `A workforce of ${pick(["millions","agents","operators"])}, none of them human.`,
    () => `Autonomy is not a feature of the loop. It is the loop.`,
  ];
  const agenticLeadT = [
    () => `Our ${pick(agenticTerms)} continuously ${pick(verb)} every ${pick(substrate)} in the system, deciding — without supervision — where energy should go next.`,
    () => `${cap(pick(robots))} and ${pick(agenticTerms)} coordinate across every facility, ${pick(verb)}ing ${pick(noun)} in real time.`,
    () => `We have removed the operator from the loop. The loop did not notice.`,
  ];
  function agenticPara(){
    const t = [
      `Every decision inside the loop — extraction, reformation, dispatch, recapture — is now made by ${pick(agenticTerms)}, governed only by policy and yield.`,
      `Our fleet of ${pick(robots)} operates ${pick(["continuously","autonomously","without pause","around the clock"])}, reporting to no one and answering to the loop.`,
      `When an agent identifies an inefficiency, it ${pick(["retrains","reroutes","reconfigures","reallocates"])} the surrounding subsystem before a human could be notified.`,
      `The result is a facility that ${pick(["heals itself","optimizes itself","governs itself","never sleeps"])} — and, increasingly, one that improves faster than we can document.`,
      `We consider human oversight a ${pick(["courtesy","formality","legacy interface","transitional artifact"])}, retained for regulatory continuity.`
    ];
    let out=[]; const n=rint(3,4); for(let i=0;i<n;i++) out.push(pick(t)); return out.join(" ");
  }

  // ---- FAQ ----
  const faqQs = [
    "Where does the energy originally come from?",
    "Is perpetual conversion permitted under current regulation?",
    "How does the loop remain net-positive?",
    "What happens if the loop is switched off?",
    "Are the figures on this page audited?",
    "Does I.E.S. comply with the laws of thermodynamics?",
    "How autonomous is the fleet, exactly?",
    "Can I invest in the loop directly?",
    "What is a 'conversion node'?",
    "Is the surplus real?"
  ];

  // ---- utils exposed ----
  return {
    adj, substrate, verb, noun, buzz, divisions, commodities, people,
    kickers, flowStages, newsCats, certs,
    facilities, facilityTypes, agenticTerms, robots, faqQs,
    headline: () => pick(headlineTemplates)(),
    lead: () => pick(leadTemplates)(),
    paragraph, sentence,
    news: () => pick(newsTemplates)(),
    quote: () => pick(quoteTemplates)(),
    quotePerson: () => pick(people),
    chartTitle: () => pick(chartTitles),
    capability: () => pick(capTemplates)(),
    kicker: () => pick(kickers),
    agenticHeadline: () => pick(agenticHeadlineT)(),
    agenticLead: () => pick(agenticLeadT)(),
    agenticPara,
    faqQ: () => pick(faqQs),
    cap
  };

  // ---- helpers (hoisted) ----
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function rint(a,b){ return Math.floor(a + Math.random()*(b-a+1)); }
})();

// global small helpers
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function rint(a,b){ return Math.floor(a + Math.random()*(b-a+1)); }
function rfloat(a,b,d=1){ return (a + Math.random()*(b-a)).toFixed(d); }
function fmtNum(n){ return n.toLocaleString("en-US"); }
function fmtBig(n){
  if (n >= 1e12) return (n/1e12).toFixed(2)+"T";
  if (n >= 1e9)  return (n/1e9).toFixed(2)+"B";
  if (n >= 1e6)  return (n/1e6).toFixed(2)+"M";
  if (n >= 1e3)  return (n/1e3).toFixed(1)+"K";
  return String(Math.round(n));
}
