#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1f886b030f092a1f2c66fad982189183a0d15ed49cec68afd4736a311f4df85b/contract';
import endContract from '../../snapshots/1f886b030f092a1f2c66fad982189183a0d15ed49cec68afd4736a311f4df85b/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'appointment_status',
        members: ['scheduled', 'checked_in', 'cancelled', 'no_show'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'backup_status',
        members: ['in_progress', 'completed', 'failed'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'gender_type',
        members: ['male', 'female'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'interaction_severity',
        members: ['minor', 'moderate', 'major', 'unknown'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'payment_method',
        members: ['cash', 'card', 'other'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'user_role',
        members: ['doctor', 'assistant'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'visit_status',
        members: ['waiting', 'in_consultation', 'finished', 'cancelled'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'visit_type',
        members: ['scheduled', 'walk_in'],
      }),
      this.createTable({
        schema: 'public',
        table: 'appointments',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('patient_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('scheduled_at', 'timestamptz(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('status', '"appointment_status"', {
            notNull: true,
            default: lit('scheduled'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'appointment_status' } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'audit_logs',
        columns: [
          col('action', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('entity_id', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('entity_type', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('user_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'backup_logs',
        columns: [
          col('backup_path', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('completed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', '"backup_status"', {
            notNull: true,
            default: lit('in_progress'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'backup_status' } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'chronic_diseases',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('name', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'clinical_notes',
        columns: [
          col('assessment', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('examination', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('follow_up_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('symptoms', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('treatment_plan', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('visit_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'diagnoses',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('diagnosis_name', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('visit_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'drug_interactions',
        columns: [
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('drug1_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('drug2_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('management', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('severity', '"interaction_severity"', {
            notNull: true,
            default: lit('unknown'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'interaction_severity' } },
          }),
          col('source', 'character varying(50)', {
            notNull: true,
            default: lit('DDInter'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'drugs',
        columns: [
          col('external_id', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('generic_name', 'character varying(255)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('name', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('source', 'character varying(50)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'patient_allergies',
        columns: [
          col('allergen', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('patient_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reaction', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('recorded_by', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('severity', 'character varying(30)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'patient_chronic_diseases',
        columns: [
          col('chronic_disease_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('diagnosis_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('patient_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('recorded_by', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'patients',
        columns: [
          col('birth_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('first_name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('gender', '"gender_type"', {
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'gender_type' } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('last_name', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('national_id', 'character(14)', {
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 14 } },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'character varying(20)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'payments',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('payment_date', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('payment_method', '"payment_method"', {
            notNull: true,
            default: lit('cash'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'payment_method' } },
          }),
          col('received_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('visit_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'prescription_items',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('dosage', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('drug_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('drug_name_snapshot', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('duration', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('frequency', 'character varying(150)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('instructions', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('prescription_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'prescriptions',
        columns: [
          col('created_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('finalized_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('prescribed_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('visit_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'queue_counters',
        columns: [
          col('last_number', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('queue_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
        ],
        constraints: [primaryKey(['queue_date'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'services',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('default_price', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('full_name', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('password_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', '"user_role"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'user_role' } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('username', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'visit_charges',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('description', 'character varying(255)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 255 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('quantity', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('service_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('unit_price', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('visit_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'visits',
        columns: [
          col('appointment_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('checked_in_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('doctor_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('finished_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('patient_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('queue_date', 'date', {
            notNull: true,
            default: fn(sql`CURRENT_DATE`),
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('registered_by', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('started_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('status', '"visit_status"', {
            notNull: true,
            default: lit('waiting'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'visit_status' } },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('visit_number', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('visit_type', '"visit_type"', {
            notNull: true,
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'visit_type' } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'chronic_diseases',
        constraint: 'chronic_diseases_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'clinical_notes',
        constraint: 'clinical_notes_visit_id_key',
        columns: ['visit_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'drug_interactions',
        constraint: 'drug_interactions_drug1_id_drug2_id_key',
        columns: ['drug1_id', 'drug2_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'drugs',
        constraint: 'drugs_external_id_key',
        columns: ['external_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'patient_chronic_diseases',
        constraint: 'patient_chronic_diseases_patient_id_chronic_disease_id_key',
        columns: ['patient_id', 'chronic_disease_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'patients',
        constraint: 'patients_national_id_key',
        columns: ['national_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'services',
        constraint: 'services_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_username_key',
        columns: ['username'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'visits',
        constraint: 'visits_appointment_id_key',
        columns: ['appointment_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'visits',
        constraint: 'visits_queue_date_visit_number_key',
        columns: ['queue_date', 'visit_number'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_created_by_idx_e13bb8bf',
        columns: ['created_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_patient_id_idx_2f641dda',
        columns: ['patient_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_scheduled_at_idx_75f062ca',
        columns: ['scheduled_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_status_scheduled_at_idx_a7925155',
        columns: ['status', 'scheduled_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_created_at_idx_225d8c0f',
        columns: ['created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_entity_type_entity_id_idx_4cde03a1',
        columns: ['entity_type', 'entity_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_logs',
        index: 'audit_logs_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'diagnoses',
        index: 'diagnoses_visit_id_idx_5ff027b9',
        columns: ['visit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'drug_interactions',
        index: 'drug_interactions_drug1_id_idx_b655e8bf',
        columns: ['drug1_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'drug_interactions',
        index: 'drug_interactions_drug2_id_idx_f883aac4',
        columns: ['drug2_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'drugs',
        index: 'drugs_generic_name_idx_ced63751',
        columns: ['generic_name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'drugs',
        index: 'drugs_name_idx_ce87e6ba',
        columns: ['name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patient_allergies',
        index: 'patient_allergies_patient_id_idx_2f641dda',
        columns: ['patient_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patient_allergies',
        index: 'patient_allergies_recorded_by_idx_170cb200',
        columns: ['recorded_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patient_chronic_diseases',
        index: 'patient_chronic_diseases_chronic_disease_id_idx_1ede0e18',
        columns: ['chronic_disease_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patient_chronic_diseases',
        index: 'patient_chronic_diseases_patient_id_idx_2f641dda',
        columns: ['patient_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patient_chronic_diseases',
        index: 'patient_chronic_diseases_recorded_by_idx_170cb200',
        columns: ['recorded_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patients',
        index: 'patients_first_name_last_name_idx_7a60415f',
        columns: ['first_name', 'last_name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'patients',
        index: 'patients_phone_idx_8db23f45',
        columns: ['phone'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_payment_date_idx_ae42ecc7',
        columns: ['payment_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_received_by_idx_680407dd',
        columns: ['received_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'payments',
        index: 'payments_visit_id_idx_5ff027b9',
        columns: ['visit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'prescription_items',
        index: 'prescription_items_drug_id_idx_2293c130',
        columns: ['drug_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'prescription_items',
        index: 'prescription_items_prescription_id_idx_de1745f5',
        columns: ['prescription_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'prescriptions',
        index: 'prescriptions_created_by_idx_e13bb8bf',
        columns: ['created_by'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'prescriptions',
        index: 'prescriptions_visit_id_idx_5ff027b9',
        columns: ['visit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visit_charges',
        index: 'visit_charges_service_id_idx_cd05e196',
        columns: ['service_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visit_charges',
        index: 'visit_charges_visit_id_idx_5ff027b9',
        columns: ['visit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'visits_doctor_id_idx_273f20d1',
        columns: ['doctor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'visits_doctor_id_queue_date_idx_917e0f8e',
        columns: ['doctor_id', 'queue_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'visits_patient_id_idx_2f641dda',
        columns: ['patient_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'visits_queue_date_status_visit_number_idx_93a42ad5',
        columns: ['queue_date', 'status', 'visit_number'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'visits',
        index: 'visits_registered_by_idx_1076a6c8',
        columns: ['registered_by'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'appointments',
        foreignKey: {
          name: 'appointments_created_by_fkey',
          columns: ['created_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'appointments',
        foreignKey: {
          name: 'appointments_patient_id_fkey',
          columns: ['patient_id'],
          references: { schema: 'public', table: 'patients', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_logs',
        foreignKey: {
          name: 'audit_logs_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'clinical_notes',
        foreignKey: {
          name: 'clinical_notes_visit_id_fkey',
          columns: ['visit_id'],
          references: { schema: 'public', table: 'visits', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'diagnoses',
        foreignKey: {
          name: 'diagnoses_visit_id_fkey',
          columns: ['visit_id'],
          references: { schema: 'public', table: 'visits', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'drug_interactions',
        foreignKey: {
          name: 'drug_interactions_drug1_id_fkey',
          columns: ['drug1_id'],
          references: { schema: 'public', table: 'drugs', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'drug_interactions',
        foreignKey: {
          name: 'drug_interactions_drug2_id_fkey',
          columns: ['drug2_id'],
          references: { schema: 'public', table: 'drugs', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'patient_allergies',
        foreignKey: {
          name: 'patient_allergies_patient_id_fkey',
          columns: ['patient_id'],
          references: { schema: 'public', table: 'patients', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'patient_allergies',
        foreignKey: {
          name: 'patient_allergies_recorded_by_fkey',
          columns: ['recorded_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'patient_chronic_diseases',
        foreignKey: {
          name: 'patient_chronic_diseases_chronic_disease_id_fkey',
          columns: ['chronic_disease_id'],
          references: { schema: 'public', table: 'chronic_diseases', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'patient_chronic_diseases',
        foreignKey: {
          name: 'patient_chronic_diseases_patient_id_fkey',
          columns: ['patient_id'],
          references: { schema: 'public', table: 'patients', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'patient_chronic_diseases',
        foreignKey: {
          name: 'patient_chronic_diseases_recorded_by_fkey',
          columns: ['recorded_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'payments',
        foreignKey: {
          name: 'payments_received_by_fkey',
          columns: ['received_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'payments',
        foreignKey: {
          name: 'payments_visit_id_fkey',
          columns: ['visit_id'],
          references: { schema: 'public', table: 'visits', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'prescription_items',
        foreignKey: {
          name: 'prescription_items_drug_id_fkey',
          columns: ['drug_id'],
          references: { schema: 'public', table: 'drugs', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'prescription_items',
        foreignKey: {
          name: 'prescription_items_prescription_id_fkey',
          columns: ['prescription_id'],
          references: { schema: 'public', table: 'prescriptions', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'prescriptions',
        foreignKey: {
          name: 'prescriptions_created_by_fkey',
          columns: ['created_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'prescriptions',
        foreignKey: {
          name: 'prescriptions_visit_id_fkey',
          columns: ['visit_id'],
          references: { schema: 'public', table: 'visits', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visit_charges',
        foreignKey: {
          name: 'visit_charges_service_id_fkey',
          columns: ['service_id'],
          references: { schema: 'public', table: 'services', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visit_charges',
        foreignKey: {
          name: 'visit_charges_visit_id_fkey',
          columns: ['visit_id'],
          references: { schema: 'public', table: 'visits', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visits',
        foreignKey: {
          name: 'visits_doctor_id_fkey',
          columns: ['doctor_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visits',
        foreignKey: {
          name: 'visits_patient_id_fkey',
          columns: ['patient_id'],
          references: { schema: 'public', table: 'patients', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visits',
        foreignKey: {
          name: 'visits_registered_by_fkey',
          columns: ['registered_by'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'visits',
        foreignKey: {
          name: 'visits_appointment_id_fkey',
          columns: ['appointment_id'],
          references: { schema: 'public', table: 'appointments', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
