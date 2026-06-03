import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  {
    ignores: ['dist', 'build', 'coverage', 'node_modules'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'server/**/*.ts', 'tests/**/*.ts'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  // Constitution Principle II (Dependency Rule): domain & application MUST NOT
  // import React, network, or external libraries. Enforced statically here.
  {
    files: ['src/domain/**/*.ts', 'src/application/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'domain/application must not depend on React.' },
            { name: 'react-dom', message: 'domain/application must not depend on React.' },
            { name: 'zod', message: 'Zod validation belongs in infrastructure/ui, not the core.' },
            { name: 'zustand', message: 'domain/application must not depend on UI state libs.' },
            {
              name: '@tanstack/react-query',
              message: 'domain/application must not depend on data-fetching libs.',
            },
            { name: 'express', message: 'domain/application must not depend on the server.' },
          ],
          patterns: [
            {
              group: ['@infrastructure/*', '@ui/*'],
              message: 'Dependency Rule: inner layers must not import outer layers.',
            },
          ],
        },
      ],
    },
  },
  // The domain is the innermost layer: it must not even import the application layer.
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@application/*', '@infrastructure/*', '@ui/*'],
              message: 'The domain layer must not import any other layer.',
            },
          ],
        },
      ],
    },
  },
);
