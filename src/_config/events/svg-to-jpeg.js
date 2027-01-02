import {existsSync, promises as fs} from 'node:fs';
import path from 'node:path';
import Image from '@11ty/eleventy-img';

// SVGs are rendered into the build output by src/og-images.njk. During dev
// serve they are converted to JPEG and written back into src/assets so the
// images can be committed and served by production builds without conversion.
const OG_IMAGES_OUTPUT_DIR = '_site/assets/og-images';
const OG_IMAGES_SRC_DIR = 'src/assets/og-images';

export const svgToJpeg = async () => {
  if (!existsSync(OG_IMAGES_OUTPUT_DIR)) {
    console.log('⚠ No OG images dir found');
    return;
  }

  const files = (await fs.readdir(OG_IMAGES_OUTPUT_DIR)).filter(file => file.endsWith('.svg'));
  if (files.length === 0) {
    console.log('⚠ No OG images found');
    return;
  }

  await fs.mkdir(OG_IMAGES_SRC_DIR, {recursive: true});

  for (const filename of files) {
    const outputFilename = filename.slice(0, -'.svg'.length);
    const jpegPath = path.join(OG_IMAGES_SRC_DIR, `${outputFilename}.jpeg`);

    if (existsSync(jpegPath)) continue;

    await Image(path.join(OG_IMAGES_OUTPUT_DIR, filename), {
      formats: ['jpeg'],
      outputDir: OG_IMAGES_SRC_DIR,
      filenameFormat: (id, src, width, format) => `${outputFilename}.${format}`,
      jpegOptions: {quality: 90}
    });
  }
};
