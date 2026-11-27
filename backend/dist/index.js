"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const MySelectQuery_1 = require("./MySelectQuery");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const getQueryString = (value) => typeof value === 'string' ? value : undefined;
const getErrorMessage = (error) => error instanceof Error ? error.message : 'Gözlənilməz xəta baş verdi';
// GET /api/data?file=users.csv&select=name,age&where_column=city&where_value=Baku&order_by=age&order=ASC
app.get('/api/data', (req, res) => {
    try {
        const file = getQueryString(req.query.file) ?? 'users.csv';
        const select = getQueryString(req.query.select);
        const whereColumn = getQueryString(req.query.where_column);
        const whereValue = getQueryString(req.query.where_value);
        const orderBy = getQueryString(req.query.order_by);
        const order = getQueryString(req.query.order);
        const query = new MySelectQuery_1.MySelectQuery().from(file);
        if (select) {
            query.select(select.split(','));
        }
        if (whereColumn && whereValue) {
            query.where(whereColumn, whereValue);
        }
        if (orderBy) {
            query.order(order === 'DESC' ? 'DESC' : 'ASC', orderBy);
        }
        const data = query.run();
        res.json({ success: true, count: data.length, data });
    }
    catch (error) {
        res.status(400).json({ success: false, error: getErrorMessage(error) });
    }
});
app.get('/api/join', (req, res) => {
    try {
        const file1 = getQueryString(req.query.file1);
        const file2 = getQueryString(req.query.file2);
        const on1 = getQueryString(req.query.on1);
        const on2 = getQueryString(req.query.on2);
        const select = getQueryString(req.query.select);
        if (!file1 || !file2 || !on1 || !on2) {
            return res.status(400).json({ error: 'file1, file2, on1, on2 parametreleri sertdir.' });
        }
        const query = new MySelectQuery_1.MySelectQuery().from(file1).join(on1, file2, on2);
        if (select) {
            query.select(select.split(','));
        }
        const data = query.run();
        res.json({ success: true, count: data.length, data });
    }
    catch (error) {
        res.status(400).json({ success: false, error: getErrorMessage(error) });
    }
});
app.listen(PORT, () => {
    console.log(`Backend server ${PORT} portunda isleyar...`);
});
