import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, mocked, userEvent, within } from 'storybook/test';
import Anthropic from '@anthropic-ai/sdk';

import { ChatBox } from './ChatBox';

const meta = {
  title: 'Components/ChatBox',
  component: ChatBox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    maxCharacters: { control: 'number' },
  },
  args: {
    anthropicKey: 'test-api-key',
    maxCharacters: 500,
  },
} satisfies Meta<typeof ChatBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  beforeEach: async () => {
    const mockAnthropic = mocked(Anthropic);
    mockAnthropic.mockImplementation(() => ({
      messages: {
        create: fn().mockResolvedValue({
          content: [{ type: 'text', text: 'Hello! This is a mocked response from Claude.' }],
        }),
      },
    } as any));
  },
};

export const WithLongResponse: Story = {
  beforeEach: async () => {
    const mockAnthropic = mocked(Anthropic);
    mockAnthropic.mockImplementation(() => ({
      messages: {
        create: fn().mockResolvedValue({
          content: [{ 
            type: 'text', 
            text: 'This is a longer response from Claude that demonstrates how the component handles multi-line text. It includes several sentences and shows how the response area expands to accommodate longer content. The component maintains good readability even with extensive text.' 
          }],
        }),
      },
    } as any));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByPlaceholderText('Enter your message to Claude...');
    const submitButton = canvas.getByRole('button', { name: /send to claude/i });

    await userEvent.type(textarea, 'Tell me a long story about programming');
    await userEvent.click(submitButton);
    
    await expect(canvas.getByText(/This is a longer response/)).toBeInTheDocument();
  },
};

export const ErrorState: Story = {
  beforeEach: async () => {
    const mockAnthropic = mocked(Anthropic);
    mockAnthropic.mockImplementation(() => ({
      messages: {
        create: fn().mockRejectedValue(new Error('API key is invalid')),
      },
    } as any));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByPlaceholderText('Enter your message to Claude...');
    const submitButton = canvas.getByRole('button', { name: /send to claude/i });

    await userEvent.type(textarea, 'This will trigger an error');
    await userEvent.click(submitButton);
    
    await expect(canvas.getByText(/Error: API key is invalid/)).toBeInTheDocument();
  },
};

export const CharacterLimit: Story = {
  args: {
    maxCharacters: 50,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByPlaceholderText('Enter your message to Claude...');
    
    await userEvent.type(textarea, 'This is a very long message that should exceed the character limit and be truncated');
    
    expect(textarea).toHaveValue('This is a very long message that should exceed t');
    await expect(canvas.getByText('50/50')).toBeInTheDocument();
  },
};