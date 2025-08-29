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

## Mocking external calls in Storybook

To mock external dependencies in Storybook, use Storybook's mocking features.

1. **Ensure components are written with imported dependencies**:

When writing components, ensure dependendencies that need to be mocked are imported (for instance wrap `fetch` in module that can be imported, and thus mocked). DO NOT use global tools such as `fetch` directly.

```diff
- const response = await fetch(
-   `https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/comments`
- );
+ import { wrappedFetch } from '../lib/fetch-wrapper';
+ const response = await wrappedFetch(
+  `https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/comments`
+ );
```

2. **Register in the mock in Storybook's preview file**:
To mock dependendencies, you MUST register a module mock in `.storybook/preview.ts` (or equivalent):

```js
import { sb } from 'storybook/test';

// Full mock (replaces with empty fn functions)
sb.mock(import('../src/lib/fetch-wrapper'));
```

1. **Control in stories**:
You can override the behaviour of the mocks per-story using `beforeEach` and the `mocked()` type function:

```js
import { expect, mocked, fn } from 'storybook/test';
import { wrappedFech } from '../lib/fetch-wrapper';

const meta = {
  component: AuthButton,
  beforeEach: async () => {
    mocked(wrappedFetch).mockResolvedValue({ json: fn().mockResolvedValue({ user: 'data' }) });
  },
};

export const LoggedIn: Story = {
  play: async ({ canvas }) => {
    await expect(wrappedFetch).toHaveBeenCalled();
  },
};
```

## Key Requirements

- **Node.js 20+**, **TypeScript 4.9+**, **Vite 5+**
- React Native uses `.rnstorybook` directory
- `afterEach` hook is now stable (was `experimental_afterEach`)

