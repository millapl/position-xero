// "R135,000": rand sign and comma thousands, as in the reference page.
// (The en-ZA locale would print "R 135 000" instead.)
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export const formatRand = (amount) => `R${whole.format(amount)}`;

/** Pure arithmetic: `rate` is the close rate in percent. */
export function calculate({ value, leads, rate }) {
  const customers = (leads * rate) / 100; // per month
  const monthly = value * customers;
  return { customers, monthly, annual: monthly * 12 };
}

const FORMAT = {
  // The top of the scale means "this much or more".
  value: (n, input) => formatRand(n) + (n === Number(input.max) ? '+' : ''),
  leads: (n) => String(n),
  rate: (n) => `${n}%`,
};

export function initCalculator(root) {
  const inputs = [...root.querySelectorAll('input[type="range"]')];
  const field = (name) => root.querySelector(`[data-result="${name}"]`);

  // The sliders recalculate live: there is nothing to submit (Enter in a field must not reload).
  root.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault());

  const update = () => {
    const numbers = {};

    for (const input of inputs) {
      const n = Number(input.value);
      numbers[input.name] = n;

      const text = FORMAT[input.name](n, input);
      root.querySelector(`output[for="${input.id}"]`).textContent = text;
      input.setAttribute('aria-valuetext', text);
      // Position of the orange part of the track
      input.style.setProperty('--fill', `${((n - input.min) / (input.max - input.min)) * 100}%`);
    }

    const result = calculate(numbers);
    field('annual').textContent = formatRand(result.annual);
    field('monthly').textContent = formatRand(result.monthly);
    field('customers').textContent = oneDecimal.format(result.customers);
  };

  root.addEventListener('input', update);
  update();
}
