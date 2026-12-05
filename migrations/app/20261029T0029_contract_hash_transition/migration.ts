#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/e0cffb640c7c945c52e916f32c9f74b54d9d98f5c5ad7bf1e7b035c8bb099228/contract';
import endContract from '../../snapshots/e0cffb640c7c945c52e916f32c9f74b54d9d98f5c5ad7bf1e7b035c8bb099228/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4369c9e98fcc7e54879cd617b22efd3a32abd1c4cf4dbd25bb097ea6f05a03df/contract';
import startContract from '../../snapshots/4369c9e98fcc7e54879cd617b22efd3a32abd1c4cf4dbd25bb097ea6f05a03df/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
