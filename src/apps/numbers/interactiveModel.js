import { listNumbers as listOwnedNumbers } from '../../numbers/model.js';
import {
  linkNumber,
  listNumbers as listApplicationNumbers,
  unlinkNumber,
} from './model.js';

export const loadOwnedNumbers = (argv) => listOwnedNumbers({
  ...argv,
  pattern: undefined,
  searchPattern: undefined,
  limit: undefined,
});

export const loadLinkedNumbers = (argv) => listApplicationNumbers(argv);

export const linkSelectedNumber = (argv, number) => linkNumber({
  ...argv,
  interactive: false,
  msisdn: number.msisdn,
});

export const unlinkSelectedNumber = (argv, number) => unlinkNumber({
  ...argv,
  interactive: false,
  msisdn: number.msisdn,
});
