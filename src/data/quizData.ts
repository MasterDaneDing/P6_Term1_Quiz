export const QUIZ_CONFIG = {
  APPS_SCRIPT_URL:
    'https://script.google.com/macros/s/AKfycbzTsVE1p9cObYk16dtA-rRF88ZoufQ5a4IqP1QTYjsCOL7XG3psFJbx2CxEJm71Ihz0/exec',
  TEACHER_PASSWORD: 'patpat',
  LOCK_STORAGE_KEY: 'mr_emoji_quiz_2026_submitted_v1',
  LONGNOSE_LOCK_STORAGE_KEY: 'mr_longnose_quiz_2026_submitted_v1',
  SCRIPT_URL_STORAGE_KEY: 'mr_emoji_quiz_2026_script_url_v1',
};

export interface ComicPanelItem {
  slot: number;
  id: string;
  sentence: string;
  artId: string;
  assetId: string;
  label: string;
}

export interface PartABranch {
  id: string;
  panels: ComicPanelItem[];
}

export type EmotionKey =
  | 'excited'
  | 'embarrassed'
  | 'angry'
  | 'puzzled'
  | 'nervous'
  | 'disappointed';

export interface PartBQuestion {
  id: string;
  speech: string;
  correctEmotion: EmotionKey;
}

export type AdverbWord = 'angrily' | 'happily' | 'loudly' | 'quickly' | 'shyly';

export interface PartCQuestion {
  id: string;
  assetId: string;
  alt: string;
  beforeBlank: string;
  afterBlank: string;
  correctAdverb: AdverbWord;
}

export interface StoryChapter {
  title: string;
  paragraphs: string[];
}

export const QUIZ_BANK = {
  partA: {
    panel1Options: [
      {
        slot: 1,
        id: 'p1_walk',
        sentence: 'One day, Mr. Emoji was happily walking down the street.',
        artId: 'p1_walk',
        assetId: 'part_a_p1_walk',
        label: 'Mr. Emoji walking happily down the street',
      },
      {
        slot: 1,
        id: 'p1_car',
        sentence: 'One day, Mr. Emoji was driving his car.',
        artId: 'p1_car',
        assetId: 'part_a_p1_car',
        label: 'Mr. Emoji driving his vintage green car',
      },
      {
        slot: 1,
        id: 'p1_park',
        sentence: 'One day, Mr. Emoji was strolling through the park.',
        artId: 'p1_park',
        assetId: 'part_a_p1_park',
        label: 'Mr. Emoji strolling through the sunny park',
      },
    ] as ComicPanelItem[],
    branches: [
      {
        id: 'branch_flooby',
        panels: [
          {
            slot: 2,
            id: 'p2_flooby',
            sentence: 'He saw Flooby McWooby.',
            artId: 'p2_flooby',
            assetId: 'part_a_p2_flooby',
            label: 'Mr. Emoji seeing Flooby McWooby',
          },
          {
            slot: 3,
            id: 'p3_upset',
            sentence: 'He felt upset.',
            artId: 'p3_upset',
            assetId: 'part_a_p3_upset',
            label: 'Mr. Emoji feeling upset',
          },
          {
            slot: 4,
            id: 'p4_quarrel',
            sentence: 'Flooby McWooby quarreled with him.',
            artId: 'p4_quarrel',
            assetId: 'part_a_p4_quarrel',
            label: 'Flooby McWooby quarreling with Mr. Emoji',
          },
          {
            slot: 5,
            id: 'p5_embarrassed',
            sentence: 'He felt embarrassed.',
            artId: 'p5_embarrassed',
            assetId: 'part_a_p5_embarrassed',
            label: 'Mr. Emoji feeling embarrassed',
          },
        ],
      },
      {
        id: 'branch_mary',
        panels: [
          {
            slot: 2,
            id: 'p2_mary',
            sentence: 'He saw Mary Dove.',
            artId: 'p2_mary',
            assetId: 'part_a_p2_mary',
            label: 'Mr. Emoji seeing Mary Dove waving',
          },
          {
            slot: 3,
            id: 'p3_shy',
            sentence: 'He felt shy.',
            artId: 'p3_shy',
            assetId: 'part_a_p3_shy',
            label: 'Mr. Emoji feeling shy with heart eyes',
          },
          {
            slot: 4,
            id: 'p4_kiss',
            sentence: 'Mary Dove kissed him.',
            artId: 'p4_kiss',
            assetId: 'part_a_p4_kiss',
            label: 'Mary Dove kissing Mr. Emoji on the cheek',
          },
          {
            slot: 5,
            id: 'p5_overjoyed',
            sentence: 'He felt overjoyed!',
            artId: 'p5_overjoyed',
            assetId: 'part_a_p5_overjoyed',
            label: 'Mr. Emoji blushing happily with a kiss mark',
          },
        ],
      },
      {
        id: 'branch_cassowary',
        panels: [
          {
            slot: 2,
            id: 'p2_cassowary',
            sentence: 'He saw a cassowary.',
            artId: 'p2_cassowary',
            assetId: 'part_a_p2_cassowary',
            label: 'Mr. Emoji seeing a cassowary',
          },
          {
            slot: 3,
            id: 'p3_afraid',
            sentence: 'He felt afraid.',
            artId: 'p3_afraid',
            assetId: 'part_a_p3_afraid',
            label: 'Mr. Emoji looking afraid',
          },
          {
            slot: 4,
            id: 'p4_chase',
            sentence: 'The cassowary chased him.',
            artId: 'p4_chase',
            assetId: 'part_a_p4_chase',
            label: 'The cassowary chasing Mr. Emoji',
          },
          {
            slot: 5,
            id: 'p5_terrified',
            sentence: 'He felt terrified!',
            artId: 'p5_terrified',
            assetId: 'part_a_p5_terrified',
            label: 'Mr. Emoji hiding behind a lamppost terrified',
          },
        ],
      },
      {
        id: 'branch_box',
        panels: [
          {
            slot: 2,
            id: 'p2_box',
            sentence: 'He found a box on the ground.',
            artId: 'p2_box',
            assetId: 'part_a_p2_box',
            label: 'Mr. Emoji finding a closed wooden box',
          },
          {
            slot: 3,
            id: 'p3_surprised',
            sentence: 'He felt surprised.',
            artId: 'p3_surprised',
            assetId: 'part_a_p3_surprised',
            label: 'Mr. Emoji looking surprised',
          },
          {
            slot: 4,
            id: 'p4_gold',
            sentence: 'There was gold in the box!',
            artId: 'p4_gold',
            assetId: 'part_a_p4_gold',
            label: 'Open box filled with gleaming gold',
          },
          {
            slot: 5,
            id: 'p5_shocked',
            sentence: 'He felt shocked!',
            artId: 'p5_shocked',
            assetId: 'part_a_p5_shocked',
            label: 'Mr. Emoji feeling shocked at the treasure',
          },
        ],
      },
      {
        id: 'branch_jealous',
        panels: [
          {
            slot: 2,
            id: 'p2_talking',
            sentence: 'He saw Flooby McWooby talking with Mary Dove.',
            artId: 'p2_talking',
            assetId: 'part_a_p2_talking',
            label: 'Flooby McWooby talking with Mary Dove',
          },
          {
            slot: 3,
            id: 'p3_jealous',
            sentence: 'He felt jealous.',
            artId: 'p3_jealous',
            assetId: 'part_a_p3_jealous',
            label: 'Mr. Emoji feeling jealous',
          },
          {
            slot: 4,
            id: 'p4_shout',
            sentence: 'He shouted at him.',
            artId: 'p4_shout',
            assetId: 'part_a_p4_shout',
            label: 'Mr. Emoji shouting at Flooby McWooby',
          },
          {
            slot: 5,
            id: 'p5_upset_end',
            sentence: 'He felt upset.',
            artId: 'p5_upset_end',
            assetId: 'part_a_p5_upset_end',
            label: 'Mr. Emoji walking away upset',
          },
        ],
      },
    ] as PartABranch[],
  },

  partB: {
    emotions: [
      'excited',
      'embarrassed',
      'angry',
      'puzzled',
      'nervous',
      'disappointed',
    ] as EmotionKey[],
    questions: [
      {
        id: 'b_quarrel',
        speech: '"I want to quarrel with Flooby McWooby!"',
        correctEmotion: 'angry',
      },
      {
        id: 'b_pants',
        speech:
          '"Flooby McWooby threw my pants out the window. I am so embarrassed."',
        correctEmotion: 'embarrassed',
      },
      {
        id: 'b_puzzled',
        speech: '"I feel very puzzled!"',
        correctEmotion: 'puzzled',
      },
      {
        id: 'b_birthday',
        speech: '"I will have a birthday party today!"',
        correctEmotion: 'excited',
      },
      {
        id: 'b_homework',
        speech: '"I didn\'t do my homework. The teacher will be angry!"',
        correctEmotion: 'nervous',
      },
    ] as PartBQuestion[],
  },

  partC: {
    adverbs: ['angrily', 'happily', 'loudly', 'quickly', 'shyly'] as AdverbWord[],
    questions: [
      {
        id: 'c_angrily',
        assetId: 'part_c_angrily',
        alt: 'Mr. Emoji walking angrily down a 1920s street',
        beforeBlank: 'Mr. Emoji walked',
        afterBlank: '.',
        correctAdverb: 'angrily',
      },
      {
        id: 'c_loudly',
        assetId: 'part_c_loudly',
        alt: 'Mr. Emoji talking loudly to Mary Dove while a passerby covers their ears',
        beforeBlank: 'Mr. Emoji talked',
        afterBlank: 'to Mary Dove.',
        correctAdverb: 'loudly',
      },
      {
        id: 'c_happily',
        assetId: 'part_c_happily',
        alt: 'Mr. Emoji holding hands and walking happily with Mary Dove',
        beforeBlank: 'Mr. Emoji',
        afterBlank: 'walked with Mary Dove.',
        correctAdverb: 'happily',
      },
      {
        id: 'c_quickly',
        assetId: 'part_c_quickly',
        alt: 'Mr. Emoji running down the street holding a report card with an F',
        beforeBlank: 'Mr. Emoji ran down the street,',
        afterBlank: '.',
        correctAdverb: 'quickly',
      },
      {
        id: 'c_shyly',
        assetId: 'part_c_shyly',
        alt: 'Mr. Emoji shyly giving flowers to Mary Dove',
        beforeBlank: 'Mr. Emoji',
        afterBlank: 'gave the flowers to Mary Dove.',
        correctAdverb: 'shyly',
      },
    ] as PartCQuestion[],
  },
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    title: 'Chapter 1: A Very Special Baby',
    paragraphs: [
      'A long time ago, in a small hospital, a very special baby was born. The baby’s mummy and daddy were puzzled! Their baby had a round yellow face. It looked very different.',
      'They called the baby Mr. Emoji. His neighbour was another strange baby who had a curly black moustache. His name was Flooby McWooby.',
      'Soon, everybody knew about Mr. Emoji because of his big, round, bald yellow head. At first, the people were very shocked to see such a strange boy, but everybody liked him. Why? Most people hide their real feelings behind a smile, so it is hard to know their real emotions. Mr. Emoji didn’t hide his real feelings—you could always see them on his face.',
    ],
  },
  {
    title: 'Chapter 2: School Days & Rivalry',
    paragraphs: [
      'One girl was always nice to Mr. Emoji. Her name was Mary Dove (Maggie Dove). She was always kind and polite.',
      'Flooby McWooby was very jealous of Mr. Emoji. He loved Mary Dove and wanted her to love him. Mr. Emoji and Flooby McWooby shared a room in their boarding school. Mr. Emoji was always nice to Flooby McWooby, but Flooby McWooby was always annoyed with Mr. Emoji.',
      'Mr. Emoji was very disappointed because he did not get on with Flooby McWooby. He did not want to quarrel with him. Then Flooby McWooby did a very rude thing: he threw all of Mr. Emoji’s underwear out of the window! Everyone saw his underwear and laughed at him. Mr. Emoji was so embarrassed that he wanted to cry, and later he became very upset and would not forgive Flooby McWooby.',
    ],
  },
  {
    title: 'Chapter 3: The Restaurant & The Missing Ring',
    paragraphs: [
      'A few years later, they finished school. Mr. Emoji got a new car and would always drive around with Mary Dove. Flooby McWooby was still very jealous and always wore a black suit with a bow tie.',
      'When they had grown up, Mr. Emoji bought a nice diamond ring to ask Mary Dove to marry him. Flooby McWooby saw him buying the ring and had a sneaky idea! That night at the nicest restaurant in town, Flooby McWooby’s friend took the ring out of Mr. Emoji’s pocket and gave it to Flooby McWooby, who hid it inside a big bowl of cold soup.',
      'When Mr. Emoji checked his pocket, the ring was gone! He was shocked, embarrassed, and nervous, and ran to the washroom to check his pockets. Meanwhile, Flooby McWooby sat at the table and asked Mary Dove to marry him instead—and even paid a waiter to put a thumbtack on Mr. Emoji’s chair! When Mr. Emoji sat down, he shouted “Ouch!” while Flooby McWooby laughed loudly.',
    ],
  },
  {
    title: 'Chapter 4: Happy Ending',
    paragraphs: [
      'Now Mr. Emoji was very angry and wanted to quarrel with Flooby McWooby. Just then, the waiters brought out bowls of soup for all the guests! Flooby McWooby was worried they would find the ring, so he ran to the kitchen, slipped on some soup, and fell right into the big pot of hot soup.',
      'A guest found the diamond ring in his soup! “Yay! That’s my ring!” shouted Mr. Emoji excitedly. He knelt down and asked, “I love you, Mary Dove. Will you marry me?” “Yes, I will!” said Mary Dove.',
      'Mr. Emoji and Mary Dove got married. They had twenty children and more than one hundred grandchildren. Just like Mr. Emoji, people liked them because you could always read their faces.',
    ],
  },
];
