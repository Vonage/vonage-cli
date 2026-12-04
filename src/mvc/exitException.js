export class ExitException extends Error {
  constructor(message, exitCode = 1, printUsage = true, view) {
    super(message);
    this.name = 'ExitException';
    this.exitCode = exitCode;
    this.printUsage = printUsage;
    this.view = view;
  }
}
