/**
 * @jest-environment node
 */
import { ESLint } from 'eslint';
import { join } from 'node:path';

// La configuration passe par require : sous Jest, ESLint ne peut pas la charger par un import dynamique.
const eslint = new ESLint({
  cwd: join(__dirname, '..', '..'),
  overrideConfigFile: true,
  overrideConfig: require('../../eslint.config.js'),
});

async function errorsIn(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((message) => message.severity === 2).map((message) => message.ruleId);
}

// La règle d'ESLint garde ce que dit docs/front-architecture.md : ni SQLite, ni React, ni horloge.
describe('src/domain reste pur', () => {
  it.each([
    ["import { useState } from 'react';"],
    ["import { openDatabaseSync } from 'expo-sqlite';"],
    ["import type { Clock } from '@/data/clock';"],
    ["import { today } from '../lib/dates';"],
  ])('refuse %s', async (code) => {
    await expect(errorsIn('src/domain/sample.ts', `${code}\nexport {};\n`)).resolves.toContain('no-restricted-imports');
  });

  it.each([['export const now = new Date();'], ['export const now = Date.now();']])('refuse de lire l’horloge : %s', async (code) => {
    await expect(errorsIn('src/domain/sample.ts', code)).resolves.toContain('no-restricted-syntax');
  });

  it('accepte ses propres fichiers et une date calculée', async () => {
    const code = "import { addDays } from './dates';\nexport const day = new Date(Date.UTC(2026, 0, 1)) && addDays('2026-01-01', 1);\n";
    await expect(errorsIn('src/domain/sample.ts', code)).resolves.toEqual([]);
  });

  it('ne touche pas au reste de src', async () => {
    const code = "import type { Clock } from '@/data/clock';\nexport const now: Clock = () => new Date();\n";
    await expect(errorsIn('src/lib/sample.ts', code)).resolves.toEqual([]);
  });
});
