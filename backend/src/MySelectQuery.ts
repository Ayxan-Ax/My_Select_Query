import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export type Row = Record<string, string>;
export type OrderDirection = 'asc' | 'desc' | 'ASC' | 'DESC';

export interface WhereCondition {
  column: string;
  value: string;
}

export interface JoinConfig {
  columnA: string;
  filenameB: string;
  columnB: string;
}

export interface OrderConfig {
  direction: 'asc' | 'desc';
  column: string;
}

export class MySelectQuery {
  private queryType: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private tableName: string | null = null;
  private data: Row[] = [];
  private columns: string[] = [];
  private whereConditions: WhereCondition[] = [];
  private joinConfig: JoinConfig | null = null;
  private orderConfig: OrderConfig | null = null;
  private insertData: Row | null = null;
  private updateData: Row | null = null;

  private resolvePath(filename: string): string {
    return path.join(__dirname, '../data', path.basename(filename));
  }

  private loadCsv(filename: string): Row[] {
    const filePath = this.resolvePath(filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Fayl tapılmadı: ${filename}`);
    }
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    return parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Row[];
  }

  public from(tableName: string): this {
    this.tableName = tableName;
    this.data = this.loadCsv(tableName);
    return this;
  }

  public select(...columns: (string | string[])[]): this {
    const flatCols = columns.flat();
    this.columns = flatCols.map(c => String(c));
    return this;
  }

  public where(columnName: string, criteria: string): this {
    this.whereConditions.push({ column: String(columnName), value: String(criteria) });
    return this;
  }

  public join(columnOnDbA: string, filenameDbB: string, columnOnDbB: string): this {
    if (this.joinConfig) {
      throw new Error('Yalnız 1 JOIN istifadə edilə bilər.');
    }
    this.joinConfig = {
      columnA: String(columnOnDbA),
      filenameB: filenameDbB,
      columnB: String(columnOnDbB),
    };
    return this;
  }

  public order(direction: OrderDirection, columnName: string): this {
    this.orderConfig = {
      direction: direction.toLowerCase() as 'asc' | 'desc',
      column: String(columnName),
    };
    return this;
  }

  public order_by(columnName: string, order: OrderDirection = 'ASC'): this {
    return this.order(order, columnName);
  }

  public run(): Row[] {
    if (this.queryType === 'select') {
      let result = [...this.data];
      if (this.joinConfig) result = this.applyJoin(result);
      if (this.whereConditions.length > 0) result = this.applyWhere(result);
      if (this.orderConfig) result = this.applyOrder(result);
      if (this.columns.length > 0) result = this.applySelect(result);
      return result;
    }
    return [];
  }

  private applyWhere(rows: Row[]): Row[] {
    return rows.filter(row =>
      this.whereConditions.every(cond => String(row[cond.column]) === cond.value)
    );
  }

  private applyJoin(rows: Row[]): Row[] {
    if (!this.joinConfig) return rows;
    const otherRows = this.loadCsv(this.joinConfig.filenameB);
    const { columnA, filenameB, columnB } = this.joinConfig;
    const joined: Row[] = [];

    rows.forEach(rowA => {
      otherRows.forEach(rowB => {
        if (String(rowA[columnA]) === String(rowB[columnB])) {
          const merged: Row = { ...rowA };
          Object.entries(rowB).forEach(([key, value]) => {
            const mergedKey = Object.prototype.hasOwnProperty.call(rowA, key)
              ? `${filenameB}_${key}`
              : key;
            merged[mergedKey] = value;
          });
          joined.push(merged);
        }
      });
    });
    return joined;
  }

  private applyOrder(rows: Row[]): Row[] {
    if (!this.orderConfig) return rows;
    const { column, direction } = this.orderConfig;
    const sorted = [...rows].sort((a, b) => {
      const valA = String(a[column] || '');
      const valB = String(b[column] || '');
      const cmp = valA.localeCompare(valB, undefined, { numeric: true });
      return direction === 'desc' ? -cmp : cmp;
    });
    return sorted;
  }

  private applySelect(rows: Row[]): Row[] {
    if (this.columns.includes('*')) return rows;
    return rows.map(row => {
      const selected: Row = {};
      this.columns.forEach(col => {
        if (Object.prototype.hasOwnProperty.call(row, col)) {
          selected[col] = row[col];
        }
      });
      return selected;
    });
  }
}