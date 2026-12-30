import {transform} from 'lightningcss';

const isProduction = process.env.ELEVENTY_ENV === 'production';

// Concatenate, layer and minify every stylesheet into a single content-hashed
// file via Eleventy's built-in bundle plugin. `{% css %}` blocks in the
// templates feed this bundle; `getBundleFileUrl` emits the final URL.
export const cssBundle = eleventyConfig => {
  eleventyConfig.addBundle('css', {
    toFileDirectory: 'assets/css',
    outputFileExtension: 'css',
    transforms: [
      function (content) {
        if (!isProduction) return content;

        const {code} = transform({
          filename: 'site.css',
          code: Buffer.from(content),
          // No targets: keep native nesting, @layer, light-dark() and
          // color-mix() intact and only minify the output.
          minify: true
        });

        return code.toString();
      }
    ]
  });
};
