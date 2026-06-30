import { render, screen } from '@testing-library/react';
import { MessageAnimated } from './message-animated';
import { Message } from '@/lib/ai';

describe('MessageAnimated', () => {
  it('renders user message correctly', () => {
    const message: Message = { id: '1', role: 'user', content: 'Hello from user' };
    const { container } = render(<MessageAnimated message={message} />);

    // Test the align property mapping by checking data-align attribute on the outer Message component
    const messageEl = container.querySelector('[data-slot="message"]');
    expect(messageEl).toHaveAttribute('data-align', 'end');

    // Check avatar
    expect(screen.getByText('U')).toBeInTheDocument();

    // Check message content
    expect(screen.getByText('Hello from user')).toBeInTheDocument();

    // Verify Bubble variant prop via data-variant
    const bubbleEl = container.querySelector('[data-slot="bubble"]');
    expect(bubbleEl).toHaveAttribute('data-variant', 'default');
  });

  it('renders assistant message correctly', () => {
    const message: Message = { id: '2', role: 'assistant', content: 'Hello from AI' };
    const { container } = render(<MessageAnimated message={message} />);

    // Test the align property mapping
    const messageEl = container.querySelector('[data-slot="message"]');
    expect(messageEl).toHaveAttribute('data-align', 'start');

    // Check avatar and header
    expect(screen.getByText('AI')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();

    // Check message content
    expect(screen.getByText('Hello from AI')).toBeInTheDocument();

    // Verify Bubble variant prop via data-variant
    const bubbleEl = container.querySelector('[data-slot="bubble"]');
    expect(bubbleEl).toHaveAttribute('data-variant', 'muted');
  });

  it('adds scrollAnchor data attribute when true', () => {
    const message: Message = { id: '3', role: 'user', content: 'Test scroll' };
    const { container } = render(<MessageAnimated message={message} scrollAnchor={true} />);

    const messageEl = container.querySelector('[data-slot="message"]');
    expect(messageEl).toHaveAttribute('data-scroll-anchor', 'true');
  });

  it('omits scrollAnchor data attribute when false or undefined', () => {
    const message: Message = { id: '4', role: 'user', content: 'Test no scroll' };
    const { container } = render(<MessageAnimated message={message} scrollAnchor={false} />);

    const messageEl = container.querySelector('[data-slot="message"]');
    expect(messageEl).not.toHaveAttribute('data-scroll-anchor');
  });
});
