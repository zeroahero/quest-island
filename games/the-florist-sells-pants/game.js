/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page, no clock, runs alone in Node */
const rng=s=>{let r=(s*2654435761)|0;return()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* the streets, made and checked by a program: quarter, kind, signs seen from behind, then sign>goods, then who is left over */
const ROWS=`0m0 PANTS>PLANTS BOWLS>BOWS
0m0 COW>CROW TRIES>TIES
0m0 PLANS>PLANES HEAT>HAT
0m0 DICE>ICE CAR>CARD
0m0 HEEL>WHEEL SWAP>SOAP BOATS>BATS
0m0 CARS>CATS BEADS>BEARDS STINK>SINK
0m0 SLAM>CLAM CHAIR>HAIR NAIL>SNAIL
0s0 STARING>STRING CLAMP>LAMP CART>CAR +CAT
0m0 EARS>BEARS PIPES>PIES BEARS>PEARS
0m0 CLAMP>CLAM SLATE>PLATE MASK>MASKS
0l0 SWINGS>WINGS PINK>INK LATE>PLATE +S
0o0 WRING>RING SLING>SWING BOW>BOWL
0o0 HONE>PHONE PEAR>BEAR BRING>RING
0o0 HAM>HAT ASK>MASK START>STAR
0o0 SAILS>NAILS NAILS>SNAILS BEND>BED
0p0 BEARDS>BEADS WOVEN>OVEN CHATS>HATS COMBO>COMB +CROW
0o0 CROW>COW MAP>MAPS PEA>PEAR SINK>INK
1m0 BEND>BEDS STRAY>TRAY CROW>CROWN
1m0 PEARL>PEARLS BEST>BELT PLOT>POT
1m0 CRUSH>BRUSH ARTS>CARTS BRING>RING
1m0 START>STAR BRAIN>TRAIN READ>BREAD
1m0 TEAM>TEA PAIN>PAINT TASKS>MASKS
1m0 HAIRS>CHAIRS COAT>BOAT BOWLS>OWLS
1m0 BOOTH>BOOT PAINS>PINS SELF>SHELF CORN>ACORN
1s0 SEWING>SWING BRINGS>RINGS POET>POT +BEE
1m0 OPENS>PENS PEAR>PEARL CAT>COAT BLOWS>BOWS
1m0 BURN>BUN BLOOM>BROOM PLUS>PLUMS TIMES>TILES
1l0 WORD>SWORD SLIME>LIME STOCKS>SOCKS +T
1p0 PALATE>PLATE PIER>PIE TIME>TIE +RAM
1o0 MICE>ICE CARS>CARDS DICE>MICE
1o0 GROOM>BROOM LOBES>GLOBES BOWL>OWL
1o0 BRINGS>RINGS BEAD>BEARD RUN>BUN
1o0 STAIRS>STARS TENT>TENTS PANTS>PAINT
1o0 SAW>SAWS PINTS>PINS STABLES>TABLES PLANE>PLANET
2m0 TOOLS>STOOL STOOL>TOOLS
2m0 AJAR>JAR BEDS>BEADS SNAIL>NAILS
2m0 PROSE>ROSE BLOW>BOWL SOON>SPOON
2m0 PLEAS>PEAS SHARP>HARPS BET>BELT
2m0 NAILS>SNAIL CREW>SCREW STABLE>TABLE
2m0 HONE>HONEY SPIN>PINS BELLY>BELL
2m0 COAST>COATS BUNK>BUN ICE>MICE FORM>FORK
2s0 COMBO>COMB WINK>INK COVEN>OVEN +COW
2m0 TENS>TENTS BEARD>BREAD PIPE>PIE MAT>MAP
2m0 BOOST>BOOTS LAPS>LAMPS CROWD>CROW MICE>DICE
2l0 KIT>KITE PLANETS>PLANTS PALATE>PLATE SPOT>POTS +A
2p0 TWIG>WIG CROWNS>CROWS PAINS>PINS +ANT
2o0 PLOTS>POTS PANES>PLANES WORDS>SWORD
2o0 CALM>CLAM CART>CAT PEAS>PEARS
2o0 PALATES>PLATES TRY>TRAY SWING>WINGS
2o0 CARTS>CATS CAT>CART SLIME>LIMES
2o0 OWLS>COWS CLAMPS>LAMPS JAR>JARS BEST>BELT
3m0 BAIT>BAT STARS>STAIRS CARD>CAR +D
3m0 CROWS>COWS BUSH>BRUSH CHAT>CAT +H
3m0 SCAR>CARD PAW>SAW TIDE>TIE +P
3m0 ACORN>CORN RICE>ICE STARE>STAR CHIN>CHAIN +RE
3m0 LOVES>GLOVES BEARDS>BEARS BEG>BED BOWL>OWL +B
3m0 SNAILS>SAILS LANE>PLANE HAIRY>HAIR PHONE>HONEY +N
3m0 BAT>BOAT CHATS>HATS COATS>CARTS TEAR>TEA +C
3s0 WOVEN>OVEN OPEN>PEN PEARLS>PEARS +OWL
3m0 TIES>TILES CLAIM>CLAM LINK>SINK STRAIN>TRAIN +I
3m0 LIKE>LIME COMBOS>COMBS FORT>FORK SMOCKS>SOCKS +TO
3l0 PORT>POT CREWS>SCREWS SAILS>NAILS WING>WIG +R
3p0 LIONS>LION STARING>STRING WINK>INK PINES>PIES +SWAN
3o0 STING>STRING RICE>ICE STINK>SINK CARS>CARTS
3o0 POETS>POTS SCREW>SCREWS CLAMP>LAMP HAIRS>CHAIR +E
3o0 CARDS>CARS BEE>BED AJAR>JAR PINT>PAINT +E
3o0 PLOT>POT PAINT>PLANT PLUME>PLUM STARS>STAIRS +E
3o0 BREED>BREAD CHAINS>CHAIN CAKE>CAKES BEADS>BEDS +E
4m0 SWOON>SPOON SING>SWING ROPES>ROPES PLUMP>PLUM
4m0 CROWDS>CROWNS BEAR>BEARD MINCE>MICE JAM>JAM
4m0 BOAT>BAT SLAP>SOAP SCARF>SCARF BETS>BELTS
4m0 PAINT>PAINT TASK>MASK WIGS>TWIGS TIME>TIE
4m0 BOW>COW GLOBE>GLOBE CLAMPS>LAMPS ROOM>BROOM
4m0 WORDS>SWORDS WRING>RING SINGS>WINGS BELL>BELL
4m0 SOUP>SOUP TABLET>TABLE PEARS>PEARLS PILE>PIE RAY>TRAY
4s0 CROWN>CROW MICE>ICE COAT>CAT OPENS>PENS +MOON
4m0 BURNS>BUNS RAINS>TRAINS STING>STRING PINTS>PINS CHAIRS>CHAIRS
4m0 EATS>HATS SHARK>SHARK TENTH>TENT PLANTS>PLANETS
4l0 FANS>FANS BOWS>BOWLS STARTS>STARS PEARL>PEAR +T
4p0 SNAILS>SAILS BEAD>BED STAIR>STAR PIERS>PIES +RAIN
4o0 STARTS>STARS PLANS>PLANTS ACORNS>ACORN WING>SWING
4o0 WOVEN>OVEN TIMES>TIES ASK>MASK SINGS>SWINGS
4o0 HONE>HONEY ROW>CROW CHAIR>HAIR HARPY>HARP
4o0 TIES>TILES SAIL>SAILS SPIES>PIES LINK>INK
4o0 CROWD>CROW PLANES>PLANETS STOCKS>SOCKS ICE>DICE
5m0 FLOW>FLOWER T.O.A.S.T.ER>TOAST
5m0 TOOL>STOOL APP>APPLE M.A.P.LE>MAP SHARPS>HARPS
5m0 DO>DOOR S.A.I.L.OR>SAIL PLANES>PLANETS PLANET>PLANE
5m0 SELF>ELF INK>SINK DR.I.N.K>INK UM>DRUM
5m0 TOO>TOOTH CHARTS>CARTS TH.I.N.K>INK AIR>HAIR
5m0 BED>BEARD TWIGS>WIGS D.O.L.L.AR>DOLL TEN>TENT
5m0 PLUME>PLUM P.E.N.NY>PEN BARS>BEARS BUN>BUNNY
5s0 CARES>CARS BENDS>BEDS SHOCKS>SOCKS +HEN
5m0 CHINS>CHAINS WIND>WINDOW B.E.L.L.OW>BELL PALATES>PLATES
5m0 PILES>PIES OW>OWL WAG>WAGON C.A.R.T.ON>CART
5l0 PIES>PEAS ST.R.I.N.G>RING AIRS>STAIRS BEAD>BED +I
5o0 BOOT>BOOTS T.E.A.CH>TEA AIR>CHAIR STRAINS>TRAINS
5o0 ST.R.I.N.G.S>RINGS ROSES>ROSE CREWS>SCREWS RING>STRING
5o0 SWIGS>WIGS SWORD>SWORDS TAB>TABLE M.A.P.LE>MAP
5o0 MINCE>MICE SAILS>SNAILS BE>BEAR D.O.L.L.AR>DOLL
5p0 TEAR>TEA CARE>CAR ACORN>CORN BOWLS>OWLS +BEAR
5o0 JAR>JARS BOWLS>OWLS STOOLS>TOOLS ROOMS>BROOMS
6m0 BOOTHS>BOOTS CATS>HATS GOAT>COAT LOVE>GLOVE
6m0 SAP>SOAP BROAD>BREAD CARDS>CARS CARE>CARD
6m0 TIDES>TIES COWS>CROWS SCARS>CARDS BREAD>BEADS
6m0 PORTS>POTS KEY>KEYS BLUSH>BRUSH BEST>BELT
6m0 GOATS>BOATS CLOVES>GLOVES BOWLS>OWLS HAIR>CHAIR
6m0 STOOLS>TOOLS TEARS>PEARS RAYS>TRAYS PROSE>ROSES
6m0 WINS>WINGS TWIG>WIG GROOM>BROOM BRAINS>TRAINS
6s0 NICE>ICE WOVEN>OVEN COATS>CATS SCORN>CORN +SNOW
6m0 CAMPS>LAMPS ROWS>CROWS CHAT>HAT OWL>COW
6m0 CLAMP>CLAM OAT>GOAT GROOMS>BROOMS LAMB>LAMP
6l0 SAIL>SNAIL LINE>LIME TIMES>TIES PINE>PIE +N
6p0 CROWNS>CROWS DICE>ICE PALATES>PLATES BOWL>OWL +BAND
6o0 CHATS>HATS WINK>INK HEEL>WHEEL OATS>COATS
6o0 BEARDS>BEADS BEAD>BREAD BUSH>BRUSH BURN>BUN
6o0 COMBOS>COMBS COAST>COAT SNAIL>SNAILS SAP>SOAP
6o0 TENS>TENTS INK>SINK BOOTS>BOOT PLANETS>PLANES
6o0 CROWD>CROWN BAT>BATS NICE>ICE SCAR>CARD
7m1 PINES>PINS BAR>BEAR
7m1 ART>CART CARTS>CARS CABLE>TABLE
7m1 STRAYS>TRAYS BOWL>BOWS PANE>PLANE
7m1 BRAND>BREAD STARES>STARS RIG>RING
7m2 BATS>BOATS POINT>PAINT BEADS>BEDS
7m2 NICE>DICE CROWS>CROWNS BEARD>BEAR
7m2 WINGS>SWINGS SPEARS>PEARS SPINS>PINS GLOBE>GLOBES
7s0 BRINGS>RINGS PLANETS>PLANES AJAR>JAR +BAT
7m2 WHEEL>WHEELS SPOTS>POTS PLANET>PLANT PLAN>PLANE
7m2 CLAP>CLAM DOLL>DOLLS TEAM>TEA SLATE>PLATE
7l2 WINK>INK BOWLS>BOWS HEELS>WHEEL LION>LIONS +L
7o1 CHAIN>CHAINS WRING>RING HEELS>WHEEL
7o1 SCARS>CARDS ROSE>ROSES TIDE>TIE
7o1 SCORN>ACORN HARP>HARPS PAINS>PINS
7o1 TABLETS>TABLES DRAIN>TRAIN BEARS>BEARDS
7o1 CATS>COATS OPEN>PENS JAMS>JAM
7o0 BRINGS>RINGS BELL>BELLS STAIR>STAIRS SHARKS>SHARK SUN>BUN
8m0 SWING>SWINGS MASKS>MASK GLOBES>GLOBE TWIG>TWIGS
8m0 GROOMS>BROOMS BRING>RING OAT>COAT CLOVE>GLOVE
8m0 RAIN>TRAIN LOBE>GLOBE GOATS>COATS STINK>SINK CHAIR>HAIR
8m0 ROPE>ROPES BOWL>OWL BRING>RING RUSH>BRUSH SUN>BUN
8m0 CARD>CAR ICE>DICE STARING>STRING SPOON>SPOONS SCORN>ACORN
8m0 SNAP>SOAP BOATS>BATS LAP>LAMP WIGS>WINGS SMOCKS>SOCKS
8m0 EARL>PEARL TILE>TIE PANTS>PLANT FORK>FORKS PLUMP>PLUM
8s0 PHONES>PHONE PEARS>PEAS ACORN>CORN STOCKS>SOCKS +STAR
8m0 TWIGS>WIGS ABLE>TABLE BEARS>BEARD CROWDS>CROWS TOOLS>STOOLS
8m0 EAR>PEAR COVEN>OVEN GOAT>COAT OATS>GOATS PIPES>PIES
8l0 GOAT>BOAT BOWLS>OWLS FAN>FANS SHARP>HARP +G
8o0 BEADS>BEDS CHINS>CHAINS CHAIRS>CHAIR NAILS>SNAILS
8o0 WRING>RING BAR>BEAR HEELS>WHEELS POET>POT
8o0 SEWING>SWING SPOT>POT PLANT>PLANET TABLE>TABLES
8o0 BEAR>BEARD BLOWS>BOWS BEARD>BEAR BET>BELT
8o0 DOLL>DOLLS SHARPS>HARPS PINT>PAINT AJAR>JAR
8o0 COMBS>COMB TALE>TABLE DRUM>DRUMS CHAT>HAT BOAT>COAT
9t3 STOOL>STOOLS COVEN>OVEN SLAM>CLAM
9t4 READ>BREAD START>STAR BOWL>OWL TEN>TENT
9t4 PINTS>PINS RAY>TRAY ICE>MICE TEAM>TEA
9t4 CAR>CART PLANET>PLANE TENTHS>TENTS SELF>SHELF
9t4 PILE>PIE PEAR>PEARL CARES>CARS PLANTS>PLANETS
9t2 SWIG>WIG WIND>WINDOW LIME>LIMES B.E.L.L.OW>BELL
9t2 SPEAR>PEAR TRAIN>TRAINS C.O.R.N.ER>CORN FLOW>FLOWER
9t2 AIRS>CHAIRS B.A.T.CH>BAT PLAN>PLANT CART>CAR
9t2 TILES>TIES S.A.I.L.OR>SAIL BOWS>BOWLS DO>DOOR
9t4 STAR>STARS TABLET>TABLE SCAR>CAR WIGS>TWIGS
9t4 PEARS>PEAS PROSE>ROSE CATS>CARTS LANES>PLANES
9t4 BATS>BOATS BOAT>BAT PINK>INK EARS>PEARS
9t4 CHIN>CHAIN ACORN>CORN OWL>BOWL BRINGS>RINGS
9t4 PALATE>PLATE BEDS>BEADS CREW>SCREW PLUMS>PLUM
9t4 STARE>STAR SOON>SPOON PIPE>PIE KIT>KITE
9t4 TOOLS>STOOLS PLANE>PLANET GOATS>GOAT CARTS>CARS
9t4 ART>CART CROW>CROWN CLAMPS>LAMPS WINGS>WIGS
9t4 CORN>ACORN BETS>BELTS PLEAS>PEAS STARING>STRING`.split('\n');
const LEX=(()=>{const s=new Set();let p='';for(const m of '0A1A2H1B2IDE2LE2ROAD2S1CE3S2HE4S2ID2ORN5S2RES2T3S1D2S1E1FAR2T1GAIN5ST2E3S2O1H2A2EAD1I2D3E3S2M2N2R3S1JAR1L2AS2IKE2L2ONE4G1M2EN2I3R2PS1N2A2D2EW2GER2NA2T3S2Y1PART2E3S2P3LE5S1R2C3H2E3A4S3NA3S2K2M3S3Y2T3S1S2H3ORE2IDE2K3S2TRAY1T2E2OM4S1W2ARD5S2E1Y2E0BA2CH2D2G3S2H2IT2M2N3D4S3G4S3K4S2R3B3E3GE3K4S3N3ON3S2SH2T3CH3ES3H4E5D4S3S2Y1E2ACH3D4S3M4S3N4S3R4D5S4S3ST5S2D3S2E3N3P4S3S2G3AN3S2LL4E4OW6S4S4Y3OW3T4S2N3D4S3NY3T2ST2T3A3H3S2Y1ID3S2N3D2O2RD4S2T3E4S3S1LAH3ST5S2EEP3ND2INK2OOM5S3T3W4N4S2USH1O2AR4D5S3ST3T4S2B2G2LD2NE4S2O3K4S3M3N3ST3T4H5S4S2P2RE4D3ING2TH2W3L4S3S1RACE5S3D3G3IN5S3NCH4D5S2EACH4D3D3E4D3NT2IDE4GE6S3NG5S4K2OAD5S3OM5S3TH3W4N2USH1UD3S2G3S2N3K4S3NY3S2RN4S2S3H2T3S1Y2E0CAB3IN3LE5S2GE4S2IN2KE4S2LL4S3M2M3E4L5S3P4S2N3E3OE3S3T2P3E4S3S2R3AT3D4S3E4D4S5S3L3OL3R4Y3S3T4ER4ON4S2SE4S3H3T4E4LE2T3CH3E3S1EASE5D2NT4S1HAD3IN5S4R5S3MP3NT3P4S3RM4T5S3SE5D3T4S2EAP4T5S2IN4A4S2OP3RD5S3W1LAIM5S3M4P5S4S3N4G3P3SH3W4S2EAN5S2ING4K3P4S2ONE3T4H3VE5R5S1OAST3T4S2D3E4S2IN4S2LD3IN3T2MB4O5S4S2N3E3S3VERT2R3D3E3K3N4ER6S4Y3Y2S3T4A4S3Y2T2VE4N4R5S5T2W3L4S3S1RAB4S3MP3NE4K3SH3TE5R5S2EAM4TE3ED3W4S2OW4D5S4N5S4S2USH2Y0DAM3P2RE4D4S3T4S2SH2TE4S2WN1E2AN3R2B3T4S2E3P3R2L3L2N3T2W1IBS2CE2G3S2N3E4R3GS2P2S3C1O2C2E3S2LL4AR6S4S2N3A3E2OR4S2S3E4S2T3S2WN4S1RAG3IN3W4N4S2EAD3W2INK5S3P2OWN2UM4S1UE3S0EACH2R3L4Y3N4S3S2SE3T2T3S1D1EL3S1L2F1N2D3S1R2A3SE2E2R1S2TATE1T2A0FA2N3G4S3S2R3E3M4S2ST1EAR4S3ST3T1IN2T3S1LAP3RE5S2EA4S2IES2OW4ER6S4N4S1OE2R3E3K4S3M4S3T1RAIL0GAIN4S2P3S2S3P4S2TE4S1EAR4S2T3S1LANCE2OBE5S3VE5S3W1O2A3L4S3T4S2NE2T2WN1RACE3D4E5S3IL4N5S3M4S3N4D4T5S3SP3Y2ID3N4D3P2OAN5S3OM5S3W4L5S4N4S0HA2D2E2H3A2IR4S4Y2LE3T2M2ND4S2RD3E3M3P4S4Y3T2S3T4E2T3CH3H3S1E2AD4S3P3R4D4S4T5S3T2EL4S2IR2N3S2R3B4S3D3E3O3S1I2NT4S2P3S2S2T3S1M1OG2N3E4Y3G2P3E3S2RN4S2W3L4S0I1CE3D2H2ON1D2S1F2S1N2CH2K2N1S1T2CH2S0JAB2M3S2R3S1ET3S1IN0KA2T1EN2Y3S1IN3G4S2P2T3E4S1NIT2OW4S0LA2B3S2CE2D3S2IR2M3A3B4S3P4S2NCE3D4S3E4S3G2P3S2RK3S2S3T4S2TE4R3TE5R2W3N3S2Y3S1EA3D4S3F3K4S3N3P3RN5S5T3SE4T2D2FT2ND3T2ST2T3S1I2ANG2D2E3D3S2FE3T4S2KE4S2ME4S3P2N3E4N4S3G3K4S3T2ON4S2P3S2RE2ST4S2T1O2AD4S2BE4S2G3S2NE4R3G2ST2T3S2VE4D4S2W3E4R1UMP4S0MA2C3E3K2D3E2E2ID3N2KE4R4S2LE4S3L2N3Y2P3LE3S2R3C4H3E3INE3K4S3S4H2SH3K4S3S2T3CH3E4S3H4S3S3T2Y3A1E2AL4S3NT3T2D2ET4S2L3T4S2N3D2OW4S2RE2T3AL5S1I2CE2D2NCE3D3E4R5S4S3K1O2AN4S2B2N2O3N4S3R2P2RE3N3SE2TOR2W1USE1Y0NA2IL4S2M3E4S2N3A3NY2P3S2W2Y1E2AR4ER3T2ST2T3S2W3S1ICE4R2ECE2P1O2D2IR2NE2R3M2T3E2W1UN3S0OAR3S2T3H3S1D1GRE1IL1LD2E1M1N2CE2E3S2TO1P2EN4S2S1R2B2E1VEN3R1W2E3D3S2L3S2N3S1Y0PA2CE4S3T2D3S2GE4R4S2ID3N4S4T5S3R4S2L3ACE4TE6S3E3M4S3S2M2N3E4L5S4S3S3T4S2R3A3K4S3T4S4Y2S3S3T4A4E2T3CH3H4S2W3N3S2Y3S1EA3CE3K4S3R4L5S4S3S2EL3P3R4S2N3NY3S2P2R2ST2T3ER5S3S1HONE5S1I2E3R4S3S2G3S2KE2LE4S3OT2N3CH3E4S3G3K3S3T4S2P3E4R4S2T3CH3S3Y1LACE5S3IN5S3N4E5S5T6S4K4S4T5S3TE5S3Y4S2EA4S5E6S4TS2OT4S3W2UM4E4P4S3S1OET4S2INT5S2LE4S2NIES2P3E3S2RT4S2SE4S3SE3T4S2T3S2W3ER5S1RANK5S3Y2EP3Y2ICE3DE3NT5S2OSE2Y1ULP2MP4S2N2P3S0RACE4R4S2G3S2ID4S3L4S3N4S4Y2M3P2N3CH3D4Y3G4E5R3I3K4S2P3ID2RE2SH2T3E4S3S2W2Y3S1E2ACH3D4S3P3R2BEL5S2C2D3O3S2ED3L2G2NT2P2ST4S1ICE2D3E4R5S4S3GE2G3S2N3G4S3K2P3E3S1OAD4S3M3R4S2D3E3S2LE4S2OM4S2PE4S2SE4S2VER2W3S1UBLES2E2G2LE4S2N3G3S2SE3H1YE0SACK2D2GE2ID3L4OR6S4S2KE4S2L3E4S3T4Y2ND4S2P2RGE3I2T2W3S2Y3S1CALE5S3M3N4S3R4CE4E5D5S4F4S4Y2ENT2OLD3RE5D5S4N3WL2RAM3EAM4W5S1EA3L4S3S3T4S2C3T2E3D4S3M3N3S2LF2N3D4S3T2T3S2WING1H2A3H3LT3RE5D5S4K5S4P5S3W4N2E3A3D3LF2H2IP4S2OCK5S3E4S3P3RE5S4T3W4N4S2RED5S2UN1I2DE4S2M2NG4S3K4S2P2R3E4N5S3S2S2T3E4S3S1KI3ES3N4S3P3S1LAB3M4S3P4S3TE5R5S2ED2IM4E3NG3P4S3T2OT3W4ER4S1MACK3LL3SH2OCKS1NACK3IL5S3KE3P4S2IP2ORE5S3W4Y1O2AP3R2CK4S2IL2L3AR3D3E2N3AR3G4S3S2ON2RE3T4S2UP4S2W2Y1PA3CE5S3N4S3RK5S3T2EAK5S4R5S3ND4T2ICE5S3ES3KE5S3N4E4S2LIT2OON5S3RT5S3T4S2RAY2UN1RI1TABLE6S3G4E3IN5S4R5S3KE3LE4L3ND5S3R4CH4E5D5S4ING4K4LING4RING4S4T5ING5LING5S3T4E5D5S4ING4S3Y4S2EAL5S4M3ED3M2ILES4L3NG5S5Y4K5S3R2OCK5S3LE3MP3NE5S3OL5S3P4S3RE5D5S4Y2RAIN6S4ND5GE4P4Y5S3EAM3IDE4NG6S4P5S1UM2N3G3K3NY3S1WAIN3M4P3N3P3RM3T3Y2EAR5S4T3EP3PT2IG4S3NG5S2OON5S3RD5S4E4N0TA2B3LE5S5T6S3S2CO4S2D2E2G3S2IL4S2J2KE4N4S2LE4S3L2M3E2N3G3K4S2O2P3E4D4S3S2R3O3T4S2SK4S3TE5D5S2T3E1EA3CH3L3M4S3R4S3SE2D2E3N4S2L3L4S2N3D4S3S4E5D3T4H5S4S2RRAIN1HAN4K5S3T2E3E3IR5S3N3RE3SE2IN4E4G5S4K5S3S2ORN5S2READ6S4E1I2DE4S2E3D3S2L3E4S3L3T2MBER3E4D4R4S2N3G3S3Y2P3S2RE4D4S2S2TLE5S1O2AST5ER2E3S2LD2M2N3E4S3G3S3Y2O3K3L4S3T4H4S2P3S2R3E3I3N3Y2W3ED3N4S2Y3S1RACE5D5S3IL5S4N5ER5S3M3NCE3P4S3SH3Y4S2EAD3E4S3ND3Y2IBE5S3ED4S3P4S2OY2Y3ING1SAR2K1URN4S1WIG4S3N4S2O1YING0UM1N1P2S1RN1S2E3D3R2HER0WAG3E4R4S3ON5S2IST3T4S2N3D3T4S2R3D3M3N3P3S3Y2S3H3P2Y3S1E2AR4S2B2D2E3K4S3P2N3T2PT2RE2ST2T1HA3M3T4S2EAT3E4L5S3N3RE2IT2O3A3M1IDOW5S2G3S2LT2N3D4OW6S4S3G4S3K3S2RING2T3H3S1O2E2KE4N2N3T2O2RD4S3E3LD5S3N3SE2VEN2W1RAP4S2ING0YA1E2A3R4S2N2P2S2T1IN'.match(/\d\D*/g)){p=p.slice(0,+m[0])+m.slice(1);s.add(p)}return s})();
/* words the signs will not spell, as numbers */
const NASTY=new Set([283454,766326,756120,522921,210586,273658,986774,482482,956983,538691,699456,562716,444228,800076,802367,291608,39904,237141,509263,787191,277893,614742,275636,544775,523647,285829,860758,16483,511056,511048,842526,16491,511304,771495,916359,496770,399908,658227,405060,578334,928386,687960,326780,294664,134640,294673,134919,555156,209868,912766,295745,539066,711081,279607,667876,281746,734185,273127,466996,32139,996392,972499,147447,147462,147461,575238,541517,787062,398846,290527,6399,197832,331560,920523,536212,693727,322794,478714,478087,273493,892656,931703,882792,882900,536003,616128,899569,283802,283795,728304,90968,564304,16258,541765,794750,652404,224547,836938,949173,424359,918757,481466,12395,384328,354746,486775,90063,185536,20119,872183,37675,448570,899204,119298,187256,507671,116702,710085,13944,776421,69062,8551,265164,773240,261236,771533,917537,443197,443211,20078,622501,729521,43690,538933,384779,928199,674529,222632,869923,926341,716570,717052,287625,916434,916419,287945,926354,926351,716880,574585,615084,67630,931982,8564,273241,861171,63606,999762,625385,568819,633421,288742,751684,9038,280261,687715,38789,831109,515202,971300,274675,514984,894597,279306,414602,296397,188363,678089,175362,565435,830835,755893,841805,577819,737839,280247,687716,687701,678316,27816,555341,215603,274570,511729,290641,9927,290833,15879,279815,674324,277906,615145,69558,574549,67531,674713,916126,916111,276217,562786,562771,558803,323410,279481,663970,70658,509201,785269,12413,384886,343254,334793,74695,698206,729730,621647,499359,279109,290051,991640,787921,286541,882830,275007,525276,807377,28695,800440,813651,12824,397627,530173,628437,568879,635281,800989,196295,499237,476385,972220,127972,967206,35472,99712,196359,87194,791432,874619,819344,494366,806999,16977,991637,740740,813081,205519,205525,346927,754790,279956,3741,116054,288135,113692,14764,16500,511583,255850,254594,801038,28650,279285,657894,281877,738246,481921,939592,704185,416874,767409,481306,9578,73476,587744,287954,8557,476887,385210,278872,645091,8846,274309,20105,786322,794965,643926,914198,202341,503701,480167,830670,793849,134809,658314,805805,630894,280442,29190,904973,14746,495718,279115,279283,719920,793660,511569,285581,813069,511730,863668,688286,506072,515171,920488,535127,486809,281122,929237,290815,15321,290817,793860,787755,787197,284101,278859,644688,129077,1458,273427,496774,806814,306919,622803,991347,275229,274584,512163,555332,932081,894510,539102,275453,797493,514110,496429,389337,793401,136702,787941,8998,279021,278867,644936,894251,969193,502437,693886,510486,298975,289422,342915,786651,386192,124953,507259,827515,674685,926521,509237,786385,725714,45377,169942,870170,283785,428754,384385,319340,882874,882224,811398,26307,815600,790562,507433,507439,560987,390629,857240,574445,568947,637389,312631,544961,892851,678368,456744,826932,126273,534403,521626,607625,783538,482669,962765,962780,708038,823819,127976,196573,296407]),NASTYIN=new Set([633830,8812,544807,613270,13028,128160,860746,277893,926442,121395,52770,853649,972499,920712,742190,452656,417792,833007,51359,538691,562716,482482,39904,541517,290527]);
/* what the customers say when a sign says so */
const SAY=Object.fromEntries("PANTS|Two pairs of pants. We can't wait long.\nPLANS|One of your plans, please. I have none.\nPLANETS|Which planet is easiest to park?\nPLANET|I'll take a planet. Is it heavy?\nPLAN|I came without a plan. Do you sell one?\nPLANT|It's for my desk. My desk is lonely.\nPLANTS|Something green that forgives me.\nPAINT|Is the blue one ripe?\nBOWLS|We heard you can eat soup from these.\nBOWL|One bowl. I've been using my hat.\nBOWS|Bows! The queue has gone all curly.\nBOW|I'd like to take a bow. Thank you, thank you.\nBLOWS|It blows. We brought our umbrellas.\nBLOW|Blow on it. It might be hot.\nOWL|Who? Who? That's what I said. Who?\nOWLS|We work nights. So do the owls.\nOW|Ow. Yes, one ow, please.\nREAD|Is this where people read? Shh.\nBEARD|A beard, please. Something for the weekend.\nBEARDS|Three beards. We're going as grandpa.\nBEAD|Just the one bead. I'm starting small.\nBEADS|Beads! My cat has asked for them.\nBROAD|Do you have it a little less broad?\nBRAND|A brand new one, please. Of anything.\nBREED|What breed is this loaf?\nBOARD|I'm bored. This is the board shop?\nBOARDS|Boards! I am building a bigger queue.\nBREAD|Is the bread in? I've brought the butter.\nBEDS|We'll try them all. Good night.\nBED|I'm only here to lie down.\nBENDS|Do the bends come in straight?\nBEND|I'd like a bend for my spoon.\nBEE|One bee, to go. Ow. To stay, then.\nBEG|I beg your pardon? So do I.\nHATS|We need hats. Our heads are out.\nHAT|One hat. I already have the head.\nCATS|We'd like some cats. They said no.\nCAT|Is the cat for sale? The cat says you are.\nBATS|Do the bats come the right way up?\nBAT|The bat sleeps now. I'll come back at night.\nEATS|He eats everything. Hide the sign.\nCHAT|I just came in for a chat.\nCHATS|Two chats and one awkward silence.\nHEAT|A bag of heat, please. My feet are cold.\nHAM|Ham! I was told there would be ham.\nCOATS|It's for my sister. She is a wardrobe.\nCOAT|A coat with a pocket for snacks.\nGOATS|We want goats. Ours ate the list.\nGOAT|One goat. It can carry itself home.\nBOATS|A boat for each foot, please.\nBOAT|A boat, please. I parked in the river.\nCOAST|Is this the coast? I brought a bucket.\nOATS|Oats, please. The horse is in the car.\nOAT|One oat. I'm on my own tonight.\nCARS|Do the cars come with a horn section?\nCAR|One car. Could you gift wrap it?\nCARTS|Carts! Now we can push in.\nCART|A cart. To put the horse behind.\nRAT|That's not a rat. That's my cousin.\nGOALS|We have no goals. May we see yours?\nGOAL|GOAL! Sorry. Is this not that?\nBOOST|I need a boost. I can't reach the sign.\nBOOT|One boot. The other foot can wait.\nBOOTS|Boots for a very small giant.\nBOOTH|Is this the booth where you whisper?\nBOOTHS|Two booths. We aren't talking.\nSTOCKS|We're fully out of stocks. Are you?\nSHOCKS|Two nasty shocks, please. Boo. Thanks.\nSMOCKS|A smock. I plan to paint the baby.\nSOCK|One sock. I lost the left.\nCLAMPS|Clamps, quick. I can't let go of this.\nCLAMP|A clamp, for holding my tongue.\nLAPS|How many laps for a discount?\nLAP|I need a lap. The cat is waiting.\nLAMBS|Two lambs. I can't fall asleep.\nLAMB|Mary sent me. She had one of these.\nCAMPS|We'd like the camp with no bears.\nLAMP|A lamp, please. I keep meeting chairs.\nLAMPS|Lamps! We've been sitting in the dark.\nCAKE|One cake. It's for, um, a party. Of me.\nSPIES|We aren't spies. Why do you ask?\nPIPES|Our pipes play one song. Drip.\nPIPE|A pipe for blowing bubbles, please.\nPIERS|A pier that stops before the wet part.\nPIER|I'd like to walk off a short pier.\nPINES|He pines. Do you have a sad tree?\nPINE|One pine. It's only for December.\nPILES|A pile of anything. I'm not fussy.\nPILE|One pile. Just put it on the other one.\nPIE|Is it pie o'clock?\nPIES|Pies! Everybody act normal.\nICE|Ice, please. Hurry, it's for later.\nEARS|Ears! Pardon? Ears!\nEAR|One ear. I'm half listening.\nSPEARS|Is it spears or asparagus?\nSPEAR|One spear. The peas keep rolling off.\nPEARS|Pears come in pairs, don't they?\nPEAR|A pear. Just the pear of us.\nBEARS|Do the bears need the whole sofa?\nBEAR|I can't bear it. Can you carry it?\nTEARS|Happy tears, please. A small bottle.\nTEAR|There's a tear in my eye. And my pants.\nPEARLS|Pearls. I'm clutching nothing.\nPEARL|The oyster wants it back.\nEARL|I've come to see the earl. He's late.\nPEA|One pea. For under the mattress.\nPEAS|Peas on earth, please.\nPLEAS|Pleas! Please? Pleas, please.\nRAINS|It rains in here? Good. I'm a duck.\nRAIN|Some rain, please. I bought boots.\nTRAINS|We've missed four. Any more trains?\nTRAIN|Is the train late, or is it me?\nSTRAINS|He strains. It still won't open.\nSTRAIN|What a strain. May I sit?\nBRAINS|Brains? Nobody said there'd be a test.\nBRAIN|One brain. Mine is on holiday.\nDRAIN|I dropped a ring down the drain shop.\nPINT|A pint of milk and a straw.\nPAIN|The sign says pain. Is it free?\nPAINS|Growing pains. I want to be tall.\nPRINT|Could you print me a sandwich?\nPOINT|What is the point? How much is it?\nROOM|A room with a view of this sign.\nROOMS|Two rooms. One for my hat.\nBLOOM|I'm a late bloomer. Any bloom left?\nBLOOMS|Blooms! Ah. Ah. Achoo.\nGROOM|I need a groom. The cake is ready.\nGROOMS|Three grooms. It's a busy Saturday.\nBROOM|Is this one parked here?\nBROOMS|Brooms! Do they come with lessons?\nROSE|A rose by any other name. Is it cheaper?\nROSES|Roses. I have been a fool.\nPROSE|I've been speaking prose all day.\nROPE|As much rope as it takes. Don't ask.\nHAIR|Just a little hair off the cat.\nHAIRS|Three hairs. I know where they go.\nHAIRY|Hairy? How hairy? Show me.\nCHAIR|I've come about the chair. I'm tired.\nCHAIRS|Chairs! When the music stops, we sit.\nCHARM|My charm has run out. One bottle?\nCHARTS|Our song is going up the charts.\nCHAIN|Who broke the chain? Me. Sorry.\nCHAINS|A ghost sent us. He rattles.\nCHIN|One chin. I have room for more.\nCHINS|Chins up! All of them.\nSTABLE|Is the table stable? Is the stable?\nSTABLES|Two stables. The horses have argued.\nTALE|Tell me a tale. A short one. About me.\nTALES|Tall tales in small sizes?\nTABLE|A table for one. The soup is coming.\nCABLE|Which cable? The long one. They all are.\nCABLES|Cables! Nobody trip. Oh.\nABLE|Are you able? I've been ready for hours.\nTABLET|Take one tablet. Or is it a screen?\nTABLETS|Stone tablets. I have a lot to say.\nBRINGS|He brings things. We take them back.\nBRING|Did you bring it? I didn't bring it.\nWRING|I wring my hands. Do you do shirts?\nRIG|What a rig! Does it float?\nRIGS|Two big rigs and a parking space.\nRING|I'd like a ring. Ding-dong is fine.\nRINGS|Rings! Saturn sent us.\nWINGS|Wings. I'm tired of stairs.\nWING|One wing. I'll go round in circles.\nSWINGS|Swings! Higher! Higher! Lunch.\nSWING|I'm in full swing. Hold my hat.\nSING|Sing? Me? If you insist. LAAA.\nSINGS|The kettle sings. We can dance.\nWINS|Nobody wins till the cat rings.\nTWIGS|Twigs! The bird wants an extra room.\nTWIG|One twig. Do you deliver to trees?\nWIG|A wig for a very bald pumpkin.\nWIGS|Wigs! The wind took ours.\nSWIG|One swig of lemonade, please.\nSWIGS|Three swigs and a burp. Pardon.\nSTING|Does it sting? I'll take two.\nSTINK|We've come to make a stink.\nSEWING|I'm sewing. Keep your sleeves in.\nSLING|My arm is fine. It's for the baby.\nRUSH|No rush. NO RUSH! Sorry.\nBUSH|We beat around one. Now we need a new one.\nCRUSH|I have a crush on the baker. Shh.\nBLUSH|You made me blush. How much is that?\nCOMBO|The combo. With everything.\nCOMBOS|All the combos. It's a long day.\nSNAILS|No hurry. We'll take the snails.\nSNAIL|Fast food? Not here, then.\nSAIL|Is there a sale on the sail?\nSAILS|Sails! The sheet was wrong all along.\nTAILS|Heads or tails? Tails. Wrapped, please.\nNAILS|Just the nails done. Pink.\nNAIL|One nail. I'll bring my own thumb.\nCREWS|Two crews, and nobody knows the way.\nCREW|I need a crew. The bathtub is ready.\nPAW|Give me a paw. Good shop. Good shop.\nPAWS|Paws for thought. Four of them.\nMAT|I sat on the cat. I need a mat.\nMATS|Mats! Wipe your feet on the sign.\nAMPS|Louder! That's what the amps are for.\nOPEN|It says open. The door says ouch.\nOPENS|When it opens, I'll be first. Again.\nHEN|A hen. I'll take the eggs separately.\nHENS|The hens would like to see a manager.\nSPIN|Let's take it for a spin. Whee.\nSPINS|Everything spins. I'll sit down.\nPINTS|Two pints of anything white.\nPINK|It has to be pink. What is it?\nSINK|Everything but the. Oh. You have one.\nLINK|I'm the missing link. Hello.\nWINK|One wink. Say no more.\nSKIN|My skin is too tight. Any larger?\nKIT|The full kit. I don't know what for.\nTEAM|We're a team. He's the captain of lunch.\nTEA|Just tea. And a bun. And a chair.\nHONE|I hone my skills. Skill. It's one.\nPHONE|May I use the phone? I'm calling in sick.\nHONEY|Honey, I'm home. Honey?\nSHARP|Two o'clock. Sharp. Ow.\nSHARPS|He only plays the sharps. Cover your ears.\nHARP|Nothing big. A harp.\nHARPY|A harpy? I'll come back later.\nHARM|What's the harm? How much by the pound?\nBELLY|This belly is full. Do you have another?\nBELLS|Bells! Saved by them every time.\nBET|I bet you don't sell bets.\nBETS|All bets are off? We'll wait.\nBEST|Only the best. Or that one.\nBELTS|Our pants are on the way down. Hurry.\nCROW|I have a bone to pick. Not with him.\nCROWD|Three's a crowd. We need one more.\nCROWDS|We don't like crowds. All of us.\nCROWN|Just a small crown. I rule the sofa.\nCROWNS|One king, two crowns. Long story.\nCROWS|We ordered crows. Somebody was scared.\nCOWS|We'll moo-ve along when we have cows.\nCOW|One cow. Does it come with milk in?\nROW|Get in the row. We ARE the row.\nROWS|Ducks? We have them in rows.\nLOVE|Is this where you find love? Near the gloves.\nLOVES|He loves me. He loves me not. Next!\nCLOVE|One clove. I saw a vampire. Maybe.\nCLOVES|Cloves! The ham is waiting.\nGLOVE|One glove. I have a hook.\nLOBE|A spare lobe. For my other earring.\nLOBES|Long lobes. They're in this year.\nASK|Don't ask me. I'm here to ask you.\nASKS|He asks. I answer. We both want lunch.\nTASK|Give me a task. Not that one.\nTASKS|Your tasks are to clap and go home.\nTIME|Have you got the time? I'll take it all.\nTIMES|These are strange times. Six, please.\nTIDE|The tide is out. When is it back in?\nTIDES|The moon sent us. Tides, please.\nTRIES|He tries. Bless him.\nTIRES|This sign tires me. Yawn.\nTILE|One tile. The bathroom has a gap.\nTILES|Tiles. We danced the old ones off.\nTIES|Ties! We have a wedding and no necks.\nTIE|It was a tie. We both lost.\nTEN|Ten what? Just ten.\nTENS|I only have tens.\nTENTH|I'm the tenth in line. I counted me twice.\nTENTHS|Nine tenths is plenty.\nTENT|A tent with an upstairs, please.\nCARD|Pick a card. Any card. Not that one.\nCARDS|Cards! Is that your ace, sir?\nSCARS|This one is from a sandwich.\nSCAR|A small scar. I want to look brave.\nCARE|Handle me with care.\nCARES|Who cares? We do. Good morning.\nCHART|The chart says you are here.\nARTS|We love the arts. And the crafts.\nART|Is it art? It's the door. It's lovely.\nSCARE|Give us a scare. BOO! Thank you.\nSCARY|Nothing too scary. Maybe a moth.\nSTARE|Don't stare. He's staring.\nSTARES|We only came to return your stares.\nSTART|Let's start. Ready? No? Good.\nSTARTS|It starts at seven. What does?\nSTIR|Don't stir. Or do. It's soup.\nSTAIR|One stair. I'll build up to it.\nSTAIRS|Going up? Same. Going down? Also same.\nSTARS|The stars look smaller up close.\nSTAR|I'm a star. Where do I hang?\nTOOL|The right tool for the wrong job.\nTOOLS|Tools! I broke the other thing.\nSTOOL|The cow is ready. I need a stool.\nSTOOLS|Two stools. I always fall between them.\nSOON|Soon, they said. I packed a lunch.\nSWOON|I may swoon. Somebody stand there.\nSWOONS|She swoons. He catches. Mostly.\nFORM|Fill in this form. In gold.\nFORT|We need a fort. We have cushions.\nFORK|I've come to a fork in the road.\nLATE|We're late. Is that what it says?\nPALATE|My palate is bored. Cheer it up.\nPALATES|We have very fine palates. Any cake?\nSLATE|A clean slate, please. It's Monday.\nSLATES|The roof is talking. Slates, please.\nPLEATS|Pleats. I want to fold neatly.\nPLATE|Something to spin on a stick.\nPLATES|Plates! We're having a loud party.\nLANE|A quiet lane, with cows if possible.\nLANES|Two lanes. I'm a wide walker.\nPLANE|Is the plane at this gate?\nPLANES|We'd like to go anywhere but here.\nPANE|I've come about the pane. It was the ball.\nPANES|Window panes. Our ball says sorry.\nBURN|A slow burn, for my marshmallow.\nBURNS|It burns! Oh, it's only the sun.\nRUN|Run! No reason. It's good for you.\nRUNS|He runs. We'd rather stroll.\nNUNS|Two nuns. For the singing.\nSUN|Some sun, please. No, less. More.\nSUNS|Two suns? I'll need two hats.\nBUNK|Top bunk! I called it.\nBUNKS|Bunks. The twins can't agree.\nBUN|One bun, for under a burger.\nBUNS|Buns! Still warm. So are we.\nAJAR|When is a door not a door? Here.\nJAR|A jar. For what? For ever.\nJARS|Jars. The fireflies need rooms.\nRAM|The ram went that way. Through that.\nBOAST|I never boast. I'm the best at it.\nSOAP|Soap. He fell in the gravy.\nSAP|Tree sap, please. Mind my sleeves.\nSNAP|Snap! I have that sign too.\nSWAP|Shall we swap? You queue, I'll sell.\nSLAP|A slap on the back. Well done, me.\nSHOP|The sign says shop. I do admire honesty.\nSTOP|It says stop. So we all stopped.\nRAY|One ray of sunshine, gift wrapped.\nRAYS|We're here to catch some rays.\nSTRAY|This stray followed me. It's an S.\nSTRAYS|Strays welcome? Then here we are.\nTRAY|A tray. I have breakfast and no bed.\nTRAYS|Trays! Mind your backs!\nTRY|Can I try it first? What is it?\nBAR|One bar. Chocolate. Obviously.\nBARS|Two bars of music, please. La la.\nYEAR|A good year. Last one had a hole in it.\nHEEL|This heel has lost its shoe.\nHEELS|Heels! I can see my house from here.\nWHEEL|One wheel. I like to live a little.\nDICE|We rolled. We have to go back three shops.\nRICE|One rice. Just to see.\nNICE|This is nice. What is it?\nMINCE|I don't mince words. Just pies.\nMICE|The mice sent us. They want a bigger wall.\nCORNY|That was corny. Tell another.\nCORN|Corn. I'm all ears.\nCORE|The core, please. I ate the rest.\nSCORN|I don't want your scorn. How much is it?\nACORN|One acorn. I can wait for the tree.\nWOVEN|Is it woven? It's a wall. Is it woven?\nOVER|Is it over? It has only just begun.\nCOVEN|We're the coven. We ordered a broom.\nSPOT|You missed a spot. I'd like to buy it.\nSPOTS|Our leopard came back plain.\nPLOT|I've lost the plot. Is it here?\nPLOTS|They all have plots. Only I have snacks.\nPORT|Any port in a storm. It's sunny? Oh.\nPORTS|Two ports and a sailor hat.\nPOET|I'm a poet. I, um, know it.\nPOETS|We asked for poets. It may get verse.\nPOT|A watched pot. Is it for sale?\nSLIME|Slime! Mother said soap. But. Slime!\nLIKE|I like it. What's not to like?\nLINE|Is this the line? What for? Oh, good.\nLINES|I forgot my lines. What do I say?\nLIES|All lies! Delicious lies.\nLIME|The lime light. Is it on?\nWORD|May I have a word? Just one. Thanks.\nWORDS|I'm lost for words. Do you have some?\nSWORD|It's for the cake. Honest.\nSWORDS|The pen is mightier. We'll take these.\nSELF|I'm here to find my self. Aisle three?\nSPARK|There's a spark between us. It's my hat.\nSTARING|He's been staring at the sign since six.\nSTRING|How long is a piece? That long, please.\nSTRINGS|No strings attached? Then no, thanks.\nCALM|CALM! I NEED CALM! Thank you.\nCLAIM|I claim this queue for my queen.\nCLAP|One clap. I'm half impressed.\nSLAM|Don't slam the door. SLAM. See?\nAIR|Some fresh air. Is this from today?\nAIRS|She has airs. I have a balloon.\nPLUMP|A plump one. I like to hug.\nPLUME|One plume. My hat feels dull.\nPLUS|Plus! Plus what? Just plus.\nBAIT|It's bait. Don't touch it. He touched it.\nBATH|A bath. I'll wait in the towel.\nBATHS|Two baths. We don't share ducks.\nGROWL|Grrr. Sorry. I skipped breakfast.\nSCOWL|This is my happy face.\nPRICE|What's the price of a price?\nSPICE|Add some spice. Ha. HA. Water!\nTHINK|I think. I'll have another think.\nBLINK|I'd miss it if I blink. Missed it.\nDRINK|A drink with a tiny umbrella.\nTEACH|Teach me something. Not that.\nTOASTER|It pops up. I scream. Every time.\nCORNER|I've been told to stand in the corner.\nSAILOR|Hello, sailor. Where's your boat?\nMAPLE|Maple! Pour it on everything.\nCATCH|Catch! Oh. That was an egg.\nSTARCH|Starch. I want to stand up straight.\nHATCH|When does it hatch? I brought a blanket.\nBATCH|Is it a fresh batch? Of bats?\nBELLOW|MAY I BELLOW? THANK YOU.\nDOLLAR|One dollar. How many dollars is it?\nPENNY|A penny for your thoughts. Any change?\nCARTON|One carton. The cat wants to sit in it.\nUM|Um. I, um. What was it. Um.\nWIND|The wind took my list. And my wig.\nFLOW|Go with the flow. Which way is it?\nAPP|There's an app for that? For what?\nTAB|Put it on my tab.\nDO|Do what? Just do.\nBE|To be, or. No. Just be.\nTOO|Me too. Me too! What is it?\nWAG|The tail should wag by itself.\nLAD|He's a good lad. He's ninety.\nTAP|Tap water. The dancing kind.\nTAPS|Two taps. One hot, one shy.\nNAP|A nap, please. Zzz. Lovely.\nNAPS|Short naps, long naps, we take all.\nMOP|One mop. He said he was housebroken.\nTOP|Top of the morning. Top of the what?\nTOPS|This shop is tops.\nLOW|I'm feeling low. Do you do tall?\nSNOW|Snow, please. But warm.\nSLOW|We like it slow. No rush with that.\nNOW|Now? NOW! Well, after lunch.\nCOWL|A cowl. I have a secret. Don't look.\nCOWLS|We're monks. Or is it a raincoat?\nANT|One ant. My picnic is too quiet.\nANTS|Ants! We sat down too soon.\nPAN|One pan. The egg is getting nervous.\nPANS|Pans. We're starting a band.\nTAN|I'd like a tan. In one arm.\nLIP|Less lip, please. A small one.\nTIN|A tin of something. Surprise me.\nTINS|Tins. The labels fell off. Exciting!\nHOP|A hop. And then a skip.\nHOPS|Three hops and we're home.\nOAR|One oar. I like a spin.\nOARS|Oars. The boat wants to go out.\nSOW|A sow. She brings her own mud.\nSCARES|Nothing scares me. What was that?\nPAIR|A pair. Me and who?\nPAIRS|Sit in pairs. You're with the goat.\nCAP|A cap. I tip it to you.\nCAPS|WE ONLY WRITE IN CAPS.\nCAPE|A cape. I'm needed elsewhere.\nCAPES|Capes. The wind is just right.\nBIN|One bin. It's for my diary.\nROD|A rod. The fish are laughing at me.\nNET|A net. The butterfly has my glasses.\nNETS|Nets! The soup got away.\nWEB|A web. The spider is renting.\nBOG|The bog is that way. Hold your nose.\nLOG|One log. I sleep like it.\nLOGS|Two logs and a marshmallow.\nDOT|One dot. There. Finished.\nDOTS|Join the dots. Oh. It's a cow.\nTART|A tart. With a cherry hat.\nTARTS|The queen made tarts. We saw nothing.\nSTALL|I'll stall them. Who? Everyone.\nSTEAM|I need to let off steam. Toot!\nSPAN|Spick is here. Where is span?\nSPANS|Life spans. The long kind, please.\nSEAL|A seal. It claps when I sing.\nSEALS|Seals. We have too much fish.\nSALE|A sale! What's for sale? The sale!\nSALES|Sales! Everybody grab something.\nNEST|A nest. We're expecting.\nSNORE|One good snore. The dog has the other.\nSORE|My feet are sore. I've come for new ones.\nBORE|Am I a bore? It began in 1962.\nCRANE|A crane. To lift my spirits.\nGRAIN|A grain of truth. Just the one.\nSAND|Sand. My clock is running out.\nBAND|A band! Put it round my hat.\nBANDS|Two bands, and both play drums.\nLAND|Land ahoy! It's the shop.\nLANDS|He lands. He bows. We clap.\nHAND|Could you give me a hand?\nSTAND|I can't stand it. Is there a chair?\nSHOE|If the shoe fits, where's its friend?\nSHORT|Something short. For a tall story.\nSTORE|A store that sells stores. Clever.\nSPORT|Be a sport. Hold my ladder.\nPARTS|Parts! Nothing here is whole.\nPART|We should never part. Two, please.\nPARTY|A party! I brought a hat.\nHEART|Have a heart. It's the last one.\nCARAT|A carat. It's for my rabbit.\nCOIN|I'd like a coin. Here's the coin.\nCOINS|Coins! How much are they?\nSNIP|A quick snip. Not the ear. Not the.\nSIP|Just a sip. Sluuurp.\nTIP|Here's a tip. Look up.\nTIPS|Any tips? Stand there. Look lost.\nSKIP|I'll skip this one. Skip, skip, skip.\nHINT|Give me a hint. It's purple?\nLINT|I collect lint. What? It collects me.\nLION|One lion. Does it need batteries?\nLIONS|The lions want to know who's next.\nBLOT|One blot. My letter looks too clean.\nSLOT|I booked a slot. Slide me in.\nSCENT|What a scent. It's the goat.\nTREES|Two trees. We have a hammock.\nTREE|Would a tree fit in my pocket?\nSWEEP|Sweep me off my feet. Mind the bucket.\nPEEL|Peel me one. What is it?\nREEL|Reel it in! It's only my hat.\nEEL|One eel. Slippery customer.\nEELS|Eels. Do they come coiled?\nMAP|A map, please. Where are we now?\nSAW|I saw a saw. Can I see it again?\nSCREW|One screw. I have half a chair.\nACORNS|Acorns, please. My cousin is a squirrel.\nINK|Ink, please. The blue kind of blue.\nKEY|A key. Then I can go home.\nGLOBE|A globe. Not the whole world, just a small one.\nDOLL|A doll for my other doll.\nJAMS|All the jams. I brought a spoon.\nBELL|Ding, please.\nSHARKS|Two sharks. They will share a bath.\nMASKS|Two masks. I'm hiding from my hat.\nGLOBES|Two globes. One for spare.\nSPOON|One spoon. I'm in a hurry.\nPHONES|Two phones. I call myself a lot.\nFAN|I'm a big fan. Is that how it works?\nCOMBS|Combs! My dog is going to a wedding.\nDRUM|A drum. My neighbor said never.\nPLUMS|Plums, please. Plump ones.\nLAM|On the lam? Just one, please.\nCAM|My bike says it needs a cam. Do you have one?\nAW|Aw! Look at it.\nBRAD|A brad is a tiny nail. I need four.\nBRED|Well bred, please. And toasted.\nBOOM|BOOM, please. But quietly.\nFOR|For who? For me, please.\nUN|Un is not a thing. I'll take two.\nMA|Ma said to ask for Ma.".split('\n').map(l=>l.split('|')));

const splitUp=s=>s?s.includes('.')?s.split('.'):[...s]:[];
const MAIN='msl';
// a street: place (0 to 8, 9 for the ones with a twist), kind (m main, s surprise, l one letter comes along, o and p round the corner, t twist), back: how many signs are seen from behind
const STREETS=ROWS.map((r,i)=>{const a=r.split(' '),left=a[a.length-1][0]==='+'?a.pop().slice(1):'',sh=a.slice(1).map(x=>x.split('>'));return {i,id:sh.map(x=>x[0].replace(/\./g,'')).join('-'),place:+a[0][0],kind:a[0][1],back:+a[0][2],w:sh.map(x=>x[0]),t:sh.map(x=>x[1]),left,cap:Math.max(2,left.length+1)}});
const LASTNAME='STARTLING';
const LAST={i:-1,id:'last',place:8,kind:'f',back:0,w:[''],t:[LASTNAME],left:'',cap:9};
let uid=0;
const wordOf=a=>a.map(p=>p.u).join('');
const begin=(st,bench)=>{const g={st,s:st.w.map(w=>splitUp(w).map(u=>({u,id:++uid}))),b:(bench||[]).map(u=>({u,id:++uid})),log:[],moves:0};g.lo=st.w.map((w,i)=>st.kind==='f'?0:Math.max(2,Math.min(wordOf(g.s[i]).length,st.t[i].length)-1));g.hi=st.w.map((w,i)=>Math.max(wordOf(g.s[i]).length,st.t[i].length)+1);return g};
// may this word hang there? '' yes, else why not: few, many, no
const fits=(g,i,w)=>w.length<g.lo[i]?'few':w.length>g.hi[i]?'many':w===''||LEX.has(w)?'':'no';
const tryTake=(g,i,k)=>{const a=g.s[i].filter((_,n)=>n!==k),w=wordOf(a);return {w,why:g.b.length>=g.st.cap?'full':fits(g,i,w)}};
const tryPut=(g,n,i,k)=>{const a=g.s[i].slice();a.splice(k,0,g.b[n]);const w=wordOf(a);return {w,why:fits(g,i,w)}};
const remember=g=>{g.log.push({s:g.s.map(a=>a.slice()),b:g.b.slice()});if(g.log.length>200)g.log.shift();g.moves++};
const take=(g,i,k)=>{const r=tryTake(g,i,k),was=wordOf(g.s[i]);if(!r.why){remember(g);g.s[i]=g.s[i].slice();const [p]=g.s[i].splice(k,1);p.from=[i,k];p.was=was;g.b=[...g.b,p];r.p=p}return r};
const put=(g,n,i,k)=>{const r=tryPut(g,n,i,k);if(!r.why){remember(g);const p=g.b[n];g.b=g.b.filter((_,m)=>m!==n);g.s[i]=g.s[i].slice();g.s[i].splice(k,0,p);r.p=p}return r};
const undo=g=>{const o=g.log.pop();if(!o)return false;g.s=o.s;g.b=o.b;return true};
const right=(g,i)=>wordOf(g.s[i])===g.st.t[i];
const solved=g=>g.st.t.every((_,i)=>right(g,i));
// can the one on the pavement go anywhere but back where it came from?
const placeFor=(g,n)=>{const p=g.b[n];for(let i=0;i<g.s.length;i++)for(let k=0;k<=g.s[i].length;k++){const r=tryPut(g,n,i,k);if(!r.why&&!(p.from&&p.from[0]===i&&p.was===r.w))return [i,k]}return null};
// the next good move from here, the shortest way home: {take:[sign,which]} or {put:[who,sign,where]}
const far=(w,t)=>{const c={};for(const x of t)c[x]=(c[x]||0)+1;for(const x of w)c[x]=(c[x]||0)-1;let d=0;for(const x in c)d+=Math.abs(c[x]);return d||(w===t?0:2)};
const wayHome=(g,limit=90000)=>{const T=g.st.t,key=(s,b)=>s.map(a=>a.join('.')).join('|')+'|'+b.slice().sort().join('.'),h=s=>{let d=0;for(let i=0;i<s.length;i++)d+=far(s[i].join(''),T[i]);return d};
 const s0=g.s.map(a=>a.map(p=>p.u)),b0=g.b.map(p=>p.u),Q=[],seen=new Map(),push=(s,b,d,first)=>{const k=key(s,b),o=seen.get(k);if(o!==undefined&&o<=d)return;seen.set(k,d);const f=Math.max(now,d+h(s));(Q[f]??=[]).push({s,b,d,first,k})};let now=0;push(s0,b0,0,null);
 for(let f=0,n=0;f<Q.length&&n<limit;f++){const q=Q[f];now=f;if(!q)continue;for(let m=0;m<q.length&&n<limit;m++){const o=q[m];if(seen.get(o.k)<o.d)continue;n++;if(o.s.every((a,i)=>a.join('')===T[i]))return {left:o.d,...o.first};
  if(o.b.length<g.st.cap)o.s.forEach((a,i)=>a.forEach((u,k)=>{const x=a.slice();x.splice(k,1);if(!fits(g,i,x.join(''))){const s=o.s.slice();s[i]=x;push(s,[...o.b,u],o.d+1,o.first||{take:[i,k]})}}));
  o.b.forEach((u,c)=>{if(o.b.indexOf(u)<c)return;const b=o.b.slice();b.splice(c,1);o.s.forEach((a,i)=>{for(let k=0;k<=a.length;k++){const x=a.slice();x.splice(k,0,u);if(!fits(g,i,x.join(''))){const s=o.s.slice();s[i]=x;push(s,b,o.d+1,o.first||{put:[c,i,k]})}}})})}
  if(f>0)Q[f]=null}
 return null};
// today's street: the same for everybody, from the ones round the corner. It only looks at the date
const DAILY=STREETS.filter(s=>'op'.includes(s.kind)),todays=(y,m,d)=>{const n=Math.floor(Date.UTC(y,m,d)/864e5),L=DAILY.length,r=rng(Math.floor(n/L)+5),o=DAILY.map((_,i)=>i);for(let i=L-1;i>0;i--){const j=r()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return DAILY[o[(n%L+L)%L]]};
/* END SIM */
/* ---------- drawing */
const INK='#35201a',TAU=Math.PI*2;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const paths=new Map(),P2=s=>{let p=paths.get(s);if(!p)paths.set(s,p=new Path2D(s));return p};
// one painted thing, in a box from -50 to 50
function paintThing(c,src){c.save();c.lineJoin=c.lineCap='round';
 for(const l of src.split('\n')){const m=/^(\w) (?:([\d.]+) )?(#\w+) (.*)$/.exec(l);if(!m)continue;const [,k,w,col,a]=m;
  if(k==='f'||k==='n'){const p=P2(a);if(k==='f'){c.strokeStyle=INK;c.lineWidth=6;c.stroke(p)}c.fillStyle=col;c.fill(p)}
  else if(k==='s'){const p=P2(a);c.strokeStyle=INK;c.lineWidth=+w+6;c.stroke(p);c.strokeStyle=col;c.lineWidth=+w;c.stroke(p)}
  else if(k==='l'){c.strokeStyle=col;c.lineWidth=+w;c.stroke(P2(a))}
  else{const [x,y,r,q]=a.split(' ').map(Number);c.beginPath();c.ellipse(x,y,r,q||r,0,0,TAU);if(k!=='o'){c.strokeStyle=INK;c.lineWidth=6;c.stroke()}c.fillStyle=col;c.fill()}}
 c.restore()}
const WHOLE={MICE:1,STAIRS:1,TOOLS:1,DICE:1,BEADS:1};
const TWO={TABLE:1,BED:1,BOAT:1};
const artOf=w=>GOODS[w]?w:w.endsWith('S')&&GOODS[w.slice(0,-1)]?w.slice(0,-1):null;
const many=w=>!WHOLE[w]&&!GOODS[w]&&!!artOf(w);
// the goods for a word: one of them, or three when the word says so
function paintGoods(c,word,x,y,s,row){const a=artOf(word);if(!a)return;c.save();c.translate(x,y);c.scale(s/100,s/100);
 if(many(word)&&row){for(const d of TWO[a]?[-62,62]:[-92,0,92]){c.save();c.translate(d,0);paintThing(c,GOODS[a]);c.restore()}}else if(TWO[a]&&many(word)){for(const [dx,dy,k] of [[-17,-24,.6],[17,24,.6]]){c.save();c.translate(dx,dy);c.scale(k,k);paintThing(c,GOODS[a]);c.restore()}}else if(many(word)){for(const [dx,dy,k] of [[-27,-16,.56],[27,-16,.56],[0,16,.66]]){c.save();c.translate(dx,dy);c.scale(k,k);paintThing(c,GOODS[a]);c.restore()}}else paintThing(c,GOODS[a]);c.restore()}

/* ---------- the goods: every thing is a few painted shapes in a box from -50 to 50. f: filled and outlined, n: filled only, s: thick line with an outline, l: plain line, c and o: circles with and without an outline, e: an oval */
const GOODS={
PLANT:`s 5 #4f9a3c M0 8C-2-10-20-18-30-16M0 8C2-14 18-24 30-20M0 8V-34
f #5cb046 M-30-16C-42-30-26-38-14-24C-16-16-22-14-30-16ZM30-20C44-34 26-42 14-28C16-20 22-18 30-20ZM0-46C14-38 12-22 0-18C-12-22-14-38 0-46Z
f #c9603a M-22 8H22L16 44H-16Z
f #de7a4c M-26 4H26V15H-26Z`,
BOW:`f #d8365a M0 0C-14-26-44-30-46-16C-48 0-44 18-36 20C-24 22-8 10 0 0ZM0 0C14-26 44-30 46-16C48 0 44 18 36 20C24 22 8 10 0 0Z
f #b32048 M-4 4L-24 42L-10 38L-2 46L4 6ZM4 4L24 42L12 38L4 46Z
c #ef5d7d 0 0 10
l 3 #ffc4d0 M-36-14Q-26-16-16-8M36-14Q26-16 16-8`,
BOWL:`f #3b7fb8 M-44-8H44C42 22 22 34 14 36V42H-14V36C-22 34-42 22-44-8Z
f #a9d6ee M-44-8C-40-20 40-20 44-8C40 2-40 2-44-8Z
l 4 #fff4d6 M-34 8Q-26 24-12 28`,
OWL:`f #9a6a3c M-30-34L-16-28H16L30-34C36-8 36 42 0 44C-36 42-36-8-30-34Z
f #e9cf9c M0-6C20-2 22 36 0 38C-22 36-20-2 0-6Z
c #fff7e0 -13 -12 13
c #fff7e0 13 -12 13
o #2b1a14 -11 -11 6
o #2b1a14 11 -11 6
f #f2a93b M-5-4H5L0 7Z
l 2.5 #9a6a3c M-8 14l4 4 4-4 4 4 4-4M-8 25l4 4 4-4 4 4 4-4`,
BREAD:`f #d08a3e M-38 30V-2C-52-12-44-32-24-30C-14-40 14-40 24-30C44-32 52-12 38-2V30Z
f #f4d596 M-29 22V-4C-40-12-34-23-21-21C-12-30 12-30 21-21C34-23 40-12 29-4V22Z
l 3 #d9ad62 M-12-8v8M4-12v8M14 4v8M-4 8v6`,
BEADS:`l 3 #7a4a2a M-34-22C-34 34 34 34 34-22
c #e0523f -35 -22 9
c #f2b134 -32 -2 9
c #3aa0a0 -21 15 10
c #e0523f 0 24 12
c #f2b134 21 15 10
c #3aa0a0 32 -2 9
c #e0523f 35 -22 9
o #fff3d0 -4 20 3.5`,
BED:`f #8a5530 M-46-30H-38V34H-46ZM38-8H46V34H38Z
f #fff4dc M-38 2H38V20H-38Z
f #4f86c6 M-12-2C10-6 30-4 38 2V22H-12Z
f #fff M-36-8H-14V4H-36Z
f #a86a3c M-40 18H40V26H-40Z
l 3 #b9d6f4 M-2 6V18M12 4V18M26 5V18`,
HAT:`f #37465e M-22 14C-24-10-22-34-16-36C-6-30 6-30 16-36C22-34 24-10 22 14Z
f #c8433a M-22 2H22V15H-22Z
f #2c3950 M-46 16C-30 8 30 8 46 16C38 30-38 30-46 16Z
l 3 #8ea3c4 M-13-26V-6`,
COAT:`f #b8862f M-16-40H16L40-18L32 4L24-2V42H-24V-2L-32 4L-40-18Z
f #e2b457 M-16-40L0-16L16-40L8-44H-8Z
l 3 #6e4a16 M0-16V42
o #fff0c4 7 -4 3
o #fff0c4 7 10 3
o #fff0c4 7 24 3
l 3 #6e4a16 M-18 16H-8M10 34H18`,
CAT:`s 7 #e08a3c M22 36C46 34 46 4 34 2
f #e99a4a M-20 42C-24 10-10-4 2-4C18-4 26 16 24 42Z
f #e99a4a M-26-38L-14-30H8L20-38C26-6 14 6-3 6C-20 6-32-6-26-38Z
o #2b1a14 -12 -14 3.5
o #2b1a14 7 -14 3.5
f #d8605a M-6-8H1L-2.5-4Z
l 2 #6b3a1a M-2.5-4Q-8 2-11-2M-2.5-4Q3 2 6-2
l 3 #b8602a M-3-30V-22M-10-29V-24M4-29V-24`,
BOAT:`f #fff4dc M4-44C26-30 34-6 34 8H4Z
f #e05a44 M-4-34C-18-20-28-4-28 8H-4Z
s 3 #8a5530 M0-46V14
f #a9683a M-46 12H46C40 32 30 38 20 38H-24C-36 36-42 26-46 12Z
l 3 #e5b27c M-36 20H36
l 3.5 #7cc4e0 M-48 42q8-6 16 0t16 0 16 0 16 0 16 0`,
GOAT:`f #e6dccb M-34-4C-20-12 10-10 22-4L24 18L20 42H12L10 22H-18L-20 42H-28L-30 18Z
f #f4ece0 M14-32C26-38 42-30 42-20C42-10 34-4 26-4C16-4 8-14 14-32Z
s 4 #a58a62 M18-32C14-46 2-44 0-36M28-33C28-46 16-50 12-46
f #cfc2aa M28-4C34-4 36 2 32 14C28 8 26 2 28-4Z
o #2b1a14 27 -22 3
l 2.5 #8a7454 M36-14h4
f #cfc2aa M-34-4L-44-14L-32-12Z`,
BOOT:`f #b9762f M-18-42H14V6C24 10 40 14 40 30H-18Z
f #6a3d1a M-20 29H42V40H-20Z
f #8d561f M-20-44H16V-32H-20Z
l 3 #ffe2a8 M2-20H14M2-10H14M4 0H16`,
SOCK:`f #e2574a M-16-42H14V4C26 12 40 22 32 34C22 44-4 30-14 18Z
f #fff1d2 M-18-44H16V-30H-18Z
l 5 #fff1d2 M-15-16H14M-15-4H14
f #fff1d2 M24 14C36 20 38 30 32 35C24 38 18 32 24 14Z`,
LAMP:`f #f7c94b M-16-40H16L32-2H-32Z
s 6 #a8643a M0 0V34
f #a8643a M-22 34H22V42H-22Z
l 3 #fff2bd M-10-32L-18-8
l 2.5 #e59d2c M22 0V12`,
CAKE:`f #f6b6c4 M-36 0C-36-14 36-14 36 0V30H-36Z
f #fff5e4 M-36 2C-30 14-24 2-18 8C-12 16-6 4 0 8C6 16 12 4 18 8C24 14 30 2 36 2C38-16-38-16-36 2Z
f #c9dff0 M-46 30H46L36 38H-36Z
s 4 #6cb7d8 M0-12V-28
f #ffb52e M0-44C8-36 4-29 0-29C-4-29-8-36 0-44Z
o #d8365a -20 -5 5
o #d8365a 20 -5 5`,
PIE:`f #d4893a M-46 2H46L32 32H-32Z
f #eab262 M-46 2C-46-32 46-32 46 2C36 8 30-2 20 4C12 9 6-1 0 4C-8 9-14-1-22 4C-30 8-38-2-46 2Z
l 4 #9c5a1e M-14-12l6-8M0-10v-10M14-12l-6-8
l 3 #ffe3ab M-30-10Q-20-20-8-22
l 3 #9c5a1e M-22 14L-18 26M0 14V26M22 14L18 26`,
PEAR:`f #b9cc3e M0-32C16-32 14-10 24 2C38 22 22 44 0 44C-22 44-38 22-24 2C-14-10-16-32 0-32Z
s 4 #7a4a22 M0-32C0-40 4-44 8-46
f #5cae46 M4-38C14-50 28-44 30-36C20-30 10-30 4-38Z
l 4 #eef2a4 M-16 10Q-22 24-12 33`,
PEARL:`f #7a3b66 M-44 20C-40 6 40 6 44 20C46 40-46 40-44 20Z
c #f6ead8 0 -6 26
n #e3cfc6 M20-20A24 24 0 0 1-12 16A30 30 0 0 0 20-20Z
o #fff -9 -16 7
l 3 #c98ab2 M-34 24Q0 36 34 24`,
PEA:`f #58a83e M-46-10C-30 30 26 34 46-14C36 46-34 46-46-10Z
c #8fd053 -25 4 11
c #8fd053 -3 12 12
c #8fd053 20 5 11
l 3 #e0f7b4 M-30-1l3-2M-8 6l4-2M15 0l3-2
s 4 #3f8a2c M46-14q4-8 0-14`,
TRAIN:`f #c8433a M-40-6H8V24H-40Z
f #a52f2c M6-34H38V24H6Z
f #fff1c9 M14-26H30V-10H14Z
f #3c4a5c M-34-30H-20V-6H-34Z
f #3c4a5c M-38-34H-16V-27H-38Z
c #e2b457 -28 28 11
c #e2b457 -2 28 11
c #e2b457 26 28 11
o #5a3a1a -28 28 3
o #5a3a1a -2 28 3
o #5a3a1a 26 28 3
o #efe6d8 -18 -42 6
o #efe6d8 -6 -46 5
l 3 #ff9d8c M-34 2H2`,
PAINT:`f #c9d3da M-26-16H26V40H-26Z
f #3f93c9 M-26-16C-20-26 20-26 26-16C26-6 18-4 16 6C14 18 8 16 8 4C6-4 2 0 0 10C-4 22-10 18-10 6C-12-4-26-6-26-16Z
s 3 #8896a0 M-26-14C-24-50 24-50 26-14
n #e2574a M-26 22H26V32H-26Z`,
BROOM:`s 6 #b9762f M24-46L-4 6
f #e8bd4f M-12 0L8 12C6 28-4 42-16 46L-44 28C-34 20-20 12-12 0Z
s 4 #c8433a M-16 6L6 19
l 2.5 #a87820 M-12 16L-28 34M-4 20L-20 40`,
ROSE:`s 4 #3f8a3c M0 0C4 18 0 32-2 46
f #58a94a M0 24C10 10 26 12 30 20C22 32 8 32 0 24Z
c #d92f48 0 -18 23
f #ef5a68 M-20-26C-8-44 18-40 20-24C14-12-14-12-20-26Z
l 3 #8c1630 M-6-26C0-34 12-28 6-22C0-18-10-20-14-12C-6 0 12-2 18-10`,
CHAIR:`f #c98238 M-24-44H-16V44H-24Z
f #c98238 M18 4H26V44H18Z
f #e5a552 M-24 2H28V12H-24Z
f #dc4a3e M-16-38C-4-42 0-40 2-38V-6H-16Z
f #dc4a3e M-20-5H24V4H-20Z
l 3 #8a5020 M-16 26H18`,
CHAIN:`s 7 #a9b4bd M-22-34C-10-40 2-28-4-20C-10-12-24-14-28-22C-30-28-28-32-22-34Z
s 7 #c9d2d8 M-6-10C6-18 18-6 12 4C6 12-8 10-12 2C-14-4-12-8-6-10Z
s 7 #a9b4bd M10 14C22 6 34 18 28 28C22 36 8 34 4 26C2 20 4 16 10 14Z`,
TABLE:`f #9c5c2c M-34 0H-26L-28 40H-36ZM34 0H26L28 40H36Z
f #d2914a M-46-8H46V4H-46Z
f #fff3da M-26-8H26L20 12L10 2L0 14L-10 2L-20 12Z
f #d8365a M-6-26H6L4-8H-4Z
c #ffd35c 0 -32 7`,
RING:`s 8 #f0bd3c M-22 14A22 22 0 1 0 22 14A22 22 0 1 0-22 14Z
f #6fd0ee M-16-26L-8-38H8L16-26L0-8Z
l 2.5 #e6fbff M-16-26H16M-6-26L0-10L6-26
l 3 #fff2bd M-16 24Q-10 31-2 32`,
WING:`f #f6f1e6 M-40-22C-10-44 34-36 44-26C40-16 30-14 30-14C34-8 22 0 16-2C20 6 6 12 2 8C4 16-10 20-14 14C-30 18-44 0-40-22Z
l 3 #b6a98c M-28-16C-8-26 14-26 32-22M-26-6C-10-14 6-14 18-10M-24 4C-14-2-6-2 2 2`,
WIG:`f #e7c9a4 M-10 10H10V34H-10Z
f #a8643a M-24 34H24V42H-24Z
e #f2d9b8 0 -6 18 22
f #c8502e M-30 20C-42-2-36-42 0-44C36-42 42-2 30 20C20 22 22 6 22-6C14-18 2-20-8-24C-14-16-22-12-22-4C-22 8-20 22-30 20Z
l 3 #f29a6c M-24-22Q-14-36 2-36
l 3 #8a2f18 M-28 4q-4 8 0 12M28 4q4 8 0 12`,
TWIG:`s 6 #8d5a2c M-40 34C-16 14 10-6 38-38M-8 8L-22-16M10-8L34-4
f #6fb83f M-22-16C-36-22-34-36-24-38C-14-32-14-22-22-16ZM34-4C42-14 50-4 48 4C40 8 34 4 34-4Z`,
SWING:`s 4 #c9a066 M-20-46V18M20-46V18
s 7 #8a5530 M-40-46H40
f #dc4a3e M-32 16H32V26H-32Z
l 3 #ffb09a M-26 20H26
l 3 #7cc4e0 M-38 30q-6-6-4-14M38 30q6-6 4-14`,
BRUSH:`f #d98f3e M-46 8C-46-6-30-8-18-6H34C48-6 48 10 34 10H-16C-30 12-46 20-46 8Z
f #fff1d2 M-14 9H36V28L30 24L24 30L18 24L12 30L6 24L0 30L-6 24L-14 28Z
o #7a4a22 -36 5 4
l 3 #ffd59a M-10-1H30`,
COMB:`f #3aa59b M-44-22C-30-32 30-32 44-22V26H36V-4H30V26H22V-4H16V26H8V-4H2V26H-6V-4H-12V26H-20V-4H-26V26H-34V-4H-36V26H-44Z
l 3 #b4efe6 M-32-18Q0-25 32-18`,
SAIL:`s 5 #8a5530 M-20-46V44
f #fff4dc M-16-42C20-34 38 4 34 28C18 22-2 24-16 28Z
n #e2574a M-16-14C4-12 22-6 30 4L34 18C18 10 0 8-16 8Z
l 2.5 #c9b58c M-16-42C20-34 38 4 34 28`,
SNAIL:`f #e8c27c M-44 34C-46 22-36 20-28 22C-22 2-36-10-40-16C-34-24-24-20-22-12C-10 4 0 24 36 24C46 26 46 36 40 36H-38Z
c #c8643a 8 4 27
l 4.5 #ffdca6 M8 4C10-4 20 0 18 8C16 18-4 18-4 4C-4-12 24-16 28 4
l 3 #6b3a1a M-38-16L-44-32M-28-18L-26-34
o #2b1a14 -44 -33 3.5
o #2b1a14 -26 -35 3.5
l 2.5 #6b3a1a M-36 2q3 3 6 1`,
NAIL:`f #aeb9c2 M-6-30H6L5 26L0 44L-5 26Z
f #d5dde2 M-20-42H20V-30H-20Z
l 3 #fff M-2-26V18`,
SCREW:`f #aeb9c2 M-9-26H9L7 26L0 44L-7 26Z
f #d8b04a M-22-42C-14-48 14-48 22-42L10-26H-10Z
l 4 #5a4020 M-9-45L9-39
l 3.5 #5c6a75 M-10-16L10-22M-10-4L10-10M-9 8L9 2M-8 20L8 14M-6 31L6 26`,
SAW:`f #cfd8dd M-46 12L16-20L22 6L16 12L12 6L6 16L2 10L-4 20L-8 14L-14 24L-18 17L-24 27L-28 20L-36 28Z
f #c8643a M12-24L36-34C50-30 48 4 34 12L20 10Z
o #7a3416 33 -12 7
l 3 #fff M-30 8L8-12`,
MAP:`f #f4e2b4 M-42-28L-14-36L14-28L42-36V28L14 36L-14 28L-42 36Z
l 2.5 #c0a468 M-14-36V28M14-28V36
n #8cc27a M-38-20L-18-26V2L-38 6Z
n #7cc4e0 M18-4L38-10V22L18 28Z
l 3 #c8433a M-30 22C-20 8-4 16 2 2C6-8 20-12 28-20
l 4 #c8433a M24-25l8 8M32-25l-8 8`,
PEN:`f #2f5f9e M34-44L44-34L-10 20L-20 10Z
f #e2b457 M-20 10L-10 20L-20 30L-30 20Z
f #e8edf0 M-30 20L-20 30L-42 42Z
l 3 #a9cbf0 M30-32L-8 6
s 4 #e2b457 M40-22L26-2`,
PIN:`s 4 #b6c2ca M-4 4L-26 40
c #e0433a 8 -16 20
o #ffc0b4 1 -24 6`,
INK:`f #3d5fa8 M-28 2C-28-8-16-12-12-14H12C16-12 28-8 28 2V38H-28Z
f #b9762f M-12-26H12V-14H-12Z
n #1e2f63 M-24 12H24V34H-24Z
l 3 #b6cbf2 M-22 0V6
f #fff6e2 M10-22C10-40 24-50 44-48C42-34 30-26 14-20Z
l 2.5 #a98f60 M12-22L34-40`,
SINK:`s 6 #aeb9c2 M0-6V-34C0-46 20-46 20-32V-26
s 4 #d8b04a M-16-14H-4M4-14H14
f #f4f7f8 M-44-6H44C44 22 30 30 16 30V44H-16V30C-30 30-44 22-44-6Z
l 3.5 #b7c6ce M-32 4H32
f #6cc4ea M20-22C26-14 24-9 20-9C16-9 14-14 20-22Z`,
KITE:`f #e2574a M6-44L34-14L-2 22L-28-20Z
f #f7c94b M6-44L34-14L3-16ZM3-16L-2 22L-28-20Z
l 3 #7a4a22 M-2 22C-18 30-4 36-18 44
f #3aa59b M-16 24L-6 32L-18 34ZM-20 36L-6 42L-18 46Z`,
TEA:`f #fff6e6 M-34-10H26C26 18 18 30 8 32H-16C-26 30-34 18-34-10Z
s 6 #fff6e6 M26-2C44-6 42 18 20 16
f #a9622c M-30-10C-26-17 18-17 22-10C18-4-26-4-30-10Z
f #cfe2ee M-44 34H36L28 42H-36Z
l 3.5 #e6d9bf M-16-24q-6-8 0-14t0-12M4-24q-6-8 0-14t0-12
n #d8365a M-10 6c-6-8-14 0-4 9c10-9 10-17 4-9z`,
HONEY:`f #f5b02f M-28-20H28C36-8 36 32 26 42H-26C-36 32-36-8-28-20Z
f #fff3d6 M-30-34H30V-20H-30Z
f #fff3d6 M-20 0H20V26H-20Z
e #f2a21f 0 13 12 8
l 3.5 #2b1a14 M-4 6V20M4 6V20
n #bfe3f2 M-6 4c-8-10 4-14 6 0c2-14 14-10 6 0z
l 3 #ffe49a M-28-8V10`,
PHONE:`f #c8332f M-30 40C-32 12-16-2-12-14H12C16-2 32 12 30 40Z
f #e0463e M-46-14C-50-36-28-42 0-42C28-42 50-36 46-14H24V-24H-24V-14Z
c #fff1d2 0 18 15
o #c8332f 0 18 5
l 3 #ffb0a0 M-36-28Q-20-35 0-35`,
DRUM:`f #d23b3b M-38-12H38V26C30 40-30 40-38 26Z
e #fff4dc 0 -12 38 13
l 3.5 #f7c94b M-38 0L-24 32L-8 4L8 36L24 4L37 28
s 4 #c98238 M-14-16L-38-42M14-16L38-42
c #f0d2a0 -38 -42 5
c #f0d2a0 38 -42 5`,
HARP:`s 7 #e8b23c M-26 40C-34 10-36-20-28-38C-16-50-4-24 14-26C26-28 32-36 34-42
s 7 #c98f22 M-26 40L34-40
l 2 #fff6da M-22 30V-32M-13 20V-34M-4 8V-28M5-4V-25M14-15V-26
f #c98f22 M-36 38H-10V46H-36Z`,
BELL:`f #eeb63a M-34 26C-20 18-28-34 0-34C28-34 20 18 34 26Z
c #c98f22 0 32 8
s 5 #c98f22 M-5-38A5 5 0 1 1 5-38
f #f6cd62 M-38 22H38V30H-38Z
l 4 #fff2bd M-14 12C-12-8-12-20-4-24`,
BELT:`s 13 #8d5026 M-36 8C-40-26 40-26 36 8C34 26 14 28 0 26
f #f0bd3c M-14 10H18V40H-14Z
f #8d5026 M-7 17H11V33H-7Z
l 3.5 #f0bd3c M-12 25H4
o #ffe2a8 30 16 2.5`,
CROWN:`f #f3bd36 M-40-22L-20 0L0-36L20 0L40-22L32 32H-32Z
c #e0433a 0 -38 6
c #4aa3d8 -41 -24 5
c #4aa3d8 41 -24 5
f #d99a20 M-32 22H32V34H-32Z
o #e0433a -14 28 4
o #58b04a 0 28 4
o #e0433a 14 28 4
l 3 #fff2bd M-30-4L-26 16`,
CROW:`f #333a4c M-44 26L-20 8C-22-14-8-30 10-30C26-30 32-16 28-2C24 20 4 30-16 26L-36 36Z
f #f0a52e M29-18L48-12L28-6Z
o #fff7e0 17 -15 6
o #14161f 18 -15 3
l 4 #e08a2c M-2 27V42M8 25V42
l 3 #7c88a8 M-20 12C-8 16 6 10 10-2`,
COW:`f #fff7ea M-40-10H20V18H16V42H6V20H-22V42H-32V18H-40Z
n #5a3a2a M-30-10H-10C-8 2-28 6-30-10ZM2 4C10 2 16 8 14 18H0Z
f #fff7ea M12-30H42V-10C42 2 14 2 12-10Z
f #f2b0a4 M16-12H42V-6C42 4 16 4 16-6Z
o #2b1a14 22 -20 3
o #2b1a14 34 -20 3
s 3 #e2c48a M14-30L8-40M40-30L46-40
l 3 #5a3a2a M-40-6C-50 4-46 16-46 20`,
GLOVE:`f #3f8f6c M-20 42V4C-44-4-44-20-36-22C-28-22-24-12-18-12L-20-34C-18-42-8-42-8-34L-6-40C-4-48 6-46 6-38L8-36C12-42 20-38 20-30L22-24C28-28 32-22 32-16L26 42Z
f #fff1d2 M-22 26H28V44H-22Z
l 3 #205a40 M-7-32V-10M7-34V-10M20-26V-8`,
GLOBE:`c #4fa3d8 0 -8 30
n #6cb84e M-20-26C-8-34 4-26-2-18C4-8-12-6-14 4C-24 2-28-14-20-26ZM8-8C20-14 28-6 24 4C16 14 6 10 8-8Z
s 4 #d8a83a M26-38C48-14 34 28 0 28
f #a8643a M-20 36H20V44H-20Z
s 5 #a8643a M0 28V36`,
MASK:`f #7c4bb0 M-46-14C-30-26-10-20 0-12C10-20 30-26 46-14C48 12 26 26 10 12C4 6-4 6-10 12C-26 26-48 12-46-14Z
f #fff7e6 M-32-4C-24-12-12-8-10 0C-18 8-30 6-32-4ZM32-4C24-12 12-8 10 0C18 8 30 6 32-4Z
f #f3bd36 M0-14C-8-30-4-42 4-46C10-36 8-24 0-14Z
f #e0433a M6-16C8-30 18-38 26-38C26-28 18-20 6-16Z`,
TIE:`f #2f7fb0 M-9-26H9L18 24L0 44L-18 24Z
f #4f9fd0 M-12-44H12L8-26H-8Z
l 5 #f7c94b M-11-8L8-20M-14 10L12-6M-16 26L16 8`,
TILE:`f #f4ead2 M-36-36H36V36H-36Z
n #2f6fa8 M0-30C10-14 14-10 30 0C14 10 10 14 0 30C-10 14-14 10-30 0C-14-10-10-14 0-30Z
o #f4ead2 0 0 10
o #e0793a 0 0 5
n #2f6fa8 M-33-33H-20L-33-20ZM33-33H20L33-20ZM-33 33H-20L-33 20ZM33 33H20L33 20Z`,
TENT:`f #e6a13a M0-36L46 34H-46Z
f #fff0cc M0-36L14 34H-14Z
f #5a3320 M0-8L8 34H-8Z
s 3 #8a5530 M0-36V-46
f #e0433a M0-47L16-42L0-37Z`,
CARD:`f #fffaf0 M-28-40H28V40H-28Z
n #d92f48 M0 20C-34-4-16-26 0-10C16-26 34-4 0 20Z
n #d92f48 M-20-26c-6-6-2-9 0-5c2-4 6-1 0 5zM20 34c-6-6-2-9 0-5c2-4 6-1 0 5z`,
CAR:`f #e0433a M-46 20C-48 2-40-2-28-4C-20-26-12-28 4-28C20-28 26-14 32-4C46-2 48 6 46 20Z
f #cdeaf4 M-18-6C-14-18-10-20-2-20V-6ZM4-20C14-20 18-14 22-6H4Z
c #37404e -24 20 12
c #37404e 24 20 12
o #dfe6ea -24 20 5
o #dfe6ea 24 20 5
o #fff0b0 41 6 4
l 3 #ffb0a0 M-36 4H-26`,
CART:`f #b9762f M-32-14H30L24 14H-26Z
s 5 #8d561f M30-10L48-22
c #e2b457 -4 24 17
l 3 #7a4a22 M-4 8V40M-20 24H12
o #7a4a22 -4 24 4
o #8fce5a -20 -19 8
o #e2574a -4 -21 9
o #f3a93a 13 -19 8
l 3 #e8b06c M-26-6H26`,
SCARF:`f #d9433e M-34-20C-20-36 22-36 34-20C34-4 20 2 0 2C-20 2-34-4-34-20Z
f #b82f33 M-6-6L20-2L30 38L8 42Z
f #e8605a M-10-12C0-16 14-10 16 0C8 10-8 6-10-12Z
l 5 #fff1d2 M11 14L24 11M14 26L27 23M-24-18V-6M24-22V-10
l 3 #fff1d2 M12 42v5M19 41v5M26 40v5`,
STAR:`f #f7c63a M0-44L13-15L45-12L20 9L28 41L0 24L-28 41L-20 9L-45-12L-13-15Z
l 4 #fff4c0 M-5-24L-11-9L-26-7
o #7a4a12 -8 3 3
o #7a4a12 8 3 3
l 3 #7a4a12 M-6 12Q0 17 6 12`,
STAIR:`f #b9762f M-42 12H42V34H-42Z
f #e5ae66 M-46 2H46V13H-46Z
l 3 #ffe0ac M-38 6H30
l 2.5 #7a4a22 M-30 24H-6M6 24H30`,
STAIRS:`f #b9762f M-44 42V26H-22V10H0V-6H22V-22H44V42Z
f #e5ae66 M-46 20H-20V28H-46ZM-24 4H2V12H-24ZM-2-12H24V-4H-2ZM20-28H46V-20H20Z
l 3 #7a4a22 M-20 42V28M2 42V12M24 42V-4`,
STOOL:`s 6 #9c5c2c M-16-10L-28 42M16-10L28 42M-22 22H22
f #e0574a M-32-20C-32-30 32-30 32-20V-12C32-4-32-4-32-12Z
l 3 #ffb0a0 M-22-21Q0-26 20-22`,
TOOL:`s 8 #c98238 M0 42V-16
f #8c99a4 M-28-38H16C26-38 34-30 36-22L16-20V-16H-28Z
l 3 #e8eef1 M-22-32H14`,
TOOLS:`s 7 #c98238 M-26 40L10-20
f #8c99a4 M-10-38L30-16L24-6L14-12L10-14L-16-28Z
s 7 #aeb9c2 M26 40L-10-8
s 7 #aeb9c2 M-24-20C-28-8-14 2-6-6C0-14-6-26-16-26
s 5 #e0433a M26 40L14 24`,
SPOON:`s 6 #c2ccd3 M0 0V44
e #dbe3e8 0 -22 15 22
l 3.5 #fff M-7-30Q-9-20-4-12`,
FORK:`s 6 #c2ccd3 M0 0V44
f #dbe3e8 M-16-44H-10V-22H-3V-44H3V-22H10V-44H16V-14C16-2 8 4 0 4C-8 4-16-2-16-14Z
l 2.5 #fff M-11-16Q-10-6-4-3`,
PLATE:`c #f7f3ea 0 0 42
l 4 #3b7fb8 M-35 0A35 35 0 1 0 35 0A35 35 0 1 0-35 0
o #e9e2d2 0 0 24
n #3b7fb8 M0-13C5-6 6-5 13 0C6 5 5 6 0 13C-5 6-6 5-13 0C-6-5-5-6 0-13Z`,
PLANE:`f #e8edf0 M-42-4C-30-14 20-16 36-8C46-4 46 6 36 8C10 14-30 10-42-4Z
f #e0433a M-8 0L-22 34H-10L16 2ZM-4-12L-14-34H-4L14-13Z
f #e0433a M-40-4L-48-26H-38L-26-10Z
o #6cb7d8 30 -3 4
o #6cb7d8 18 -4 3.5
o #6cb7d8 7 -4 3.5
l 3 #b7c6ce M-46 20H-34M-40 30H-30`,
PLANET:`c #e68a3e 0 0 27
n #f6b96c M-26-8C-10-2 10-14 24-12L27-2C10-4-10 8-27 2Z
s 5 #f2d8a0 M-25 9C-60 24-38 32 2 14C44-6 60-28 25-13
o #ffdca6 -10 -17 5
o #fff4c0 -36 -32 3
o #fff4c0 36 34 3`,
BUN:`f #d98f3e M-38 14C-44-24 44-24 38 14C36 30-36 30-38 14Z
l 6 #fff6e6 M0-18V20M-28 0Q0-8 28 0
l 3 #ffd59a M-28-6Q-22-14-12-15`,
JAR:`f #d6ecf2 M-24-22H24C34-14 34 36 26 42H-26C-34 36-34-14-24-22Z
f #c8643a M-24-38H24V-22H-24Z
c #e0433a -12 30 9
c #f3bd36 7 31 9
c #58b04a -3 15 9
c #4aa3d8 15 15 8
l 4 #fff M-22-8V10`,
JAM:`f #c22844 M-28-14H28C34-6 34 34 26 42H-26C-34 34-34-6-28-14Z
f #fff4dc M-34-20C-28-38 28-38 34-20L26-12H-26Z
f #fff4dc M-18 4H18V28H-18Z
o #d92f48 -4 17 7
o #d92f48 5 14 6
l 2.5 #3f8a3c M-2 10q2-5 6-5
l 3 #e0a0a0 M-18-27V-18M0-31V-20M18-27V-18`,
TOAST:`f #c97a34 M-34 38V0C-48-12-38-34-20-32H20C38-34 48-12 34 0V38Z
f #eec27c M-26 30V-3C-37-12-29-25-17-24H17C29-25 37-12 26-3V30Z
f #fff09a M-12-6L12-8L14 12L-10 14Z
l 3 #ffd7a0 M-20 22H-4`,
SOUP:`f #c8433a M-42 0H42C40 26 24 36 14 38H-14C-24 36-40 26-42 0Z
f #f0a23c M-42 0C-36-12 36-12 42 0C36 10-36 10-42 0Z
o #58a83e -12 -1 4
o #fff0c8 8 1 5
s 4 #c2ccd3 M20-2L40-34
l 3.5 #e6d9bf M-20-16q-6-8 0-14t0-12M0-16q-6-8 0-14t0-12`,
SOAP:`f #f3a6bd M-40 4C-40-14 40-14 40 4V20C40 36-40 36-40 20Z
l 3.5 #fff M-22 4C-10-2 10-2 22 4
c #dff3fb -22 -22 11
c #dff3fb 4 -32 8
c #dff3fb 22 -20 12
o #fff -25 -26 3
o #fff 19 -24 3.5`,
TRAY:`f #d8a04a M-46 4H46L38 26H-38Z
f #f1cf88 M-46 4C-40-8 40-8 46 4C40 14-40 14-46 4Z
f #fff6e6 M-22-20H-4L-7 4H-19Z
f #8ecbe6 M8-30H20V4H8Z
l 3 #a5691f M-30 20H30`,
BEAR:`c #a8683a -22 -30 11
c #a8683a 22 -30 11
c #b9763f 0 -8 32
e #f0d2a0 0 4 15 12
o #2b1a14 -12 -14 4
o #2b1a14 12 -14 4
e #2b1a14 0 -2 6 4
l 3 #2b1a14 M0 2V8Q-6 12-9 8M0 8Q6 12 9 8
f #d8365a M0 32L-20 22V44ZM0 32L20 22V44Z`,
BEARD:`e #f2cfa4 0 -20 24 24
f #a9592c M-27-16C-20-8-14-10 0-8C14-10 20-8 27-16C34 14 14 40 0 46C-14 40-34 14-27-16Z
f #8a4420 M0-10C-6-16-20-14-24-4C-14 0-6-2 0-5C6-2 14 0 24-4C20-14 6-16 0-10Z
o #2b1a14 -9 -24 3
o #2b1a14 9 -24 3
l 3 #e09a6a M-12 10Q-10 24-4 32M12 10Q10 24 4 32`,
WHEEL:`s 9 #a8643a M-36 0A36 36 0 1 0 36 0A36 36 0 1 0-36 0
s 4 #d8a04a M0-30V30M-30 0H30M-21-21L21 21M21-21L-21 21
c #e0433a 0 0 9`,
MICE:`s 3 #e0a0a8 M-8 30C-30 44-46 30-44 14M30 14C46 18 48 30 40 38
f #a9aeb8 M-16 30C-22 8-6-2 6-4C14-4 24 14 22 30Z
f #c6cad2 M-38 6C-40-16-20-26-6-24C2-22 2-4-4 4C-12 10-30 12-38 6Z
c #e7c4c8 -10 -26 9
o #2b1a14 -26 -10 3
c #e2574a -39 0 3.5
c #e7c4c8 20 -4 8
f #c6cad2 M4 8C6-6 24-8 32 2C38 10 42 14 44 20C34 24 10 24 4 8Z
o #2b1a14 29 8 3`,
ICE:`f #bfe8f6 M-38-10L-8-24L10-12V20L-20 34L-38 22Z
f #e4f7fd M-38-10L-8-24L10-12L-20 2Z
f #a4dbf0 M4-2L26-14L42-4V22L20 34L4 24Z
f #e4f7fd M4-2L26-14L42-4L20 8Z
l 3.5 #fff M-30 2V16M12 10V20`,
DICE:`f #fffaf0 M-42-22L-10-30L2-2L-30 8Z
f #e8e0d0 M-42-22L-30 8L-34 24L-46-6Z
f #fffaf0 M4-4H42V36H4Z
o #d92f48 23 16 5
o #2b1a14 13 5 3.5
o #2b1a14 33 5 3.5
o #2b1a14 13 27 3.5
o #2b1a14 33 27 3.5
o #2b1a14 -29 -14 3
o #2b1a14 -12 -6 3`,
CORN:`f #f6c835 M0-44C18-36 20 10 12 34H-12C-20 10-18-36 0-44Z
l 2.5 #cf9a1e M-13-16H13M-15-4H15M-15 8H15M-7-34V30M7-34V30M-10-28H10
f #5cae46 M-4 44C-34 36-32 6-26-6C-18 6-8 22-2 44ZM4 44C34 36 32 6 26-6C18 6 8 22 2 44Z`,
ACORN:`f #c98a3c M-24-8H24C26 20 10 36 0 44C-10 36-26 20-24-8Z
f #8a5a2e M-32-8C-32-36 32-36 32-8Z
s 5 #6b4420 M0-30V-44
l 2.5 #c39058 M-20-12l8-12M-6-10l8-16M10-12l8-12
l 4 #f4c884 M-12 4Q-12 18-6 26`,
OVEN:`f #4a5462 M-38-38H38V42H-38Z
f #2c333d M-28-10H28V30H-28Z
n #f08a2e M-22 26C-26 10-12 12-12-2C-2 4 0 10 2 14C6 8 8 4 8 0C20 8 26 16 22 26Z
n #ffd35c M-8 26C-10 18-2 18 0 10C8 16 10 22 8 26Z
o #e2b457 -24 -25 5
o #e2b457 -8 -25 5
o #e2574a 20 -25 5
l 4 #aeb9c2 M-24-15H24`,
KEY:`s 7 #eeb63a M0-4V40M0 24H16M0 38H14
s 8 #eeb63a M-16-22A16 16 0 1 0 16-22A16 16 0 1 0-16-22`,
ROPE:`s 9 #d3a35c M-26 14A26 16 0 1 0 26 14A26 16 0 1 0-26 14
s 9 #e2b873 M-26 0A26 16 0 1 0 26 0A26 16 0 1 0-26 0
s 9 #d3a35c M-26-14A26 16 0 1 0 26-14A26 16 0 1 0-26-14
s 7 #e2b873 M24 20C40 26 44 34 40 44
l 2.5 #93682c M-14 4l6 6M4 8l6 4M-16-10l6 6M2-6l6 4`,
POT:`f #6c7a88 M-34-12H34V26C34 42-34 42-34 26Z
f #8d9ba8 M-38-20H38V-10H-38Z
f #8d9ba8 M-32-20C-26-34 26-34 32-20Z
c #2b1a14 0 -35 6
s 5 #6c7a88 M-36-2H-46M36-2H46
l 4 #c8d3dc M-24 0V20`,
LIME:`c #6cb83c -6 -4 32
c #d7f0a0 12 14 24
n #9ed457 M12 14L12-6A20 20 0 0 1 27 2ZM12 14L31 9A20 20 0 0 1 29 25ZM12 14L21 32A20 20 0 0 1 5 32ZM12 14L-6 23A20 20 0 0 1-7 9ZM12 14L-3 2A20 20 0 0 1 8-5Z
l 4 #d4f2a0 M-26-8Q-24-20-14-25`,
SWORD:`f #dbe3e8 M0-48L9-36V12H-9V-36Z
l 3 #8d9ba8 M0-34V10
f #e2b457 M-26 10H26V20H-26Z
s 7 #8a3a2a M0 22V36
c #e2b457 0 42 6`,
SHELF:`f #b9762f M-46 6H46V18H-46Z
s 5 #7a4a22 M-32 18V34L-20 18M32 18V34L20 18
f #d8434a M-38-28H-26V6H-38Z
f #3f93c9 M-26-36H-16V6H-26Z
f #f3bd36 M-16-24H-6V6H-16Z
f #58a94a M14-10C10-26 2-22 6-34C16-34 18-20 20-16C22-30 32-36 36-28C34-18 26-20 26-10Z
f #c9603a M10-12H30L27 6H13Z`,
ELF:`f #f2cfa4 M-26-6L-46-14L-30 8ZM26-6L46-14L30 8Z
c #f6d8b0 0 2 26
f #3f9a4e M-28-6C-20-30-4-38 24-46C18-34 24-20 28-6C10-14-10-14-28-6Z
c #f7c94b 25 -45 6
o #2b1a14 -9 4 3.5
o #2b1a14 9 4 3.5
o #ec9a8a -17 12 5
o #ec9a8a 17 12 5
l 3 #7a3a22 M-8 14Q0 22 8 14
f #d9433e M-24 32C-12 24 12 24 24 32V46H-24Z`,
SHARK:`f #6c8fae M-46 8C-20-22 20-16 32-6L48-22C44-4 46 8 50 20L32 8C10 26-26 24-46 8Z
f #547696 M-8-14L6-40L14-12Z
n #eef4f7 M-42 8C-20 12 6 14 26 8C6 24-26 22-42 8Z
o #14161f -24 -1 3.5
l 2.5 #2c3e50 M-40 10L-32 13L-28 10L-24 14L-20 11L-15 15
l 2.5 #3c5870 M-4-2v8M2-3v8`,
STRING:`c #e0a84a -4 2 32
l 3 #a06c1e M-32-8C-16-22 12-20 24-8M-35 6C-18-10 12-8 27 4M-30 20C-14 6 8 8 22 18M-14-28C-26-8-24 18-10 32M8-27C-4-8-4 18 6 32
l 4 #e0a84a M26 14C44 16 32 36 46 40`,
CLAM:`f #e5a0a8 M-42 4C-38-44 38-44 42 4L30 12H-30Z
l 3 #b8606e M-8 8L-22-24M0 8V-32M8 8L22-24M-18 8L-36-8M18 8L36-8
f #f3c8c0 M-42 6C-20 16 20 16 42 6C34 38-34 38-42 6Z
o #2b1a14 -12 20 3.5
o #2b1a14 12 20 3.5
l 3 #7a3a42 M-5 25Q0 29 5 25`,
LION:`c #c8702a 0 -2 42
l 4 #f0a04e M-30-20l6 5M30-20l-6 5M0-40v8M-38 2h8M38 2h-8M-24 28l6-6M24 28l-6-6
c #f3bb62 0 2 26
o #2b1a14 -10 -4 4
o #2b1a14 10 -4 4
f #7a3a22 M-6 6H6L0 13Z
l 3 #7a3a22 M0 13V17Q-7 22-11 17M0 17Q7 22 11 17`,
FAN:`f #e2574a M0 36L-46-10C-30-38 30-38 46-10Z
l 3 #fff1d2 M0 34L-30-22M0 34L-11-29M0 34L11-29M0 34L30-22
n #f7c94b M-46-10C-30-38 30-38 46-10L40-4C26-28-26-28-40-4Z
c #8a5530 0 36 6`,
HAIR:`e #f4d4ae 0 -6 22 26
f #7a4426 M-34 42C-46 4-34-42 0-44C34-42 46 4 34 42C24 46 18 40 20 24C26 4 22-12 10-20C0-10-16-8-20-4C-24 8-22 20-20 30C-20 40-26 46-34 42Z
o #2b1a14 -8 -3 3
o #2b1a14 8 -3 3
l 3 #a03a32 M-5 9Q0 13 5 9
l 3 #c98a5a M-26 30C-34 4-30-16-20-26M26 32C34 8 32-10 24-22`,
PLUM:`c #7d3a8c 0 6 34
l 3.5 #54205f M4-26C-8-8-6 14 2 38
s 4 #7a4a22 M2-28C2-38 6-42 10-44
f #5cae46 M6-34C16-46 30-40 32-32C22-26 12-26 6-34Z
l 4 #d4a0e0 M-24 2Q-22-10-14-15`,
DOLL:`f #3f93c9 M-10 8H10L28 44H-28Z
s 6 #f6d8b0 M-10 14L-28 24M10 14L28 24
c #f6d8b0 0 -14 20
f #c8502e M-22-12C-26-42 26-42 22-12C14-24-10-26-22-12Z
c #c8502e -25 -8 8
c #c8502e 25 -8 8
o #2b1a14 -7 -12 3
o #2b1a14 7 -12 3
o #ec8a8a -12 -5 4
o #ec8a8a 12 -5 4
l 2.5 #a03a32 M-4-3Q0 1 4-3`,
BAT:`f #5a4a7c M0-4C-10-20-30-28-48-20C-42-12-40-2-42 10C-34 2-26 4-22 14C-16 6-8 10 0 24C8 10 16 6 22 14C26 4 34 2 42 10C40-2 42-12 48-20C30-28 10-20 0-4Z
f #7664a0 M-10-26L-4-16H4L10-26C18-6 12 12 0 12C-12 12-18-6-10-26Z
o #fff -5 -7 3.5
o #fff 5 -7 3.5
o #14161f -4.5 -6.5 1.8
o #14161f 5 -6.5 1.8
n #fff M-5 1H-1L-3 6ZM1 1H5L3 6Z`,
FLOWER:`s 4 #3f8a3c M0 4V46
f #58a94a M0 30C12 16 26 18 30 26C22 38 8 38 0 30Z
c #fff7ea 0 -34 11
c #fff7ea 17 -22 11
c #fff7ea 11 -3 11
c #fff7ea -11 -3 11
c #fff7ea -17 -22 11
c #f7b92e 0 -17 11`,
WINDOW:`f #c98238 M-36-42H36V34H-36Z
f #a9dcf0 M-28-34H-3V-6H-28ZM3-34H28V-6H3ZM-28 0H-3V27H-28ZM3 0H28V27H3Z
f #e5ae66 M-44 33H44V43H-44Z
l 4 #fff M-22-14L-12-28M9 20L19 6`,
TOOTH:`f #fffdf4 M-30-30C-18-42-8-32 0-32C8-32 18-42 30-30C42-12 26 6 22 24C20 42 10 44 8 28C6 14-6 14-8 28C-10 44-20 42-22 24C-26 6-42-12-30-30Z
o #2b1a14 -10 -12 3.5
o #2b1a14 10 -12 3.5
l 3 #7a4a42 M-6-3Q0 3 6-3
l 4 #cfe6ee M-28-16Q-26-26-18-29`,
BUNNY:`f #f2ece4 M-18-14C-30-40-20-52-12-46C-6-40-6-24-6-18ZM18-14C30-40 20-52 12-46C6-40 6-24 6-18Z
n #f2b4bc M-16-22C-22-38-16-44-13-40C-10-36-10-28-11-22ZM16-22C22-38 16-44 13-40C10-36 10-28 11-22Z
c #f7f2ea 0 6 27
o #2b1a14 -10 2 3.8
o #2b1a14 10 2 3.8
f #e8808c M-4 9H4L0 13Z
l 2.5 #8a6a5a M0 13Q-5 19-9 15M0 13Q5 19 9 15
f #3aa59b M-20 32C-8 26 8 26 20 32V44H-20Z`,
DOOR:`f #7a4a22 M-30-44H30V44H-30Z
f #2f7f6a M-24-38H24V44H-24Z
f #47a088 M-16-30H16V-6H-16ZM-16 4H16V34H-16Z
c #f0bd3c 17 0 4
l 3 #9fe0cc M-12-26H8`,
APPLE:`f #dc3a3a M0-20C12-34 40-28 38 0C36 28 16 44 0 38C-16 44-36 28-38 0C-40-28-12-34 0-20Z
s 4 #7a4a22 M0-20C0-32 4-38 8-42
f #5cae46 M4-32C14-46 28-40 30-32C20-26 10-26 4-32Z
l 4 #ffb4a4 M-28 0Q-28-14-18-18`,
WAGON:`f #dc3a3a M-40-12H28V16H-40Z
s 5 #37404e M28 8L48-22M42-26L50-20
c #37404e -24 24 12
c #37404e 14 24 12
o #fff1d2 -24 24 5
o #fff1d2 14 24 5
f #c99258 M-28-34H-6V-12H-28Z
f #8fce5a M-2-26C10-36 20-26 18-12H-4Z
l 3 #ffb4a4 M-34-5H20`,
SPRING:`s 6 #aeb9c2 M-24 36H24C34 30-34 26-24 18C-10 10 34 20 24 8C10-2-34 8-24-4C-10-14 34-4 24-16C10-26-34-16-24-28H24
l 2.5 #fff M-20 35H10M-20-27H14`
};

/* who comes when the leftover letters spell them */
Object.assign(GOODS,{
BEE:`f #dff3fb M-4-10C-26-44-2-50 4-16ZM6-12C12-46 34-40 16-10Z
f #f7c63a M-32 6C-32-16 28-20 34 4C34 26-30 28-32 6Z
n #2b1a14 M-12-10C-8 0-8 12-12 21L-3 23C1 12 1 0-3-13ZM10-13C14 0 14 12 10 22L19 20C23 12 23 0 19-10Z
o #2b1a14 -22 0 3.5
l 3 #2b1a14 M-26-12L-34-24M-18-14L-20-27M-26 9q4 5 8 1`,
HEN:`f #fff7ea M-36-18C-30 4-10 0 6-8C10-34 34-36 34-14C36 20 20 34-4 34C-30 34-44 10-36-18Z
f #e0433a M14-32C12-44 20-44 22-37C24-46 32-42 30-31Z
f #f0a52e M33-20L46-14L33-9Z
f #e0433a M30-9C38-8 38 4 32 4C28 2 28-4 30-9Z
o #2b1a14 23 -19 3.5
s 4 #f0a52e M-6 34V46M8 34V46
l 3 #c9ad84 M-22 8C-12 22 4 20 8 6`,
MOON:`f #ffe9a0 M8-44C-34-40-38 36 10 42C34 42 44 28 46 18C20 30-4 6 8-44Z
o #7a5a2a -8 -6 3.5
l 3 #7a5a2a M-12 12Q-4 20 4 15
o #f2c66a -14 10 4`,
RAM:`f #f2ece0 M-40-2C-44-20-26-26-20-20C-14-32 4-30 8-20C22-22 26-6 20 2C28 14 12 24 4 18C-4 28-20 26-24 18C-38 22-46 8-40-2Z
s 6 #5a4636 M-24 22V42M8 22V42
f #7a6450 M16-16C22-26 40-22 42-8C42 6 34 12 26 10C18 8 12-4 16-16Z
s 6 #d8b06a M22-14C8-26 2-4 14 0C22 2 22-8 16-8
o #fff 33 -7 3.5
o #2b1a14 34 -7 2`,
ANT:`s 3 #3a2430 M-10 12L-22 32M0 12V34M10 10L22 32M26-10L36-28M32-8L46-22
e #6a3040 -24 2 19 14
e #6a3040 2 4 11 10
c #6a3040 26 0 14
o #fff 30 -3 4
o #2b1a14 31 -3 2
l 3 #c08090 M-32-4Q-26-9-18-7`,
SWAN:`f #fffaf0 M-42 2C-30-10-16-8-4 0C10 8 16 2 14-10C10-24 8-40 22-44C34-46 40-36 36-28L30-30C22-32 24-20 28-8C36 18 20 32-8 32C-34 32-44 16-42 2Z
f #f0902e M35-36L48-29L34-27Z
o #2b1a14 28 -36 3
l 3 #c9bda4 M-30 8C-18 20 0 20 8 10
l 3.5 #7cc4e0 M-48 36q8-6 16 0t16 0 16 0 16 0 16 0`,
RAIN:`f #e9f0f6 M-34 10C-52 6-48-20-28-18C-24-42 8-44 14-26C34-34 48-12 36 2C34 10 28 10 22 10Z
l 3 #b9c9d8 M-22 0C-10 6 6 4 12-4
f #5fb4e0 M-24 20C-30 30-30 36-24 37C-18 36-18 30-24 20Z
f #5fb4e0 M0 26C-6 36-6 43 0 44C6 43 6 36 0 26Z
f #5fb4e0 M24 20C18 30 18 36 24 37C30 36 30 30 24 20Z
o #2b1a14 -10 -12 3.5
o #2b1a14 12 -12 3.5`,
SNOW:`c #fbfdff 0 22 24
c #fbfdff 0 -12 16
f #c23a4a M-16-1C-6 7 8 7 17-1L18 7C8 14-8 14-17 7ZM8 8L16 24L7 26L2 9Z
f #2b2a3a M-20-24H20V-29H12V-46H-12V-29H-20Z
f #f08a30 M1-14L20-9L1-7Z
o #2b1a14 -6 -16 2.8
o #2b1a14 6 -17 2.8
o #2b1a14 0 20 2.8
o #2b1a14 0 32 2.8`,
PEARLS:`f #7a3b66 M-46 30C-46 40 46 40 46 30C40 22-40 22-46 30Z
l 3.5 #e9d9c8 M-34-34C-34 14-14 24 0 24C14 24 34 14 34-34
c #fbf3e8 -34 -34 5.5
c #fbf3e8 -33 -18 6
c #fbf3e8 -29 -2 6.5
c #fbf3e8 -19 12 7.5
c #fbf3e8 34 -34 5.5
c #fbf3e8 33 -18 6
c #fbf3e8 29 -2 6.5
c #fbf3e8 19 12 7.5
c #fbf3e8 0 20 10
o #ffffff -3 16 3
o #ffffff -21 10 2.2
o #ffffff 17 10 2.2`
});

/* ---------- the letters: painted with three brushes. t thick, m middle, h thin. w: how wide, e: where the eyes sit */
const GLYPH={
A:{w:88,t:'M45 9L72 92',h:'M43 9L16 92M27 64H62M3 94H32M56 94H88',e:[46,46]},
B:{w:76,t:'M20 6V94',m:'M22 12H40C62 12 62 47 40 47H22M40 47C72 47 72 88 40 88H22',h:'M4 7H30M4 93H30',e:[21,30]},
C:{w:76,t:'M60 26C48 2 17 8 17 50C17 92 50 98 64 74',h:'M66 7V34',e:[18,46]},
D:{w:82,t:'M20 6V94M58 24C68 38 68 62 58 76',m:'M22 12H36C76 12 76 88 36 88H22',h:'M4 7H30M4 93H30',e:[21,34]},
E:{w:70,t:'M20 6V94',h:'M4 9H62V30M20 49H46M46 38V60M4 91H64V68',e:[21,30]},
F:{w:68,t:'M20 6V94',h:'M4 9H62V30M20 50H46M46 39V61M4 93H36',e:[21,30]},
G:{w:84,t:'M62 26C50 2 17 8 17 50C17 92 52 98 64 78V58',h:'M68 7V32M46 57H82',e:[18,46]},
H:{w:84,t:'M20 6V94M64 6V94',h:'M4 7H35M4 93H35M49 7H80M49 93H80M20 50H64',e:[42,50]},
I:{w:42,t:'M21 6V94',h:'M4 7H38M4 93H38',e:[21,32]},
J:{w:60,t:'M40 6V66C40 98 11 96 13 72',h:'M23 7H57',e:[40,32]},
K:{w:84,t:'M20 6V94M40 46L68 92',h:'M4 7H35M4 93H35M69 9L22 60M53 7H82M52 93H84',e:[21,30]},
L:{w:68,t:'M20 6V94',h:'M4 7H36M4 91H62V64',e:[21,30]},
M:{w:100,t:'M79 6V94M22 10L50 76',h:'M19 6V94M79 8L50 76M4 7H24M4 93H34M76 7H97M63 93H97',e:[50,50]},
N:{w:88,t:'M20 10L68 90',h:'M19 6V94M69 6V94M4 7H24M4 93H34M54 7H84',e:[44,48]},
O:{w:84,t:'M42 11C7 11 7 89 42 89C77 89 77 11 42 11Z',e:[42,13]},
P:{w:72,t:'M20 6V94',m:'M22 12H40C68 12 68 55 40 55H22',h:'M4 7H30M4 93H36',e:[21,32]},
Q:{w:84,t:'M42 11C7 11 7 89 42 89C77 89 77 11 42 11Z',m:'M46 68L72 99',e:[42,13]},
R:{w:82,t:'M20 6V94M42 52L66 92',m:'M22 12H40C66 12 66 52 40 52H22',h:'M4 7H30M4 93H35M54 93H82',e:[21,30]},
S:{w:68,t:'M52 24C44 4 15 8 15 29C15 54 54 46 54 71C54 94 20 96 12 75',h:'M57 7V31M9 68V94',e:[34,50]},
T:{w:78,t:'M39 6V94',h:'M6 31V9H72V31M24 93H54',e:[39,32]},
U:{w:84,t:'M20 6V60C20 96 65 96 65 60',h:'M65 6V62M4 7H35M52 7H80',e:[21,34]},
V:{w:84,t:'M17 8L43 88',h:'M70 8L44 90M2 7H33M55 7H84',e:[29,40]},
W:{w:114,t:'M17 8L37 86M57 12L78 86',h:'M57 12L38 88M99 8L79 88M2 7H31M84 7H113',e:[57,26]},
X:{w:84,t:'M17 8L67 92',h:'M67 8L17 92M2 7H31M54 7H82M2 93H30M52 93H84',e:[42,50]},
Y:{w:84,t:'M17 8L42 52V94',h:'M69 8L43 52M2 7H31M55 7H84M27 93H57',e:[42,54]},
Z:{w:72,t:'M58 14L14 86',h:'M10 31V9H63M8 91H64V67',e:[36,50]}};
const BRUSH={t:21,m:15,h:9.5};
function strokeAll(c,g,grow,style){c.strokeStyle=style;for(const k of ['h','m','t'])if(g[k]){c.lineWidth=BRUSH[k]+grow;c.stroke(P2(g[k]))}}
let POT=-1;
// one gilded letter, h high, with its shadow on the board. tone: 0 gold, 1 silver (somebody who is out visiting), 2 flat ink for cards
function paintGlyph(c,ch,x,y,h,tone=0){const g=GLYPH[ch];if(!g)return;const k=h/100,pot=POTS[POT>=0?POT:M&&!demo?M.paint:0];c.save();c.translate(x,y);c.scale(k,k);c.translate(-g.w/2,0);c.lineJoin='miter';c.miterLimit=3;c.lineCap='butt';
 if(tone===2){strokeAll(c,g,0,INK);c.restore();return}
 c.save();c.translate(8,9);strokeAll(c,g,7,'rgba(20,8,4,.55)');c.restore();
 for(let i=4;i>0;i--){c.save();c.translate(i*1.3,i*1.5);strokeAll(c,g,6,pot.e[i>2?0:1]);c.restore()}
 strokeAll(c,g,7,'#3a1a10');
 const q=c.createLinearGradient(0,0,0,100);const G=pot.g;[0,.42,.56,1].forEach((p,i)=>q.addColorStop(p,G[i]));strokeAll(c,g,0,q);
 c.save();c.globalAlpha=.75;c.translate(-2.4,-2.2);for(const s of ['t','m'])if(g[s]){c.strokeStyle='#fffbe2';c.lineWidth=2.6;c.stroke(P2(g[s]))}c.restore();c.restore()}

/* ---------- people: built from a few painted shapes, feet at 0,0 and about 100 high */
const SKIN=['#f7d7b5','#eab98c','#c98a5a','#9a6238','#6f4427','#f2c6a0'],HAIRC=['#3a2418','#8a4a22','#d9a441','#c9c2b8','#b5452a','#1f2430','#f0e6d2'],CLOTH=['#c8433a','#2f7f8f','#e0a52e','#5b7f3a','#7a4b93','#d8743a','#3b5f9e','#b5486f','#4a8f7a'];
const someone=(seed,kind)=>{const r=rng(seed*7919+13);const p=()=>r();return {skin:SKIN[p()*6|0],hair:HAIRC[p()*7|0],cut:p()*7|0,top:CLOTH[p()*9|0],leg:['#3c4457','#5a3d2c','#2f4f4a','#6b5a78'][p()*4|0],wide:.85+p()*.4,tall:.88+p()*.26,skirt:p()<.4,extra:p()*6|0,kind:kind||0,brow:p()<.3}};
// pose: l and r are the arms (0 hanging, 1 up), mood -1 to 1, hop, lean, step (walking), look -1 to 1
function person(c,x,y,s,w,o={}){const k=s/100,{l=0,r=0,mood=0,hop=0,lean=0,step=null,look=0,blink=0,turn=1}=o;c.save();c.translate(x,y-hop*k);c.scale(k*turn,k);c.rotate(lean);c.lineJoin=c.lineCap='round';
 const B=14*w.wide,T=100*w.tall,hy=T-20,sh=T-41,st=step==null?0:Math.sin(step)*7,ln=(a,lw,col)=>{const p=new Path2D(a);c.strokeStyle=INK;c.lineWidth=lw+4.5;c.stroke(p);c.strokeStyle=col;c.lineWidth=lw;c.stroke(p)},sf=(a,col)=>{const p=new Path2D(a);c.strokeStyle=INK;c.lineWidth=4.5;c.stroke(p);c.fillStyle=col;c.fill(p)},ci=(X,Y,R,col,q)=>{c.beginPath();c.ellipse(X,Y,R,q||R,0,0,TAU);c.strokeStyle=INK;c.lineWidth=4.5;c.stroke();c.fillStyle=col;c.fill()};
 const towel=w.kind===1,apron=w.kind===2;
 // legs
 const lift=step==null?0:Math.max(0,Math.cos(step))*4,lift2=step==null?0:Math.max(0,-Math.cos(step))*4;
 ln(`M-6-26L${-6+st} ${-4-lift}`,7,towel?w.skin:w.leg);ln(`M6-26L${6-st} ${-4-lift2}`,7,towel?w.skin:w.leg);
 if(!towel){ln(`M${-7+st} ${-2-lift}h7`,5,'#4a2c1c');ln(`M${5-st} ${-2-lift2}h7`,5,'#4a2c1c')}
 // the arm behind, body, the arm in front
 const arm=(side,v)=>{const a=-1.25+v*2.6,X=side*(B-1),ex=X+side*Math.cos(a)*12,ey=-sh+4-Math.sin(a)*12,a2=a+.25+v*.3,hx=ex+side*Math.cos(a2)*12,hh=ey-Math.sin(a2)*12;ln(`M${X} ${-sh+4}L${ex} ${ey}L${hx} ${hh}`,7,towel?w.skin:w.top);c.beginPath();c.arc(hx,hh,4.4,0,TAU);c.fillStyle=w.skin;c.strokeStyle=INK;c.lineWidth=2.2;c.fill();c.stroke()};
 arm(-1,l);
 if(towel){sf(`M${-B} ${-sh}C${-B-2}-30 ${-B}-26 ${-B+1}-22H${B-1}C${B}-26 ${B+2}-30 ${B} ${-sh}C6 ${-sh-5}-6 ${-sh-5}${-B} ${-sh}Z`,w.skin);sf(`M${-B-2}-40H${B+2}L${B+3}-14H${-B-3}Z`,'#fff6e6');c.strokeStyle=w.top;c.lineWidth=3;c.stroke(new Path2D(`M${-B-1}-20H${B+1}M${-B-1}-34H${B+1}`))}
 else if(w.skirt&&!apron)sf(`M${-B} ${-sh}C${-6} ${-sh-6} 6 ${-sh-6} ${B} ${-sh}L${B+6}-18H${-B-6}Z`,w.top);else sf(`M${-B} ${-sh}C${-6} ${-sh-6} 6 ${-sh-6} ${B} ${-sh}C${B+3}-40 ${B+2}-30 ${B}-21H${-B}C${-B-2}-30 ${-B-3}-40${-B} ${-sh}Z`,w.top);
 if(apron){sf(`M${-B+4} ${-sh+7}H${B-4}V-36H${B}V-15H${-B}V-36H${-B+4}Z`,'#fff3dc');c.strokeStyle='#c9ad7f';c.lineWidth=2;c.stroke(new Path2D('M-6-30H6'))}
 else if(!towel){c.fillStyle='rgba(255,255,255,.8)';if(w.extra===1){c.beginPath();c.arc(0,-sh+8,2,0,TAU);c.arc(0,-sh+16,2,0,TAU);c.fill()}if(w.extra===2)sf(`M-7 ${-sh}L0 ${-sh+5}L7 ${-sh}L7 ${-sh+9}L0 ${-sh+5}L-7 ${-sh+9}Z`,'#ffd257')}
 arm(1,r);
 // head
 const L=look*3.2;if(w.cut===1||w.cut===4)ci(0,-hy-1,19,w.hair,20);ci(0,-hy,15.5,w.skin,17);ci(-15,-hy+1,3,w.skin);ci(15,-hy+1,3,w.skin);c.beginPath();c.ellipse(0,-hy,14.6,16.2,0,0,TAU);c.fillStyle=w.skin;c.fill();
 c.fillStyle='rgba(226,90,70,.28)';c.beginPath();c.arc(-8+L,-hy+5,3.6,0,TAU);c.arc(8+L,-hy+5,3.6,0,TAU);c.fill();
 c.fillStyle='#22140e';if(blink){c.fillRect(-7.5+L,-hy-1,4,1.6);c.fillRect(3.5+L,-hy-1,4,1.6)}else{c.beginPath();c.ellipse(-5.5+L,-hy-1,2.1,2.7,0,0,TAU);c.ellipse(5.5+L,-hy-1,2.1,2.7,0,0,TAU);c.fill()}
 c.strokeStyle='#22140e';c.lineWidth=1.9;c.beginPath();c.moveTo(-8+L,-hy-7-mood*.3);c.lineTo(-3.5+L,-hy-8+mood*1.4);c.moveTo(8+L,-hy-7-mood*.3);c.lineTo(3.5+L,-hy-8+mood*1.4);c.stroke();
 c.beginPath();c.moveTo(L-1,-hy+1);c.quadraticCurveTo(L+2.6,-hy+4,L-.6,-hy+4.4);c.stroke();
 if(mood>.6){c.beginPath();c.moveTo(-5.5+L,-hy+7);c.quadraticCurveTo(L,-hy+15,5.5+L,-hy+7);c.closePath();c.fillStyle='#7a1f1a';c.fill();c.stroke()}else{c.beginPath();c.moveTo(-4.5+L,-hy+9);c.quadraticCurveTo(L,-hy+9+mood*6,4.5+L,-hy+9);c.stroke()}
 // hair and hats
 const H=-hy,hair={0:`M-16 ${H-2}C-18 ${H-24} 18 ${H-24} 16 ${H-2}C10 ${H-12}-4 ${H-8}-16 ${H-2}Z`,1:`M-17 ${H+4}C-20 ${H-26} 20 ${H-26} 17 ${H+4}C12 ${H-8} 2 ${H-14}-4 ${H-13}C-10 ${H-10}-14 ${H-6}-17 ${H+4}Z`,3:`M-16 ${H-3}C-14 ${H-22} 16 ${H-24} 16 ${H-3}L8 ${H-9}L2 ${H-5}L-4 ${H-10}L-10 ${H-5}Z`,4:`M-17 ${H}C-20 ${H-26} 20 ${H-26} 17 ${H}C8 ${H-12}-8 ${H-12}-17 ${H}Z`}[w.cut];
 if(w.cut===2){sf(`M-14 ${H-9}C-13 ${H-30} 13 ${H-30} 14 ${H-9}Z`,w.top==='#c8433a'?'#3b5f9e':'#c8433a');sf(`M-22 ${H-8}C-10 ${H-14} 10 ${H-14} 22 ${H-8}C12 ${H-4}-12 ${H-4}-22 ${H-8}Z`,'#2c3950')}
 else if(w.cut===5){sf(`M-16 ${H-5}C-18 ${H-26} 18 ${H-26} 16 ${H-5}C6 ${H-10}-6 ${H-10}-16 ${H-5}Z`,'#e8c27c');ci(0,H-23,4,'#fff3dc')}
 else if(w.cut===6){c.strokeStyle=INK;c.lineWidth=2.6;c.stroke(new Path2D(`M-3 ${H-16}q-5-7 1-9M3 ${H-16}q5-6 0-10`))}
 else if(hair)sf(hair,w.hair);
 if(w.extra===3){c.strokeStyle='#2b1a14';c.lineWidth=1.8;c.beginPath();c.arc(-5.5+L,-hy-1,5,0,TAU);c.moveTo(10.5+L,-hy-1);c.arc(5.5+L,-hy-1,5,0,TAU);c.stroke()}
 if(w.extra===4||w.extra===5&&apron){sf(`M${L} ${H+4}C${L-5} ${H+1} ${L-11} ${H+5} ${L-12} ${H+9}C${L-7} ${H+10} ${L-2} ${H+9} ${L} ${H+7}C${L+2} ${H+9} ${L+7} ${H+10} ${L+12} ${H+9}C${L+11} ${H+5} ${L+5} ${H+1} ${L} ${H+4}Z`,w.hair)}
 c.restore()}

/* ---------- the nine quarters, and the row that comes after */
const PLACES=[
{n:'MARKET STREET',sky:['#8fc4d6','#ffd9a3'],far:'#d79a7c',walls:['#c96f4f','#e3b873','#8fae9a','#d98f6b'],tex:'brick',pave:['#cdb694','#b79d7a'],sun:.25},
{n:'STAIR LANE',sky:['#9fd3e8','#fff0c2'],far:'#a9b58c',walls:['#e8c98f','#d98a6a','#b9c48a','#efd9b0'],tex:'plaster',pave:['#d9c7a4','#c0a983'],sun:.5},
{n:'HARBOR ROW',sky:['#6fb9dc','#dff2ef'],far:'#5f93a8',walls:['#5f9fb5','#f0e2c0','#d9705a','#86b9b0'],tex:'plank',pave:['#b5a48a','#9a8768'],sun:.65,sea:1},
{n:'BRIDGE STREET',sky:['#8ac0ee','#f3f6e4'],far:'#9aa7a0',walls:['#a9a695','#c9bd9c','#8f9c98','#b7a386'],tex:'stone',pave:['#bdb7a5','#a29a86'],sun:.8},
{n:'GARDEN WALK',sky:['#86cdea','#e9f7cf'],far:'#7fa86a',walls:['#7fa86a','#f2dfb0','#c97f6a','#a8bf7c'],tex:'plaster',pave:['#cbbd94','#ab9d72'],sun:.9},
{n:'MIRROR ALLEY',sky:['#ffb98a','#ffe5b0'],far:'#b87a78',walls:['#b5606a','#e6b48a','#8f6f95','#d98a6e'],tex:'brick',pave:['#c2a088','#a5836c'],sun:.3},
{n:'LANTERN STREET',sky:['#5b4a86','#f29a7a'],far:'#6b4a78',walls:['#7a5590','#c9727a','#5a6fa0','#b5638a'],tex:'tile',pave:['#9a8296','#7d6780'],sun:.12,dusk:.35},
{n:'BACK LANE',sky:['#33406f','#8a7aa8'],far:'#3c4470',walls:['#6a6f95','#8f7f9a','#4f6f8a','#7a6a88'],tex:'plank',pave:['#7f7f98','#666680'],moon:1,dusk:.45},
{n:'GRAND PARADE',sky:['#1f2a5a','#5a5a9a'],far:'#2a3468',walls:['#8a4a5a','#3f6a7a','#9a7a4a','#5a4a80'],tex:'stone',pave:['#77708a','#5d5772'],moon:1,dusk:.5},
{n:'TOPSY ROW',sky:['#ffd6e8','#c9f0ea'],far:'#d39ac0',walls:['#e58aa8','#8accc0','#f2cf7a','#b79ae0'],tex:'tile',pave:['#e0c9c0','#c4a9a8'],sun:.6}];
const BOARDS=['#1f5a46','#8a2332','#22406e','#3a2a4f','#6e3a1c','#14505c','#4a4f22','#7a2a5a'];
const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const box=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
// what a wall is made of
function wall(c,x,y,w,h,col,tex,r){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=col;c.fillRect(x,y,w,h);const d=mix(col,'#2a1420',.22),l=mix(col,'#fff6dc',.2);
 if(tex==='brick'){for(let j=0,Y=y;Y<y+h;Y+=11,j++)for(let X=x-(j%2)*13;X<x+w;X+=26){const q=r();c.fillStyle=q<.2?l:q<.4?mix(col,d,.5):col;c.fillRect(X+1,Y+1,24,9)}c.strokeStyle=d;c.globalAlpha=.35;c.lineWidth=1;for(let Y=y;Y<y+h;Y+=11){c.beginPath();c.moveTo(x,Y+.5);c.lineTo(x+w,Y+.5);c.stroke()}}
 else if(tex==='plank'){for(let X=x;X<x+w;X+=22){const q=r();c.fillStyle=mix(col,q<.5?d:l,q*.35);c.fillRect(X,y,21,h);c.fillStyle=d;c.globalAlpha=.5;c.fillRect(X+21,y,1.5,h);c.globalAlpha=1}}
 else if(tex==='stone'){for(let j=0,Y=y;Y<y+h;Y+=20,j++){let X=x-r()*30;while(X<x+w){const W=28+r()*30;c.fillStyle=mix(col,r()<.5?d:l,r()*.3);box(c,X+1,Y+1,W-2,18,4);c.fill();X+=W}}}
 else if(tex==='tile'){for(let j=0,Y=y-6;Y<y+h;Y+=12,j++)for(let X=x-(j%2)*10;X<x+w+10;X+=20){c.fillStyle=mix(col,r()<.5?d:l,r()*.28);c.beginPath();c.arc(X,Y,10,0,Math.PI);c.fill();c.strokeStyle=d;c.globalAlpha=.35;c.stroke();c.globalAlpha=1}}
 else for(let i=0;i<w*h/260;i++){c.fillStyle=r()<.5?d:l;c.globalAlpha=.13;c.fillRect(x+r()*w,y+r()*h,1+r()*3,1+r()*2);c.globalAlpha=1}
 c.restore()}
function houseWindow(c,x,y,w,h,lit,r){c.fillStyle=INK;box(c,x-5,y-5,w+10,h+10,3);c.fill();c.fillStyle='#f4e6c8';box(c,x-3,y-3,w+6,h+6,2);c.fill();c.fillStyle=lit?'#ffd97a':'#7fa9bb';c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x,y+h*.6);c.lineTo(x+w*.6,y);c.lineTo(x+w*.85,y);c.lineTo(x,y+h*.85);c.fill();
 c.fillStyle='#f4e6c8';c.fillRect(x+w/2-1.5,y,3,h);c.fillRect(x,y+h*.48,w,3);if(r()<.5){c.fillStyle=CLOTH[r()*9|0];c.globalAlpha=.85;c.fillRect(x,y,w*.2,h);c.fillRect(x+w*.8,y,w*.2,h);c.globalAlpha=1}
 if(r()<.45){c.fillStyle=INK;c.fillRect(x-6,y+h+2,w+12,10);c.fillStyle='#b5603a';c.fillRect(x-4,y+h+3.5,w+8,7);for(let i=0;i<w/7;i++){c.fillStyle=['#e0433a','#f7c94b','#f6b6c4','#5cae46'][r()*4|0];c.beginPath();c.arc(x+i*7+3,y+h+1-r()*4,3.6,0,TAU);c.fill()}}}
function cobbles(c,x,y,w,h,P,r){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,P.pave[0]);g.addColorStop(1,P.pave[1]);c.fillStyle=g;c.fillRect(x,y,w,h);for(let j=0,Y=y+16;Y<y+h;j++){const H=10+j*2.2;for(let X=x-r()*20;X<x+w;){const W=H*1.7+r()*H;c.fillStyle=mix(P.pave[1],r()<.5?'#2a1a22':P.pave[0],.12+r()*.3);c.globalAlpha=.6;box(c,X+1,Y+1,W-2,H-2,H*.4);c.fill();c.globalAlpha=1;X+=W}Y+=H}
 c.fillStyle=mix(P.pave[0],'#ffffff',.35);c.fillRect(x,y,w,5);c.fillStyle=mix(P.pave[1],'#2a1a22',.35);c.fillRect(x,y+5,w,3)}
// a painted board: gloss, a moulding and a thin gold line. From behind it is bare wood with two battens
function paintBoard(w,h,col,back,D){const c0=canvas((w+16)*D,(h+20)*D),c=c0.getContext('2d');c.scale(D,D);c.translate(8,6);c.fillStyle='rgba(20,8,10,.35)';box(c,3,6,w,h,7);c.fill();c.fillStyle=INK;box(c,-3,-3,w+6,h+6,8);c.fill();
 if(back){c.fillStyle='#a8764a';box(c,0,0,w,h,5);c.fill();const r=rng(w|0);for(let y=0;y<h;y+=h/4){c.fillStyle=mix('#a8764a',r()<.5?'#7a4f2c':'#c9976a',r()*.5);c.fillRect(1,y+1,w-2,h/4-1.5)}c.strokeStyle='rgba(70,35,15,.35)';c.lineWidth=1;for(let i=0;i<16;i++){const y=r()*h,x=r()*w*.7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+30,y+3,x+40+r()*50,y);c.stroke()}
  for(const x of [w*.03,w*.97-10]){c.fillStyle='#6e4526';c.fillRect(x,2,10,h-4);c.fillStyle='#d8c39a';c.beginPath();c.arc(x+5,10,2,0,TAU);c.arc(x+5,h-10,2,0,TAU);c.fill()}return c0}
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,mix(col,'#ffffff',.22));g.addColorStop(.14,col);g.addColorStop(.8,mix(col,'#000000',.22));g.addColorStop(1,mix(col,'#000000',.4));c.fillStyle='#c9973f';box(c,0,0,w,h,5);c.fill();c.fillStyle='#7a4f1c';box(c,1.5,1.5,w-3,h-3,4);c.fill();c.fillStyle=g;box(c,4,4,w-8,h-8,3);c.fill();
 c.strokeStyle='rgba(247,206,104,.75)';c.lineWidth=1.3;box(c,8,8,w-16,h-16,4);c.stroke();
 const s=c.createLinearGradient(0,4,w*.5,h);s.addColorStop(0,'rgba(255,255,255,.3)');s.addColorStop(.35,'rgba(255,255,255,.05)');s.addColorStop(.36,'rgba(255,255,255,0)');c.fillStyle=s;box(c,4,4,w-8,h-8,3);c.fill();return c0}
// where everything stands. rows: shops one above another, a street going up a hill. Columns: side by side, when the window is wide
function layout(W,H,top,low,n,lift=0){const L={W,H,top,low,shops:[],s:1};const bar=46,y0=top+bar+6,foot=H-low,wide=W>H*.95&&(W-60)/n>=205;L.wide=wide;
 if(wide){const s=Math.min(1.5,Math.max(.72,(H-top-low)/760));L.s=s;L.bench=foot-30*s-Math.max(0,(foot-y0-600*s)*.1);L.keys=L.bench;const pave=L.bench-92*s,w=Math.min(350*s,(W-50)/n),x0=(W-w*n)/2,hh=Math.min(330*s,pave-y0-10);L.pave=pave;
  for(let i=0;i<n;i++){const x=x0+w*i,y=pave-hh,sh=Math.min(92*s,hh*.33);L.shops.push({x,y,w,h:hh,mode:'col',sign:{x:x+9,y:y+10,w:w-18,h:sh},win:{x:x+18,y:y+sh+28*s,w:w*.5,h:hh-sh-46*s},door:{x:x+w*.5+30*s,y:y+sh+24*s,w:w*.5-46*s,h:hh-sh-24*s},floor:pave+18*s,ph:Math.min(118*s,w*.5),keep:x+w*.5+30*s+(w*.5-46*s)/2,keepY:pave+2,q:[x+w*.16,x+w*.36,x+w*.56].map(v=>v+w*.04)})}
  L.bw=Math.min(W-40,620*s)}
 else{const s=Math.min(1.25,Math.max(.8,Math.min(W/390,(H-top-low)/640)));L.s=s;L.keys=foot-10;L.bench=foot-10-lift*54;const bh=62;L.pave=L.bench-bh+10;const cw=Math.min(W,580),cx=(W-cw)/2,all=L.pave-y0,h=Math.min(all/n,250),y1=L.pave-h*n;L.y1=y1;
  for(let i=0;i<n;i++){const x=cx,y=y1+h*i,A=11;if(h>=116){const sh=Math.max(46,Math.min(86,h*.39)),B=h-sh-10-A,ph=Math.min(B*.97,B>120?B-44:112,112);L.shops.push({x,y,w:cw,h,mode:'row',sign:{x:x+12,y:y+7,w:cw-24,h:sh},win:{x:x+20,y:y+sh+15,w:cw*.34,h:B-10},door:{x:x+20+cw*.34+10,y:y+sh+13,w:Math.min(62,cw*.16),h:B-4},floor:y+h-A+3,ph,keep:x+20+cw*.34+10+Math.min(62,cw*.16)/2,keepY:y+h-A,q:[.66,.79,.91].map(v=>x+cw*v)})}
   else{const q=Math.min(h-15,cw*.24),sh=Math.max(40,Math.min(64,h-16-(h>=86?38:0))),X=x+q+22,B=h-sh-8-A,ph=B>=26?B*.98:0;L.shops.push({x,y,w:cw,h,mode:'side',sign:{x:X,y:y+(ph?5:(h-8-sh)/2),w:cw-q-32,h:sh},win:{x:x+11,y:y+6,w:q,h:h-17},door:null,floor:y+h-A+3,ph,keep:X+20,keepY:y+h-A,q:[.5,.62,.74].map(v=>X+(cw-q-32)*v)})}}
  L.bw=cw}
 return L}
// everything that stands still is painted once
function paintStreet(L,st,D,seed,P){const c0=canvas(L.W*D,L.H*D),c=c0.getContext('2d');c.scale(D,D);const r=rng(seed*31+7),{W,H}=L,g=c.createLinearGradient(0,0,0,Math.max(220,L.wide?L.pave*.8:L.y1+60));g.addColorStop(0,P.sky[0]);g.addColorStop(1,P.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 const hz=L.wide?L.shops[0].y-40*L.s:L.y1;
 if(P.sun){const x=W*(.15+P.sun*.6),y=hz*(L.wide?.5:.62),R=L.wide?46:26;for(const [k,a] of [[2.6,.16],[1.7,.25],[1,1]]){c.globalAlpha=a;c.fillStyle='#fff3c0';c.beginPath();c.arc(x,y,R*k,0,TAU);c.fill()}c.globalAlpha=1}
 if(P.moon){for(let i=0;i<50;i++){c.fillStyle='#fff';c.globalAlpha=.3+r()*.6;c.beginPath();c.arc(r()*W,r()*hz,.6+r()*1.2,0,TAU);c.fill()}c.globalAlpha=1;c.fillStyle='#ffeeb8';const x=W*.7,y=hz*.45,R=L.wide?34:17;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();c.fillStyle=mix(P.sky[0],P.sky[1],.3);c.beginPath();c.arc(x-R*.42,y-R*.2,R*.86,0,TAU);c.fill()}
 for(let i=0;i<4;i++){const x=r()*W,y=hz*(.15+r()*.4),k=(L.wide?1.5:.75)*(.7+r()*.6);c.fillStyle='#fff';c.globalAlpha=P.moon?.12:.55;c.beginPath();c.ellipse(x,y,34*k,9*k,0,0,TAU);c.ellipse(x-10*k,y-7*k,14*k,10*k,0,0,TAU);c.ellipse(x+10*k,y-5*k,12*k,8*k,0,0,TAU);c.fill()}c.globalAlpha=1;
 // far roofs
 c.fillStyle=mix(P.far,P.sky[1],.45);for(let x=-20;x<W;){const w=40+r()*50,h=14+r()*(L.wide?70:26);c.beginPath();c.moveTo(x,hz+4);c.lineTo(x,hz-h*.6);c.lineTo(x+w/2,hz-h*1.15);c.lineTo(x+w,hz-h*.6);c.lineTo(x+w,hz+4);c.fill();x+=w}
 const roof=(x,y,w,h,col,ov=8)=>{c.fillStyle=INK;c.beginPath();c.moveTo(x-ov-3,y+3);c.lineTo(x+h*.8,y-h-3);c.lineTo(x+w-h*.8,y-h-3);c.lineTo(x+w+ov+3,y+3);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(x-ov,y);c.lineTo(x+h*.8+1,y-h);c.lineTo(x+w-h*.8-1,y-h);c.lineTo(x+w+ov,y);c.fill();c.save();c.clip();for(let j=0,Y=y;Y>y-h;Y-=9,j++)for(let X=x-ov-(j%2)*7;X<x+w+ov;X+=14){c.strokeStyle='rgba(30,10,20,.28)';c.lineWidth=1.2;c.beginPath();c.arc(X,Y-9,7,0,Math.PI);c.stroke()}c.restore()};
 const chimney=(x,y,h)=>{c.fillStyle=INK;c.fillRect(x-11,y-h-2,22,h+4);c.fillStyle='#b5603a';c.fillRect(x-8,y-h+1,16,h);c.fillStyle='#d98a5a';c.fillRect(x-10,y-h,20,6)};
 if(L.wide){const S=L.s,n=L.shops.length,w=L.shops[0].w,x0=L.shops[0].x,first=-Math.ceil(x0/w),lastI=n+Math.ceil((W-(x0+w*n))/w);
  for(let i=first;i<lastI;i++){const x=x0+w*i,y=L.shops[0].y,col=P.walls[((i+seed)%4+4)%4],up=(50+r()*Math.max(20,Math.min(190*S,y-L.top-110*S))),Y=y-up,own=i>=0&&i<n;chimney(x+w*(.2+r()*.6),Y-26*S,18+r()*16);roof(x+2,Y,w-4,34*S,mix(P.far,'#8a2f2a',.4));wall(c,x,Y,w,L.pave-Y,col,P.tex,r);c.fillStyle='rgba(30,12,20,.5)';c.fillRect(x-1,Y,2,L.pave-Y);
   const k=up>150*S?2:1;for(let j=0;j<k;j++)for(const u of [.2,.62]){const ww=w*.19,hh=Math.min(64*S,up/k-30*S);if(hh>24)houseWindow(c,x+w*u,Y+16*S+j*(up/k),ww,hh,P.dusk&&r()<.6||r()<.1,r)}
   if(!own){const s=L.shops[0],dx=x-s.x,b=s.sign;c.fillStyle=INK;box(c,b.x+dx-3,b.y-3,b.w+6,b.h+6,8);c.fill();c.fillStyle=mix(BOARDS[((i*3+seed)%8+8)%8],P.pave[1],.45);box(c,b.x+dx,b.y,b.w,b.h,5);c.fill();c.strokeStyle='rgba(255,230,160,.3)';c.lineWidth=1.4;box(c,b.x+dx+7,b.y+7,b.w-14,b.h-14,4);c.stroke();
    // shut for the morning
    const X=b.x+dx+8,Yy=b.y+b.h+12,ww=b.w-16,hh=L.pave-Yy-4;c.fillStyle=INK;box(c,X-3,Yy-3,ww+6,hh+6,3);c.fill();for(let q=0;q<hh;q+=9){c.fillStyle=mix('#8f9a94',col,.45+(q/9%2)*.1);c.fillRect(X,Yy+q,ww,Math.min(8,hh-q))}}}
  const ph=H-L.pave;cobbles(c,0,L.pave,W,ph,P,r)}
 else{const n=L.shops.length,cx=L.shops[0].x,cw=L.shops[0].w;chimney(W*.2,L.y1-10,16);chimney(W*.78,L.y1-10,22);roof(0,L.y1+2,W,16,mix(P.far,'#8a2f2a',.4),30);
  L.shops.forEach((s,i)=>{const col=P.walls[(i+seed)%4];wall(c,0,s.y,W,s.h+1,col,P.tex,r);if(cx>40)for(const side of [0,1])for(let X=side?cx+cw+24:cx-24-46;side?X<W-10:X>-50;X+=side?86:-86)houseWindow(c,X,s.y+s.h*.2,42,s.h*.5,P.dusk&&r()<.6,r)});
  cobbles(c,0,L.pave,W,H-L.pave,P,r)}
 L.shops.forEach((s,i)=>{const f=s.floor;
  if(!L.wide&&s.mode!=='col'){const Y=s.y+s.h-11;if(i<L.shops.length-1){c.fillStyle=INK;c.fillRect(0,Y-1,W,13);c.fillStyle=P.pave[0];c.fillRect(0,Y+1,W,5);c.fillStyle=mix(P.pave[1],'#2a1a22',.25);c.fillRect(0,Y+6,W,4)}}
  // the window: dark wood, a deep sill, something behind the glass
  const b=s.win,t=rng(seed*7+i*13);c.fillStyle=INK;box(c,b.x-7,b.y-6,b.w+14,b.h+13,5);c.fill();const fr=BOARDS[(seed*3+i*5)%8];c.fillStyle=mix(fr,'#ffffff',.12);box(c,b.x-4,b.y-3,b.w+8,b.h+7,4);c.fill();const gg=c.createLinearGradient(0,b.y,0,b.y+b.h);gg.addColorStop(0,'#f2e3bf');gg.addColorStop(.72,'#e6cd98');gg.addColorStop(.73,'#a8764a');gg.addColorStop(1,'#8a5a34');c.fillStyle=gg;c.fillRect(b.x,b.y,b.w,b.h);
  c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();const cu=CLOTH[t()*9|0];for(const d of [0,1]){c.fillStyle=cu;c.beginPath();const X=d?b.x+b.w:b.x,q=d?-1:1;c.moveTo(X,b.y);c.lineTo(X+q*b.w*.24,b.y);c.quadraticCurveTo(X+q*b.w*.16,b.y+b.h*.5,X+q*b.w*.03,b.y+b.h*.86);c.lineTo(X,b.y+b.h*.86);c.fill()}c.restore();
  if(s.door){const d=s.door;c.fillStyle=INK;box(c,d.x-5,d.y-4,d.w+10,d.h+5,[5,5,0,0]);c.fill();c.fillStyle=mix(fr,'#ffffff',.12);box(c,d.x-2,d.y-1,d.w+4,d.h+1,[4,4,0,0]);c.fill();c.fillStyle='#3a2420';c.fillRect(d.x+3,d.y+4,d.w-6,d.h-3);const q=c.createRadialGradient(d.x+d.w/2,d.y+d.h*.4,4,d.x+d.w/2,d.y+d.h*.4,d.h*.7);q.addColorStop(0,'rgba(255,205,120,.55)');q.addColorStop(1,'rgba(255,205,120,0)');c.fillStyle=q;c.fillRect(d.x+3,d.y+4,d.w-6,d.h-3);
   if(!L.wide){/* what stands by the wall */const X=s.q[2]+22,k=t()*3|0;if(X<W-4&&s.mode==='row'){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(W-9,s.y);c.lineTo(W-9,s.y+s.h-11);c.stroke();c.strokeStyle='#7f8f92';c.lineWidth=4;c.stroke()}}}});
 if(P.dusk){c.fillStyle='rgba(30,24,80,'+P.dusk*.38+')';c.fillRect(0,0,W,H)}
 return c0}

/* ---------- sound */
let AC=null,out=null;
const wake=()=>{if(M.mute)return;try{if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();out=AC.createDynamicsCompressor();const v=AC.createGain();v.gain.value=.7;out.connect(v);v.connect(AC.destination)}if(AC.state==='suspended')AC.resume().catch(()=>{})}catch{}};
const tone=(f,at=0,d=.3,v=.2,type='triangle',to)=>{if(!AC||M.mute||demo)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d*.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)};
const tap=(at=0,v=.15,f=900)=>{if(!AC||M.mute||demo)return;const t=AC.currentTime+at,n=AC.sampleRate*.05|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=1.4;g.gain.value=v*3;s.connect(q);q.connect(g);g.connect(out);s.start(t)};
const SCALE=[0,2,4,7,9,12,14,16,19,21,24],note=n=>330*2**((SCALE[((n%11)+11)%11])/12);
const SND={press:()=>tap(0,.05,1500),
 up:n=>{tone(note(n),0,.16,.16,'triangle',note(n)*1.5);tap(.02,.06,1200);for(let i=0;i<3;i++)tap(.3+i*.07,.035,2000)},
 down:n=>{tone(note(n)*1.5,0,.14,.1,'triangle',note(n));tap(.34,.16,620);tone(note(n),.34,.3,.17)},
 no:()=>{tone(260,0,.13,.15,'triangle',200);tone(210,.13,.2,.15,'triangle',160);tap(0,.05,500)},
 sit:()=>{tone(392,0,.1,.08);tone(330,.1,.16,.08)},
 bell:n=>{const f=[1047,1175,1319,1568,1760][n%5];for(const [k,v,d] of [[1,.16,1.3],[2.76,.06,.7],[5.4,.03,.4]])tone(f*k,0,d,v,'sine');tone(f,.13,1,.1,'sine')},
 win:()=>{[0,4,7,12,16,19].forEach((s,i)=>{tone(392*2**(s/12),i*.085,.5,.13,'triangle');tone(196*2**(s/12),i*.085,.4,.06,'sawtooth')});[0,4,7,12].forEach(s=>{tone(392*2**(s/12),.62,1.3,.09,'triangle');tone(784*2**(s/12),.62,.9,.03,'sine')})},
 murmur:n=>{for(let i=0;i<4+n%3;i++)tone(240+((n*37+i*53)%130),i*.085,.08,.045,'sawtooth',230+((n*17+i*71)%120))},
 page:()=>{tap(0,.1,2600);tap(.05,.07,1800)},
 gift:()=>{[0,7,12,16,24].forEach((s,i)=>tone(523*2**(s/12),i*.11,.7,.1,'sine'))},
 undo:()=>{tone(520,0,.12,.1,'triangle',390);tap(.1,.08,800)}};
// a small barrel organ, far down the street. It rests as often as it plays
let bar=0,nextBar=0;const TUNES=[[7,9,11,9,7,4],[4,7,9,7,4,2],[9,7,4,2,4,7],[0,4,7,9,7,4]];
const organ=()=>{if(!AC||AC.state!=='running'||M.mute||demo||paused)return;const t=AC.currentTime;if(t<nextBar)return;if(nextBar<t-2)nextBar=t;const b=bar++,W=.34;if(b%16<9){const q=TUNES[(b*7+(G?G.st.place:0))%4],root=[0,0,5,0,-3,5,7,0,0][b%16];[0,1,2].forEach(k=>tone(196*2**((root+(k?[4,7][k-1]:0))/12),k*W,.24,k?.018:.035,'triangle'));for(let k=0;k<3;k++)if((b*5+k*3)%4)tone(392*2**((root+q[(b+k*2)%6])/12),k*W,.34,.022,'triangle')}nextBar=Math.max(nextBar,t)+W*3};

/* ---------- the save */
const KEY='florist-pants-1';let M;
const fresh=()=>({v:1,done:{},book:[],cur:null,mute:false,paint:0,fin:0,day:'',seen:{},at:0,nw:0,mid:{}});
const byId=new Map(STREETS.map(s=>[s.id,s]));
const mend=o=>{const m=fresh();if(!o||typeof o!=='object'||o.v!==1)return m;if(o.done&&typeof o.done==='object')for(const k in o.done)if(byId.has(k)&&(o.done[k]===1||o.done[k]===2))m.done[k]=o.done[k];if(Array.isArray(o.book))m.book=[...new Set(o.book.filter(w=>typeof w==='string'&&Object.hasOwn(SAY,w)))];m.mute=!!o.mute;m.fin=o.fin?1:0;if(typeof o.day==='string')m.day=o.day.slice(0,12);if(o.seen&&typeof o.seen==='object')for(const k of ['sit','two','pair','back'])if(o.seen[k])m.seen[k]=1;m.paint=Number.isInteger(o.paint)&&o.paint>=0&&o.paint<POTS.length&&m.book.length>=POTS[o.paint].at?o.paint:0;m.at=Number.isInteger(o.at)&&o.at>=0&&o.at<10?o.at:0;
 const c=o.cur,known=k=>byId.has(k)||k==='last';if(c&&typeof c==='object'&&known(c.id)){m.cur={id:c.id};if(typeof c.t==='string')m.cur.t=c.t.slice(0,12)}if(o.mid&&typeof o.mid==='object')for(const k of Object.keys(o.mid).slice(0,24)){const q=o.mid[k];if(known(k)&&q&&Array.isArray(q.s)&&Array.isArray(q.b))m.mid[k]={s:q.s,b:q.b,h:q.h?1:0,l:Array.isArray(q.l)?q.l.filter(x=>typeof x==='string').slice(-40):[]}}m.nw=Number.isInteger(o.nw)?Math.max(0,Math.min(o.nw,m.book.length)):0;return m};
let broken=false;const load=()=>{try{M=mend(JSON.parse(localStorage.getItem(KEY)))}catch{M=fresh()}};
// what is on a street, in short words: units with dots, signs with a stroke, the pavement last
const snap=(s,b)=>s.map(a=>a.map(p=>p.u).join('.')).join('/')+'/'+b.map(p=>p.u).join('.');
const keep=()=>{if(!G)return;if(won)return;const o={s:G.s.map(a=>a.map(p=>p.u)),b:G.b.map(p=>p.u),h:hinted?1:0,l:G.log.slice(-40).map(o=>snap(o.s,o.b))};M.cur={id:G.st.id};if(G.today)M.cur.t=G.today;delete M.mid[G.st.id];if(G.log.length||o.h)M.mid[G.st.id]=o;const k=Object.keys(M.mid);if(k.length>24)delete M.mid[k[0]]};
// another tab may have played on: what is done there stays done
const share=()=>{const raw=localStorage.getItem(KEY);if(!raw||raw===lastRaw)return;let o;try{o=mend(JSON.parse(raw))}catch{return}for(const k in o.done){M.done[k]=Math.max(M.done[k]||0,o.done[k]);if(!G||G.st.id!==k||won)delete M.mid[k]}M.book=[...new Set([...M.book,...o.book])];M.fin=M.fin||o.fin;for(const k in o.mid)if(!M.mid[k]&&!M.done[k]&&!(G&&G.st.id===k))M.mid[k]=o.mid[k];Object.assign(M.seen,o.seen);if(o.day===today().k)M.day=o.day};
let lastRaw='';
const save=()=>{if(demo)return;try{share();keep();M.nw=newWords;lastRaw=JSON.stringify(M);localStorage.setItem(KEY,lastRaw)}catch{broken=true}};
const POTS=[{n:'Gold',at:0,g:['#fff0b8','#f6c948','#d9952a','#ffdf7e'],e:['#4a1c12','#8e3b1c']},{n:'Silver',at:40,g:['#ffffff','#d5dfe6','#93a5b4','#eef4f8'],e:['#1f2a3a','#4a5a70']},{n:'Copper',at:100,g:['#ffe0c4','#f09a62','#b8552c','#ffbf92'],e:['#3a140c','#7a2c18']},{n:'Mint',at:180,g:['#f0fff4','#9fe6c4','#4cb08a','#cff7e2'],e:['#0f3a30','#23705a']},{n:'Candy',at:280,g:['#fff2f6','#ff9fc0','#e0568a','#ffd0e0'],e:['#4a1030','#a02a5c']}];
const sets=q=>{const S=STREETS.filter(s=>s.place===q);return {all:S,main:S.filter(s=>MAIN.includes(s.kind)),side:S.filter(s=>!MAIN.includes(s.kind))}},SETS=PLACES.map((_,i)=>sets(i));
const doneIn=q=>SETS[q].main.filter(s=>M.done[s.id]).length,NEED=7;
const openPlace=q=>q===9?!!M.fin:q===0||doneIn(q-1)>=NEED;
const openStreet=s=>{if(s.kind==='f')return letters().length===9;if(!openPlace(s.place))return false;if(s.kind==='l')return doneIn(s.place)>=NEED;if('op'.includes(s.kind))return doneIn(s.place)>=3;return true};
const LETTERS=SETS.slice(0,9).map(x=>x.main.find(s=>s.kind==='l')),letters=()=>LETTERS.filter(s=>M.done[s.id]).map(s=>s.left);
const today=()=>{const d=new Date();return {s:todays(d.getFullYear(),d.getMonth(),d.getDate()),k:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}};
const nameOf=s=>{if(s.kind==='f')return won?'OPEN AT LAST':'NO NAME YET';if(G&&G.today&&G.st===s)return "TODAY'S STREET";const q=SETS[s.place];return PLACES[s.place].n+' '+(MAIN.includes(s.kind)?q.main.indexOf(s)+1:s.place===9?q.side.indexOf(s)+1:'ABCDEFGH'[q.side.indexOf(s)])};

/* ---------- what is going on */
const $=q=>document.getElementById(q),cv=$('town'),g0=cv.getContext('2d');
let W=390,H=844,D=1,top0=0,low0=0,L=null,G=null,bg=null,boards=[],shops=[],sel=-1,won=false,wonT=0,hinted=false,T=0,paused=false,panel='',demo=false,bubble=null,shake=[],hand=null,idle=0,press=null,act=new Map(),fx=[],guest=null,newWords=0,chatT=3,still=false,dead=0,sprites=new Map(),goods=new Map(),folk=new Map(),hintOn=null,finale=0,keyAt=-1,lastN=0;
const pick=a=>a[Math.random()*a.length|0],ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const isBack=i=>shops[i]&&shops[i].back;
function enter(st,o={}){G=begin(st,st.kind==='f'?[...LETTERS].map(s=>s.left):[]);G.today=o.today||'';won=false;wonT=0;sel=-1;hinted=false;bubble=null;shake=[];hand=null;idle=0;act.clear();fx=[];guest=null;chatT=st===STREETS[0]?5:2.2;hintOn=null;finale=0;press=null;folk.clear();keyAt=-1;
 const mid=demo?null:M.mid[st.id];if(mid){const c=mid,flat=a=>a.flat().slice().sort().join(),U=new Set(G.s.flat().concat(G.b).map(p=>p.u)),okS=c.s.length===G.s.length&&c.s.every(a=>Array.isArray(a)&&a.every(u=>U.has(u)))&&c.b.every(u=>U.has(u))&&flat([...c.s,c.b])===flat([...G.s.map(a=>a.map(p=>p.u)),G.b.map(p=>p.u)]);
  if(okS&&c.b.length<=st.cap&&c.s.every((a,i)=>!fits(G,i,a.join('')))){const was=G.s,wb=G.b;G.s=c.s.map(a=>a.map(u=>({u,id:++uid})));G.b=c.b.map(u=>({u,id:++uid}));hinted=!!c.h;if(solved(G)){G.s=was;G.b=wb;hinted=false}else for(const x of c.l){const a=x.split('/'),pool=[...G.s.flat(),...G.b],get=w=>(w?w.split('.'):[]).map(u=>{const k=pool.findIndex(p=>p.u===u);return k<0?null:pool.splice(k,1)[0]}),z=a.map(get);if(z.length===G.s.length+1&&!pool.length&&z.flat().every(Boolean)&&z.slice(0,-1).every((a,i)=>!fits(G,i,wordOf(a)))&&z[z.length-1].length<=st.cap)G.log.push({s:z.slice(0,-1),b:z[z.length-1]})}}}
 const r=rng(st.i*17+5),order=st.w.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=r()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
 shops=st.w.map((w,i)=>({i,back:order.indexOf(i)<st.back,lit:0,on:right(G,i),col:BOARDS[(st.i*3+i*3+80)%8],keeper:someone(st.i*11+i*3+2,2),style:(st.i+i)%5,jump:0,line:i,crowd:[],away:0}));for(const s of shops){s.lit=s.on?1:0;s.away=s.on?1:0;crowdFor(s)}
 if(!demo){M.at=st.place;if(st.kind!=='f')for(const s of shops)if(!s.on)learn(wordOf(G.s[s.i]),1)}
 rebuild();$('live').textContent=shops.map(s=>`Sign ${s.i+1} says ${wordOf(G.s[s.i])||'nothing'}.`).join(' ');ui();save()}
function crowdFor(s){const w=wordOf(G.s[s.i]),n=2+((G.st.i+s.i)%2);s.crowd=[];if(G.st.kind==='f'){return}for(let k=0;k<n;k++)s.crowd.push({w:someone(G.st.i*29+s.i*7+k*3+w.length,w==='PANTS'?1:0),hop:0,x:0,ph:k*1.7+s.i})}
const learn=(w,quiet)=>{if(!SAY[w]||demo||M.book.includes(w))return false;M.book.push(w);newWords++;if(!quiet)ui();return true};
function size(){W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle($('probe'));top0=parseFloat(p.paddingTop)||0;low0=(parseFloat(p.paddingBottom)||0)+12;rebuild();if(panel)openPanel(panel,1)}
let quality=2;
function rebuild(){if(!G)return;D=Math.min(quality,devicePixelRatio||1);cv.width=Math.round(W*D);cv.height=Math.round(H*D);L=layout(W,H,top0+4,low0,G.s.length,G.st.kind==='f'?1:0);bg=paintStreet(L,G.st,D,G.st.i+2,PLACES[G.st.place]);boards=shops.map((s,i)=>paintBoard(L.shops[i].sign.w,L.shops[i].sign.h,s.col,s.back,D));sprites.clear();goods.clear();folk.clear();
 for(const s of shops)s.crowd.forEach((c,k)=>{c.x=s.on?0:L.shops[s.i].q[k]});place(1);ui()}

/* ---------- where each letter belongs just now */
const unitW=u=>{let w=0;for(const c of u)w+=GLYPH[c].w;return w-(u.length-1)*6};
function onBoard(i,open){const s=L.shops[i].sign,a=G.s[i],n=a.length,back=isBack(i),pad=L.wide?34:26;let h=Math.min(s.h*.66,92),gap=10,op=open?20:0,tot=a.reduce((t,p)=>t+unitW(p.u),0)+gap*(n-1)+op*(n+1);const k=Math.min(h/100,(s.w-pad)/Math.max(1,tot));h=k*100;let x=s.x+s.w/2-tot*k/2+op*k;const at=[],edge=[x-(op/2+4)*k];for(const p of a){const w=unitW(p.u)*k;at.push({p,x:x+w/2,w,y:s.y+s.h/2,h});x+=w;edge.push(x+(gap+op)/2*k);x+=(gap+op)*k}if(!n)edge[0]=s.x+s.w/2;
 if(back){const c=s.x*2+s.w;at.forEach(o=>o.x=c-o.x);edge.forEach((v,j)=>edge[j]=c-v)}return {at,edge,h,back}}
function onPavement(){const n=G.b.length,s=L.s,h0=(L.wide?52:40)*s,free=L.bw-(L.keys>L.bench?36:132);const tot=G.b.reduce((t,p)=>t+unitW(p.u),0)+(n-1)*26,k=Math.min(h0/100,free/Math.max(1,tot));let x=W/2-tot*k/2;return G.b.map(p=>{const w=unitW(p.u)*k,o={p,x:x+w/2,w,y:L.bench-k*50-15*s,h:k*100};x+=w+26*k;return o})}
function place(now){const seen=new Set(),set=(o,where,flip)=>{seen.add(o.p.id);let a=act.get(o.p.id);if(!a){a={x:o.x,y:o.y,h:o.h,flip:flip?-1:1,j:1,u:o.p.u,ph:o.p.id*1.3};act.set(o.p.id,a)}if(now){a.j=1;a.x=o.x;a.y=o.y;a.h=o.h;a.flip=flip?-1:1}if(a.where!==where&&a.where!==undefined&&!now){a.j=0;a.sx=a.x;a.sy=a.y;a.sh=a.h;a.sf=a.flip}a.where=where;a.tx=o.x;a.ty=o.y;a.th=o.h;a.tf=flip?-1:1};
 G.s.forEach((_,i)=>{const b=onBoard(i,sel>=0);b.at.forEach(o=>set(o,i,b.back))});onPavement().forEach(o=>set(o,-1,false));for(const k of act.keys())if(!seen.has(k))act.delete(k)}
function moveLetters(dt){for(const a of act.values()){if(a.j<1){a.j=Math.min(1,a.j+dt/(still?.12:.42));const t=ease(a.j),up=still?0:Math.sin(a.j*Math.PI)*(46+Math.abs(a.sy-a.ty)*.12);a.x=a.sx+(a.tx-a.sx)*t;a.y=a.sy+(a.ty-a.sy)*t-up;a.h=a.sh+(a.th-a.sh)*t;a.flip=a.sf+(a.tf-a.sf)*t;if(a.j>=1){a.sq=1;const s=a.where;if(s>=0)dust(a.x,a.y+a.h/2)}}else{const q=1-Math.exp(-dt*14);a.x+=(a.tx-a.x)*q;a.y+=(a.ty-a.y)*q;a.h+=(a.th-a.h)*q;a.flip+=(a.tf-a.flip)*q}
  a.sq=Math.max(0,(a.sq||0)-dt*4);if(a.bump){a.bump.t+=dt/.5;if(a.bump.t>=1)a.bump=null}}}

/* ---------- touching */
const near=(x,y)=>{const pv=onPavement();let b=-1,bd=1e9;pv.forEach((o,n)=>{const d=Math.abs(x-o.x);if(d<Math.max(28,o.w/2+9)&&y>o.y-o.h/2-26&&y<L.bench+26&&d<bd){b=n;bd=d}});if(b>=0)return {k:'bench',n:b};
 for(let i=0;i<shops.length;i++){const s=L.shops[i].sign,v=Math.max(7,(46-s.h)/2);if(x>s.x-8&&x<s.x+s.w+8&&y>s.y-v&&y<s.y+s.h+v){const o=onBoard(i,sel>=0);let q=0,d=1e9;(sel>=0?o.edge:o.at.map(a=>a.x)).forEach((X,n)=>{const e=Math.abs(x-X);if(e<d){d=e;q=n}});return {k:'sign',i,q}}}
 for(let i=0;i<shops.length;i++){const s=L.shops[i];if(x>s.x&&x<s.x+s.w&&y>s.y&&y<(L.wide?L.pave+30:s.y+s.h))return {k:'shop',i}}return {k:'none'}};
function touch(h){idle=0;if(won||paused)return;if(h.k==='bench'){const was=sel;sel=sel===h.n?-1:h.n;sel>=0?SND.press():SND.sit();$('live').textContent=G.b[h.n].u+(sel>=0?' is ready to go.':' sits down.');if(was>=0&&sel<0)M.seen.sit=1;hintOn=null;return}
 if(h.k==='sign'){if(sel>=0)putAt(h.i,h.q);else takeAt(h.i,h.q);return}
 if(h.k==='shop'){talk(h.i);return}
 if(sel>=0){sel=-1;SND.sit()}}
// things the signs refuse to spell, kept as numbers so that nobody has to read them here
const hash=w=>{let h=7;for(let i=0;i<w.length;i++)h=(h*31+w.charCodeAt(i))%1000003;return h};
const nasty=w=>{if(NASTY.has(hash(w)))return true;for(let n=3;n<w.length;n++)for(let i=0;i+n<=w.length;i++)if(NASTYIN.has(hash(w.slice(i,i+n))))return true;return NASTYIN.has(hash(w))};
const NOPE={full:['No room down here!','We are full. Sorry!'],few:['Stay! We need you.','Not you too!'],many:['Full up!','Breathe in, everybody!']};
function refuse(i,r,x,y){shake[i]=1;SND.no();const s=L.shops[i],t=NOPE[r.why]?pick(NOPE[r.why]):nasty(r.w)?'Hmm. No.':r.w+'?';if(r.why==='full')say(t,W/2,L.bench-L.s*62,null,1.6);else say(t,s.keep,s.keepY-(s.ph||20)*1.02,i,1.7,1)}
function takeAt(i,k){const p=G.s[i][k];if(!p)return;const r=take(G,i,k),a=act.get(p.id);if(r.why){if(a)a.bump={t:0,x:0,y:-L.shops[i].sign.h*.34};refuse(i,r);return}hintOn=null;SND.up(i*2+k);sel=G.b.length-1;M.seen.two=1;if(G.st.kind!=='f'&&!placeFor(G,sel)){sel=-1;if(a)a.huh=1.6}changed(i);save()}
function putAt(i,k){const p=G.b[sel],r=tryPut(G,sel,i,k),a=act.get(p.id);if(r.why){const o=onBoard(i,true);if(a){a.bump={t:0,x:o.edge[k]-a.x,y:L.shops[i].sign.y+L.shops[i].sign.h/2-a.y}}refuse(i,r);return}put(G,sel,i,k);hintOn=null;SND.down(i*2+k);sel=-1;changed(i);/* one left over and somewhere to go: it is next */if(!won&&G.b.length===1&&!G.st.left&&G.st.kind!=='f'&&placeFor(G,0))sel=0;save()}
function changed(i){const w=wordOf(G.s[i]),s=shops[i],ok=right(G,i);$('live').textContent=`Sign ${i+1} says ${w||'nothing'}.`+(ok?' That is right.':'');
 if(ok&&!s.on){s.on=true;s.t=T;s.jump=1;SND.bell(i);sparks(i);for(const c of s.crowd)c.hop=1}else if(!ok&&s.on){s.on=false;crowdFor(s);s.crowd.forEach((c,k)=>c.x=L.shops[i].door?L.shops[i].door.x+10:W+20)}
 if(!ok&&G.st.kind!=='f'){for(const c of s.crowd)c.hop=.6;const n=learn(w),was=G;setTimeout(()=>{if(G===was&&!won&&!paused&&wordOf(G.s[i])===w&&!right(G,i))talk(i,n)},still?50:430)}
 if(solved(G))win();ui()}
const ANY=[w=>`${w}! We'll take it.`,w=>`${w}? In blue, please.`,w=>`${w}, please. I think.`,w=>`Is the ${w} fresh?`,w=>`I dreamed of ${w}. And here we are.`,w=>`${w}. At last.`,w=>`Who ordered ${w}? Not me.`,w=>`We can't go home without ${w}.`];
function talk(i,fresh){if(demo&&Math.random()<.3)return;const s=shops[i],l=L.shops[i],w=wordOf(G.s[i]);if(G.st.kind==='f'){return}if(s.on){s.jump=1;SND.murmur(i+3);return}const t=SAY[w]||ANY[hash(w)%ANY.length](w);const c=s.crowd[L.wide?s.crowd.length-1:0];if(c)c.hop=1;SND.murmur(w.length+i);say(t,L.wide?l.q[Math.min(2,s.crowd.length-1)]:l.ph?l.q[0]:l.sign.x+l.sign.w*.6,l.ph?l.floor-l.ph*1.0:l.sign.y+l.sign.h,i,Math.max(3,1.6+t.length*.065),0,fresh)}
const say=(t,x,y,i,d,who,fresh)=>{bubble={t,x,y,i,d,a:0,who,fresh};$('live').textContent=t};
function win(){won=true;wonT=0;sel=-1;const st=G.st,n=hinted?1:2;hand=null;hintOn=null;if(!demo){if(st.kind==='f'){M.fin=1}else M.done[st.id]=Math.max(M.done[st.id]||0,n);delete M.mid[st.id];if(G.today)M.day=G.today;const nx=G.today?null:onward();M.cur=nx?{id:nx.id}:null;save()}setTimeout(()=>{if(won&&!paused)SND.win()},350);for(const s of shops)s.jump=1;/* they line up to spell who is coming */if(st.kind==='s'||st.kind==='p'){const pool=G.b.slice();G.b=[...st.left].map(c=>pool.splice(pool.findIndex(p=>p.u===c),1)[0]);guest={w:st.left,t:-1.5}}if(st.kind==='f')finale=.01}
const sparks=i=>{if(still)return;const s=L.shops[i].sign;for(let k=0;k<16;k++)fx.push({k:'s',x:s.x+Math.random()*s.w,y:s.y+Math.random()*s.h,vx:(Math.random()-.5)*120,vy:-60-Math.random()*110,t:0,d:.7+Math.random()*.5,c:pick(['#ffe08a','#fff6d0','#ffb84a'])})};
const dust=(x,y)=>{if(still)return;for(let k=0;k<5;k++)fx.push({k:'d',x:x+(k-2)*5,y,vx:(k-2)*22,vy:-12,t:0,d:.35,c:'#fff3d6'})};
function takeBack(){if(won||!undo(G))return;sel=-1;hintOn=null;SND.undo();shops.forEach(s=>{const ok=right(G,s.i);if(ok!==s.on){s.on=ok;if(!ok)crowdFor(s),s.crowd.forEach((c,k)=>c.x=L.shops[s.i].q[k])}});bubble=null;$('live').textContent='Taken back. '+shops.map(s=>`Sign ${s.i+1} says ${wordOf(G.s[s.i])}.`).join(' ');ui();save()}
// the way home is worked out once for each state of the street
let wayKey='',wayIs=null;const way=()=>{const k=G.st.id+'|'+snap(G.s,G.b);if(k!==wayKey){wayKey=k;wayIs=wayHome(G)}return wayIs};
// the next good thing to touch, as a place on the screen
function good(){if(!G||won)return null;const w=way();if(!w)return null;if(w.take){if(sel>=0){const o=onPavement()[sel];return {x:o.x,y:o.y,k:'sit'}}const o=onBoard(w.take[0],false).at[w.take[1]];return {x:o.x,y:o.y,k:'take'}}
 if(w.put){if(sel!==w.put[0]&&!(sel>=0&&G.b[sel].u===G.b[w.put[0]].u)){const o=onPavement()[w.put[0]];return {x:o.x,y:o.y,k:'pick'}}const o=onBoard(w.put[1],true),s=L.shops[w.put[1]].sign;return {x:o.edge[w.put[2]],y:s.y+s.h/2,k:'put'}}return null}
function hintNow(){if(won||panel)return;wake();const h=good();if(!h){if(G.log.length){takeBack();hinted=true}return}hinted=true;hintOn=h;SND.sit();save()}
function onward(){const st=G.st;if(st.kind==='f')return null;const q=st.place,after=SETS[q],L1=MAIN.includes(st.kind)?after.main:after.side,i=L1.indexOf(st);if(letters().length===9&&!M.fin)return LAST;for(let k=1;k<=L1.length;k++){const s=L1[(i+k)%L1.length];if(!M.done[s.id]&&openStreet(s))return s}
 if(!MAIN.includes(st.kind))for(const s of after.main)if(!M.done[s.id]&&openStreet(s))return s;return nextAny(q)}
// the streets that lead on come before the ones round the corner
const nextAny=q=>{for(const w of ['main','side'])for(let k=0;k<10;k++)for(const s of SETS[(q+k)%10][w])if(!M.done[s.id]&&openStreet(s))return s;return null};
function goOn(){if(!won)return;if(G.st.kind==='f'){openPanel('map9');return}const s=onward();if(G.today||!s)openPanel('map'+(G.today?M.at:0));else enter(s)}

/* ---------- the moving picture */
const spriteOf=(u,tone)=>{const k=u+tone,h=Math.ceil((L.wide?92:62)*Math.max(1,L.s*.8)*D);let s=sprites.get(k);if(s)return s;const pad=h*.14,c=canvas((GLYPH[u].w/100)*h+pad*2,h+pad*2);paintGlyph(c.getContext('2d'),u,c.width/2,pad,h,tone);s={c,h,pad};sprites.set(k,s);return s};
const goodsOf=(w,s,row)=>{const k=w+(s|0)+(row?'r':'');let c=goods.get(k);if(!c){const m=row?2.96:1.12;c=canvas(s*m*D,s*1.12*D);const x=c.getContext('2d');x.scale(D,D);paintGoods(x,w,s*m/2,s*.56,s,row);goods.set(k,c)}return c};
const thing=(w,x,y,s,rot=0,flip=1,row=0)=>{const c=goodsOf(w,Math.round(s/4)*4||4,row),q=s*1.12,Q=row?s*2.96:q;g0.save();g0.translate(x,y);g0.rotate(rot);g0.scale(flip,1);g0.drawImage(c,-Q/2,-q/2,Q,q);g0.restore()};
// people are painted once for each pose they take
let folkN=0;const figure=(w,id,x,y,h,o)=>{const q=(v,n)=>Math.round((v||0)*n)/n,l=q(o.l,5),r=q(o.r,5),m=q(o.mood,2),st=o.step==null?null:((o.step/TAU%1+1)%1*6|0)/6*TAU,lk=q(o.look,1),k=id+'|'+l+r+m+st+lk+(o.blink?1:0)+(h|0);let c=folk.get(k);if(!c){if(folk.size>260)folk.clear();c=canvas(h*1.1*D,h*1.5*D);const g=c.getContext('2d');g.scale(D,D);person(g,h*.55,h*1.45,h,w,{l,r,mood:m,step:st,look:lk,blink:o.blink});folk.set(k,c)}
 g0.save();g0.translate(x,y-(o.hop||0));if(o.lean)g0.rotate(o.lean);g0.scale((o.turn||1)*(o.sx||1),o.sy||1);g0.globalAlpha=o.a==null?1:o.a;g0.drawImage(c,-h*.55,-h*1.45,h*1.1,h*1.5);g0.restore()};
let glow=null;const glowPic=()=>{if(glow)return glow;glow=canvas(128,128);const c=glow.getContext('2d'),q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,226,140,.85)');q.addColorStop(.4,'rgba(255,200,90,.35)');q.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=q;c.fillRect(0,0,128,128);return glow};
function eyes(a,u,k,o){const g=GLYPH[u],e=g.e,b=(Math.sin(T*.9+a.ph*3)>.985||o.shut)?1:0,x=(e[0]-g.w/2)*k,y=(e[1]-50)*k,R=8.4*k,d=8.2*k;let lx=o.lx||Math.sin(T*.5+a.ph)*.6,ly=o.ly||0;for(const s of [-1,1]){g0.fillStyle='#fffdf4';g0.strokeStyle=INK;g0.lineWidth=Math.max(1.1,2.8*k);g0.beginPath();g0.arc(x+s*d,y,R,0,TAU);g0.fill();g0.stroke();if(b){g0.beginPath();g0.moveTo(x+s*d-R*.7,y);g0.lineTo(x+s*d+R*.7,y);g0.stroke()}else{g0.fillStyle='#22140e';g0.beginPath();g0.arc(x+s*d+lx*R*.42,y+ly*R*.42,R*.52,0,TAU);g0.fill()}}}
function drawLetter(a,o={}){const k=a.h/100,n=a.u.length,q=a.bump,bt=q?Math.sin(Math.min(1,q.t)*Math.PI):0,x=a.x+(q?q.x*bt:0)+(q&&!q.x?Math.sin(q.t*38)*3:0),y=a.y+(q?q.y*bt:0),out=a.where<0||a.j<1,chosen=o.chosen,bob=chosen&&!still?Math.abs(Math.sin(T*5))*7*L.s:0,sq=a.sq||0,hold=o.hold||0;
 g0.save();g0.translate(x,y-bob);const f=a.flip<0?-1:1,fs=Math.max(.12,Math.abs(a.flip));
 if(out&&!q||a.where<0){const leg=(a.where<0?15*L.s:13*k*1.3),w=unitW(a.u)*k,run=a.j<1,fy=a.h/2;g0.lineCap='round';for(const s of n>1?[-.36,-.14,.14,.36]:[-.2,.2]){const sw=run?Math.sin(T*26+s*9)*6:chosen?Math.sin(T*10+s*6)*1.5:0,X=s*w,h=leg+bob*(run?0:1);g0.strokeStyle=INK;g0.lineWidth=5*L.s;g0.beginPath();g0.moveTo(X,fy-4);g0.lineTo(X+sw,fy+h);g0.stroke();g0.lineWidth=7.5*L.s;g0.beginPath();g0.moveTo(X+sw-1,fy+h);g0.lineTo(X+sw+5*L.s,fy+h);g0.stroke();g0.strokeStyle='#e2574a';g0.lineWidth=4*L.s;g0.beginPath();g0.moveTo(X+sw-1,fy+h);g0.lineTo(X+sw+5*L.s,fy+h);g0.stroke()}
  if(chosen||a.huh>0){for(const s of [-1,1]){const X=s*w*.5,wv=a.huh>0?.1:Math.sin(T*9+s)*.35;g0.strokeStyle=INK;g0.lineWidth=4.4*L.s;g0.beginPath();g0.moveTo(X,0);g0.lineTo(X+s*11*L.s,-10*L.s-wv*14);g0.stroke();g0.fillStyle='#fff3d6';g0.lineWidth=2;g0.beginPath();g0.arc(X+s*11*L.s,-11*L.s-wv*14,4*L.s,0,TAU);g0.fill();g0.stroke()}}}
 g0.scale(f*fs*(1+sq*.13),1-sq*.16);let ox=-unitW(a.u)*k/2;const mids=[];for(const u of a.u){const S=spriteOf(u,0),w=GLYPH[u].w*k,z=a.h/S.h;g0.drawImage(S.c,ox+w/2-S.c.width*z/2,-a.h/2-S.pad*z,S.c.width*z,S.c.height*z);mids.push([u,ox+w/2]);ox+=w-6*k}
 if(n>1){/* these two never let go of each other */const X=(mids[0][1]+mids[1][1])/2;g0.strokeStyle=INK;g0.lineWidth=Math.max(5,13*k);g0.lineCap='round';g0.beginPath();g0.moveTo(X-11*k,20*k);g0.quadraticCurveTo(X,34*k,X+11*k,20*k);g0.stroke();g0.strokeStyle='#ffb0bd';g0.lineWidth=Math.max(2.4,7*k);g0.stroke()}
 for(const [u,X] of mids){g0.save();g0.translate(X,0);eyes(a,u,k,{lx:chosen?0:o.look,ly:chosen?-.6:o.up,shut:hold>.2&&hold<.8});g0.restore()}
 g0.restore();
 if(a.huh>0&&!q){g0.fillStyle=INK;g0.font=`700 ${20*L.s}px Georgia,serif`;g0.textAlign='center';g0.fillText('?',a.x+unitW(a.u)*k/2+6,a.y-a.h/2-8)}}
function bulbs(s,i){const b=L.shops[i].sign,S=shops[i],n=Math.max(6,Math.round(b.w/44)),a=S.lit;for(let k=0;k<n;k++){const x=b.x+10+(b.w-20)*k/(n-1),y=b.y+1,on=a>k/n*.7;if(on){const q=26*L.s*(.9+Math.sin(T*6+k)*.1);g0.globalAlpha=.75;g0.drawImage(glowPic(),x-q/2,y-q/2,q,q);g0.globalAlpha=1}g0.fillStyle=INK;g0.beginPath();g0.arc(x,y,on?6.4:4.6,0,TAU);g0.fill();g0.fillStyle=on?'#fff6c4':'#8d8a80';g0.beginPath();g0.arc(x,y,on?4.6:3,0,TAU);g0.fill()}
 if(a>.05){g0.save();g0.globalAlpha=a;g0.lineWidth=4.5;g0.strokeStyle='#ffe68a';box(g0,b.x+4,b.y+4,b.w-8,b.h-8,5);g0.stroke();/* a little sun in the lower corners */for(const x of [b.x+15,b.x+b.w-15]){const y=b.y+b.h-15,r=Math.min(8,b.h*.13);g0.fillStyle='#ffe68a';g0.beginPath();for(let k=0;k<16;k++){const q=k*Math.PI/8+T*.25*(still?0:1),R=k%2?r*.55:r*1.15;g0.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R)}g0.closePath();g0.fill()}g0.restore()}}
function shopLife(s,dt){const l=L.shops[s.i],lit=s.on?1:0;s.lit+=(lit-s.lit)*(1-Math.exp(-dt*3.5));s.away=s.on?Math.min(1,s.away+dt*.42):0;s.jump=Math.max(0,s.jump-dt*.55);
 const b=l.win,w=G.st.t[s.i],row=many(w)&&b.w>b.h*1.55,wd=L.wide?.13:0,gs=row?Math.min(b.w/3,b.h*.92):Math.min(b.w*.9,b.h*(.95-wd*1.3));
 if(s.lit>.02){g0.save();g0.globalAlpha=s.lit*(.8+Math.sin(T*3+s.i)*.06);g0.globalCompositeOperation='lighter';g0.drawImage(glowPic(),b.x-b.w*.35,b.y-b.h*.35,b.w*1.7,b.h*1.7);g0.restore()}
 if(G.st.kind==='f'){if(finale<=0)curtain(b,1);else{const q=ease(Math.min(1,finale*.6));const n=SURPRISES.length;if(q>.3){const k=Math.floor(T*.9)%n;thing(artWord(SURPRISES[k]),b.x+b.w/2,b.y+b.h*.52+Math.sin(T*6)*3,gs*.9)}curtain(b,1-q)}}
 else{const j=s.on?Math.abs(Math.sin(T*2.6+s.i))*gs*.05*(1+s.jump*2):0;thing(w,b.x+b.w/2,b.y+b.h*(.51-wd*.85)-j,gs,s.on?Math.sin(T*2.6+s.i)*.03:0,1,row)}
 g0.fillStyle='rgba(255,255,255,.2)';g0.beginPath();g0.moveTo(b.x+b.w*.06,b.y+b.h*.55);g0.lineTo(b.x+b.w*.3,b.y+2);g0.lineTo(b.x+b.w*.4,b.y+2);g0.lineTo(b.x+b.w*.06,b.y+b.h*.78);g0.fill();
 // the one whose shop it is
 const P=l.ph;if(P>20){const party=won&&wonT>.3,o={mood:s.on?1:-.5,blink:Math.sin(T*1.1+s.i*2)>.97,look:s.on?0:Math.round(Math.sin(T*.6+s.i))};const ky=l.keepY+1;if(s.on){const t=T*(party?6:3.4)+s.i,e=s.jump>0||party?1:.35;if(s.style===0){o.l=.5+Math.sin(t)*.3;o.r=.5-Math.sin(t)*.3}else if(s.style===1){o.r=.1;o.l=.1;o.lean=Math.max(0,Math.sin(t*.7))*.24*e}else if(s.style===2){o.r=.8+Math.sin(t*2)*.2;o.l=.1}else if(s.style===3){o.l=o.r=.95;o.hop=Math.abs(Math.sin(t))*P*.14*e}else{o.l=o.r=.55;o.turn=Math.cos(t*.9)>=0?1:-1}}else{o.l=o.r=.22+(shake[s.i]>0?.25:0)}
  figure(s.keeper,'k'+s.i,l.keep,ky,P*.97,o);if(s.on&&s.style===0&&!still)for(let k=0;k<3;k++){const q=(T*.9+k/3)%1;thing(artOf(w),l.keep+(q-.5)*P*.62*(k%2?1:-1),ky-P*.72-Math.sin(q*Math.PI)*P*.42,P*.25,q*6)}
  // the queue
  const dx=l.door?l.door.x+l.door.w/2:l.win.x+l.win.w/2;s.crowd.forEach((c,k)=>{c.hop=Math.max(0,c.hop-dt*1.3);let tx=l.q[k],a=1,st=null;if(s.on&&!party){if(s.away>.38){tx=dx;a=ease((Math.abs(c.x-dx)-4)/26)}}else if(party)tx=l.q[k];const d=tx-c.x,v=(L.wide?150:95)*L.s*dt;if(Math.abs(d)>2){c.x+=Math.sign(d)*Math.min(Math.abs(d),v);st=T*13+k}if(a<=.02)return;const cheer=s.on,o={step:st,turn:st!=null&&d<0?-1:1,a,mood:cheer?1:-.5+(c.hop>.2?.5:0),look:cheer?0:k===0?-1:Math.round(Math.sin(T*.5+c.ph)),blink:Math.sin(T*1.3+c.ph)>.97,l:cheer?.9+Math.sin(T*9+k)*.1:.08,r:cheer?.9-Math.sin(T*9+k)*.1:c.hop>.3&&k===0?.6:.05,hop:still?0:(cheer?Math.abs(Math.sin(T*7+c.ph))*P*.1:Math.sin(Math.min(1,c.hop)*Math.PI)*P*.08)};
   figure(c.w,'c'+s.i+k+c.w.top+c.w.cut,c.x,l.floor,P*(L.wide?.84:.88),o);if(party&&l.floor-P*1.24>l.sign.y+l.sign.h)thing(artOf(w),c.x,Math.max(l.floor-P*1.14-(o.hop||0),l.sign.y+l.sign.h+P*.2+6),P*.36,Math.sin(T*7+k)*.2)})}
}
const SURPRISES=STREETS.filter(s=>s.kind==='s'||s.kind==='p').map(s=>s.left);
const artWord=w=>w==='BAND'?'DRUM':w;
function curtain(b,q){if(q<=.01)return;g0.save();g0.beginPath();g0.rect(b.x,b.y,b.w,b.h);g0.clip();for(const s of [0,1]){const w=b.w*.52*q,x=s?b.x+b.w-w:b.x;for(let k=0;k<6;k++){g0.fillStyle=k%2?'#a32a3c':'#c23a4a';g0.fillRect(x+w*k/6,b.y,w/6+1,b.h)}g0.fillStyle='#f0bd3c';g0.fillRect(x,b.y+b.h-9,w,5)}g0.restore()}
// somebody spelled by the letters that were left over
function visit(dt){if(!guest)return;const t=guest.t+=dt,w=guest.w;if(t<0)return;if(!guest.rang){guest.rang=1;SND.gift()}const s=L.s*(L.wide?104:84),y=(L.keys>L.bench?L.bench:L.bench-56)-s*.42,span=W+s*2;
 if(w==='SNOW'||w==='RAIN'){if(!still&&fx.length<150)for(let k=0;k<2;k++)fx.push({k:w==='SNOW'?'n':'r',x:Math.random()*W*1.1-W*.05,y:-8,vx:w==='SNOW'?(Math.random()-.5)*26:-34,vy:w==='SNOW'?60+Math.random()*50:520,t:0,d:w==='SNOW'?H/55:H/520,c:w==='SNOW'?'#ffffff':'#bfe3ff'});return}
 if(w==='MOON'||w==='STAR'){const q=ease(t/1.6),X=W*.5,Y=-s+(L.pave*.42+s)*q;g0.globalAlpha=.9;const R=s*(3.1+Math.sin(T*2)*.2);g0.drawImage(glowPic(),X-R/2,Y-R/2,R,R);g0.globalAlpha=1;g0.strokeStyle='rgba(255,240,190,.8)';g0.lineWidth=2;g0.beginPath();g0.moveTo(X,0);g0.lineTo(X,Y-s*.5);g0.stroke();thing(w,X,Y,s*1.35,Math.sin(T*1.4)*.12);return}
 if(w==='BEE'||w==='OWL'||w==='BAT'||w==='CROW'){const n=w==='BEE'?5:w==='OWL'?2:3;for(let k=0;k<n;k++){const q=T*(.5+k*.07)+k*1.9,X=W/2+Math.sin(q*1.3+k)*W*.38*ease(t),Y=L.pave*.45+Math.cos(q*1.9+k)*L.pave*.26-(1-ease(t))*H*.5;thing(w,X,Y,s*(w==='BEE'?.6:.8),Math.sin(T*9+k)*.12,Math.cos(q*1.3+k)>0?-1:1)}return}
 if(w==='BAND'){['DRUM','HARP','BELL'].forEach((a,k)=>{const X=-s+(t*70*L.s+k*s*1.05)%span;figure(shops[k%shops.length].keeper,'b'+k,X,L.bench-56,s*1.05,{step:T*9+k,mood:1,l:.45,r:.45});thing(a,X+s*.05,L.bench-56-s*.42,s*.56,Math.sin(T*9+k)*.1)});return}
 const n=w==='ANT'?4:1;for(let k=0;k<n;k++){const X=-s+(t*95*L.s-k*s*.8)%span,hp=Math.abs(Math.sin(T*7+k))*9*L.s;if(X>-s*1.5)thing(w,X,y-hp,s*(n>1?.7:1.1),Math.sin(T*7+k)*.07,w==='CAT'||w==='HEN'||w==='ANT'||w==='COW'||w==='GOAT'||w==='RAM'||w==='SWAN'||w==='LION'||w==='BEAR'?1:1)}}
// a word balloon, kept on the screen
function balloon(dt){const b=bubble;if(!b)return;b.a+=dt;if(b.a>b.d){bubble=null;return}const sd=b.i!=null&&L.shops[b.i]&&L.shops[b.i].mode==='side'?L.shops[b.i]:null,z=L.wide?17:sd?14:15,pop=Math.min(1,b.a*7),out=Math.min(1,(b.d-b.a)*5),k=Math.min(pop,out);g0.font=`700 ${z}px "Avenir Next","Trebuchet MS","Gill Sans",Verdana,sans-serif`;const max=Math.min(W-36,L.wide?(b.i!=null?176:270):sd?(sd.ph?sd.sign.w-26:W-150):212);if(!b.lines||b.W!==W){b.W=W;b.lines=[];let l='';for(const w of b.t.split(' ')){if(l&&g0.measureText(l+' '+w).width>max){b.lines.push(l);l=w}else l=l?l+' '+w:w}b.lines.push(l);b.w=Math.max(...b.lines.map(l=>g0.measureText(l).width))+24;b.h=b.lines.length*(z+4)+15}
 const l=b.i!=null&&L.shops[b.i],tight=l&&!L.wide&&l.door,low=sd&&!sd.ph&&!G.b.length,x=low?W/2-b.w/2-4:L.wide&&l?clamp(l.door.x+l.door.w/2-b.w/2+6,8,W-8-b.w):clamp(b.x-b.w*.5,8,W-8-b.w),y=low?L.keys-22-b.h/2:L.wide&&l?Math.max(l.sign.y+l.sign.h+6,b.y-b.h-13):sd?sd.sign.y+sd.sign.h+4:clamp(tight?Math.max(b.y-b.h-13,l.sign.y+l.sign.h+5):b.y-b.h-13,top0+52,H),px=clamp(b.x,x+16,x+b.w-16);g0.save();g0.translate(px,y+b.h+10);g0.scale(k,k);g0.translate(-px,-y-b.h-10);g0.lineJoin='round';const shape=()=>{box(g0,x,y,b.w,b.h,13)};const tail=()=>{if(sd||tight&&y+b.h+9>l.y+l.h-4){g0.beginPath();return}g0.beginPath();g0.moveTo(px-9,y+b.h-3);g0.lineTo(px,y+b.h+11);g0.lineTo(px+8,y+b.h-3)};g0.fillStyle=g0.strokeStyle=INK;g0.lineWidth=6;shape();g0.stroke();tail();g0.stroke();g0.fillStyle=b.who?'#fff3d6':'#ffffff';shape();g0.fill();tail();g0.fill();g0.fillStyle=INK;g0.textAlign='left';g0.textBaseline='alphabetic';b.lines.forEach((l,i)=>g0.fillText(l,x+12,y+z+7+i*(z+4)));
 if(b.fresh){g0.translate(x+b.w-4,y+2);g0.rotate(.12+Math.sin(T*6)*.06);g0.fillStyle=INK;box(g0,-31,-13,56,23,7);g0.fill();g0.fillStyle='#ffd257';box(g0,-29,-11,52,19,6);g0.fill();g0.fillStyle=INK;g0.font='700 13px "Avenir Next","Trebuchet MS",sans-serif';g0.textAlign='center';g0.fillText('NEW',-3,3)}g0.restore()}
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function finger(x,y,t){const k=L.s*1.05,d=still?0:Math.max(0,Math.sin(t*3.6))*9;g0.save();const r=(t*3.6/TAU%1);g0.strokeStyle='#fff6d0';g0.lineWidth=4;g0.globalAlpha=.9*(1-r);g0.beginPath();g0.arc(x,y,12+r*26,0,TAU);g0.stroke();g0.globalAlpha=1;g0.translate(x+3,y+5+d);g0.scale(k,k);g0.rotate(-.25);g0.lineJoin='round';const p=P2('M-6 2C-6-5 5-5 5 2V18C8 15 13 16 13 20C17 18 21 20 21 24C25 23 28 26 27 31L24 46C23 52 18 55 11 55H5C-1 55-4 52-8 46L-18 31C-20 26-14 23-10 27L-6 31Z');g0.strokeStyle=INK;g0.lineWidth=6;g0.stroke(p);g0.fillStyle='#fff6e6';g0.fill(p);g0.strokeStyle='#c9ad84';g0.lineWidth=2;g0.stroke(P2('M5 18V28M13 21V29M21 25V31'));g0.restore()}
function plate(){const t=nameOf(G.st),z=L.wide?18:14,w0=W-(L.wide?400:172);g0.font=`700 ${z}px "Avenir Next","Trebuchet MS","Gill Sans",sans-serif`;let w=g0.measureText(t).width,k=Math.min(1,(w0-22)/w);w*=k;const x=W/2+(L.wide?0:22),y=top0+8,h=z+20,left=L.wide?W/2:top0>=0?58+46+6+(W-58-46-6-60)/2:x;g0.fillStyle=INK;box(g0,left-w/2-14,y-2,w+28,h+4,8);g0.fill();g0.fillStyle='#22508a';box(g0,left-w/2-11,y+1,w+22,h-2,6);g0.fill();g0.strokeStyle='#fff';g0.lineWidth=1.5;box(g0,left-w/2-8,y+4,w+16,h-8,4);g0.stroke();g0.fillStyle='#fff';g0.textAlign='center';g0.textBaseline='middle';g0.save();g0.translate(left,y+h/2+1);g0.scale(k,k);g0.fillText(t,0,0);g0.restore();g0.textBaseline='alphabetic'}
function draw(dt){const sp=D;g0.setTransform(1,0,0,1,0,0);g0.drawImage(bg,0,0);g0.setTransform(sp,0,0,sp,0,0);place();moveLetters(dt);
 if(guest&&['MOON','STAR'].includes(guest.w))visit(dt);
 for(const s of shops)shopLife(s,dt);
 shops.forEach((s,i)=>{const l=L.shops[i].sign;shake[i]=Math.max(0,(shake[i]||0)-dt*2.2);const q=still?0:Math.sin(shake[i]*30)*shake[i]*5;g0.save();g0.translate(q,0);g0.drawImage(boards[i],l.x-8,l.y-6,l.w+16,l.h+20);if(s.lit>.02){g0.save();g0.globalCompositeOperation='lighter';g0.globalAlpha=s.lit*.32;g0.drawImage(glowPic(),l.x-l.w*.1,l.y-l.h*.9,l.w*1.2,l.h*2.6);g0.restore()}bulbs(s,i);
  if(sel>=0&&!won){const o=onBoard(i,true),z=.6+Math.sin(T*5)*.25;for(const x of o.edge){g0.globalAlpha=z;g0.fillStyle='#fff3c0';g0.beginPath();g0.arc(x,l.y+l.h/2,3.6*Math.min(1.5,L.s),0,TAU);g0.fill();g0.globalAlpha=1}}g0.restore()});
 const B=onPavement(),held=sel>=0&&G.b[sel]?G.b[sel].id:0;if(held&&!won){const o=B[sel],R=o.h*1.9;g0.globalAlpha=.8;g0.drawImage(glowPic(),o.x-R/2,o.y-R/2,R,R);g0.globalAlpha=1}
 for(const pass of [0,1])for(const [id,a] of act){const fly=a.j<1||a.bump;if(!!fly!==!!pass)continue;if(a.huh>0)a.huh-=dt;const i=a.where,sq=i>=0?shake[i]||0:0;if(won&&i<0&&wonT>.6){leave(a,dt);if(a.gone)continue}g0.save();if(i>=0&&sq&&!still)g0.translate(Math.sin(sq*30)*sq*5,0);drawLetter(a,{chosen:id===held,hold:sq,up:won?-.4:i>=0&&sel>=0?.7:0});g0.restore()}
 if(guest&&!['MOON','STAR'].includes(guest.w))visit(dt);
 if(finale>0){finale+=dt;if(finale>2)parade(finale-2)}
 for(const f of fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='s')f.vy+=260*dt;const q=1-f.t/f.d;if(q<=0)continue;g0.globalAlpha=f.k==='n'||f.k==='r'?.9:q;g0.fillStyle=f.c;if(f.k==='r')g0.fillRect(f.x,f.y,2,13);else if(f.k==='s'){g0.save();g0.translate(f.x,f.y);g0.rotate(f.t*5);g0.fillRect(-3,-3,6,6);g0.restore()}else{g0.beginPath();g0.arc(f.x,f.y,f.k==='n'?3:4*q+1,0,TAU);g0.fill()}}g0.globalAlpha=1;fx=fx.filter(f=>f.t<f.d&&f.y<H+20);
 if(!won||bubble)balloon(dt);plate();
 if(won&&G.st.kind!=='f'&&!demo)starShow();
 if(!won&&!panel&&press===null){let h=null;if(hintOn){if(hintT<T-.3){hintOn=good();hintT=T}h=hintOn}else if(!demo&&wantHand()){if(hintT<T-.5||!hand){hand=good();hintT=T}h=hand}else hand=null;if(h)finger(h.x,h.y,T)}
 if(keyAt>=0&&!won){const k=keys()[keyAt];if(k){g0.strokeStyle='#2f7fb0';g0.lineWidth=4;box(g0,k.x-k.w/2-4,k.y-k.h/2-4,k.w+8,k.h+8,8);g0.stroke()}}}
let hintT=0;
// the drawn hand shows a move only to somebody who has not made it yet
const wantHand=()=>{const st=G.st;if(M.done[st.id]||G.today)return false;if(st===STREETS[0])return idle>(G.moves?1.6:1.8);if(doneIn(0)<3)return idle>7;if(G.b.length&&sel>=0&&!M.seen.sit&&idle>5){const h=hand||good();return !!h&&h.k==='sit'}return st.kind==='f'&&G.moves<2&&idle>2.5};
function leave(a,dt){const last=G.st.kind==='l';if(last){const n=$('next');if(a.go==null)a.go=0;if(!n.hidden)a.go=Math.min(1,a.go+dt*2.5);a.x=a.tx+(Math.min(W-24,parseFloat(n.style.left)+(n.offsetWidth||180)+30)-a.tx)*ease(a.go)}else{a.up=Math.min(1,(a.up||0)+dt*3);a.ty-=58*ease(a.up)}const sp=(last?0:150)*L.s;if(last){if(!still)a.y=a.ty-Math.abs(Math.sin(T*6))*16*L.s;return}if(G.st.kind==='s'||G.st.kind==='p'){a.y=a.ty-(wonT<1.5?Math.abs(Math.sin(T*8+a.ph))*20*L.s:0);if(wonT>1.5){a.fade=(a.fade||1)-dt*3;a.h=Math.max(1,a.h-dt*120);if(a.h<=2)a.gone=1}return}/* off it goes, along the street */a.walk=(a.walk||0)+sp*dt;a.x=a.tx+a.walk;a.y=a.ty-(still?0:Math.abs(Math.sin(T*9+a.ph))*7*L.s);if(a.x>W+60)a.gone=1}
function starShow(){const t=clamp((wonT-.5)*2.2);if(t<=0)return;const s=(L.wide?78:60)*L.s*(t<1?1.3-Math.cos(t*Math.PI)*.0-.3*t:1),x=parseFloat($('next').style.left)-s*.5-4,y=parseFloat($('next').style.top)+28;if($('next').hidden)return;if(!hinted){g0.globalAlpha=t;thing('STAR',Math.max(36,x),y-2,s,Math.sin(T*2.5)*.12);g0.globalAlpha=1}}
function parade(t){const list=SURPRISES.map(artWord),s=L.s*(L.wide?92:74);list.forEach((w,k)=>{const span=W+list.length*s*.95,X=((t*80*L.s-k*s*.95)%span+span)%span-s;if(t*80*L.s<k*s*.95)return;thing(w,X,L.bench-s*.4-Math.abs(Math.sin(T*7+k))*9,s,Math.sin(T*7+k)*.08)});if(!still&&Math.random()<dt60*7)fx.push({k:'s',x:Math.random()*W,y:-5,vx:(Math.random()-.5)*40,vy:30,t:0,d:4,c:pick(['#e2574a','#f7c94b','#3aa59b','#f6b6c4','#fff'])});for(const f of fx)if(f.k==='s')f.vy=Math.min(f.vy,110)}
let dt60=1/60;

const rootOf=()=>{const r=cv.getRootNode();return r.activeElement===undefined?document:r};
/* ---------- buttons and pages */
const SPK='<svg viewBox="0 0 28 28" fill="none" stroke="#35201a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path fill="#ffd257" d="M4 10.500h5l6-5v17l-6-5H4z"/>',STARSVG='<svg viewBox="0 0 20 20"><path fill="#f0a020" stroke="#35201a" stroke-width="1.600" stroke-linejoin="round" d="M10 1.500l2.600 5.700 6.100.700-4.600 4.200 1.300 6.100L10 15.100l-5.400 3.100 1.300-6.100L1.300 7.900l6.100-.700z"/></svg>',ARROW=d=>`<svg viewBox="0 0 28 28" fill="none" stroke="#35201a" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"><path d="${d<0?'M17 5l-9 9 9 9':'M11 5l9 9-9 9'}"/></svg>`,CROSS='<svg viewBox="0 0 28 28" fill="none" stroke="#35201a" stroke-width="3.600" stroke-linecap="round"><path d="M7 7l14 14M21 7L7 21"/></svg>';
const at=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px'};
function ui(){if(!L)return;const s=$('snd');s.innerHTML=SPK+(M.mute?'<path d="M19 10l6 8M25 10l-6 8"/></svg>':'<path d="M18.500 10a5.500 5.500 0 0 1 0 8M21.500 7a9.500 9.500 0 0 1 0 14"/></svg>');s.setAttribute('aria-label',M.mute?'Sound is off':'Sound is on');at($('map'),8,top0+4);at($('book'),60,top0+4);at(s,W-54,top0+4);
 const y=L.keys-46,x0=(W-L.bw)/2+8;at($('undo'),Math.max(8,x0),y);at($('hint'),Math.min(W-54,W-x0-46),y);const show=demo||panel;s.hidden=demo;$('undo').hidden=won||!G.log.length||demo;$('hint').hidden=won||demo;const first=!M.fin&&!Object.keys(M.done).length;$('map').hidden=demo||first;$('book').hidden=demo||first;const b=$('book').lastElementChild;b.hidden=!newWords;b.textContent=newWords>99?'99':newWords;
 const n=$('next'),on=won&&wonT>(G.st.kind==='f'?7:G.st.kind==='s'||G.st.kind==='p'?2.6:1.5)&&!demo;if(on&&n.hidden||on){n.firstElementChild.textContent=G.st.kind==='f'?'Look around':G.today||!onward()?'Streets':'Next street'}n.hidden=!on;n.style.top=Math.round(L.keys-50)+'px';n.style.left=Math.round(W/2-(n.offsetWidth||170)/2+(hinted||G.st.kind==='f'?0:30*L.s))+'px'}
const words=(t,h,w,tone=0)=>{/* a line in our own letters */const K=Math.min(1,devicePixelRatio>1?2:1)*1,c=canvas(w*2,h*2),g=c.getContext('2d');let tot=0;for(const ch of t)tot+=ch===' '?36:(GLYPH[ch]||{w:50}).w+8;const k=Math.min(h*2*.76/100,(w*2-12)/tot);let x=w-tot*k/2;for(const ch of t){if(ch===' '){x+=36*k;continue}const q=GLYPH[ch];if(!q)continue;paintGlyph(g,ch,x+q.w*k/2,h-50*k,100*k,tone);x+=(q.w+8)*k}return c};
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e},btn=(cls,html,f,name)=>{const b=el('button',cls,html);if(name)b.setAttribute('aria-label',name);b.onclick=()=>{wake();f()};return b};
function openPanel(p,again){if(demo)return;const c=$('card'),was=panel,mark=c.contains(rootOf().activeElement)?rootOf().activeElement.getAttribute('aria-label'):'';panel=p;c.textContent='';if(!again)SND.page();$('sheet').classList.add('on');if(!again&&!was)from=rootOf().activeElement;for(const q of behind)$(q).inert=true;const cw=Math.min(W-16,460),free=H-top0-low0-12,ch=Math.min(free,p.startsWith('map')?470:560);c.style.width=cw+'px';c.style.height=ch+'px';at(c,(W-cw)/2,top0+6+(free-ch)/2);p.startsWith('map')?mapPage(c,+p.slice(3),cw-32,ch):bookPage(c,+p.slice(4),cw-32,ch);c.setAttribute('aria-label',p.startsWith('map')?'Streets':'The book of wrong signs');/* the keys stay on the page */((mark&&[...c.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===mark))||[...c.querySelectorAll('button')].pop())?.focus({preventScroll:true});ui()}
const behind=['town','map','book','snd','undo','hint','next'];let from=null;
function shut(){if(!panel)return;panel='';for(const q of behind)$(q).inert=false;$('sheet').classList.remove('on');SND.page();idle=0;ui();if(from&&from.focus&&!from.hidden)from.focus({preventScroll:true});from=null}
const turn=d=>{const k=panel.slice(0,3)==='map'?'map':'book',n=+panel.slice(k.length);if(k==='map'){const max=M.fin?10:9,v=(n+d+max)%max;openPanel('map'+v)}else{const v=(n+d+bookPages)%bookPages;openPanel('book'+v)}};
function head(c,t,w){const h=el('div','hd');h.append(btn('ic',ARROW(-1),()=>turn(-1),'Page before'));h.append(words(t,44,w-108-16,2));h.append(btn('ic',ARROW(1),()=>turn(1),'Next page'));c.append(h)}
function mapPage(c,q,w,ch){head(c,PLACES[q].n,w);const s=SETS[q],open=openPlace(q),low=ch<430,go=s=>{shut();enter(s)};
 const cell=(st,lab)=>{const ok=openStreet(st),b=btn('st'+(M.done[st.id]?' ok':'')+(G.st===st&&!G.today?' now':''),'',()=>go(st),nameOf(st));b.disabled=!ok;const sur=(st.kind==='s'||st.kind==='p')&&M.done[st.id];if(sur){const k=canvas(68,68);paintGoods(k.getContext('2d'),artWord(st.left),34,34,62);b.append(k)}else b.append(st.kind==='l'&&M.done[st.id]?st.left:lab);if(M.done[st.id]===2)b.insertAdjacentHTML('beforeend',STARSVG);return b};
 const grow=el('div','grow');c.append(grow);if(q<9){const g=el('div','grid');s.main.forEach((st,i)=>g.append(cell(st,st.kind==='l'?'?':i+1)));grow.append(g);if(!open){grow.append(el('div','lab','<b>'+(NEED-doneIn(q-1))+' more</b> in the quarter before, and the gate opens.'))}else{if(!low)grow.append(el('div','lab','<b>Round the corner</b>'+(doneIn(q)<3?'opens after 3':'')));const k=el('div','grid');s.side.forEach((st,i)=>k.append(cell(st,'ABCDEFGH'[i])));grow.append(k)}
  // the letters that came along
  const r=el('div','row'),L9=LETTERS.map(s=>M.done[s.id]?s.left:'');const k=canvas(w*2,(low?34:42)*2),g2=k.getContext('2d'),h=k.height*.72;L9.forEach((u,i)=>{const x=k.width*(i+.5)/9;if(u)paintGlyph(g2,u,x,k.height*.1,h,0);else{g2.fillStyle='rgba(90,60,40,.22)';box(g2,x-h*.3,k.height*.14,h*.6,h*.9,8);g2.fill()}});k.style.cssText=`width:${w}px;height:${k.height/2}px`;r.append(k);grow.append(r);
  if(letters().length===9){const b=btn('wide',M.fin?'The shop with its own name':'An empty shop. Nine letters.',()=>go(LAST));b.style.background='#ffe08a';b.style.flex='none';grow.append(b)}}
 else{const g=el('div','grid');s.side.forEach((st,i)=>g.append(cell(st,i+1)));grow.append(g);grow.append(el('div','lab','Here the signs face the wrong way, and so does the street.'))}
 const r=el('div','row'),t=today(),d=M.day===t.k,b=btn('wide',"Today's street"+(d?' ✓':''),()=>{shut();enter(t.s,{today:t.k})});b.disabled=doneIn(0)<3;r.append(b,btn('ic',CROSS,shut,'Close'));c.append(r)}
let bookPages=1;
function bookPage(c,p,w,ch){newWords=0;if(M.nw)save();const list=M.book.slice().sort(),per=Math.max(3,Math.floor((ch-142)/(W<380?64:58))),n=Math.ceil(list.length/per);bookPages=n+1;p=Math.min(p,n);panel='book'+p;head(c,'WRONG SIGNS',w);const grow=el('div','grow');c.append(grow);const tot=Object.keys(SAY).length;
 if(p===0){c.querySelector('.hd canvas').replaceWith(words('WRONG SIGNS',44,w-124,2));grow.append(el('div','lab',`<span><b>${list.length} of ${tot}</b> wrong signs with something to say. Spell a new one, and it goes in here.</span>`));const g=el('div','pots');POTS.forEach((q,i)=>{const ok=list.length>=q.at,b=btn('st'+(M.paint===i?' ok now':''),'',()=>{M.paint=i;sprites.clear();SND.bell(i);save();openPanel('book0',1)},q.n);b.disabled=!ok;const k=canvas(80,80);POT=i;paintGlyph(k.getContext('2d'),'A',40,8,62,0);POT=-1;if(!ok)k.style.filter='grayscale(1) opacity(.45)';b.append(k);b.append(el('small','',ok?q.n+'<br>&nbsp;':q.at+'<br>words'));b.style.height='74px';g.append(b)});grow.append(g);const s=el('div','lab',`<span><b>${Object.keys(M.done).length} of ${STREETS.length}</b> streets put right, <b>${Object.values(M.done).filter(v=>v===2).length}</b> without a hint.</span>`);grow.append(s)}
 else{const part=list.slice((p-1)*per,p*per);c.querySelector('.hd canvas').replaceWith(words(part[0][0]===part[part.length-1][0]?part[0][0]:part[0][0]+' TO '+part[part.length-1][0],44,w-124,2));part.forEach(x=>{const r=el('div','say');r.append(words(x,26,96,0));const t=el('span');t.textContent=SAY[x];r.append(t);grow.append(r)})}
 const r=el('div','row'),b=el('div','lab');b.style.flex='1';b.textContent=p?p+' of '+n:'';r.append(b,btn('ic',CROSS,shut,'Close'));c.append(r)}
const setMute=v=>{M.mute=!!v;if(M.mute){if(AC)AC.suspend().catch(()=>{})}else{wake();SND.bell(1)}ui();save()};
for(const [id,f] of [['map',()=>openPanel('map'+(G.st.kind==='f'?8:G.st.place))],['book',()=>openPanel('book0')],['undo',takeBack],['hint',hintNow],['next',goOn]])$(id).onclick=()=>{wake();idle=0;f()};$('snd').onclick=()=>setMute(!M.mute);
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))shut()});

/* ---------- fingers, mouse and keys */
// a touch is answered at once, and counts when it is lifted. One that turns into a swipe up or down was never ours
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;wake();try{cv.setPointerCapture(e.pointerId)}catch{}keyAt=-1;const h=near(e.clientX,e.clientY);press={id:e.pointerId,x:e.clientX,y:e.clientY,h,t:performance.now()};if(!won&&(h.k==='sign'||h.k==='bench')){const p=h.k==='bench'?G.b[h.n]:sel<0?G.s[h.i][h.q]:null;if(p){const a=act.get(p.id);if(a)a.sq=.9}SND.press()}});
cv.addEventListener('pointermove',e=>{if(!press||e.pointerId!==press.id)return;const dx=Math.abs(e.clientX-press.x),dy=Math.abs(e.clientY-press.y);if(dy>8&&dy>dx&&performance.now()-press.t<250||dx>26||dy>26)press=null});
cv.addEventListener('pointerup',e=>{const p=press;press=null;if(!p||e.pointerId!==p.id)return;touch(p.h)});
for(const k of ['pointercancel','lostpointercapture'])cv.addEventListener(k,()=>{press=null});
// a slide sideways turns the page
let slide=null;$('card').addEventListener('pointerdown',e=>{slide={x:e.clientX,y:e.clientY}});$('card').addEventListener('pointerup',e=>{const s=slide;slide=null;if(s&&Math.abs(e.clientX-s.x)>60&&Math.abs(e.clientX-s.x)>Math.abs(e.clientY-s.y)*1.5)turn(e.clientX<s.x?1:-1)});$('card').addEventListener('pointercancel',()=>{slide=null});
const keys=()=>{const o=[];onPavement().forEach((b,n)=>o.push({x:b.x,y:b.y,w:b.w+8,h:b.h+8,t:{k:'bench',n}}));shops.forEach((_,i)=>{const b=onBoard(i,sel>=0),s=L.shops[i].sign;if(sel>=0)b.edge.forEach((x,q)=>o.push({x,y:s.y+s.h/2,w:14,h:s.h*.7,t:{k:'sign',i,q}}));else b.at.forEach((a,q)=>o.push({x:a.x,y:a.y,w:a.w,h:a.h,t:{k:'sign',i,q}}))});return o};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||demo)return;const k=e.key;if(k==='m'||k==='M'){setMute(!M.mute);return}if(panel){if(k==='Escape')shut();else if(k==='ArrowLeft')turn(-1);else if(k==='ArrowRight')turn(1);return}if(e.target!==cv&&e.target!==document.body)return;
 if(won){if((k==='Enter'||k===' ')&&!$('next').hidden){e.preventDefault();goOn()}return}if(k==='u'||k==='U'||k==='Backspace'){takeBack()}else if(k==='h'||k==='H')hintNow();else if(k.startsWith('Arrow')){e.preventDefault();wake();const a=keys();const tell=()=>{const t=a[keyAt].t;$('live').textContent=t.k==='bench'?G.b[t.n].u+' on the pavement':sel<0?G.s[t.i][t.q].u+' in '+wordOf(G.s[t.i])+', sign '+(t.i+1):'a gap in '+wordOf(G.s[t.i])+(t.q?', after '+G.s[t.i][t.q-1].u:', at the start')};if(keyAt<0||!a[keyAt]){keyAt=0;if(a[0])tell();return}const c=a[keyAt],[dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];let b=-1,bd=1e9;a.forEach((o,i)=>{const X=o.x-c.x,Y=o.y-c.y,f=X*dx+Y*dy;if(f<4)return;const d=f+Math.abs(X*dy+Y*dx)*2.4;if(d<bd){bd=d;b=i}});if(b>=0)keyAt=b;tell()}
 else if((k==='Enter'||k===' ')&&keyAt>=0){e.preventDefault();const o=keys()[keyAt];if(o){const was=sel;touch(o.t);if(was!==sel)keyAt=Math.min(keyAt,keys().length-1)}}});
window.addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()});

/* ---------- the loop */
let raf=0,then=0,slow=0;
function frame(now){raf=requestAnimationFrame(frame);const real=(now-then)/1000;then=now;const dt=Math.min(.05,Math.max(0,real));dt60=dt;T+=dt;if(!G)return;if(!panel)idle+=dt;
 if(won){const was=wonT;wonT+=dt;if(Math.floor(was*5)!==Math.floor(wonT*5))ui()}
 else if(!panel&&!bubble&&sel<0){chatT-=dt;if(chatT<0){chatT=6+Math.random()*4;const w=shops.filter(s=>!s.on);if(w.length&&G.st.kind!=='f'&&!hintOn){const s=w[lastN++%w.length];talk(s.i)}}}
 organ();draw(dt);if(!demo&&real<.2&&real>.034){if(++slow>90&&quality>1.25){quality=quality>1.6?1.5:1.2;slow=0;rebuild()}}else slow=Math.max(0,slow-2)}
const run=()=>{if(raf)return;then=performance.now();raf=requestAnimationFrame(frame)};
const pause=()=>{if(paused)return;paused=true;save();press=null;cancelAnimationFrame(raf);raf=0;if(AC)AC.suspend().catch(()=>{})};
const resume=()=>{if(!paused)return;paused=false;run();if(AC&&!M.mute)AC.resume().catch(()=>{})};
window.addEventListener('resize',size);window.addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('blur',()=>{press=null});
const told=()=>{const n=Object.keys(M.done).length;return `${nameOf(G.st)}: the signs say ${G.s.map(wordOf).filter(Boolean).join(', ')}${won?', and all of them are right':''}. ${n} of ${STREETS.length} streets put right, ${M.book.length} wrong signs in the book${M.fin?', and the letters have found a shop of their own':''}.`};
// where they left off, or the next street that isn't done
const home=()=>{const c=M.cur;if(c){const st=c.id==='last'?(letters().length===9?LAST:null):byId.get(c.id);const t=c.t&&c.t===today().k?c.t:'';if(st&&(c.t||openStreet(st))){enter(st,{today:t});return}}enter(letters().length===9&&!M.fin?LAST:nextAny(M.at)||STREETS[0])};
// the street plays itself until somebody touches it. Nothing of it is kept
let kept=null,showT=0,showN=0;const SHOWN=[0,3,5,8,12,16,24,30].filter(i=>STREETS[i]);
const showStart=()=>{if(demo)return;kept=M;M=fresh();demo=true;showN=0;panel='';$('sheet').classList.remove('on');for(const q of behind)$(q).inert=false;from=null;enter(STREETS[0]);showT=1};
const showStep=dt=>{if(!demo)return;if(won){if(wonT>4.2){showN++;enter(STREETS[SHOWN[showN%SHOWN.length]]);showT=1}return}showT-=dt;if(showT>0)return;showT=1.05;const h=good();if(h)touch(near(h.x,h.y))};
const showEnd=()=>{if(!demo)return;demo=false;M=kept;kept=null;home()};
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');still=motion.matches;motion.addEventListener?.('change',()=>{still=motion.matches});
load();newWords=M.nw;{const p=getComputedStyle($('probe'));W=Page.innerWidth;H=Page.innerHeight;top0=parseFloat(p.paddingTop)||0;low0=(parseFloat(p.paddingBottom)||0)+12}home();run();


/* own.js */
// The Florist Sells Pants: what the feed needs to know (see shared/page.js). Only taps, so a flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!M.mute),
 muted:()=>!!(kept||M).mute,
 still:()=>true,
 rest:()=>panel?48:0,
 tell:told,
 show:{start:showStart,step:()=>showStep(.05),end:showEnd}
});

})();
