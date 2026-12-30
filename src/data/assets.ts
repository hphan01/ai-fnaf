export type AssetCategory =
  | 'suits'
  | 'cutouts'
  | 'jumpscares'
  | 'cameras'
  | 'branding'
  | 'concepts';

export interface GameAsset {
  id: string;
  category: AssetCategory;
  label: string;
  role: string;
  description: string;
  src: string;
  aspect: '3:4' | '1:1' | '16:9';
  filename: string;
  hasStickerBorder?: boolean;
  /** Full-bleed rooms, jumpscares, and pre-baked transparent PNGs should skip auto flood-fill */
  preserveBackdrop?: boolean;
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

export const ASSET_CATEGORIES: Array<{ id: 'all' | AssetCategory; label: string }> = [
  { id: 'all', label: 'All Assets' },
  { id: 'suits', label: 'Suits' },
  { id: 'cutouts', label: 'PNG Cutouts' },
  { id: 'jumpscares', label: 'Jumpscares' },
  { id: 'cameras', label: 'Office & Cams' },
  { id: 'branding', label: 'Icons & Share' },
  { id: 'concepts', label: 'Concepts' },
];

export const GAME_ASSETS: GameAsset[] = [
  // =========================================================================
  // 1. ANIMATRONIC SUITS & VARIANTS
  // =========================================================================
  {
    id: 'bear-rust',
    category: 'suits',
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
    category: 'suits',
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
    category: 'suits',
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
    category: 'suits',
    label: 'Moss Bunny (Sitting)',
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
    category: 'suits',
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
    category: 'suits',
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
    id: 'bunny-moss-standing',
    category: 'suits',
    label: 'Moss Bunny (Standing)',
    role: 'Alternate standing shell · Archive',
    description:
      'Standing weathered olive-moss bunny animatronic variant with torn fabric chest plates and red optic glare.',
    src: './src/assets/images/bunny_moss_connected_1798573263321.jpg',
    aspect: '3:4',
    filename: 'bunnysuit-moss-standing',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bear-scary-rust',
    category: 'suits',
    label: 'Scary Rusted Bear',
    role: 'Alt horror pose · Archive',
    description:
      'High-contrast horror variant of Rusted Bear with intensified shadowed eye sockets and wide jaw reveal.',
    src: './src/assets/images/bear_scary_rust_1798572320689.jpg',
    aspect: '3:4',
    filename: 'bearsuit-scary-rust',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bear-scary-golden',
    category: 'suits',
    label: 'Scary Golden Bear',
    role: 'Alt horror pose · Archive',
    description:
      'Deep-shadowed alternate pose of the Golden Bear apparition with eerie void eyes and slumped jaw.',
    src: './src/assets/images/bear_scary_golden_1798572321831.jpg',
    aspect: '3:4',
    filename: 'bearsuit-scary-golden',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bunny-scary-indigo',
    category: 'suits',
    label: 'Scary Indigo Bunny',
    role: 'Alt horror pose · Archive',
    description:
      'High-tension Indigo Bunny horror pose highlighting cracked faceplate plating and red bowtie.',
    src: './src/assets/images/bunny_scary_indigo_1798572322249.jpg',
    aspect: '3:4',
    filename: 'bunnysuit-scary-indigo',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },
  {
    id: 'bunny-scary-moss',
    category: 'suits',
    label: 'Scary Moss Bunny',
    role: 'Alt horror pose · Archive',
    description:
      'Darkened Moss Bunny horror pose used as alternate spare-suit study before the slumped backstage sprite.',
    src: './src/assets/images/bunny_scary_moss_1798572325623.jpg',
    aspect: '3:4',
    filename: 'bunnysuit-scary-moss',
    recommendedSizes: '512 × 683 px · 1024 × 1365 px',
  },

  // =========================================================================
  // 2. PRE-BAKED TRANSPARENT PNG CUTOUTS (USED IN-GAME)
  // =========================================================================
  {
    id: 'cutout-bear-rust',
    category: 'cutouts',
    label: 'Rusted Bear Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of Rusted Bear composited live inside camera feeds and doorways.',
    src: './src/assets/cutouts/bear_rust.png',
    aspect: '3:4',
    filename: 'cutout-bear-rust',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-bear-golden',
    category: 'cutouts',
    label: 'Golden Bear Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of Golden Bear rendered inside the security office and CAM 2B.',
    src: './src/assets/cutouts/bear_golden.png',
    aspect: '3:4',
    filename: 'cutout-bear-golden',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-bunny-indigo',
    category: 'cutouts',
    label: 'Indigo Bunny Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of Indigo Bunny composited across West Hall cameras and left doorway.',
    src: './src/assets/cutouts/bunny_indigo.png',
    aspect: '3:4',
    filename: 'cutout-bunny-indigo',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-bunny-moss',
    category: 'cutouts',
    label: 'Moss Bunny Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of the empty slumped Moss Bunny placed backstage on CAM 5.',
    src: './src/assets/cutouts/bunny_moss.png',
    aspect: '1:1',
    filename: 'cutout-bunny-moss',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-chicken-yellow',
    category: 'cutouts',
    label: 'Yellow Chicken Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of Yellow Chicken composited across East Hall cameras and right doorway.',
    src: './src/assets/cutouts/chicken_yellow.png',
    aspect: '3:4',
    filename: 'cutout-chicken-yellow',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-fox-crimson',
    category: 'cutouts',
    label: 'Crimson Fox Cutout',
    role: 'In-game transparent sprite',
    description:
      'Pre-baked transparent PNG cutout of Crimson Fox peeking out from Pirate Cove on CAM 1C.',
    src: './src/assets/cutouts/fox_crimson.png',
    aspect: '3:4',
    filename: 'cutout-fox-crimson',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },
  {
    id: 'cutout-portrait',
    category: 'cutouts',
    label: 'Portrait Cutout',
    role: 'In-game poster/HUD PNG',
    description:
      'Pre-baked transparent PNG bust cutout of the charcoal bear portrait icon.',
    src: './src/assets/cutouts/portrait.png',
    aspect: '1:1',
    filename: 'cutout-portrait',
    preserveBackdrop: true,
    recommendedSizes: 'Transparent PNG',
  },

  // =========================================================================
  // 3. JUMPSCARES (ACTIVE DROOLING GRABS + CLASSIC FRAMES)
  // =========================================================================
  {
    id: 'jumpscare-rust-drool',
    category: 'jumpscares',
    label: 'Rusted Bear Jumpscare',
    role: 'Active jumpscare · Right Door',
    description:
      'Drooling, snarling widescreen jumpscare frame triggered when Rusted Bear breaches the right doorway.',
    src: './src/assets/images/js_bear_rust_teeth_1798662634592.jpg',
    aspect: '16:9',
    filename: 'jumpscare-rusted-bear',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bunny-drool',
    category: 'jumpscares',
    label: 'Indigo Bunny Jumpscare',
    role: 'Active jumpscare · Left Door',
    description:
      'Drooling, snarling Indigo Bunny widescreen jumpscare triggered when the left doorway is left unguarded.',
    src: './src/assets/images/js_bunny_indigo_teeth_1798662635919.jpg',
    aspect: '16:9',
    filename: 'jumpscare-indigo-bunny',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-chicken-drool',
    category: 'jumpscares',
    label: 'Yellow Chicken Jumpscare',
    role: 'Active jumpscare · Right Door',
    description:
      'Drooling, snapping Yellow Chicken widescreen jumpscare frame when Yellow Chicken breaches the right flank.',
    src: './src/assets/images/js_chicken_yellow_teeth_1798662633781.jpg',
    aspect: '16:9',
    filename: 'jumpscare-yellow-chicken',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-fox-drool',
    category: 'jumpscares',
    label: 'Crimson Fox Jumpscare',
    role: 'Active jumpscare · Pirate Cove',
    description:
      'Lunging, snarling Crimson Fox widescreen jumpscare frame after sprinting down the West Hall.',
    src: './src/assets/images/js_fox_crimson_teeth_1798662635148.jpg',
    aspect: '16:9',
    filename: 'jumpscare-crimson-fox',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-golden-drool',
    category: 'jumpscares',
    label: 'Golden Bear Jumpscare',
    role: 'Active jumpscare · Hallucination',
    description:
      'Eerie snarling Golden Bear widescreen jumpscare triggered if you stare without raising the monitor.',
    src: './src/assets/images/js_bear_golden_teeth_1798662637666.jpg',
    aspect: '16:9',
    filename: 'jumpscare-golden-bear',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-blackout-drool',
    category: 'jumpscares',
    label: 'Blackout Bear Jumpscare',
    role: 'Active jumpscare · Power Outage',
    description:
      'Pitch-black glowing-eyed Blackout Bear widescreen jumpscare triggered after battery power hits 0%.',
    src: './src/assets/images/js_bear_blackout_teeth_1798662637238.jpg',
    aspect: '16:9',
    filename: 'jumpscare-blackout-bear',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bear-grab',
    category: 'jumpscares',
    label: 'Bear Grab (Classic)',
    role: 'Classic grab jumpscare · Archive',
    description:
      'Widescreen first-person bear grab scene with huge reaching mechanical hands, growling bared teeth, and glowing red demon eyes.',
    src: './src/assets/images/jumpscare_bear_grab_1798572682542.jpg',
    aspect: '16:9',
    filename: 'jumpscare-bear-grab',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bunny-grab',
    category: 'jumpscares',
    label: 'Bunny Grab (Classic)',
    role: 'Classic grab jumpscare · Archive',
    description:
      'Widescreen first-person indigo bunny grab scene with closing clawed hands, growling bared teeth, and glowing red demon eyes.',
    src: './src/assets/images/jumpscare_bunny_grab_1798572683956.jpg',
    aspect: '16:9',
    filename: 'jumpscare-bunny-grab',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px · 1920 × 1080 px',
  },
  {
    id: 'jumpscare-bear',
    category: 'jumpscares',
    label: 'Bear Scare (Square)',
    role: 'Jumpscare lunge frame · Archive',
    description:
      'Close-up lunging bear jumpscare against pitch black with crimson radial speedlines and intense wide-eyed stare inside the stretched jaws.',
    src: './src/assets/images/jumpscare_bear_scary_1798572327228.jpg',
    aspect: '1:1',
    filename: 'jumpscare-bear-scary',
    preserveBackdrop: true,
    recommendedSizes: '512 × 512 px · 1024 × 1024 px',
  },
  {
    id: 'jumpscare-bunny',
    category: 'jumpscares',
    label: 'Bunny Scare (Square)',
    role: 'Jumpscare lunge frame · Archive',
    description:
      'Close-up lunging indigo bunny jumpscare with tall bent ears, crimson-violet motion streaks, and chilling unblinking stare inside the mouth.',
    src: './src/assets/images/jumpscare_bunny_scary_1798572326043.jpg',
    aspect: '1:1',
    filename: 'jumpscare-bunny-scary',
    preserveBackdrop: true,
    recommendedSizes: '512 × 512 px · 1024 × 1024 px',
  },

  // =========================================================================
  // 4. SECURITY OFFICE & CCTV CAMERA ROOMS
  // =========================================================================
  {
    id: 'office-panorama',
    category: 'cameras',
    label: 'Security Office',
    role: 'Main gameplay panorama',
    description:
      'Wide panning security guard office with CRT monitors, desk fan, Celebrate poster, and twin West/East blast doorways.',
    src: './src/assets/images/office_panorama_1798571973244.jpg',
    aspect: '16:9',
    filename: 'office-panorama',
    preserveBackdrop: true,
    recommendedSizes: '1600 × 900 px',
  },
  {
    id: 'blast-door',
    category: 'cameras',
    label: 'Steel Blast Door',
    role: 'Left & Right door shutter',
    description:
      'Heavy riveted steel security shutter slammed down to seal off the West and East office corridors.',
    src: './src/assets/images/blast_door_steel_tex_1798573953779.jpg',
    aspect: '3:4',
    filename: 'blast-door-steel',
    preserveBackdrop: true,
    recommendedSizes: '512 × 683 px',
  },
  {
    id: 'cam-stage',
    category: 'cameras',
    label: 'CAM 1A · Show Stage',
    role: 'Starting stage feed',
    description:
      'Main pizzeria Show Stage with starry purple curtains where Rusted Bear, Indigo Bunny, and Yellow Chicken begin the night.',
    src: './src/assets/images/cam_show_stage_1798571975171.jpg',
    aspect: '16:9',
    filename: 'cam-1a-show-stage',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-dining',
    category: 'cameras',
    label: 'CAM 1B · Dining Area',
    role: 'Main dining hall feed',
    description:
      'Darkened party tables and checkerboard floor where wandering suits linger mid-route.',
    src: './src/assets/images/cam_dining_hall_1798571975459.jpg',
    aspect: '16:9',
    filename: 'cam-1b-dining-area',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-cove',
    category: 'cameras',
    label: 'CAM 1C · Pirate Cove',
    role: 'Crimson Fox stage feed',
    description:
      'Purple star-patterned curtains and "SORRY! OUT OF ORDER" sign housing Crimson Fox.',
    src: './src/assets/images/cam_pirate_cove_1798571976565.jpg',
    aspect: '16:9',
    filename: 'cam-1c-pirate-cove',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-backstage',
    category: 'cameras',
    label: 'CAM 5 · Backstage',
    role: 'Spare parts & Kitchen fallback',
    description:
      'Cramped maintenance shelf packed with spare endoskeleton heads and parts where Moss Bunny sits.',
    src: './src/assets/images/cam_backstage_1798571977636.jpg',
    aspect: '16:9',
    filename: 'cam-5-backstage',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-restrooms',
    category: 'cameras',
    label: 'CAM 7 · Restrooms',
    role: 'East wing corridor feed',
    description:
      'Dimly lit checkered restroom hallway patrolled by Rusted Bear and Yellow Chicken.',
    src: './src/assets/images/cam_restrooms_unique_1798573515105.jpg',
    aspect: '16:9',
    filename: 'cam-7-restrooms',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-supply-closet',
    category: 'cameras',
    label: 'CAM 3 · Supply Closet',
    role: 'West wing alcove feed',
    description:
      'Tight janitor closet off the West Hall checked when Indigo Bunny slips out of view.',
    src: './src/assets/images/cam_supply_closet_unique_1798573515601.jpg',
    aspect: '16:9',
    filename: 'cam-3-supply-closet',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-west-hall',
    category: 'cameras',
    label: 'CAM 2A · West Hall',
    role: 'Left sprint corridor feed',
    description:
      'Long left corridor leading to the office where Crimson Fox sprints if Pirate Cove goes unmonitored.',
    src: './src/assets/images/cam_west_hall_1798571974324.jpg',
    aspect: '16:9',
    filename: 'cam-2a-west-hall',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-west-corner',
    category: 'cameras',
    label: 'CAM 2B · W. Hall Corner',
    role: 'Poster hallucination & left door approach',
    description:
      'West Hall corner outside the left blast door; also hosts Golden Bear poster hallucinations.',
    src: './src/assets/images/cam_west_corner_unique_1798573517482.jpg',
    aspect: '16:9',
    filename: 'cam-2b-west-corner',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-east-hall',
    category: 'cameras',
    label: 'CAM 4A · East Hall',
    role: 'Right corridor feed',
    description:
      'Right-side approach hallway stalked by Rusted Bear and Yellow Chicken before reaching the office.',
    src: './src/assets/images/cam_east_hall_unique_1798573515330.jpg',
    aspect: '16:9',
    filename: 'cam-4a-east-hall',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },
  {
    id: 'cam-east-corner',
    category: 'cameras',
    label: 'CAM 4B · E. Hall Corner',
    role: 'Right door approach feed',
    description:
      'Final camera angle outside the right doorway where Rusted Bear and Yellow Chicken loom before attacking.',
    src: './src/assets/images/cam_east_corner_unique_1798573952567.jpg',
    aspect: '16:9',
    filename: 'cam-4b-east-corner',
    preserveBackdrop: true,
    recommendedSizes: '1280 × 720 px',
  },

  // =========================================================================
  // 5. BRANDING, FAVICONS & SOCIAL SHARE THUMBNAILS
  // =========================================================================
  {
    id: 'branding-og-share',
    category: 'branding',
    label: 'Social Share Banner',
    role: 'OpenGraph & link preview thumbnail',
    description:
      'Widescreen 16:9 social link preview banner featuring Rusted Bear, Indigo Bunny, Crimson Fox, and the Five Nights of Dustin title.',
    src: './og-share.jpg',
    aspect: '16:9',
    filename: 'og-share',
    preserveBackdrop: true,
    recommendedSizes: '1279 × 714 px · JPG',
  },
  {
    id: 'branding-favicon-192',
    category: 'branding',
    label: 'App Icon (192×192)',
    role: 'High-res browser & PWA favicon',
    description:
      'High-contrast rusted bear head icon with glowing crimson eyes used for high-DPI browser tabs and home-screen shortcuts.',
    src: './favicon.png',
    aspect: '1:1',
    filename: 'favicon-192',
    preserveBackdrop: true,
    recommendedSizes: '192 × 192 px · PNG',
  },
  {
    id: 'branding-apple-touch-icon',
    category: 'branding',
    label: 'Apple Touch Icon',
    role: 'iOS home screen icon',
    description:
      '180×180 square mobile home-screen shortcut icon configured via apple-touch-icon.',
    src: './apple-touch-icon.png',
    aspect: '1:1',
    filename: 'apple-touch-icon',
    preserveBackdrop: true,
    recommendedSizes: '180 × 180 px · PNG',
  },
  {
    id: 'branding-favicon-32',
    category: 'branding',
    label: 'Tab Favicon (32×32)',
    role: 'Standard desktop tab icon',
    description:
      'Compact 32×32 PNG browser tab icon optimized for crisp readability at small sizes.',
    src: './favicon-32x32.png',
    aspect: '1:1',
    filename: 'favicon-32x32',
    preserveBackdrop: true,
    recommendedSizes: '32 × 32 px · PNG',
  },
  {
    id: 'branding-favicon-ico',
    category: 'branding',
    label: 'Legacy Favicon (.ico)',
    role: 'Multi-size ICO fallback',
    description:
      'Bundled 16×16 and 32×32 ICO favicon used for legacy browser compatibility and bookmarks.',
    src: './favicon.ico',
    aspect: '1:1',
    filename: 'favicon',
    preserveBackdrop: true,
    recommendedSizes: '16 × 16 & 32 × 32 px · ICO',
  },

  // =========================================================================
  // 6. ORIGINAL CONCEPT SPRITES
  // =========================================================================
  {
    id: 'full',
    category: 'concepts',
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
    category: 'concepts',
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
    category: 'concepts',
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
