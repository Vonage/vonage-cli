import { inputFromTTY } from './input.js';

export const readInteractiveKey = () => inputFromTTY({
  echo: false,
  onKeyPress: (key, str) => ({ key, str }),
});

export const moveSelection = (index, count, direction) => {
  if (count < 1) return 0;
  return direction === 'up'
    ? index > 0 ? index - 1 : count - 1
    : index < count - 1 ? index + 1 : 0;
};
