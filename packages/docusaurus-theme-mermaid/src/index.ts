/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type {Plugin} from '@docusaurus/types';

// d3@7.9.2 added `"sideEffects": false` to its package.json. Because mermaid
// only imports `{select}` (and other non-transition symbols) from `'d3'`,
// Webpack and Rspack drop `export * from 'd3-transition'`, leaving
// `Selection.prototype.transition` undefined at runtime
// (`tooltipElem.transition is not a function`). Matching `dist/` and `src/`
// covers all package managers while excluding nested `node_modules`.
const D3_BARREL_SIDE_EFFECTS_TEST =
  /[\\/]node_modules[\\/]d3[\\/](?:dist|src)[\\/]/;

export default function themeMermaid(): Plugin<void> {
  return {
    name: 'docusaurus-theme-mermaid',

    getThemePath() {
      return '../lib/theme';
    },
    getTypeScriptThemePath() {
      return '../src/theme';
    },

    configureWebpack(_config, isServer) {
      if (isServer) {
        return {};
      }
      return {
        module: {
          rules: [
            {
              test: D3_BARREL_SIDE_EFFECTS_TEST,
              sideEffects: true,
            },
          ],
        },
      };
    },
  };
}

export {validateThemeConfig} from './validateThemeConfig';
