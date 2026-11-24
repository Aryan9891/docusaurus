/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {describe, expect, it} from 'vitest';
import themeMermaid from '../index';
import type {Plugin} from '@docusaurus/types';

type ConfigureWebpack = NonNullable<Plugin<void>['configureWebpack']>;
type WebpackConfig = Parameters<ConfigureWebpack>[0];
type WebpackUtils = Parameters<ConfigureWebpack>[2];

describe('themeMermaid', () => {
  const plugin = themeMermaid();
  const emptyConfig = {} as WebpackConfig;
  const dummyUtils = {} as WebpackUtils;

  it('returns empty webpack config on server builds', () => {
    const result = plugin.configureWebpack?.(emptyConfig, true, dummyUtils);
    expect(result).toEqual({});
  });

  it('marks d3 barrel entry with sideEffects: true on client builds', () => {
    const result = plugin.configureWebpack?.(emptyConfig, false, dummyUtils);
    const rules = result?.module?.rules;
    expect(rules).toHaveLength(1);

    const rule = rules![0] as {test?: unknown; sideEffects?: unknown};
    expect(rule.sideEffects).toBe(true);
    expect(rule.test).toBeInstanceOf(RegExp);

    const testRegex = rule.test as RegExp;

    // Matches d3 barrel files across package managers and platforms
    expect(testRegex.test('/app/node_modules/d3/dist/d3.mjs')).toBe(true);
    expect(testRegex.test('/app/node_modules/d3/src/index.js')).toBe(true);
    expect(
      testRegex.test(
        '/app/node_modules/.pnpm/d3@7.9.2/node_modules/d3/dist/d3.mjs',
      ),
    ).toBe(true);
    expect(testRegex.test('C:\\repo\\node_modules\\d3\\dist\\d3.mjs')).toBe(
      true,
    );
    expect(
      testRegex.test(
        'C:\\repo\\node_modules\\.pnpm\\d3@7.9.2\\node_modules\\d3\\dist\\d3.mjs',
      ),
    ).toBe(true);

    // Does not match sibling d3-* packages or nested node_modules inside d3
    expect(
      testRegex.test('/app/node_modules/d3-selection/dist/d3-selection.mjs'),
    ).toBe(false);
    expect(
      testRegex.test('/app/node_modules/d3-transition/dist/d3-transition.mjs'),
    ).toBe(false);
    expect(
      testRegex.test(
        '/app/node_modules/d3/node_modules/d3-selection/dist/d3-selection.mjs',
      ),
    ).toBe(false);
    expect(
      testRegex.test(
        'C:\\repo\\node_modules\\d3-selection\\dist\\d3-selection.mjs',
      ),
    ).toBe(false);
  });
});
