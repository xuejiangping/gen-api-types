#!/usr/bin/env node

/**
 * @file 入口文件
 * @author  xuejiangping
 * @description 入口文件，因为 cli 会动态引入api模块的ts文件，所以需要使用 tsx 来执行 cli 文件
 * 所以需要这个文件来调用 tsx 来执行 cli 文件。npm 会为该文件创建一个软链接到 node_modules/.bin/gen-api-types，
 * 用户执行 gen-api-types 命令时会执行此文件
 */



import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const cliPath = path.resolve(__dirname,'../dist/cli.js');
const tsxCliPath = require.resolve('tsx/cli');

const cp = spawn(process.execPath,[tsxCliPath,cliPath,...args],{
  stdio: 'inherit',
});

cp.on('exit',code => {
  process.exit(code ?? 1);
});

cp.on('error',err => {
  console.error('执行 gen-api-types 失败',err);
  process.exit(1);
});
