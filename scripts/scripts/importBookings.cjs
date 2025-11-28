/* eslint-disable @typescript-eslint/no-require-imports */
// scripts/scripts/importBookings.cjs
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const datasourceUrl = process.env.DATABASE_URL;

if (!datasourceUrl) {
  throw new Error('DATABASE_URL env var is missing – please set it in .env');
}

const pool = new Pool({ connectionString: datasourceUrl });
const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

// Год, к которому относятся данные
const YEAR = 2025; // поменяй при необходимости

function endOfMonth(year, month) {
  // month: 1–12 -> последний день месяца
  return new Date(year, month, 0);
}

function parseIntSafe(value) {
  if (value === null || value === undefined) return 0;
  const raw = String(value).trim();
  if (raw === '') return 0;
  const normalized = raw.replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? Math.round(n) : 0;
}

async function main() {
  // CSV лежит рядом с этим файлом
  const csvPath = path.resolve(__dirname, 'booking_csv_raw2.csv');

  // если увидишь кракозябры вместо ü/ö/ß — попробуй 'utf8'
  const rawContent = fs.readFileSync(csvPath, { encoding: 'latin1' });
  const fileContent = rawContent.replace(/^\u00EF\u00BB\u00BF/, '');
  const delimiter = fileContent.includes(';') ? ';' : ',';

  const lines = fileContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const header = lines.shift();
  if (!header) {
    throw new Error('CSV file is empty');
  }

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  for (const rawLine of lines) {
    const parts = rawLine.replace(/"/g, '').split(delimiter);
    if (parts.length < monthNames.length + 1) {
      console.warn('Skipping malformed row:', rawLine);
      continue;
    }

    const monthValues = {};
    for (let i = monthNames.length - 1; i >= 0; i -= 1) {
      const name = monthNames[i];
      const value = parts.pop();
      monthValues[name] = parseIntSafe(value);
    }
    const bookedCount = Object.values(monthValues).reduce((acc, val) => acc + val, 0);

    const tourName = parts.join(delimiter).trim();
    if (!tourName) {
      console.warn('Skipping row without Tour name', rawLine);
      continue;
    }
    const slug = tourName
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '');

    // ⚠️ Предполагаю, что модель в Prisma называется `Tour`
    const tour = await prisma.tour.upsert({
      where: { slug }, // slug должен быть @unique
      update: {
        title: tourName,
        bookedCount,
      },
      create: {
        slug,
        title: tourName,
        shortDescription: null,
        longDescription: null,
        startTime: null,
        capacity: null,
        bookedCount,
        personaKey: null,
      },
    });

    console.log(`Tour: ${tourName} (id=${tour.id})`);

    // ⚠️ Предполагаю модель `BookingHistory`
    await prisma.bookingHistory.deleteMany({
      where: {
        tourId: tour.id,
        recordedAt: {
          gte: new Date(YEAR, 0, 1),
          lt: new Date(YEAR + 1, 0, 1),
        },
      },
    });

    const rowsToInsert = monthNames
      .map((name, idx) => {
        const month = idx + 1;
        const bookedCount = monthValues[name] ?? 0;
        const recordedAt = endOfMonth(YEAR, month);

        return {
          tourId: tour.id,
          recordedAt,
          bookedCount,
        };
      })
      .filter((row) => row.bookedCount > 0);

    await prisma.bookingHistory.createMany({
      data: rowsToInsert,
      skipDuplicates: true,
    });

    console.log(`  -> inserted booking history for ${rowsToInsert.length} months`);
  }

  console.log('✅ Import finished');
}

main()
  .catch((err) => {
    console.error('Import failed:', err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
