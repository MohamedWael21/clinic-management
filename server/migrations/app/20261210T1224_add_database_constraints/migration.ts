#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/190cf6b6b8477a27871babc228f68469506cef65984ee7df350d83b0b3e1715b/contract';
import endContract from '../../snapshots/190cf6b6b8477a27871babc228f68469506cef65984ee7df350d83b0b3e1715b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/1f886b030f092a1f2c66fad982189183a0d15ed49cec68afd4736a311f4df85b/contract';
import startContract from '../../snapshots/1f886b030f092a1f2c66fad982189183a0d15ed49cec68afd4736a311f4df85b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addCheckConstraint({
        schema: 'public',
        table: 'drug_interactions',
        constraint: 'drug_interactions_canonical_order_check_b55dcaf9',
        expression: sql`drug1_id < drug2_id`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'drug_interactions',
        constraint: 'drug_interactions_distinct_drugs_check_4876b35a',
        expression: sql`drug1_id <> drug2_id`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'patients',
        constraint: 'patients_national_id_format_check_8fe8449f',
        expression: sql`national_id IS NULL OR national_id ~ '^[0-9]{14}$'`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_amount_positive_check_2612d8b9',
        expression: sql`amount > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'queue_counters',
        constraint: 'queue_counters_nonnegative_counter_ck_30126f80',
        expression: sql`last_number >= 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'services',
        constraint: 'services_default_price_nonnegative_check_32e9610d',
        expression: sql`default_price >= 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'visit_charges',
        constraint: 'visit_charges_quantity_positive_check_4402679f',
        expression: sql`quantity > 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'visit_charges',
        constraint: 'visit_charges_unit_price_nonnegative_check_3c1fb11f',
        expression: sql`unit_price >= 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'visits',
        constraint: 'visits_visit_number_positive_check_53c24450',
        expression: sql`visit_number > 0`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'unique_active_visit_per_patient_22c664a4',
        columns: ['patient_id'],
        extras: { where: sql`(status IN ('waiting', 'in_consultation'))`, unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
