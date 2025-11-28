import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { sampleTours } from "../src/data/sample-data";

const datasourceUrl = process.env.DATABASE_URL;

if (!datasourceUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new Pool({ connectionString: datasourceUrl });
const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

async function main() {
  for (const tour of sampleTours) {
    const createdTour = await prisma.tour.upsert({
      where: { slug: tour.slug },
      update: {
        title: tour.title,
        shortDescription: tour.shortDescription,
        longDescription: tour.longDescription,
        startTime: new Date(tour.startTime),
        meetingPoint: tour.meetingPoint,
        capacity: tour.capacity,
        bookedCount: tour.bookedCount,
        personaKey: tour.personaKey,
      },
      create: {
        slug: tour.slug,
        title: tour.title,
        shortDescription: tour.shortDescription,
        longDescription: tour.longDescription,
        startTime: new Date(tour.startTime),
        meetingPoint: tour.meetingPoint,
        capacity: tour.capacity,
        bookedCount: tour.bookedCount,
        personaKey: tour.personaKey,
      },
    });

    await prisma.marketingPackage.deleteMany({
      where: { tourId: createdTour.id },
    });
    await prisma.chatMessage.deleteMany({
      where: { tourId: createdTour.id },
    });
    await prisma.bookingHistory.deleteMany({
      where: { tourId: createdTour.id },
    });

    if (tour.marketingPackages?.length) {
      for (const pkg of tour.marketingPackages) {
        await prisma.marketingPackage.create({
          data: {
            tourId: createdTour.id,
            channel: pkg.channel,
            language: pkg.language,
            headline: pkg.headline,
            teaser: pkg.teaser,
            longText: pkg.longText,
            socialCaptions: pkg.socialCaptions,
            imageUrl: pkg.imageUrl,
          },
        });
      }
    }

    if (tour.chatMessages?.length) {
      for (const message of tour.chatMessages) {
        await prisma.chatMessage.create({
          data: {
            tourId: createdTour.id,
            role: message.role,
            content: message.content,
          },
        });
      }
    }

    if (tour.bookingHistory?.length) {
      await prisma.bookingHistory.createMany({
        data: tour.bookingHistory.map((point) => ({
          tourId: createdTour.id,
          bookedCount: point.bookedCount,
          recordedAt: new Date(point.recordedAt),
        })),
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed data successfully written ✅");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

