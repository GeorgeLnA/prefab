// Where the subject sits in pictures whose house is off-centre, as a CSS object-position.
// Card frames are 3:2; without this the crop would cut the gable or an end wall.
// Anything not listed is centred.
const FOCAL: Record<string, string> = {
  // House renders
  '/SKANDY/SKANDY 96_1_4K Large.jpeg': '38% 50%',
  '/SKANDY/SKANDY 100_1Final 2k Large.jpeg': '42% 50%',
  '/SKANDY/SKANDY 120_ 1. 4K Large.jpeg': '34% 50%',
  '/SKANDY/SKANDY 130 1_2K Large.jpeg': '36% 50%',
  '/L-55_new.-1.jpg': '44% 55%',
  '/126.jpg': '46% 55%',
  '/S-18-1.jpg': '56% 55%',
  '/NORDY/NORDY 35_1.2F 4K.jpg': '46% 50%',
  '/NORDY/NORDY 65_1F.jpg': '42% 50%',
  '/NORDY/nordy 80 F1.jpg': '36% 50%',
  '/NORDY/NORDY 130_2F 2K Large.jpeg': '44% 50%',
  '/MODERN/1 2K Large.jpeg': '42% 50%',
  '/nordy-42-3d-1.jpg': '38% 50%',
  '/IMG_0015.jpg': '54% 58%',
  '/2p.jpg': '50% 60%',
  // Photographs taken upright: keep the building, lose foreground
  '/gallery/SK_ND 13 Large.jpeg': '50% 38%',
  '/NORDY/real 35 1.jpeg': '50% 38%',
  '/gallery/SK_ND 14 Large.jpeg': '50% 58%',
  '/NORDY/ral 35 2.jpeg': '50% 58%',
  '/gallery/SK_ND 5 Large.jpeg': '50% 62%',
  '/gallery/pdfs/thumbs/124 Large.jpeg': '50% 34%',
  '/gallery/pdfs/thumbs/106 Large.jpeg': '56% 44%',
};

export const focalFor = (src: string | undefined): string | undefined => (src ? FOCAL[src] : undefined);
