const REAL_LIZARDS = [
  ["Green Iguana", "Iguana iguana", "#3f8f3a", "#c5d56a", "crest", "large"],
  ["Komodo Dragon", "Varanus komodoensis", "#6b5a3e", "#c2b48a", "none", "large"],
  ["Gila Monster", "Heloderma suspectum", "#1c1c1c", "#e07a2f", "none", "medium"],
  ["Bearded Dragon", "Pogona vitticeps", "#c4a46a", "#efe0b0", "frill", "medium"],
  ["Leopard Gecko", "Eublepharis macularius", "#e0b84a", "#f3e2a8", "none", "small"],
  ["Crested Gecko", "Correlophus ciliatus", "#8a5a32", "#d8b48a", "crest", "small"],
  ["Tokay Gecko", "Gekko gecko", "#4f7ea8", "#d9783a", "none", "medium"],
  ["Blue-tongued Skink", "Tiliqua scincoides", "#8b7355", "#6aa0c8", "none", "medium"],
  ["Green Anole", "Anolis carolinensis", "#3cb043", "#d7ef8a", "dewlap", "small"],
  ["Jackson's Chameleon", "Trioceros jacksonii", "#4f8a3a", "#c6d96a", "horns", "medium"],
  ["Veiled Chameleon", "Chamaeleo calyptratus", "#6fbf4a", "#e6d36a", "crest", "medium"],
  ["Panther Chameleon", "Furcifer pardalis", "#2f9e6b", "#e25b4a", "crest", "medium"],
  ["Frilled Lizard", "Chlamydosaurus kingii", "#b08958", "#e8c98a", "frill", "medium"],
  ["Thorny Devil", "Moloch horridus", "#c47a32", "#e8c07a", "horns", "small"],
  ["Chuckwalla", "Sauromalus ater", "#5a5348", "#c4b49a", "none", "medium"],
  ["Collared Lizard", "Crotaphytus collaris", "#3f8f6a", "#e0c35a", "none", "medium"],
  ["Desert Iguana", "Dipsosaurus dorsalis", "#d8c9a0", "#f0e6c8", "crest", "medium"],
  ["Marine Iguana", "Amblyrhynchus cristatus", "#3a3a3a", "#6a6a62", "crest", "large"],
  ["Rhinoceros Iguana", "Cyclura cornuta", "#6a6e62", "#b7b39a", "horns", "large"],
  ["Cuban Rock Iguana", "Cyclura nubila", "#6b705c", "#c2b48a", "crest", "large"],
  ["Green Basilisk", "Basiliscus plumifrons", "#2f9e4a", "#d4ef7a", "crest", "medium"],
  ["Brown Basilisk", "Basiliscus vittatus", "#7a5a32", "#d2b48a", "crest", "medium"],
  ["Water Monitor", "Varanus salvator", "#3a3a32", "#c2b48a", "none", "large"],
  ["Nile Monitor", "Varanus niloticus", "#4a4a32", "#d4c48a", "none", "large"],
  ["Savannah Monitor", "Varanus exanthematicus", "#8a7048", "#d8c49a", "none", "medium"],
  ["Asian Water Monitor", "Varanus salvator macromaculatus", "#2f322c", "#b8a878", "none", "large"],
  ["Lace Monitor", "Varanus varius", "#2a2a28", "#e8e0c8", "none", "large"],
  ["Black-throated Monitor", "Varanus albigularis ionidesi", "#3a342c", "#d8d0b8", "none", "large"],
  ["Crocodile Monitor", "Varanus salvadorii", "#3a4030", "#c8c090", "none", "large"],
  ["Emerald Tree Monitor", "Varanus prasinus", "#1f8a4a", "#d4ef7a", "none", "medium"],
  ["Argentine Black and White Tegu", "Salvator merianae", "#2a2a2a", "#e8e4d8", "none", "large"],
  ["Red Tegu", "Salvator rufescens", "#8a3a2a", "#d8a070", "none", "large"],
  ["Gold Tegu", "Tupinambis teguixin", "#c4a04a", "#efe0a8", "none", "large"],
  ["Fire Skink", "Lepidothyris fernandi", "#c43a22", "#1c1c1c", "none", "medium"],
  ["Schneider's Skink", "Eumeces schneiderii", "#c4a46a", "#e8d8a8", "none", "medium"],
  ["Five-lined Skink", "Plestiodon fasciatus", "#3a3a32", "#e8d878", "none", "small"],
  ["Broad-headed Skink", "Plestiodon laticeps", "#6a5a40", "#d8c49a", "none", "medium"],
  ["Sandfish Skink", "Scincus scincus", "#e0c48a", "#f4e6c0", "none", "small"],
  ["Prehensile-tailed Skink", "Corucia zebrata", "#6a7a58", "#c8d0a8", "none", "medium"],
  ["Pink-tongued Skink", "Cyclodomorphus gerrardii", "#8a6a58", "#e8b0b8", "none", "medium"],
  ["Shingleback Skink", "Tiliqua rugosa", "#5a4a32", "#c4a878", "none", "medium"],
  ["Cunningham's Skink", "Egernia cunninghami", "#4a4034", "#c8b898", "none", "medium"],
  ["Eastern Blue-tongue", "Tiliqua scincoides scincoides", "#7a6848", "#5a90b8", "none", "medium"],
  ["Northern Blue-tongue", "Tiliqua scincoides intermedia", "#a08050", "#6aa0c0", "none", "medium"],
  ["Indonesian Blue-tongue", "Tiliqua gigas", "#8a5a32", "#d08070", "none", "medium"],
  ["Gidgee Skink", "Egernia stokesii", "#6a5840", "#c8b080", "none", "medium"],
  ["Land Mullet", "Bellatorias major", "#2a2420", "#6a5848", "none", "medium"],
  ["Eastern Water Dragon", "Intellagama lesueurii", "#4a6a48", "#c8d0a0", "crest", "medium"],
  ["Chinese Water Dragon", "Physignathus cocincinus", "#2f8a4a", "#d4ef8a", "crest", "medium"],
  ["Sailfin Lizard", "Hydrosaurus pustulatus", "#3a6a48", "#c8d090", "sail", "large"],
  ["Butterfly Agama", "Leiolepis belliana", "#c4a04a", "#3a6aaa", "none", "medium"],
  ["Rankin's Dragon", "Pogona henrylawsoni", "#b09060", "#e8d8a8", "frill", "small"],
  ["Central Bearded Dragon", "Pogona vitticeps", "#c8a86a", "#f0e0b0", "frill", "medium"],
  ["Eastern Bearded Dragon", "Pogona barbata", "#8a7048", "#d8c49a", "frill", "medium"],
  ["Boyd's Forest Dragon", "Lophosaurus boydii", "#3a6a40", "#c8d090", "crest", "medium"],
  ["Texas Horned Lizard", "Phrynosoma cornutum", "#b09060", "#e8d8b0", "horns", "small"],
  ["Coast Horned Lizard", "Phrynosoma blainvillii", "#8a7048", "#d8c8a0", "horns", "small"],
  ["Desert Horned Lizard", "Phrynosoma platyrhinos", "#c4a878", "#efe0c0", "horns", "small"],
  ["Greater Short-horned Lizard", "Phrynosoma hernandesi", "#8a6848", "#d8c4a0", "horns", "small"],
  ["Round-tailed Horned Lizard", "Phrynosoma modestum", "#c8b090", "#efe4cc", "horns", "small"],
  ["Regal Horned Lizard", "Phrynosoma solare", "#a08050", "#e0c898", "horns", "small"],
  ["Rock Agama", "Agama agama", "#3a6aaa", "#e07030", "none", "medium"],
  ["Rainbow Agama", "Agama agama rainbow", "#2f6ad0", "#e05028", "none", "medium"],
  ["Mwanza Flat-headed Agama", "Agama mwanzae", "#d03040", "#3a4aaa", "none", "medium"],
  ["Garden Lizard", "Calotes versicolor", "#8a9a48", "#d8d090", "crest", "medium"],
  ["Oriental Garden Lizard", "Calotes versicolor oriental", "#6a8a38", "#d0d080", "crest", "medium"],
  ["Common Flying Dragon", "Draco volans", "#6a7a40", "#e0c060", "none", "small"],
  ["Lined Flying Dragon", "Draco lineatus", "#5a6a38", "#d8b858", "none", "small"],
  ["European Glass Lizard", "Pseudopus apodus", "#8a7048", "#d8c8a0", "none", "large"],
  ["Eastern Glass Lizard", "Ophisaurus ventralis", "#6a7a48", "#d0d0a0", "none", "medium"],
  ["Slender Glass Lizard", "Ophisaurus attenuatus", "#8a7a50", "#e0d0a8", "none", "medium"],
  ["Slow Worm", "Anguis fragilis", "#8a6848", "#c8a888", "none", "small"],
  ["Armadillo Lizard", "Ouroborus cataphractus", "#8a7040", "#d8c080", "none", "small"],
  ["Sungazer", "Smaug giganteus", "#c4a04a", "#efe0a0", "none", "medium"],
  ["Giant Plated Lizard", "Matobosaurus validus", "#6a5a38", "#c8b080", "none", "large"],
  ["Common Wall Lizard", "Podarcis muralis", "#6a7a48", "#d0d0a0", "none", "small"],
  ["Italian Wall Lizard", "Podarcis siculus", "#4a8a40", "#d8e090", "none", "small"],
  ["Viviparous Lizard", "Zootoca vivipara", "#6a5a40", "#c8b890", "none", "small"],
  ["Sand Lizard", "Lacerta agilis", "#4a8a38", "#d8d080", "none", "small"],
  ["European Green Lizard", "Lacerta viridis", "#2f9e3a", "#d4ef7a", "none", "medium"],
  ["Ocellated Lizard", "Timon lepidus", "#3a8a48", "#3a6aaa", "none", "medium"],
  ["Jeweled Lacerta", "Timon lepidus jewel", "#2f8a50", "#40a0d0", "none", "medium"],
  ["Common Side-blotched Lizard", "Uta stansburiana", "#8a7a58", "#d8c8a0", "none", "small"],
  ["Western Fence Lizard", "Sceloporus occidentalis", "#4a6a88", "#c8d0d8", "none", "small"],
  ["Eastern Fence Lizard", "Sceloporus undulatus", "#6a6a58", "#d0d0b8", "none", "small"],
  ["Sagebrush Lizard", "Sceloporus graciosus", "#7a7a60", "#d8d8b8", "none", "small"],
  ["Ornate Tree Lizard", "Urosaurus ornatus", "#5a7a68", "#d0d8c0", "none", "small"],
  ["Desert Spiny Lizard", "Sceloporus magister", "#8a7850", "#e0d0a0", "none", "medium"],
  ["Clark's Spiny Lizard", "Sceloporus clarkii", "#6a6848", "#d0c8a0", "none", "medium"],
  ["Western Whiptail", "Aspidoscelis tigris", "#8a7a48", "#e8d878", "none", "small"],
  ["Six-lined Racerunner", "Aspidoscelis sexlineatus", "#3a3a28", "#e8e070", "none", "small"],
  ["Common House Gecko", "Hemidactylus frenatus", "#c8b898", "#efe6d0", "none", "small"],
  ["Mediterranean House Gecko", "Hemidactylus turcicus", "#d8c8b0", "#f0e8d8", "none", "small"],
  ["Mourning Gecko", "Lepidodactylus lugubris", "#b8a888", "#e8dcc8", "none", "small"],
  ["Gold Dust Day Gecko", "Phelsuma laticauda", "#3ad04a", "#f0d020", "none", "small"],
  ["Giant Day Gecko", "Phelsuma grandis", "#2fbf4a", "#e04040", "none", "medium"],
  ["Madagascar Day Gecko", "Phelsuma madagascariensis", "#28b848", "#e05040", "none", "medium"],
  ["Peacock Day Gecko", "Phelsuma quadriocellata", "#30c050", "#e04050", "none", "small"],
  ["Standing's Day Gecko", "Phelsuma standingi", "#6a8a58", "#d0d0a0", "none", "medium"],
  ["Satanic Leaf-tailed Gecko", "Uroplatus phantasticus", "#8a5a32", "#d8b080", "none", "small"],
  ["Henkel's Leaf-tailed Gecko", "Uroplatus henkeli", "#7a6a50", "#d0c0a0", "none", "medium"],
  ["Mossy Leaf-tailed Gecko", "Uroplatus sikorae", "#5a6a40", "#c0c090", "none", "medium"],
  ["Gargoyle Gecko", "Rhacodactylus auriculatus", "#8a6848", "#d8c0a0", "horns", "small"],
  ["Leachianus Gecko", "Rhacodactylus leachianus", "#6a7a58", "#d0d0b0", "none", "large"],
  ["Chahoua Gecko", "Mniarogekko chahoua", "#6a8a48", "#d0d090", "none", "medium"],
  ["Kuhl's Flying Gecko", "Gekko kuhli", "#8a7a50", "#d8c8a0", "none", "small"],
  ["African Fat-tailed Gecko", "Hemitheconyx caudicinctus", "#c8a060", "#efe0b0", "none", "small"],
  ["Chinese Cave Gecko", "Goniurosaurus luii", "#3a2a28", "#e8d8c0", "none", "small"],
  ["Cat Gecko", "Aeluroscalabotes felinus", "#8a4a28", "#d8a070", "none", "small"],
  ["Wonder Gecko", "Teratoscincus scincus", "#d8c090", "#f0e4c0", "none", "small"],
  ["Frog-eyed Gecko", "Teratoscincus keyserlingii", "#c8b080", "#efe0b8", "none", "small"],
  ["Bibron's Gecko", "Chondrodactylus bibronii", "#8a7a60", "#d8ccb0", "none", "small"],
  ["Barking Gecko", "Ptenopus garrulus", "#c8b080", "#efe4c0", "none", "small"],
  ["Web-footed Gecko", "Pachydactylus rangei", "#e8d8c0", "#f4eee0", "none", "small"],
  ["Northern Knob-tailed Gecko", "Nephrurus sheai", "#8a6848", "#d8c0a0", "none", "small"],
  ["Jewelled Gecko", "Naultinus gemmeus", "#2f9e4a", "#d4ef7a", "none", "small"],
  ["Duvaucel's Gecko", "Hoplodactylus duvaucelii", "#6a6a50", "#c8c8a8", "none", "medium"],
  ["Harlequin Gecko", "Tukutuku rakiurae", "#8a5a32", "#e8d0a0", "none", "small"],
  ["Egyptian Uromastyx", "Uromastyx aegyptia", "#c4a060", "#efe0a8", "none", "large"],
  ["Ornate Uromastyx", "Uromastyx ornata", "#2f8a6a", "#e07040", "none", "medium"],
  ["Mali Uromastyx", "Uromastyx maliensis", "#d0b050", "#f0e090", "none", "medium"],
  ["Moroccan Uromastyx", "Uromastyx nigriventris", "#c47830", "#efe0a0", "none", "medium"],
  ["Ocellated Uromastyx", "Uromastyx ocellata", "#8a9a40", "#e0d080", "none", "medium"],
  ["Hardwicke's Spiny-tailed Lizard", "Saara hardwickii", "#b09050", "#e8d8a0", "none", "medium"],
  ["Green Spiny Lizard", "Sceloporus malachiticus", "#2f9e58", "#d4ef8a", "none", "medium"],
  ["Yarrow's Spiny Lizard", "Sceloporus jarrovii", "#3a5a78", "#c8d0d8", "none", "medium"],
  ["Granite Spiny Lizard", "Sceloporus orcutti", "#4a5a68", "#c8d0d0", "none", "medium"],
  ["Crevice Spiny Lizard", "Sceloporus poinsettii", "#6a5a40", "#d8c8a0", "none", "medium"],
  ["Desert Grassland Whiptail", "Aspidoscelis uniparens", "#8a7a50", "#e0d090", "none", "small"],
  ["New Mexico Whiptail", "Aspidoscelis neomexicanus", "#7a6a40", "#e8d878", "none", "small"],
  ["Checkered Whiptail", "Aspidoscelis tesselatus", "#6a5a38", "#d8c878", "none", "small"],
  ["Lined Day Gecko", "Phelsuma lineata", "#30c048", "#e8d040", "none", "small"],
  ["Neon Day Gecko", "Phelsuma klemmeri", "#20d0c0", "#f0e040", "none", "small"],
  ["Giant Leaf-tailed Gecko", "Uroplatus giganteus", "#6a5a40", "#c8b890", "none", "medium"],
  ["Sarasinorum Gecko", "Correlophus sarasinorum", "#8a6840", "#d8c090", "crest", "small"],
  ["Flying Gecko", "Ptychozoon kuhli", "#7a6a48", "#d0c098", "none", "small"],
  ["Leopard Gecko", "Eublepharis macularius", "#e0b84a", "#f3e2a8", "none", "small"],
  ["Viper Gecko", "Teratoscincus scincus viper", "#c8b898", "#efe8d0", "none", "small"],
  ["Helmeted Gecko", "Tarentola chazaliae", "#8a7a58", "#d8ccb0", "none", "small"],
  ["Turner's Thick-toed Gecko", "Chondrodactylus turneri", "#7a6a50", "#d0c4a8", "none", "small"],
  ["Fischer's Thick-toed Gecko", "Chondrodactylus laevigatus", "#8a7860", "#d8ccb0", "none", "small"],
  ["Cape Thick-toed Gecko", "Pachydactylus capensis", "#6a5a48", "#c8bca0", "none", "small"],
  ["Palmato Gecko", "Pachydactylus rangei palma", "#efe6d4", "#f7f2e8", "none", "small"],
  ["Smooth Knob-tailed Gecko", "Nephrurus levis", "#a08058", "#e0c8a0", "none", "small"],
  ["Common New Zealand Gecko", "Woodworthia maculata", "#6a6a50", "#c8c8a8", "none", "small"],
  ["Forest Gecko", "Mokopirirakau granulatus", "#4a5a38", "#c0c090", "none", "small"],
  ["Green Tree Gecko", "Naultinus elegans", "#2f9e48", "#d4ef80", "none", "small"],
  ["Goldstripe Gecko", "Woodworthia chrysosiretica", "#5a6a40", "#e0d060", "none", "small"],
  ["Pacific Gecko", "Dactylocnemis pacificus", "#6a6850", "#d0d0b0", "none", "small"],
  ["Yellow-headed Gecko", "Gonatodes albogularis", "#3a3a32", "#e8c040", "none", "small"],
  ["Turnip-tailed Gecko", "Thecadactylus rapicauda", "#8a7a60", "#d8ccb0", "none", "medium"],
  ["Moorish Gecko", "Tarentola mauritanica", "#8a8070", "#d8d0c0", "none", "small"],
  ["Turkish Gecko", "Hemidactylus turcicus turkey", "#c8b8a0", "#efe6d4", "none", "small"],
  ["Kotschy's Gecko", "Mediodactylus kotschyi", "#8a7a60", "#d8ccb0", "none", "small"],
  ["Fan-fingered Gecko", "Ptyodactylus hasselquistii", "#c8b090", "#efe4cc", "none", "small"],
  ["Yellow Fan-fingered Gecko", "Ptyodactylus puiseuxi", "#d8c070", "#f0e4a8", "none", "small"],
  ["Sudanese Uromastyx", "Uromastyx dispar", "#c49040", "#efe0a0", "none", "medium"],
  ["Yemeni Spiny-tailed Lizard", "Uromastyx benti", "#8a9a48", "#e0d080", "none", "medium"],
  ["Somali Spiny-tailed Lizard", "Uromastyx princeps", "#6a7a48", "#d0d0a0", "none", "medium"],
  ["Balkan Green Lizard", "Lacerta trilineata", "#2f9e40", "#d4ef78", "none", "medium"],
  ["Western Green Lizard", "Lacerta bilineata", "#3aaa40", "#d8f080", "none", "medium"],
  ["Iberian Emerald Lizard", "Lacerta schreiberi", "#2f8a48", "#3a6aaa", "none", "medium"],
  ["Flat-tailed Horned Lizard", "Phrynosoma mcallii", "#c8b080", "#efe4c8", "horns", "small"],
  ["Mexican Plateau Horned Lizard", "Phrynosoma orbiculare", "#8a6840", "#d8c090", "horns", "small"],
  ["Giant Horned Lizard", "Phrynosoma asio", "#7a5a32", "#d0b888", "horns", "medium"],
  ["Common Agama", "Agama agama common", "#4a6a88", "#d07030", "none", "medium"],
  ["Ground Agama", "Agama aculeata", "#8a7048", "#d8c8a0", "none", "medium"],
  ["Spiny Agama", "Agama hispida", "#7a6840", "#d0c090", "none", "small"],
  ["Changeable Lizard", "Calotes versicolor change", "#6a8a30", "#e0d070", "crest", "medium"],
  ["Bloodsucker Lizard", "Calotes versicolor blood", "#8a3030", "#d8a070", "crest", "medium"],
  ["Five-lined Flying Dragon", "Draco quinquefasciatus", "#5a6a38", "#e0c058", "none", "small"],
  ["Blanford's Flying Dragon", "Draco blanfordii", "#4a5a30", "#d8b850", "none", "small"],
  ["Island Glass Lizard", "Ophisaurus compressus", "#7a7a50", "#d8d8a8", "none", "medium"],
  ["Scheltopusik", "Pseudopus apodus schelt", "#7a6840", "#d0c098", "none", "large"],
  ["Yellow-throated Plated Lizard", "Gerrhosaurus flavigularis", "#6a5a30", "#e0c040", "none", "medium"],
  ["Rough-scaled Plated Lizard", "Broadleysaurus major", "#5a4a30", "#c8b080", "none", "medium"],
  ["Western Blue-tongue", "Tiliqua occipitalis", "#a09060", "#6a90b0", "none", "medium"],
  ["Blotched Blue-tongue", "Tiliqua nigrolutea", "#3a3428", "#d8c070", "none", "medium"],
  ["Centralian Blue-tongue", "Tiliqua multifasciata", "#8a6840", "#e0c878", "none", "medium"],
  ["Pygmy Blue-tongue", "Tiliqua adelaidensis", "#8a7050", "#d8c8a8", "none", "small"],
  ["Monkey-tailed Skink", "Corucia zebrata monkey", "#5a6a48", "#c0c8a0", "none", "medium"],
  ["Emerald Swift", "Sceloporus malachiticus swift", "#28a050", "#d0f080", "none", "small"],
  ["Long-nosed Leopard Lizard", "Gambelia wislizenii", "#c8b080", "#efe4c0", "none", "medium"],
  ["Zebra-tailed Lizard", "Callisaurus draconoides", "#c8b898", "#2a2a28", "none", "small"],
  ["Greater Earless Lizard", "Cophosaurus texanus", "#b8a888", "#e8dcc8", "none", "small"],
  ["Lesser Earless Lizard", "Holbrookia maculata", "#c0b090", "#efe6d0", "none", "small"],
  ["Desert Night Lizard", "Xantusia vigilis", "#8a7a58", "#d8ccb0", "none", "small"],
  ["Granite Night Lizard", "Xantusia henshawi", "#5a5040", "#c8bca0", "none", "small"],
  ["Island Night Lizard", "Xantusia riversiana", "#4a4438", "#c0b8a0", "none", "small"],
  ["Mediterranean Chameleon", "Chamaeleo chamaeleon", "#6a9a40", "#d8d080", "crest", "medium"],
  ["Carpet Chameleon", "Furcifer lateralis", "#c04040", "#40a060", "crest", "medium"],
  ["Parson's Chameleon", "Calumma parsonii", "#3a8a48", "#e0d060", "crest", "large"],
  ["Oustalet's Chameleon", "Furcifer oustaleti", "#6a8a40", "#d0d090", "crest", "large"],
  ["Pygmy Chameleon", "Rhampholeon spectrum", "#6a5a38", "#c8b888", "none", "small"],
  ["Namaqua Chameleon", "Chamaeleo namaquensis", "#8a7a48", "#d8c890", "crest", "medium"],
  ["Flap-necked Chameleon", "Chamaeleo dilepis", "#4a8a38", "#d0d080", "crest", "medium"],
  ["Meller's Chameleon", "Trioceros melleri", "#3a7a40", "#d0d090", "crest", "large"],
  ["Fischer's Chameleon", "Kinyongia fischeri", "#2f8a50", "#e0d060", "horns", "medium"],
  ["Johnston's Chameleon", "Trioceros johnstoni", "#3a8a40", "#d4e080", "horns", "medium"],
  ["Indian Chameleon", "Chamaeleo zeylanicus", "#5a9a38", "#d8e080", "crest", "medium"],
  ["Giant Day Gecko Crimson", "Phelsuma grandis crimson", "#28b040", "#d03030", "none", "medium"],
  ["Tomato Frog", "Dyscophus antongilii", "#d04028", "#f0a070", "none", "small"],
];

// Tomato Frog is an amphibian; keep the catalog lizards-only.
const REAL_ONLY = REAL_LIZARDS.filter((row) => row[0] !== "Tomato Frog");

const STARTER_MADE_UP = [
  ["Embercoil Skink", "Invented jungle species", "#c43a18", "#f0b040", "none", "medium"],
  ["Moonveil Gecko", "Invented jungle species", "#6a78c8", "#e8e0f0", "none", "small"],
  ["Thunderfrill Dragon", "Invented jungle species", "#3a4a78", "#e0d060", "frill", "medium"],
  ["Glassvine Anole", "Invented jungle species", "#40c8a0", "#e8fff0", "dewlap", "small"],
  ["Starback Iguana", "Invented jungle species", "#2a3a68", "#f0e080", "crest", "large"],
  ["Copperleaf Agama", "Invented jungle species", "#b86828", "#f0d090", "none", "medium"],
  ["Mistwhistle Gecko", "Invented jungle species", "#88a8b8", "#f0f4f8", "none", "small"],
  ["Sunspire Sailfin", "Invented jungle species", "#e0a020", "#fff0a0", "sail", "large"],
  ["Duskbloom Chameleon", "Invented jungle species", "#6a3088", "#e080c0", "crest", "medium"],
  ["Riverstone Monitor", "Invented jungle species", "#4a5850", "#c8d0c0", "none", "large"],
  ["Lanternhorn Lizard", "Invented jungle species", "#d08020", "#ffe080", "horns", "small"],
  ["Fernmantle Skink", "Invented jungle species", "#2f6a38", "#b8d878", "none", "medium"],
  ["Cloudtuft Gecko", "Invented jungle species", "#d0d8e8", "#ffffff", "none", "small"],
  ["Amberband Tegu", "Invented jungle species", "#8a4a18", "#f0c060", "none", "large"],
  ["Pebblecrown Dragon", "Invented jungle species", "#7a7060", "#e0d8c0", "crest", "medium"],
];

const MADE_UP_PREFIX = [
  "Glimmer", "Hollow", "Bramble", "Cinder", "Nimbus", "Quartz", "Sable", "Willow",
  "Pollen", "Drift", "Canyon", "Lumen", "Thistle", "Harbor", "Velvet", "Riddle",
];
const MADE_UP_SUFFIX = [
  "scale", "tail", "crest", "bask", "gleam", "whorl", "frond", "spark",
  "shade", "brook", "spire", "moss", "flare", "pebble", "vine", "dusk",
];
const MADE_UP_KIND = ["Gecko", "Skink", "Anole", "Dragon", "Agama", "Monitor", "Iguana", "Chameleon"];
const FEATURES = ["none", "crest", "frill", "horns", "sail", "dewlap"];
const SIZES = ["small", "medium", "large"];
const PATTERNS = ["plain", "spots", "stripes", "bands"];

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hexFromHash(hash, salt) {
  const n = (hash + salt * 9973) >>> 0;
  const r = 40 + (n % 180);
  const g = 40 + ((n >> 8) % 180);
  const b = 40 + ((n >> 16) % 180);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function makeSpecies(row, origin, wave, index) {
  const [name, latin, body, belly, feature, size] = row;
  const id = `${origin}-${slugify(name)}-w${wave}-${index}`;
  const hash = hashString(id);
  return {
    id,
    name,
    latin,
    origin,
    wave,
    body,
    belly,
    feature,
    size,
    pattern: PATTERNS[hash % PATTERNS.length],
    habitat: origin === "real" ? "jungle" : "made-up",
  };
}

function uniqueRealRows() {
  const seen = new Set();
  const rows = [];
  for (const row of REAL_ONLY) {
    const key = row[0].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(row);
  }
  return rows;
}

export const REAL_SPECIES_ROWS = uniqueRealRows();

export function generateMadeUpSpecies(wave, index, usedNames) {
  const hash = hashString(`made-${wave}-${index}`);
  let name = `${MADE_UP_PREFIX[hash % MADE_UP_PREFIX.length]}${MADE_UP_SUFFIX[(hash >> 5) % MADE_UP_SUFFIX.length]} ${MADE_UP_KIND[(hash >> 9) % MADE_UP_KIND.length]}`;
  let n = 2;
  while (usedNames.has(name.toLowerCase())) {
    name = `${MADE_UP_PREFIX[hash % MADE_UP_PREFIX.length]}${MADE_UP_SUFFIX[(hash >> 5) % MADE_UP_SUFFIX.length]} ${MADE_UP_KIND[(hash >> 9) % MADE_UP_KIND.length]} ${n}`;
    n += 1;
  }
  usedNames.add(name.toLowerCase());
  return makeSpecies(
    [
      name,
      "Invented jungle species",
      hexFromHash(hash, 1),
      hexFromHash(hash, 7),
      FEATURES[hash % FEATURES.length],
      SIZES[(hash >> 3) % SIZES.length],
    ],
    "madeup",
    wave,
    index,
  );
}

export function buildWave(wave, usedNames, realCursor) {
  const species = [];
  const targetReal = wave === 1 ? 85 : 70;
  const targetMade = 100 - targetReal;
  let cursor = realCursor;

  for (let i = 0; i < targetReal; i += 1) {
    if (cursor < REAL_SPECIES_ROWS.length) {
      const row = REAL_SPECIES_ROWS[cursor];
      cursor += 1;
      usedNames.add(row[0].toLowerCase());
      species.push(makeSpecies(row, "real", wave, i));
    } else {
      species.push(generateMadeUpSpecies(wave, 1000 + i, usedNames));
    }
  }

  if (wave === 1) {
    STARTER_MADE_UP.forEach((row, i) => {
      usedNames.add(row[0].toLowerCase());
      species.push(makeSpecies(row, "madeup", wave, i));
    });
  } else {
    for (let i = 0; i < targetMade; i += 1) {
      species.push(generateMadeUpSpecies(wave, i, usedNames));
    }
  }

  return { species, realCursor: cursor };
}

export function createStartingCatalog() {
  const usedNames = new Set();
  const { species, realCursor } = buildWave(1, usedNames, 0);
  return {
    wave: 1,
    catalog: species,
    usedNames: [...usedNames],
    realCursor,
  };
}

export function addNextWave(state) {
  const usedNames = new Set(state.usedNames || state.catalog.map((s) => s.name.toLowerCase()));
  const nextWave = state.wave + 1;
  const { species, realCursor } = buildWave(nextWave, usedNames, state.realCursor || 0);
  return {
    wave: nextWave,
    added: species,
    catalog: state.catalog.concat(species),
    usedNames: [...usedNames],
    realCursor,
  };
}

export function wildSpecies(catalog) {
  return catalog.filter((s) => s.origin !== "player");
}

export function currentSet(catalog, wave) {
  return wildSpecies(catalog).filter((s) => s.wave === wave);
}

export function isSetComplete(catalog, wave, caughtIds) {
  const set = currentSet(catalog, wave);
  const hasCaught = (id) => (typeof caughtIds?.has === "function" ? caughtIds.has(id) : Boolean(caughtIds?.[id]));
  return set.length > 0 && set.every((s) => hasCaught(s.id));
}

export function createPlayerSpecies({ name, body, belly, pattern, feature, size }) {
  const clean = String(name || "").trim().slice(0, 40);
  if (!clean) throw new Error("A species name is required.");
  const id = `player-${slugify(clean)}-${Date.now().toString(36)}`;
  return {
    id,
    name: clean,
    latin: "Made by you",
    origin: "player",
    wave: 0,
    body: body || "#3f8f4a",
    belly: belly || "#d7e38a",
    feature: feature || "none",
    size: size || "medium",
    pattern: pattern || "plain",
    habitat: "player",
  };
}

export function countByOrigin(catalog) {
  return catalog.reduce(
    (acc, s) => {
      acc.total += 1;
      acc[s.origin] = (acc[s.origin] || 0) + 1;
      return acc;
    },
    { total: 0, real: 0, madeup: 0, player: 0 },
  );
}
