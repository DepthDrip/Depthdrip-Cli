import ora from 'ora';

export default async function fund(opts: any) {
  const spinner = ora('Preparing fund operation').start();
  spinner.succeed('Fund operation not yet implemented');
  console.log('Options:', opts);
}
