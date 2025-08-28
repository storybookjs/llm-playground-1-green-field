# Storybook 9 Essential Changes for Story Writing

## Package Consolidation

### Meta and StoryObj imports

Update story imports to use the framework package:

```diff
- import { Meta, StoryObj } from '@storybook/react';
+ import { Meta, StoryObj } from '@storybook/react-vite';
```

### Test utility imports

Update test imports to use `storybook/test` instead of `@storybook/test`

```diff
- import { fn } from '@storybook/test';
+ import { fn } from 'storybook/test';
```

## Global State Changes

The `globals` annotation has be renamed to `initialGlobals`:

```diff
// .storybook/preview.js
export default {
- globals: { theme: 'light' }
+ initialGlobals: { theme: 'light' }
};
```

## Autodocs Configuration

Instead of `parameters.docs.autodocs` in main.js, use tags:

```js
// .storybook/preview.js or in individual stories
export default {
  tags: ['autodocs'], // generates autodocs for all stories
};
```

## Mocking System

### Automocking (Recommended)

1. **Register in the mock in Storybook's preview file**:
Unlike traditional mocking tools you MUST register the mock in `.storybook/preview.ts` (or equivalent):

```js
import { sb } from 'storybook/test';

// Spy-only (preserves original, adds monitoring)
sb.mock(import('../lib/session.ts'), { spy: true });

// Full mock (replaces with empty functions)
sb.mock(import('uuid'));
```

By default the mock will create a simple mocked version of the API using `fn()` from `storybook/test`.

2. **Control in stories**:
You can override the behaviour of the mocks per-story using `beforeEach` and the `mocked()` type function:

```js
import { expect, mocked } from 'storybook/test';
import { getUserFromSession } from '../lib/session';

const meta = {
  component: AuthButton,
  beforeEach: async () => {
    mocked(getUserFromSession).mockReturnValue({ name: 'Jane' });
  },
};

export const LoggedIn: Story = {
  play: async ({ canvas }) => {
    await expect(getUserFromSession).toHaveBeenCalled();
  },
};
```

## Key Requirements

- **Node.js 20+**, **TypeScript 4.9+**, **Vite 5+**
- React Native uses `.rnstorybook` directory
- `afterEach` hook is now stable (was `experimental_afterEach`)

