import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/App';

describe('A11Y-01..05: Accessibility, Keyboard Navigation & Low-Bandwidth Mode', () => {
  it('renders skip link, landmarks, live regions, and switches to Tactical Table in 2G mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    const skipLink = screen.getByText(/skip to main command view/i);
    expect(skipLink).toHaveAttribute('href', '#main-command-view');

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // SVG map is shown initially
    expect(
      screen.getByRole('img', { name: /hyderabad musi river emergency supply network map/i }),
    ).toBeInTheDocument();

    // Toggle 2G / Low-Bandwidth mode -> switches to Tactical Table
    const lowBwBtn = screen.getByRole('button', { name: /2G \/ Low-BW/i });
    await user.click(lowBwBtn);

    expect(
      screen.getByText(/Demand Zones & Delivery Progress/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Corridor Risk & Expiry Windows/i),
    ).toBeInTheDocument();
  });

  it('supports multilingual switching to Telugu and Hindi', async () => {
    const user = userEvent.setup();
    render(<App />);

    const langSelect = screen.getByLabelText(/language/i);
    await user.selectOptions(langSelect, 'te');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('లైఫ్‌లైన్ మెష్');

    await user.selectOptions(langSelect, 'hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('लाइफलाइन मेश');
  });
});
