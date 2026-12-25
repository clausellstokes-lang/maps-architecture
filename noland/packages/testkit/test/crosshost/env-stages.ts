// A test stage table (M0-d-06): one stage that returns `process.env.NODE_ENV` as the bundle reads it, so a bundler recipe
// that defines that name shows in the bundle's bytes. No other stage table of this folder reads it: over them a recipe
// with the extra define writes the same output as the recipe without it.
import type { CrossHostStage } from '@plat/testkit';

export const crosshostStages: readonly CrossHostStage[] = [{ id: 'node-env', run: () => ({ model: String(process.env.NODE_ENV), records: null }) }];
