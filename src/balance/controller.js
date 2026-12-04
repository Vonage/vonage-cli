import { getBalance } from './model.js';
import { BalanceView } from './view.js';

export const balanceController = async (argv) => {
  console.info('Check your account balance');
  return new BalanceView(await getBalance(argv.SDK));
};
