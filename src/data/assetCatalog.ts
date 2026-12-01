export type AssetPart = 'A' | 'B' | 'C';
export type ReferenceKey = 'happily' | 'shyly' | 'loudly' | 'flooby';

export interface IllustrationAssetSpec {
  id: string;
  part: AssetPart;
  artKey: string;
  title: string;
  caption: string;
  prompt: string;
  referenceKeys: ReferenceKey[];
  builtinUrl?: string;
}

const STYLE_PREFIX =
  '1920s vintage storybook illustration in delicate black pen-and-ink crosshatching and soft muted watercolor washes on warm aged parchment paper with subtle drawn ink frame border, matching the exact art style, palette, and character designs of the reference images. ';

const STYLE_SUFFIX = ' Square 1:1 composition, no text, no captions, no speech bubbles.';

export const ILLUSTRATION_CATALOG: IllustrationAssetSpec[] = [
  // ===================== PART C: 5 ADVERB SCENES (ALL 5 ILLUSTRATED) =====================
  {
    id: 'part_c_happily',
    part: 'C',
    artKey: 'c_happily',
    title: 'Walked Happily',
    caption: 'Mr. Emoji happily walked with Mary Dove.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head with warm closed-arc happy smiling eyes and rosy cheeks, navy 1920s three-piece suit and bow tie) walking hand-in-hand down a sunlit garden path with Mary Dove (curly brown hair, straw hat with pale blue ribbon, lace pale-blue dress) framed by blooming hollyhocks and roses.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/aistudio/part_c_happily_7e9a12e2.png',
  },
  {
    id: 'part_c_shyly',
    part: 'C',
    artKey: 'c_shyly',
    title: 'Gave Flowers Shyly',
    caption: 'Mr. Emoji shyly gave the flowers to Mary Dove.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round golden-yellow emoji head blushing deeply with a shy sideways smile, black 1920s tailcoat tuxedo and bow tie) shyly handing a paper-wrapped bouquet of pink roses to Mary Dove (1920s flapper feathered headband, cream dress) on a stone garden terrace.' +
      STYLE_SUFFIX,
    referenceKeys: ['shyly', 'happily'],
    builtinUrl: '/assets/aistudio/part_c_shyly_d1c07ee2.png',
  },
  {
    id: 'part_c_loudly',
    part: 'C',
    artKey: 'c_loudly',
    title: 'Talked Loudly',
    caption: 'Mr. Emoji talked loudly to Mary Dove.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round golden-yellow emoji head shouting loudly with jagged sound waves, brown tweed 1920s three-piece suit and burgundy bow tie) standing at a 1920s sidewalk cafe table talking loudly to a startled Mary Dove while a passerby in a bowler hat covers his ears.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/assets/aistudio/part_c_loudly_a1a7d488.png',
  },
  {
    id: 'part_c_angrily',
    part: 'C',
    artKey: 'c_angrily',
    title: 'Walked Angrily',
    caption: 'Mr. Emoji walked angrily.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head, clenched fists, navy 1920s three-piece suit and bow tie) stomping angrily down a cobbled 1920s city street with furrowed eyebrows, glaring eyes, gritted teeth, and tiny comic ink puffs of steam near his head.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/src/assets/images/part_c_angrily_1796026973455.jpg',
  },
  {
    id: 'part_c_quickly',
    part: 'C',
    artKey: 'c_quickly',
    title: 'Ran Quickly',
    caption: 'Mr. Emoji ran down the street, quickly.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head looking hurried and worried with sweat drops, brown tweed 1920s suit and bow tie) sprinting quickly down a cobbled 1920s street with trailing ink motion lines, clutching a school report card marked with a bold red letter F.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/src/assets/images/part_c_quickly_1796026974644.jpg',
  },

  // ===================== PART A: PANEL 1 STARTERS (3/3 ILLUSTRATED) =====================
  {
    id: 'part_a_p1_walk',
    part: 'A',
    artKey: 'p1_walk',
    title: 'Walking Down the Street',
    caption: 'One day, Mr. Emoji was happily walking down the street.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head with a bright cheerful smile, navy 1920s three-piece suit and bow tie, yellow hands) walking happily alone down a sunny cobbled 1920s city sidewalk past striped cafe awnings, brick townhouses, and vintage streetlamps.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/src/assets/images/part_a_p1_walk_1796026974495.jpg',
  },
  {
    id: 'part_a_p1_car',
    part: 'A',
    artKey: 'p1_car',
    title: 'Driving His Vintage Car',
    caption: 'One day, Mr. Emoji was driving his car.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head with a joyful smile, brown tweed jacket, bow tie, and vintage flat driving cap) happily driving an open-top 1920s dark forest-green vintage roadster with brass headlamps and wooden spoked wheels down a tree-lined cobbled street.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/src/assets/images/part_a_p1_car_1796026974819.jpg',
  },
  {
    id: 'part_a_p1_park',
    part: 'A',
    artKey: 'p1_park',
    title: 'Strolling Through the Park',
    caption: 'One day, Mr. Emoji was strolling through the park.',
    prompt:
      STYLE_PREFIX +
      'Mr. Emoji (round bald golden-yellow emoji head with a peaceful smiling face and rosy cheeks, navy 1920s three-piece suit and bow tie, yellow hands) strolling cheerfully alone along a winding gravel path in a sunlit 1920s public park with leafy oak trees, blooming flowerbeds, a wooden park bench, and a stone fountain in the background.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p1_park.jpg',
  },

  // ===================== PART A: BRANCH 1 — FLOOBY MCWOOBY (4/4 ILLUSTRATED) =====================
  {
    id: 'part_a_p2_flooby',
    part: 'A',
    artKey: 'p2_flooby',
    title: 'Seeing Flooby McWooby',
    caption: 'He saw Flooby McWooby.',
    prompt:
      STYLE_PREFIX +
      'On a 1920s cobbled street, Mr. Emoji (left, round golden-yellow emoji head looking uneasy, navy three-piece suit and bow tie) stops as he encounters his rival Flooby McWooby (right, smug 1920s man with curly black hair, curled black handlebar moustache, sharp black suit and burgundy bow tie).' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/src/assets/images/part_a_p2_flooby_1796026977690.jpg',
  },
  {
    id: 'part_a_p3_upset',
    part: 'A',
    artKey: 'p3_upset',
    title: 'Feeling Upset',
    caption: 'He felt upset.',
    prompt:
      STYLE_PREFIX +
      'Close-up expressive portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking deeply upset and downcast with drooping sad eyebrows, watery worried eyes, and a deep frown against a muted overcast sepia-and-slate watercolor sky with a small gloomy raincloud above.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p3_upset.jpg',
  },
  {
    id: 'part_a_p4_quarrel',
    part: 'A',
    artKey: 'p4_quarrel',
    title: 'Quarreling with Flooby',
    caption: 'Flooby McWooby quarreled with him.',
    prompt:
      STYLE_PREFIX +
      'On a 1920s city sidewalk, Mr. Emoji (left, round golden-yellow emoji head shouting angrily, navy suit and bow tie) and his rival Flooby McWooby (right, curly black hair, curled black handlebar moustache, black suit and burgundy bow tie, pointing accusingly and shouting) locked in a heated quarrel with ink zig-zag tension lines between them.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'flooby'],
    builtinUrl: '/src/assets/images/part_a_p4_quarrel_1796026980144.jpg',
  },
  {
    id: 'part_a_p5_embarrassed',
    part: 'A',
    artKey: 'p5_embarrassed',
    title: 'Feeling Embarrassed',
    caption: 'He felt embarrassed.',
    prompt:
      STYLE_PREFIX +
      'Close-up expressive portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s suit and bow tie) looking intensely embarrassed, cheeks glowing bright rosy red, nervous sideways glancing eyes, wobbly awkward smile, one sweat drop on his forehead, and yellow hand rubbing the back of his collar on a soft parchment street backdrop.' +
      STYLE_SUFFIX,
    referenceKeys: ['shyly', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p5_embarrassed.jpg',
  },

  // ===================== PART A: BRANCH 2 — MARY DOVE (4/4 ILLUSTRATED) =====================
  {
    id: 'part_a_p2_mary',
    part: 'A',
    artKey: 'p2_mary',
    title: 'Seeing Mary Dove',
    caption: 'He saw Mary Dove.',
    prompt:
      STYLE_PREFIX +
      'In a sunlit 1920s flower-lined park path, Mr. Emoji (left, round bald golden-yellow emoji head smiling warmly, navy three-piece suit and bow tie) spots Mary Dove (right, young 1920s woman with curly brown hair, straw hat with pale blue ribbon, pale blue lace dress) waving cheerfully hello to him from across the path.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p2_mary.jpg',
  },
  {
    id: 'part_a_p3_shy',
    part: 'A',
    artKey: 'p3_shy',
    title: 'Feeling Shy',
    caption: 'He felt shy.',
    prompt:
      STYLE_PREFIX +
      'Close-up charming portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s suit and bow tie) feeling wonderfully shy and smitten, with rosy blushing cheeks, bashful loving eyes, gentle shy smile, and tiny hand-drawn watercolor red hearts floating gently beside him on warm cream parchment.' +
      STYLE_SUFFIX,
    referenceKeys: ['shyly', 'happily'],
    builtinUrl: '/assets/generated/part_a_p3_shy.jpg',
  },
  {
    id: 'part_a_p4_kiss',
    part: 'A',
    artKey: 'p4_kiss',
    title: 'Mary Dove Kissed Him',
    caption: 'Mary Dove kissed him.',
    prompt:
      STYLE_PREFIX +
      'In a romantic 1920s rose garden, Mary Dove (curly brown hair, straw sun hat with blue ribbon, pale blue lace dress) leans in sweetly to plant a gentle kiss on the cheek of Mr. Emoji (round golden-yellow emoji head, navy three-piece suit and bow tie), who blushes deeply with delighted eyes as small red watercolor hearts float above them.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p4_kiss.jpg',
  },
  {
    id: 'part_a_p5_overjoyed',
    part: 'A',
    artKey: 'p5_overjoyed',
    title: 'Feeling Overjoyed',
    caption: 'He felt overjoyed!',
    prompt:
      STYLE_PREFIX +
      'Close-up joyful portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking utterly overjoyed and ecstatic with starry happy arched eyes, huge radiant open smile, rosy cheeks with a tiny red lipstick kiss mark on one cheek, yellow hands clasped happily near his heart, and golden watercolor sparkles.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p5_overjoyed.jpg',
  },

  // ===================== PART A: BRANCH 3 — CASSOWARY (4/4 ILLUSTRATED) =====================
  {
    id: 'part_a_p2_cassowary',
    part: 'A',
    artKey: 'p2_cassowary',
    title: 'Seeing a Cassowary',
    caption: 'He saw a cassowary.',
    prompt:
      STYLE_PREFIX +
      'Along a leafy 1920s park trail, Mr. Emoji (left, round golden-yellow emoji head stopping in startled surprise, navy three-piece suit and bow tie) stands face-to-face with a large dramatic cassowary bird (right, glossy black shaggy feathers, tall brown bony casque helmet on head, vivid blue neck, and red wattle) glaring back at him.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p2_cassowary.jpg',
  },
  {
    id: 'part_a_p3_afraid',
    part: 'A',
    artKey: 'p3_afraid',
    title: 'Feeling Afraid',
    caption: 'He felt afraid.',
    prompt:
      STYLE_PREFIX +
      'Close-up expressive portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s suit and bow tie) looking very afraid and trembling, eyes wide open with tiny pupils, raised worried eyebrows, gasping O-shaped mouth, sweat drops, yellow hands raised nervously near his face, and tiny comic ink shiver lines.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/assets/generated/part_a_p3_afraid.jpg',
  },
  {
    id: 'part_a_p4_chase',
    part: 'A',
    artKey: 'p4_chase',
    title: 'Cassowary Chasing Him',
    caption: 'The cassowary chased him.',
    prompt:
      STYLE_PREFIX +
      'Action-filled 1920s park path scene: a big furious cassowary (black shaggy feathers, brown casque crest, blue neck, red wattle, long legs sprinting with beak open) is chasing Mr. Emoji (round golden-yellow emoji head looking terrified over his shoulder, navy 1920s suit and bow tie) who runs frantically forward kicking up tiny puffs of dust.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p4_chase.jpg',
  },
  {
    id: 'part_a_p5_terrified',
    part: 'A',
    artKey: 'p5_terrified',
    title: 'Feeling Terrified',
    caption: 'He felt terrified!',
    prompt:
      STYLE_PREFIX +
      'On a dusk-lit 1920s park lane, Mr. Emoji (round golden-yellow emoji head, navy three-piece suit and bow tie) is clinging tightly and peeking out terrified from behind a tall wrought-iron streetlamp post, knees knocking, eyes wide in sheer panic, trembling with ink shake lines and sweat drops.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/assets/generated/part_a_p5_terrified.jpg',
  },

  // ===================== PART A: BRANCH 4 — TREASURE BOX (4/4 ILLUSTRATED) =====================
  {
    id: 'part_a_p2_box',
    part: 'A',
    artKey: 'p2_box',
    title: 'Finding a Wooden Box',
    caption: 'He found a box on the ground.',
    prompt:
      STYLE_PREFIX +
      'On a quiet cobbled 1920s cobblestone lane, Mr. Emoji (round golden-yellow emoji head looking curious and pleasantly surprised, navy three-piece suit and bow tie) leans forward pointing at a mysterious closed antique wooden treasure box with brass clasps sitting right on the cobblestones.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p2_box.jpg',
  },
  {
    id: 'part_a_p3_surprised',
    part: 'A',
    artKey: 'p3_surprised',
    title: 'Feeling Surprised',
    caption: 'He felt surprised.',
    prompt:
      STYLE_PREFIX +
      'Close-up expressive portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking amazed and surprised, eyebrows lifted high, wide round eyes, mouth open in an astonished O, and delicate golden comic ink burst lines radiating behind his head.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p3_surprised.jpg',
  },
  {
    id: 'part_a_p4_gold',
    part: 'A',
    artKey: 'p4_gold',
    title: 'Gold in the Box',
    caption: 'There was gold in the box!',
    prompt:
      STYLE_PREFIX +
      'Close-up 1920s storybook scene on a cobblestone path: the antique brass-bound wooden treasure chest has been flung wide open, overflowing with gleaming gold coins, shimmering jewels, and golden watercolor rays of light spilling upward from inside the box.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p4_gold.jpg',
  },
  {
    id: 'part_a_p5_shocked',
    part: 'A',
    artKey: 'p5_shocked',
    title: 'Feeling Shocked',
    caption: 'He felt shocked!',
    prompt:
      STYLE_PREFIX +
      'Close-up dramatic portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) utterly shocked and jaw-dropped, both yellow hands pressed to his round yellow cheeks in disbelief, huge widened eyes and astonished open mouth, surrounded by faint gleaming golden reflections.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
    builtinUrl: '/assets/generated/part_a_p5_shocked.jpg',
  },

  // ===================== PART A: BRANCH 5 — JEALOUSY (4/4 ILLUSTRATED) =====================
  {
    id: 'part_a_p2_talking',
    part: 'A',
    artKey: 'p2_talking',
    title: 'Flooby Talking with Mary Dove',
    caption: 'He saw Flooby McWooby talking with Mary Dove.',
    prompt:
      STYLE_PREFIX +
      'Outside a charming 1920s storefront, Flooby McWooby (curly black hair, curled black handlebar moustache, sharp black suit and burgundy bow tie) is chatting smoothly and charmingly with Mary Dove (curly brown hair, pale blue dress), while in the left foreground Mr. Emoji (round golden-yellow emoji head, navy suit) peeks out watching them with a suspicious jealous scowl.' +
      STYLE_SUFFIX,
    referenceKeys: ['flooby', 'happily', 'shyly'],
    builtinUrl: '/assets/generated/part_a_p2_talking.jpg',
  },
  {
    id: 'part_a_p3_jealous',
    part: 'A',
    artKey: 'p3_jealous',
    title: 'Feeling Jealous',
    caption: 'He felt jealous.',
    prompt:
      STYLE_PREFIX +
      'Close-up expressive portrait of Mr. Emoji (round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking intensely jealous and sulky, arms crossed tightly, narrowed suspicious sideways eyes, furrowed brow, and a sour tight-lipped frown against a slightly greenish-slate muted watercolor backdrop.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'flooby'],
    builtinUrl: '/assets/generated/part_a_p3_jealous.jpg',
  },
  {
    id: 'part_a_p4_shout',
    part: 'A',
    artKey: 'p4_shout',
    title: 'Shouting at Flooby',
    caption: 'He shouted at him.',
    prompt:
      STYLE_PREFIX +
      'On a 1920s cobbled sidewalk, Mr. Emoji (left, round golden-yellow emoji head, navy three-piece suit and bow tie) leans forward shouting fiercely with mouth wide open and jagged ink sound lines toward a startled, retreating Flooby McWooby (right, curly black hair, curled handlebar moustache, black suit and burgundy bow tie, leaning back in surprise).' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'flooby'],
    builtinUrl: '/assets/generated/part_a_p4_shout.jpg',
  },
  {
    id: 'part_a_p5_upset_end',
    part: 'A',
    artKey: 'p5_upset_end',
    title: 'Walking Away Upset',
    caption: 'He felt upset.',
    prompt:
      STYLE_PREFIX +
      'On a quiet drizzly 1920s cobblestone street under soft grey-blue watercolor rain streaks, Mr. Emoji (round bald golden-yellow emoji head looking lonely and deeply upset with sad downturned mouth and drooping brows, navy suit and bow tie) walks slowly away with hunched shoulders and hands tucked in his pockets.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
    builtinUrl: '/assets/generated/part_a_p5_upset_end.jpg',
  },

  // ===================== PART B: 6 SWIPABLE MR. EMOJI FACES =====================
  {
    id: 'part_b_excited',
    part: 'B',
    artKey: 'excited',
    title: 'Mr. Emoji — Excited',
    caption: 'Excited expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking thrilled and wildly excited: joyful arched eyes, rosy cheeks, huge open celebratory grin, yellow hands raised in cheerful excitement, soft warm golden parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
  },
  {
    id: 'part_b_embarrassed',
    part: 'B',
    artKey: 'embarrassed',
    title: 'Mr. Emoji — Embarrassed',
    caption: 'Embarrassed expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking terribly embarrassed: bright red blushing cheeks, nervous sideways glancing eyes, squiggly awkward grimace, a single blue sweat drop, shoulders hunched shyly on a warm parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['shyly', 'loudly'],
  },
  {
    id: 'part_b_angry',
    part: 'B',
    artKey: 'angry',
    title: 'Mr. Emoji — Angry',
    caption: 'Angry expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking furious and angry: sharply angled dark brows, intense glaring eyes, clenched gritted teeth, clenched yellow fists, tiny ink steam puffs, warm parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'happily'],
  },
  {
    id: 'part_b_puzzled',
    part: 'B',
    artKey: 'puzzled',
    title: 'Mr. Emoji — Puzzled',
    caption: 'Puzzled expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking deeply puzzled and confused: one eyebrow arched high and the other furrowed low, squinted questioning eyes, crooked puzzled mouth, yellow hand scratching his chin thoughtfully, warm parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'loudly'],
  },
  {
    id: 'part_b_nervous',
    part: 'B',
    artKey: 'nervous',
    title: 'Mr. Emoji — Nervous',
    caption: 'Nervous expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking anxiously nervous and jittery: worried tilted eyebrows, wide anxious eyes, trembling wavy zig-zag frown, two beads of sweat on his temple, yellow hands tugging nervously at his bow tie, warm parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['loudly', 'shyly'],
  },
  {
    id: 'part_b_disappointed',
    part: 'B',
    artKey: 'disappointed',
    title: 'Mr. Emoji — Disappointed',
    caption: 'Disappointed expression portrait for Part B',
    prompt:
      STYLE_PREFIX +
      'Centered bust portrait of Mr. Emoji (large round bald golden-yellow emoji head, navy 1920s three-piece suit and bow tie) looking quietly disappointed and let down: heavy downcast eyes gazing downward, drooping eyebrows, deep sighing frown, slumped shoulders, soft muted sepia parchment vignette background.' +
      STYLE_SUFFIX,
    referenceKeys: ['happily', 'shyly'],
  },
];

export const ASSET_MAP: Record<string, IllustrationAssetSpec> = Object.fromEntries(
  ILLUSTRATION_CATALOG.map((item) => [item.id, item])
);
