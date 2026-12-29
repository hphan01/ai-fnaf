export interface GameAsset {
  id:
    | 'bear-rust'
    | 'bear-golden'
    | 'bunny-indigo'
    | 'bunny-moss'
    | 'chicken-yellow'
    | 'fox-crimson'
    | 'jumpscare-bear-grab'
    | 'jumpscare-bunny-grab'
    | 'jumpscare-bear'
    | 'jumpscare-bunny'
    | 'full'
    | 'pose'
    | 'portrait';
  label: string;
  role: string;
  description: string;
  src: string;
  aspect: '3:4' | '1:1' | '16:9';
  filename: string;
  hasStickerBorder?: boolean;
  recommendedSizes: string;
}

export interface ReferenceImage {
  id: string;
  label: string;
  src: string;
  caption: string;
}

export interface BackdropOption {
  id: 'checker' | 'studio-light' | 'arena-dark' | 'crimson-stage' | 'felt-green';
  label: string;
  swatchClass: string;
  stageClass: string;
  textClass: string;
}

export const GAME_ASSETS: GameAsset[] = [
  {
    id: 'bear-rust',
    label: 'Rusted Bear',
    role: 'Scary bear suit · Right flank',
    description:
      'Oxidized bronze weathered bear suit with exposed chest endoskeleton, red eyes, and a pale unblinking shadowed stare inside the open jaws.',
    src: './src/assets/images/bear_rust_connected_1798573260363.jpg',
    aspect: '3:4',
    filename: 'bearsuit-rusted-bear',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bear-golden',
    label: 'Golden Bear',
    role: 'Hallucination suit · Office',
    description:
      'Decaying tarnished golden bear with tilted ear, cracked ribs, ghostly pinpoint pupils, and haunting hollow stare inside the jaw.',
    src: './src/assets/images/bear_golden_connected_1798573261414.jpg',
    aspect: '3:4',
    filename: 'bearsuit-golden-bear',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bunny-indigo',
    label: 'Indigo Bunny',
    role: 'Scary bunny suit · Left flank',
    description:
      'Damaged dark indigo-violet bunny suit with bent articulated ears, red bowtie, exposed limb pistons, and cold staring face inside the jaws.',
    src: './src/assets/images/bunny_indigo_connected_1798573262582.jpg',
    aspect: '3:4',
    filename: 'bunnysuit-indigo-stalker',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bunny-moss',
    label: 'Moss Bunny',
    role: 'Empty spare suit · Backstage',
    description:
      'Deactivated olive-moss bunny shell sitting slumped flat on the ground with broken wired ear, mechanical left arm, and completely empty hollow eyes and jaw.',
    src: './src/assets/images/bunny_moss_empty_sitting_1798574423086.jpg',
    aspect: '1:1',
    filename: 'bunnysuit-moss-empty-sitting',
    recommendedSizes: '512 × 512 px · 1024 × 1024 px',
  },
  {
    id: 'chicken-yellow',
    label: 'Yellow Chicken',
    role: 'Scary chicken suit · Right flank',
    description:
      'Weathered mustard-yellow animatronic chicken with "LET\'S EAT!!" bib, orange beak, red eyes, and unblinking boy face staring from inside the open jaw.',
    src: './src/assets/images/chicken_yellow_connected_1798573521778.jpg',
    aspect: '3:4',
    filename: 'chickensuit-yellow',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'fox-crimson',
    label: 'Crimson Fox',
    role: 'Pirate fox suit · Pirate Cove',
    description:
      'Tattered crimson pirate fox animatronic with eyepatch, steel hook hand, exposed ribcage, jagged fangs, and unblinking boy face inside the snout.',
    src: './src/assets/images/fox_crimson_connected_1798573520761.jpg',
    aspect: '3:4',
    filename: 'foxsuit-crimson-pirate',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'jumpscare-bear-grab',
    label: 'Bear Grab',
    role: 'Growling grab jumpscare',
    description:
      'Widescreen first-person bear grab scene with huge reaching mechanical hands, growling bared teeth, and glowing red demon eyes.',
    src: './src/assets/images/jumpscare_bear_grab_1798572682542.jpg',
    aspect: '16:9',
    filename: 'jumpscare-bear-grab',
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bunny-grab',
    label: 'Bunny Grab',
    role: 'Growling grab jumpscare',
    description:
      'Widescreen first-person indigo bunny grab scene with closing clawed hands, growling bared teeth, and glowing red demon eyes.',
    src: './src/assets/images/jumpscare_bunny_grab_1798572683956.jpg',
    aspect: '16:9',
    filename: 'jumpscare-bunny-grab',
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bear',
    label: 'Bear Scare',
    role: 'Jumpscare lunge frame',
    description:
      'Close-up lunging bear jumpscare against pitch black with crimson radial speedlines and intense wide-eyed stare inside the stretched jaws.',
    src: './src/assets/images/jumpscare_bear_scary_1798572327228.jpg',
    aspect: '1:1',
    filename: 'jumpscare-bear-scary',
    recommendedSizes: '512 × 512 px · 1024 × 1024 px',
  },
  {
    id: 'jumpscare-bunny',
    label: 'Bunny Scare',
    role: 'Jumpscare lunge frame',
    description:
      'Close-up lunging indigo bunny jumpscare with tall bent ears, crimson-violet motion streaks, and chilling unblinking stare inside the mouth.',
    src: './src/assets/images/jumpscare_bunny_scary_1798572326043.jpg',
    aspect: '1:1',
    filename: 'jumpscare-bunny-scary',
    recommendedSizes: '512 × 512 px · 1024 × 1024 px',
  },
  {
    id: 'full',
    label: 'Charcoal Bear',
    role: 'Original standing bear',
    description:
      'Original front-facing dark charcoal animatronic bear sprite merged from the two source photos.',
    src: './src/assets/images/cel_shaded_bear_full_1798571689182.jpg',
    aspect: '3:4',
    filename: 'bearsuit-full-sprite',
    hasStickerBorder: true,
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'pose',
    label: 'Action Bear',
    role: 'Three-quarter stance',
    description:
      'Original angled dark bear stance with raised articulated hand on flat light gray background.',
    src: './src/assets/images/cel_shaded_bear_pose_1798571692333.jpg',
    aspect: '3:4',
    filename: 'bearsuit-action-pose',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'portrait',
    label: 'Portrait Icon',
    role: 'Original bust avatar',
    description:
      'Tight square icon highlighting the bear head, red eyes, and face inside the jaw.',
    src: './src/assets/images/cel_shaded_bear_portrait_1798571689921.jpg',
    aspect: '1:1',
    filename: 'bearsuit-portrait-icon',
    recommendedSizes: '128 × 128 px · 256 × 256 px · 512 × 512 px',
  },
];

export const REFERENCE_IMAGES: ReferenceImage[] = [
  {
    id: 'bear-source',
    label: 'Source 1 · Bear Suit',
    src: './assets/aistudio/image_1955286b.png',
    caption: 'Weathered charcoal animatronic body, red eye sockets, open jaw, and exposed chest endoskeleton.',
  },
  {
    id: 'boy-source',
    label: 'Source 2 · Boy Portrait',
    src: './assets/aistudio/dustin_fixed_raw_1eb465f1.png',
    caption: 'Reference facial likeness adapted into haunting unsmiling cel-shaded horror linework.',
  },
];

export const BACKDROP_OPTIONS: BackdropOption[] = [
  {
    id: 'checker',
    label: 'Transparent',
    swatchClass: 'checker-bg border border-[#cbd0d8]',
    stageClass: 'checker-bg',
    textClass: 'text-[#3c414d]',
  },
  {
    id: 'studio-light',
    label: 'Flat Light',
    swatchClass: 'bg-[#e8eaed] border border-[#cbd0d8]',
    stageClass: 'bg-[#e8eaed]',
    textClass: 'text-[#3c414d]',
  },
  {
    id: 'arena-dark',
    label: 'Dark Arena',
    swatchClass: 'bg-[#14171d] border border-[#2a2f3a]',
    stageClass: 'bg-[#14171d]',
    textClass: 'text-[#c9ced8]',
  },
  {
    id: 'crimson-stage',
    label: 'Night Hall',
    swatchClass: 'bg-[#261419] border border-[#47212c]',
    stageClass: 'bg-[#261419]',
    textClass: 'text-[#e3c8cf]',
  },
  {
    id: 'felt-green',
    label: 'Card Table',
    swatchClass: 'bg-[#0f5132] border border-[#0b3c25]',
    stageClass: 'bg-[#0f5132]',
    textClass: 'text-[#d4ebe0]',
  },
];
