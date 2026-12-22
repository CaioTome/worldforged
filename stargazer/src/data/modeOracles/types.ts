import { IRow } from 'dataforged';
import { CampaignMode } from 'src/components/models';

export interface IRowPatch {
  /** Match row by exact Floor value (preferred) */
  floor?: number;
  /** Optional Ceiling check when matching */
  ceiling?: number;
  /** Or match row by 0-based index */
  index?: number;
  /** Replacement result text (may contain markdown links or trigger keywords) */
  result: string;
  /** Optional canonical English result for trigger detection (e.g. 'Roll twice', 'Action + Theme') */
  canonicalResult?: string;
}

export interface IExtraOracleRow extends IRow {
  CanonicalResult?: string;
}

export interface IExtraOracleTable {
  $id: string;
  Name?: string;
  Description?: string;
  Dice?: string;
  Table: IExtraOracleRow[];
}

export interface IModeOracleBundle {
  mode: CampaignMode;
  /** Patch specific rows of existing Starforged oracle tables */
  rowPatches: Record<string, IRowPatch[]>;
  /** Replace entire row arrays of existing Starforged oracle tables (keeps same $id) */
  replaceTables: Record<string, IExtraOracleRow[]>;
  /** Brand-new oracle tables with scenario-specific $ids */
  extraTables: Record<string, IExtraOracleTable>;
}
