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

## Mocking imports in Storybook

To mock imports in Storybook, use Storybook's mocking features. ALWAYS mock external dependencies to ensure stories render consistently.

1. **Register in the mock in Storybook's preview file**:
To mock dependendencies, you MUST register a module mock in `.storybook/preview.ts` (or equivalent):

```js
import { sb } from 'storybook/test';

// Full mock (replaces with empty fn functions)
sb.mock(import('some-library'));
```

2. **Specify mock values in stories**:
You can override the behaviour of the mocks per-story using `beforeEach` and the `mocked()` type function:

```js
import { expect, mocked, fn } from 'storybook/test';
import { library } from 'some-library';

const meta = {
  component: AuthButton,
  beforeEach: async () => {
    mocked(library).mockResolvedValue({  user: 'data' });
  },
};

export const LoggedIn: Story = {
  play: async ({ canvas }) => {
    await expect(library).toHaveBeenCalled();
  },
};
```

Before doing this ensure you have mocked the import in the preview file.

## Key Requirements

- **Node.js 20+**, **TypeScript 4.9+**, **Vite 5+**
- React Native uses `.rnstorybook` directory
- `afterEach` hook is now stable (was `experimental_afterEach`)

