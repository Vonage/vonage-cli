import { getBalance } from './balanceModel.js';
import { BalanceView } from './balanceView.js';

export const balanceController = async (argv) => {
  console.info('Check your account balance');
  return new BalanceView(await getBalance(argv.SDK));
};
