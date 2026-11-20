import fontAwesomePlugin from '@11ty/font-awesome';

export const fontAwesome = eleventyConfig => {
  eleventyConfig.addPlugin(fontAwesomePlugin, {
    transform: 'span[class]',
    shortcode: false,
    defaultAttributes: {
      class: 'icon-svg'
    }
  });
};
