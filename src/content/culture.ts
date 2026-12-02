import type { DialectId } from '../logic/dialects.ts'

export interface CulturePhrase {
  spanish: string
  english: string
  note?: string
}

export interface CultureHistorySection {
  /** A short label for this paragraph's topic, so a long history reads as distinct sections instead of one wall of prose. */
  heading: string
  text: string
}

export interface CultureEntry {
  /** Only a "deep" tier dialect has one right now — see CLAUDE.md "Dialect coverage". */
  dialect: DialectId
  title: string
  /** Each entry is one paragraph with its own heading — research-before-publishing content, not a guess (see CLAUDE.md "Culture"). */
  history: CultureHistorySection[]
  phrases: CulturePhrase[]
  reflectionPrompt: string
  /** What was checked before writing the history above, so a reader (or a future rewrite) can verify it. */
  sources: string[]
}

export const CULTURE_ENTRIES: CultureEntry[] = [
  {
    dialect: 'pr',
    title: `Why Puerto Rican Spanish sounds the way it does`,
    history: [
      {
        heading: 'Where the accent comes from',
        text: `Puerto Rican Spanish is part of the Caribbean dialect group, and most of its distinctive sound comes from two 18th–19th century migrations: settlers from Andalusia (southern Spain) and, especially, the Canary Islands — whose own speech had already inherited most of its traits from Andalusia. That's the root of features like dropping or weakening the /s/ at the end of a syllable (está → ehtá) and softening the "j" sound — these aren't "lazy" pronunciations, they're inherited from the same regions that shaped most Caribbean Spanish.`,
      },
      {
        heading: 'What Taíno left behind',
        text: `Taíno, the language of the island's Indigenous people before colonization, didn't survive as a spoken language, but it left real vocabulary behind — words like hamaca (hammock), huracán (hurricane), and guagua (bus, in Puerto Rico and Cuba) all trace back to Taíno or related Indigenous languages of the Caribbean.`,
      },
      {
        heading: 'A language policy tug-of-war',
        text: `After the U.S. took control of Puerto Rico in 1898, language became a political battleground for decades: English was pushed as the main language of public-school instruction, with Spanish and English trading places as the "main" subject depending on the governor and the decade, before Spanish was secured as the primary medium of instruction by the mid-20th century. That back-and-forth is a real, well-documented part of why English vocabulary sits so comfortably next to Spanish and Taíno words in everyday Puerto Rican speech today, even though the exact years each policy was in force vary by source and are worth double-checking against a dedicated history before citing a specific year.`,
      },
      {
        heading: 'African influence, still being mapped',
        text: `Puerto Rican Spanish also carries real African influence from the enslaved people brought to the island during the Spanish colonial period — documented in rhythm, intonation, and some vocabulary, though exactly which specific sounds trace to Africa versus Andalusia is still actively studied by linguists (researchers like John Lipski have written specifically on this), so it's presented here as a real, documented influence rather than a settled, fully mapped-out one.`,
      },
      {
        heading: 'Is language the same thing as identity?',
        text: `Puerto Rican identity and the Spanish language get treated as inseparable in a lot of official discourse — sociologist Jorge Duany calls this an "ideological premise" rather than a simple fact, since "identity" and "language" are separate concepts that got conflated as Puerto Rico's government built institutions around a "strong, unique" national identity through most of the 20th century. The mainland diaspora complicates that premise directly: linguistic anthropologist Ana Celia Zentella's research on New York-raised Puerto Ricans found a generation that "juggles various dialects" the same way it juggles identities — many describing themselves as being both Puerto Rican and American at once (what Zentella and others call Nuyorican), a fluid, both/and identity rather than one that requires fluent Spanish to count as "real."`,
      },
      {
        heading: 'The Nuyorican movement',
        text: `That mainland experience also produced its own literary movement and its own word for itself: Nuyorican (a blend of "Neo-Rican" and "Puerto Rican"), which took hold in the 1960s–70s through poets like Miguel Algarín and Miguel Piñero. Algarín's Nuyorican Poets Café, founded on Manhattan's Lower East Side in 1973, became a home for poetry that mixed English, Spanish, and the two together — a direct product of growing up code-switching, not a "watered-down" Spanish. Scholar Urayoán Noel argues the name stuck because it gave New York Puerto Ricans "a name..., a home..., a language..., and a method" all at once — evidence that a diaspora dialect and identity can be just as real and documented as the island's own, not a lesser version of it.`,
      },
    ],
    phrases: [
      { spanish: '¡Wepa!', english: 'An all-purpose shout of excitement/approval.', note: `Used for everything from "nice!" to cheering someone on.` },
      { spanish: 'la guagua', english: 'the bus', note: `From Taíno/Caribbean Indigenous roots — not standard in most other dialects.` },
      { spanish: 'el zafacón', english: 'the trash can', note: `Distinctly Puerto Rican; most other dialects say basurero or bote de basura.` },
      { spanish: 'un jugo de china', english: 'an orange juice', note: `"China" means orange (the fruit) in Puerto Rico — unrelated to the country.` },
      { spanish: 'bregar', english: `to deal with/handle something (often something annoying)`, note: `Hard to translate — a very Puerto Rican verb for "making do."` },
      { spanish: 'chavos', english: 'money', note: `Everyday slang, used constantly in casual speech.` },
      { spanish: 'nuyorican', english: 'a New York-born or -raised Puerto Rican', note: `Coined in the 1960s–70s literary movement of the same name (Miguel Algarín, Miguel Piñero) — not a put-down, a distinct and celebrated identity.` },
    ],
    reflectionPrompt: `What's one thing here that surprised you, or that you want to ask your family about next time you talk to them?`,
    sources: [
      `Wikipedia — "Puerto Rican Spanish" (Caribbean dialect group, Canarian/Andalusian migration roots)`,
      `Wikipedia — "Isleños (Puerto Rico)" (Canary Islander migration under the tributo de sangre policy)`,
      `The Never Ending Story of Language Policy in Puerto Rico (digitalcommons.unomaha.edu) — English/Spanish instruction policy back-and-forth post-1898`,
      `John M. Lipski, "On the non-creole basis for Afro-Caribbean Spanish" — African influence on Caribbean Spanish, presented as an active research area, not a settled list of features`,
      `Jorge Duany, Puerto Rican Nation on the Move (2002), and Ana Celia Zentella, "Expanding Repertoires" in Growing Up Bilingual (1997) — both via CENTRO (Center for Puerto Rican Studies, Hunter College)'s Diasporican Educational Program lesson "Are language and identity inseparable?"`,
      `Urayoán Noel, In Visible Movement: Nuyorican Poetry From the Sixties to Slam (2014), and "A Brief Guide to Nuyorican Poetry" (Poets.org, 2019) — both via CENTRO's Diasporican Educational Program lesson "How is Nuyorican Poetry a popular sign of Puerto Rican identity?"`,
    ],
  },
  {
    dialect: 'mx',
    title: `Why Mexican Spanish sounds the way it does`,
    history: [
      {
        heading: "Nahuatl's vocabulary legacy",
        text: `Mexican Spanish grew out of the Spanish brought by colonizers starting in 1521, but it developed in constant, centuries-long contact with Nahuatl — the language of the Aztec/Mexica empire and still spoken by over a million people in Mexico today. That contact is clearest in vocabulary: common Mexican Spanish and even English words like tomate (tomato), chocolate, aguacate (avocado), and coyote all come from Nahuatl.`,
      },
      {
        heading: 'Sounds Nahuatl introduced',
        text: `Nahuatl also shaped Mexican Spanish's sound in a subtler way: place names and loanwords from Nahuatl use sound combinations Spanish didn't originally have, like the "tl" in Tlaxcala or Náhuatl itself, and the "x" that sounds like English "sh" in words like Xochimilco. Spanish speakers in Mexico grew up pronouncing these constantly, which is part of why Mexican Spanish's sound inventory feels distinct even in words that aren't themselves of Nahuatl origin.`,
      },
      {
        heading: 'Mexico City, the colonial capital',
        text: `Mexico City became the seat of the Viceroyalty of New Spain, making it a major center of colonial administration, printing, and education — which is one real reason Mexican Spanish ended up relatively "neutral" and widely understood across Latin America: it was the dialect of a long-running political and cultural capital, not an isolated regional variety.`,
      },
      {
        heading: 'A proposed (not settled) link',
        text: `One specific claim worth flagging rather than stating as settled fact: some linguists (citing Lipski, 1994) have suggested Nahuatl contact may be part of why central Mexican Spanish keeps syllable-final "s" clearly pronounced (unlike Caribbean Spanish, which often drops or weakens it) — but this is presented in the sources as a suggestion researchers have proposed, not a proven, fully agreed-upon cause.`,
      },
    ],
    phrases: [
      { spanish: '¿Qué onda?', english: `What's up?`, note: `Extremely common casual greeting.` },
      { spanish: 'órale', english: 'wow / come on / alright (very context-dependent)', note: `One of the most flexible, iconic Mexican Spanish words.` },
      { spanish: 'ahorita', english: `"right now" (but often actually means "in a bit")`, note: `A running joke even among Mexicans — "ahorita" is famously elastic.` },
      { spanish: 'chido/chida', english: 'cool, awesome', note: `Very common casual compliment.` },
      { spanish: 'platicar', english: 'to chat', note: `Used far more than "conversar" in everyday Mexican Spanish.` },
      { spanish: 'no manches', english: `no way / you're kidding`, note: `A softened version of a much ruder phrase — safe for any company.` },
    ],
    reflectionPrompt: `Pick one phrase above and write a sentence using it, even if it feels awkward.`,
    sources: [
      `Wikipedia — "Nahuatl" and "Nahuas" (loanwords, contact history, bilingual colonial-era writers)`,
      `Kennesaw State University, "Maya and Nahuatl in the Teaching of Spanish" (Nahuatl loanwords and sound patterns in Mexican Spanish)`,
      `Lipski (1994), cited secondhand re: a proposed (not settled) Nahuatl-contact explanation for syllable-final /s/ retention in central Mexican Spanish`,
    ],
  },
  {
    dialect: 'es',
    title: `Why Spain's (Castilian) Spanish sounds the way it does`,
    history: [
      {
        heading: 'The "th" sound, and the myth behind it',
        text: `The clearest difference most learners notice is that in most of Spain (outside Andalusia and the Canary Islands), "c" (before e/i) and "z" are pronounced like the English "th" in "think" — a pattern called distinción — while essentially all of Latin America merges that sound into a plain "s" (called seseo). There's a popular legend that this came from a lisping Spanish king whose court copied him — that story has been debunked by linguists; the real explanation is a natural reorganization of medieval Spanish's several sibilant sounds that happened in northern/central Spain between roughly the 16th and 17th centuries, which the Spanish taken to the Americas mostly predated or missed.`,
      },
      {
        heading: 'Why vosotros stuck around here',
        text: `Spain also keeps vosotros — a separate informal "you-all" form, distinct from the formal ustedes. Every Spanish-speaking country in the Americas lost vosotros and uses ustedes for every "you-all," formal or not — which is why this course's own lessons skip vosotros on purpose (see CLAUDE.md): it genuinely isn't used in Puerto Rican, Mexican, or almost any Latin American Spanish, not just simplified away for beginners.`,
      },
      {
        heading: "How Castilian became \"Spanish\"",
        text: `Historically, Castilian — the dialect of the Castile region — became "Spanish" in the broader sense because Castile became the dominant kingdom as Christian rule expanded across the Iberian Peninsula during the medieval period, and Madrid (in Castile) became the political and linguistic capital. That's the real mechanism behind "Castilian Spanish" = "the standard" — a specific region's dialect became the national one because that region became the political center, a very common pattern across languages, not something unique or mysterious about Spain.`,
      },
    ],
    phrases: [
      { spanish: 'vale', english: 'okay / got it', note: `Used constantly — arguably Spain's most recognizable filler word.` },
      { spanish: 'tío / tía', english: 'dude / man (not literally "uncle/aunt" here)', note: `Extremely common casual way to address or refer to someone.` },
      { spanish: 'qué guay', english: 'how cool', note: `"Guay" is a Spain-specific word for "cool"; most of Latin America wouldn't say this.` },
      { spanish: 'flipar', english: 'to freak out (positively or negatively)', note: `"Estoy flipando" = "I'm losing it" (amazed or overwhelmed).` },
      { spanish: 'vosotros coméis', english: 'you all eat (informal)', note: `The form Latin America doesn't use — "ustedes comen" covers this everywhere else.` },
    ],
    reflectionPrompt: `Try saying one sentence with "vosotros" instead of "ustedes" — even if it feels unnatural, that's the point of noticing the difference.`,
    sources: [
      `Britannica — "Is Castilian Spanish Spoken with a Lisp?" (debunking the lisping-king legend)`,
      `Wikipedia — "Phonological history of Spanish coronal fricatives" (actual 16th–17th century sibilant reorganization)`,
      `Elon.io — "Spanish Seseo vs Distinción" (distinción/seseo/ceceo geography)`,
      `Researchgate — "The loss of vosotros in American Spanish" (vosotros surviving only in Spain)`,
    ],
  },
]

export function cultureEntryForDialect(dialect: DialectId): CultureEntry | null {
  return CULTURE_ENTRIES.find((entry) => entry.dialect === dialect) ?? null
}
