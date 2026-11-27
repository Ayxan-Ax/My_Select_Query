"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MySelectQuery = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const sync_1 = require("csv-parse/sync");
class MySelectQuery {
    queryType = 'select';
    tableName = null;
    data = [];
    columns = [];
    whereConditions = [];
    joinConfig = null;
    orderConfig = null;
    insertData = null;
    updateData = null;
    resolvePath(filename) {
        if (path_1.default.isAbsolute(filename))
            return filename;
        return path_1.default.join(__dirname, '../data', filename);
    }
    loadCsv(filename) {
        const filePath = this.resolvePath(filename);
        if (!fs_1.default.existsSync(filePath)) {
            throw new Error(`Fayl tapılmadı: ${filename}`);
        }
        const fileContent = fs_1.default.readFileSync(filePath, 'utf-8');
        return (0, sync_1.parse)(fileContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        });
    }
    from(tableName) {
        this.tableName = tableName;
        this.data = this.loadCsv(tableName);
        return this;
    }
    select(...columns) {
        const flatCols = columns.flat();
        this.columns = flatCols.map(c => String(c));
        return this;
    }
    where(columnName, criteria) {
        this.whereConditions.push({ column: String(columnName), value: String(criteria) });
        return this;
    }
    join(columnOnDbA, filenameDbB, columnOnDbB) {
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
    order(direction, columnName) {
        this.orderConfig = {
            direction: direction.toLowerCase(),
            column: String(columnName),
        };
        return this;
    }
    order_by(columnName, order = 'ASC') {
        return this.order(order, columnName);
    }
    run() {
        if (this.queryType === 'select') {
            let result = [...this.data];
            if (this.joinConfig)
                result = this.applyJoin(result);
            if (this.whereConditions.length > 0)
                result = this.applyWhere(result);
            if (this.orderConfig)
                result = this.applyOrder(result);
            if (this.columns.length > 0)
                result = this.applySelect(result);
            return result;
        }
        return [];
    }
    applyWhere(rows) {
        return rows.filter(row => this.whereConditions.every(cond => String(row[cond.column]) === cond.value));
    }
    applyJoin(rows) {
        if (!this.joinConfig)
            return rows;
        const otherRows = this.loadCsv(this.joinConfig.filenameB);
        const { columnA, filenameB, columnB } = this.joinConfig;
        const joined = [];
        rows.forEach(rowA => {
            otherRows.forEach(rowB => {
                if (String(rowA[columnA]) === String(rowB[columnB])) {
                    const merged = { ...rowA };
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
    applyOrder(rows) {
        if (!this.orderConfig)
            return rows;
        const { column, direction } = this.orderConfig;
        const sorted = [...rows].sort((a, b) => {
            const valA = String(a[column] || '');
            const valB = String(b[column] || '');
            return valA.localeCompare(valB, undefined, { numeric: true });
        });
        return direction === 'desc' ? sorted.reverse() : sorted;
    }
    applySelect(rows) {
        if (this.columns.includes('*'))
            return rows;
        return rows.map(row => {
            const selected = {};
            this.columns.forEach(col => {
                if (Object.prototype.hasOwnProperty.call(row, col)) {
                    selected[col] = row[col];
                }
            });
            return selected;
        });
    }
}
exports.MySelectQuery = MySelectQuery;
