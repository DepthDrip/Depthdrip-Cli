import ora from 'ora';
import { parseManifest } from '../parsers/npm';
import { buildTree, renderTree } from '../utils/tree';
import { toTable } from '../utils/format';

export default async function simulate(opts: any) {
  const spinner = ora('Parsing manifest').start();
  try {
    const file = opts.file || './package.json';
    const manifest = await parseManifest(file);
    spinner.succeed('Parsed manifest');

    const depth = Number(opts.depth ?? 5);
    const amount = Number(opts.amount ?? 0);
    const tree = buildTree(manifest, depth);
    spinner.succeed('Built dependency tree');

    const fmt = (opts.output ?? 'table').toLowerCase();

    if (fmt === 'json') {
      console.log(JSON.stringify(tree, null, 2));
      return;
    }

    if (fmt === 'tree') {
      console.log(renderTree(tree));
      return;
    }

    // table (default): flat list with estimated split
    const total = tree.children.length;
    const rows = tree.children.map((c) => ({
      package: c.version ? `${c.name}@${c.version}` : c.name,
      allocation: total > 0 ? `${(amount / total).toFixed(4)} ${opts.asset ?? ''}`.trim() : '—',
    }));

    if (rows.length === 0) {
      console.log('No dependencies found.');
      return;
    }

    console.log(toTable(rows));
  } catch (err) {
    spinner.fail('Failed');
    console.error(err);
  }
}
