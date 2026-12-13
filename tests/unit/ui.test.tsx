import { describe, expect, test } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button, Chip, Field, OptionCard, SegmentedControl } from '@/components/ui';

const noop = () => {};

describe('ui primitives', () => {
  test('Button loading sets aria-busy and disabled', () => {
    const html = renderToStaticMarkup(<Button loading>Save</Button>);
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toMatch(/\sdisabled(=""|\s|>)/);
  });

  test('Chip exposes aria-pressed', () => {
    expect(renderToStaticMarkup(<Chip label="A" selected onToggle={noop} testId="c" />)).toContain(
      'aria-pressed="true"',
    );
    expect(renderToStaticMarkup(<Chip label="A" selected={false} onToggle={noop} testId="c" />)).toContain(
      'aria-pressed="false"',
    );
  });

  test('SegmentedControl renders radiogroup with one aria-checked="true"', () => {
    const html = renderToStaticMarkup(
      <SegmentedControl
        label="View"
        value="b"
        onChange={noop}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
          { value: 'c', label: 'C' },
        ]}
      />,
    );
    expect(html).toContain('role="radiogroup"');
    expect(html.match(/role="radio"/g)).toHaveLength(3);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
  });

  test('Field links error to the control id', () => {
    const html = renderToStaticMarkup(
      <Field id="x" label="Email" error="Required">
        <input id="x" />
      </Field>,
    );
    expect(html).toContain('for="x"');
    expect(html).toContain('id="x-error"');
    expect(html).toContain('role="alert"');
  });

  test('focus ring on every interactive primitive', () => {
    const parts = [
      renderToStaticMarkup(<Button>Go</Button>),
      renderToStaticMarkup(<Chip label="A" selected={false} onToggle={noop} testId="c" />),
      renderToStaticMarkup(<OptionCard title="T" selected={false} onSelect={noop} testId="o" />),
      renderToStaticMarkup(
        <SegmentedControl label="V" value="a" onChange={noop} options={[{ value: 'a', label: 'A' }]} />,
      ),
    ];
    for (const html of parts) expect(html).toContain('focus-visible:outline-brand');
  });
});
