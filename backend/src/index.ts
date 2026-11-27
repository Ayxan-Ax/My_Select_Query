import express, { type Request } from 'express';
import { MySelectQuery } from './MySelectQuery';

const app = express();
const PORT = process.env.PORT || 5000;

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE');
    res.setHeader(
      'Access-Control-Allow-Headers',
      req.header('Access-Control-Request-Headers') ?? 'Content-Type',
    );
    res.sendStatus(204);
    return;
  }

  next();
});
app.use(express.json());

const getQueryString = (value: Request['query'][string]): string | undefined =>
  typeof value === 'string' ? value : undefined;

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Gözlənilməz xəta baş verdi';


app.get('/api/data', (req, res) => {
  try {
    const file = getQueryString(req.query.file) ?? 'users.csv';
    const select = getQueryString(req.query.select);
    const whereColumn = getQueryString(req.query.where_column);
    const whereValue = getQueryString(req.query.where_value);
    const orderBy = getQueryString(req.query.order_by);
    const order = getQueryString(req.query.order);

    const query = new MySelectQuery().from(file);

    if (select) {
      query.select(select.split(',').map(s => s.trim()));
    }

    if (whereColumn && whereValue) {
      query.where(whereColumn, whereValue);
    }

    if (orderBy) {
      query.order(order === 'DESC' ? 'DESC' : 'ASC', orderBy);
    }

    const data = query.run();
    res.json({ success: true, count: data.length, data });
  } catch (error) {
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
      res.status(400).json({ success: false, error: 'file1, file2, on1, on2 parametrləri məcburidir.' });
      return;
    }

    const query = new MySelectQuery().from(file1).join(on1, file2, on2);

    if (select) {
      query.select(select.split(',').map(s => s.trim()));
    }

    const data = query.run();
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(400).json({ success: false, error: getErrorMessage(error) });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server ${PORT} portunda isleyar...`);
});