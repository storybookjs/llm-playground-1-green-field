import React, { useState } from 'react';
import Anthropic from '@anthropic-ai/sdk';

export interface ChatBoxProps {
  anthropicKey: string;
  maxCharacters: number;
}

export const ChatBox = ({
  anthropicKey,
  maxCharacters,
}: ChatBoxProps) => {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError('');
    setResponse('');

    try {
      const anthropic = new Anthropic({
        apiKey: anthropicKey,
        dangerouslyAllowBrowser: true,
      });

      const result = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1000,
        messages: [{ role: 'user', content: message }],
      });

      const content = result.content[0];
      if (content.type === 'text') {
        setResponse(content.text);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= maxCharacters) {
      setMessage(value);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <textarea
            value={message}
            onChange={handleInputChange}
            placeholder="Enter your message to Claude..."
            style={{
              width: '100%',
              minHeight: '100px',
              padding: '10px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              resize: 'vertical',
            }}
          />
          <div style={{ fontSize: '12px', color: '#666', textAlign: 'right' }}>
            {message.length}/{maxCharacters}
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || !message.trim()}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading || !message.trim() ? 0.6 : 1,
          }}
        >
          {loading ? 'Sending...' : 'Send to Claude'}
        </button>
      </form>

      {error && (
        <div style={{
          marginTop: '20px',
          padding: '10px',
          backgroundColor: '#f8d7da',
          color: '#721c24',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
        }}>
          Error: {error}
        </div>
      )}

      {response && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          border: '1px solid #dee2e6',
          borderRadius: '4px',
        }}>
          <h4 style={{ marginTop: 0, marginBottom: '10px' }}>Claude's Response:</h4>
          <div style={{ whiteSpace: 'pre-wrap' }}>{response}</div>
        </div>
      )}
    </div>
  );
};